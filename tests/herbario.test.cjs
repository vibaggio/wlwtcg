const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, mkdtempSync, writeFileSync, rmSync} = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {tmpdir} = require('node:os');
const {spawnSync} = require('node:child_process');
const vm = require('node:vm');
const root = path.resolve(__dirname,'..');
const read = name => readFileSync(path.join(root,name),'utf8');
const src = ['equilibrio/cartas.js','equilibrio/frente.js'].map(read).join('\n');
const sheet = read('equilibrio/herbario.css');

test('collection and table share one independent finish, including old Legacy', () => {
  for (const file of ['index.html','equilibrio/index.html']) {
    const html=read(file);
    assert.ok(html.indexOf('herbario.css?') > html.indexOf('frente.css?'));
  }
  assert.match(sheet,/\.cs-foil,.eq-glint,.tcard .holo/);
  assert.match(sheet,/prefers-reduced-motion:reduce/);
  assert.match(sheet,/\.pack-no-motion/);
  assert.doesNotMatch(sheet,/\.eq-(title|identity|byline|stats|stamp|credit|rules|effect)/);
  const {cards,face}=vm.runInNewContext(src+'\n;({cards:EmaeDadosEQ.cards,face:EmaeFrenteEQ})');
  const h=(tag,props,...children)=>({tag,props,children});
  function values(el){
    if(Array.isArray(el))return el.flatMap(values);
    if(el==null||typeof el==='boolean')return [];
    if(typeof el!=='object')return [el];
    return values(el.children);
  }
  for(let f=0;f<=7;f++){
    const {frame,original}=face.design(f,0);
    if(f>0&&f<7)assert.ok(sheet.includes('[data-frame='+frame+']'));
    for(const card of cards) {
      const make=style=>face.print(h,card,{board:true,frame,original,meta:{src:'fixture',credit:'Exemplo',serial:99,supply:100,format:face.design(f,style).format}});
      const baseline=values(make(0));
      for(let k=0;k<4;k++){
        const view=make(k);
        assert.deepEqual(values(view),baseline);
        assert.equal(view.props['data-frame'],frame);
        const photo=view.children.find(x=>x?.props?.className==='eq-photo');
        assert.equal(photo.children.some(x=>x?.props?.className==='eq-glint'),k===1||k===3);
      }
    }
  }
});

