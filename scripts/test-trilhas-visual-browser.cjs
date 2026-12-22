// Run the real player and its sandbox with a simulated session and no external requests.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch(),errors=[];
 try{
  for(const width of [390,1280]){
   const p=await b.newPage({viewport:{width,height:820},hasTouch:width<500});
   p.setDefaultTimeout(15000);
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,180))});
   await p.route('**/*',r=>{
    const u=new URL(r.request().url());
    if(u.origin!=='https://trilhas.test')return r.abort();
    if(u.pathname==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><div id="app"></div>'});
    if(u.pathname==='/trilhas/campo-v6.json')return r.fulfill({path:'trilhas/campo-v6.json',contentType:'application/json'});
    return r.abort();
   });
   await p.goto('https://trilhas.test/');
   for(const path of ['node_modules/react/umd/react.production.min.js','node_modules/react-dom/umd/react-dom.production.min.js','field-sprites.js','trilhas/play.js'])await p.addScriptTag({path});
   await p.addStyleTag({path:'trilhas/play.css'});
   const look=await p.evaluate(()=>{
    const userId='test-profile',client={
     auth:{onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),getUser:async()=>({data:{user:{id:userId}}})},
     rpc:async(name,args)=>{
      if(name==='app_species_expansion')return {data:[]};
      if(name==='app_timed_expedition'&&args.p_action==='status')return {data:{owned:[],active:null,used:0,finished:0,now:'2026-01-01',reset:'2026-01-02'}};
      if(name==='app_trilhas_wallet'&&args.p_action==='status')return {data:{balance:100,paid:[],owned:[],prices:{tripod:1,monopod:2,binoculars:3,capa:4,rec:5,tenda:6,macro:7,tele:8}}};
      throw Error('unexpected request');
     }
    };
    const character=innerWidth<500?{skin:7,hairstyle:'crespo_longo',hair:'cobre',outfit:'jaleco',mao:'camera',shape:'e',stance:'close'}:
       {body:'nb',outfit:'colete',cabeca:'bone',mao:'rede'};
    ReactDOM.createRoot(document.querySelector('#app')).render(React.createElement(WildLensTrilhas,{client,userId,lang:'pt',character}));
    return FieldSprites.trailFrames(character);
   });
   await p.getByRole('button',{name:'Jogar Trilhas'}).click();
   const h=await p.waitForSelector('iframe[title="WildLens Trilhas"]');
   const game=await h.contentFrame();
   await game.waitForFunction(()=>document.getElementById('boot37')?.hidden);
   assert.deepEqual(await game.evaluate(()=>JSON.parse(decodeURIComponent(document.querySelector('meta[name=wl-look]').content))),look);
   const result=await game.evaluate(()=>{
    const rendered=new Set(),ctx=canvas(80,80).getContext('2d');
    function check(){
     const pixels=ctx.getImageData(0,0,80,80).data;
     if(pixels.every(v=>!v))throw Error('blank');
     rendered.add(ctx.canvas.toDataURL());
     ctx.clearRect(0,0,80,80);
    }
    for(const face of ['left','right','up','down']){
     for(const t of [0,1,2,3]){player(ctx,40,40,face,true,false,t/9);check()}
    }
    for(const tent of [false,true]){refugio.desenhar(ctx,40,40,tent,0);check()}
    return [visualDeCampo?.length,rendered.size];
   });
   assert.equal(result[0],3);assert.equal(result[1],14);
   await p.locator('[data-exit]').click();
   await p.locator('[data-confirm]').click();
   await p.locator('iframe').waitFor({state:'detached'});
   await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS Trilhas · both look formats, directions, stride, cover, tent and return at 390 and 1280px');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
