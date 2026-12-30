'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const ctx={React:{createElement:(tag,props,...children)=>({tag,props,children})}};
const source=read('emae/enciclopedia-ra04.js');
vm.runInNewContext(source,ctx);
const api=ctx.EmaeRC03;
const catalog=JSON.parse(source.split('const records = ')[1].split(';\n  function get(')[0]);
const rows=Object.entries(catalog).map(([id,data])=>Object.freeze({species_id:id,scientific_name:data.name}));
test('RC03 · Fichas bilíngues, referências públicas e identificação por nome e ID',()=>{
  assert.equal(rows.length,55);
  for(const row of rows){
    const data=catalog[row.species_id];
    assert.equal(api.Panel({row:{...row,species_id:'unknown'}}),null);
    for(const en of [false,true]){
      const body=JSON.stringify(api.Panel({row,en}));
      const note=en?data.en:data.pt;
      assert.ok(note&&body.includes(note));
      assert.ok(!JSON.stringify(api.Panel({row:{...row,scientific_name:'unknown'},en})).includes(note));
      assert.ok(data.refs.length);
      for(const [label,url] of data.refs){
        const address=new URL(url);
        assert.ok(label&&address.protocol==='https:'&&!address.username&&!address.password);
        assert.ok(body.includes(url));
      }
    }
    for(const name of [data.alias,data.display,data.popular].filter(Boolean))assert.ok(api.terms(row).includes(name));
  }
});
test('RC03 · Tapiti e punaré conservam o nome da coleção apenas como identificação histórica na ficha',()=>{
  assert.deepEqual(rows.filter(api.held).map(r=>r.scientific_name).sort(),['Sylvilagus brasiliensis','Thrichomys inermis']);
  for(const row of rows.filter(api.held)){
    assert.equal(api.scientific(row,false),'Identificação em revisão');
    assert.equal(api.scientific(row,true),'Identification under review');
    const panel=JSON.stringify(api.Panel({row,en:false}));
    assert.ok(panel.includes('Nome histórico da carta')&&panel.includes(row.scientific_name));
    assert.equal(api.held({...row,scientific_name:''}),true);
  }
});
test('RC03 · As combinações do CBRO não substituem os nomes de origem',()=>{
  for(const [name,display] of [['Anas platalea','Spatula platalea'],['Anas versicolor','Spatula versicolor'],['Buteogallus urubitinga','Urubitinga urubitinga']]){
    const row=rows.find(r=>r.scientific_name===name);
    assert.equal(api.scientific(row,false),display);
    assert.equal(row.scientific_name,name);
    assert.ok(api.terms(row).includes(display));
  }
});
test('RC03 · Registros regionais são explícitos nos dois idiomas',()=>{
  for(const [name,pt,en] of [
    ['Chrysocyon brachyurus','Mata Atlântica','Atlantic Forest'],
    ['Nasua nasua','Caatinga','Caatinga'],
    ['Ramphastos toco','Mata Atlântica','Atlantic Forest'],
    ['Rhea americana','Mata Atlântica','Atlantic Forest'],
    ['Didelphis marsupialis','quadro de biomas','biome table']
  ]){
    const data=Object.values(catalog).find(r=>r.name===name);
    assert.ok(data.pt.includes(pt)&&data.en.includes(en),name);
  }
  const tapeti=Object.values(catalog).find(r=>r.name==='Sylvilagus brasiliensis');
  assert.ok(tapeti.pt.includes('Lepus europaeus')&&tapeti.en.includes('Lepus europaeus'));
  assert.ok(tapeti.scope.every(s=>s.includes('S. brasiliensis')));
  assert.equal(tapeti.scope.length,2);
});
test('RC03 · Aviso na galeria e no ampliador preserva o crédito e a foto bloqueada',()=>{
  const ui={React:{...ctx.React,useState:()=>[null,()=>{}],useRef:()=>({}),useLayoutEffect:()=>{}}};
  vm.runInNewContext(source,ui);
  for(const row of [...rows.filter(api.held),rows[0]])for(const en of [true,false]){
    const warning=en?'Identification under review':'Identificação em revisão';
    const item={src:'sample.jpg',credit:'Crédito de teste',id:1};
    const props={en,row:{...row,common_name:'Nome de teste',photos:[item]},portfolio:{}};
    ui.EmaePortfolio={Entry:()=>null};
    const detail=ui.EmaeEnciclopedia.Detail(props);
    const gallery=detail.children[0].tag;
    const visible=gallery(props);
    const button=visible.children.find(c=>c?.tag==='figure').children[0];
    assert.equal(button.props['aria-label'].includes(warning),api.held(row));
    const viewer=visible.children.find(c=>c?.tag===ui.EmaePortfolio.Entry).props.Viewer;
    const dialog=viewer({...props,item});
    assert.equal(dialog.props['aria-label'].includes(warning),api.held(row));
    const caption=dialog.children[1].children[1];
    assert.equal(caption.children[0].children[0].includes(warning),api.held(row));
    const credit=caption.children[1];
    assert.equal(credit.tag(credit.props).children[0],item.credit);
    const locked=gallery({...props,row:{...row,photos:[{src:null}]}});
    assert.ok(JSON.stringify(locked).includes('ex-locked'));
    assert.ok(!JSON.stringify(locked).includes(item.credit));
  }
});