test('browser checks photo clipping and print geometry with and without coating', t=>{
  const browser=['google-chrome','chromium','chromium-browser'].find(bin=>spawnSync(bin,['--version']).status===0);
  if(!browser)return t.skip('Chrome is not installed');
  const folder=mkdtempSync(path.join(tmpdir(),'herbario-'));
  try{
    const file=path.join(folder,'test.html');
    const styles=['card-studio.css','equilibrio/frente.css','emae/acervo-equilibrio.css','equilibrio/herbario-arte.css'].map(read).join('\n');
    const script=`
    const root=document.querySelector('main'), coat=document.querySelector('#coat');
    function h(tag,p,...children){
      const node=document.createElement(tag);
      for(const [k,v] of Object.entries(p||{})){
        if(v==null||k==='key')continue;
        if(k==='style')Object.assign(node.style,v);
        else node.setAttribute(k==='className'?'class':k,v);
      }
      node.append(...children.flat(Infinity).filter(v=>v!=null&&typeof v!=='boolean'));
      return node;
    }
    let checked=0;
    const fronts=[];
    for(let f=0;f<=7;f++)for(const style of [0,1,2,3])for(const id of [27,44]){
      const {frame,format,original}=EmaeFrenteEQ.design(f,style);
      const meta={format,src:'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==',family:'Trochilidae',status:'LC',credit:'Exemplo',serial:24,supply:500};
      const foil=style%2&&h('div',{className:'cs-foil'},h('div',{className:'cs-beam'}));
      const el=EmaeFrenteEQ.print(h,EmaeFrenteEQ.get(id),{frame,meta,original,board:f===7,foil:f===7?null:foil||null});
      const holder=h('div',{style:{width:id===27?'165px':'374px'}},el);
      root.append(holder);
      fronts.push({el,style});
    }
    const boxes=()=>fronts.map(({el})=>Array.from(el.querySelectorAll('.eq-title,.eq-byline,.eq-stats,.eq-rules,.eq-stamp'),x=>[x.offsetTop,x.offsetLeft,x.offsetWidth,x.offsetHeight]));
    coat.disabled=true;
    const old=JSON.stringify(boxes());
    coat.disabled=false;
    if(old!==JSON.stringify(boxes()))throw Error('changed geometry');
    for(const {el,style} of fronts){
      const overlay=el.querySelector('.cs-foil,.eq-glint');
      if(!!overlay!==!!(style%2))throw Error('finish mismatch');
      if(!overlay)continue;
      const a=overlay.getBoundingClientRect(),b=el.querySelector('.eq-identity').getBoundingClientRect();
      if(a.width<1||a.bottom>b.top+1||getComputedStyle(overlay).pointerEvents!=='none'||getComputedStyle(overlay,'::before').backgroundImage==='none')throw Error('unbounded coating');
      checked++;
    }
    document.body.textContent='checked='+checked;
    `;
    writeFileSync(file,'<!doctype html><meta charset="utf-8"><style>'+styles+'</style><style id="coat">'+sheet+'</style><main id="root"></main><script>'+src+'\n;'+script+'</script>');
    const result=spawnSync(browser,['--headless','--disable-gpu','--disable-background-networking','--user-data-dir='+path.join(folder,'profile'),'--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:30000,maxBuffer:4000000});
    assert.ok(result.status===0 && result.stdout.includes('<body>checked=32</body>'),(result.stderr||'').slice(-1300));
  } finally {rmSync(folder,{force:true,recursive:true});}
});

test('Herbário is the presentation default, never an issued frame or a change of finish',()=>{
  const face=vm.runInNewContext(src+'\n;EmaeFrenteEQ');
  const h=(tag,props,...children)=>({tag,props,children});
  assert.equal(face.visualModel({}),'herbario');
  assert.equal(face.print(h,face.get(44)).props['data-model'],'herbario');
  assert.equal(face.visualModel({card_id:'snapshot'}),'legacy');
  assert.equal(face.visualModel({frame_key:'legacy',minted_at:null}),'legacy');
  for(const file of ['index.html','equilibrio/index.html']){
    const page=read(file);
    assert.match(page,/herbario-arte\.css\?v=/);
    assert.match(page,/gravuras\.js\?v=herbario2/);
    assert.match(page,/herbario\.css\?v=[^"]*herbario2/);
  }
  for(let f=0;f<=7;f++)for(let k=0;k<4;k++){
    const {frame,format,original}=face.design(f,k);
    const card=Object.freeze({card_id:'c',owner_id:'o',frame_key:frame,art_style_key:format,
      minted_at:original?'2026-12-21T19:03:59Z':'2026-12-21T19:04:00Z',
      rarity_tier:'lendaria_reversa',float_score:0.000127,serial_number:349});
    const el=face.print(h,face.get(44),{frame,original,meta:{format,position:'28% 61%',src:'test'}});
    assert.equal(face.issuedIndex(card),f);
    assert.equal(face.visualModel(card),original?'legacy':'herbario');
    assert.equal(el.props['data-model'],face.visualModel(card));
    assert.equal(el.props.className.split(' ').includes('eq-herbario'),f===0);
    assert.equal(el.props['data-frame'],frame);
    assert.equal(el.props['data-style'],format);
    const photo=el.children.find(c=>c?.props?.className==='eq-photo');
    assert.equal(photo.props.style?.['--focus-x'],k%2?'28%':undefined);
    assert.equal(photo.props.style?.['--focus-y'],k%2?'61%':undefined);
  }
});
