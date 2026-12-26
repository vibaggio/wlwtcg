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
    if(u.pathname==='/trilhas/campo-v11.json')return r.fulfill({path:'trilhas/campo-v11.json',contentType:'application/json'});
    return r.abort();
   });
   await p.goto('https://trilhas.test/');
   for(const path of ['node_modules/react/umd/react.production.min.js','node_modules/react-dom/umd/react-dom.production.min.js','field-sprites.js','trilhas/play.js'])await p.addScriptTag({path});
   await p.addStyleTag({path:'trilhas/play.css'});
   const look=await p.evaluate(()=>{
    const field=[],userId='test-profile',client={
     auth:{onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),getUser:async()=>({data:{user:{id:userId}}})},
     rpc:async(name,args)=>{
      if(name==='app_trilhas_passaporte'){
       const correct=args.p_option===1;
       if(correct&&!field.includes(args.p_question))field.push(args.p_question);
       return {data:{correct,answer:1,rows:Array.from({length:6},(_,i)=>i?
        {photos:[],field:[],quiz:0,open:false}:{photos:['ariranha'],field,quiz:4,open:!!field.length})}};
      }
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
   {
    const click=id=>game.locator('#'+id).click();
    await click('begin');await click('pp-open');await click('pp-b0');
    assert.match(await game.locator('#pp').innerText(),/4\/5/);
    assert.equal(await game.locator('#pp-river').count(),0);
    await click('pp-quiz');await click('pp-0');
    await game.locator('#pp-status').filter({hasText:'Resposta correta'}).waitFor();
    const status=game.locator('#pp-status');
    assert.match(await status.innerText(),/Quiz de campo · 0\/5/);
    await click('pp-back');await click('pp-quiz');await click('pp-1');
    await game.locator('#pp-status').filter({hasText:'Destino liberado'}).waitFor();
    assert.match(await status.innerText(),/Quiz de campo · 1\/5/);
    await click('pp-back');
    assert.match(await game.locator('#pp-quiz').innerText(),/1\/5/);
    assert.match(await game.locator('#pp .pp-goal').nth(1).innerText(),/5\/5/);
    await click('pp-quiz');
    for(let n=2;n<=5;n++){
     await click('pp-1');
     await status.filter({hasText:'Quiz de campo · '+n+'/5'}).waitFor();
     const next=game.getByRole('button',{name:'Próxima pergunta'});
     if(n<5)await next.click();else assert.equal(await next.count(),0);
    }
    await click('pp-back');
    assert.equal(await game.locator('#pp-quiz').count(),0);
    await click('pp-river');
    assert.match(await game.locator('#mapaMochila').innerText(),/Pantanal/i);
    await click('pp-open');await click('pp-random');
    assert.equal(await game.evaluate(()=>passaporte.draw()===passaporte.draw()&&!passaporte.available()),true);
    await click('close');
   }
   // Duas saídas pelo botão real. Uma só decisão por partida, inclusive
   // ao abrir o atlas, encerrar e voltar para o mesmo bioma.
   let last=null;
   for(let i=0;i<2;i++){
    const click=id=>game.locator('#'+id).click();
    await click('begin');await click('partir');
    await game.waitForFunction(()=>mode==='walk'&&!modal.open);
    const current=await game.evaluate(()=>{
     const {geo}=world;
     if(!geo||hero.x!==geo.sx||hero.y!==geo.sy||!world.open(hero.x,hero.y))throw Error('início');
     if(!world.open(geo.bx,geo.by))throw Error('ponte');
     return [geo.kind,geo.side,geo.name,bio];
    });
    if(last){assert.notEqual(current[3],last[3])}
    last=current;
    await click('atlas');await game.locator('#atlasMap').waitFor();
    assert.ok((await game.locator('dialog[open]').textContent()).includes(current[2]));
    await click('goSite');await click('end');await click('leave');await click('home');
    await game.waitForFunction(()=>mode==='camp'&&!modal.open);
   }
   if(width===1280)await game.evaluate(()=>{
    for(const [i,r] of routes.entries())for(let n=0;n<3;n++){
     const wet=(i+n)%2,key=6+12*(i*527+n*521)+n+3*wet+6*(i%2);
     const m=buildForest(biomes.indexOf(r.biome),wet,r.id,key);
     const {sx,sy,bx,by,base,ty,side,half}=m.geo;
     const route=(x,y)=>{
      const point=pathTo(m,{x:sx,y:sy},x,y)[0];
      if(!point||Math.hypot(point[0]-x,point[1]-y)>8)throw Error('acesso '+r.id+' '+key);
     };
     route(base-8,ty+13);route(bx+side*(half+24),by);
     if(m.habitat(sx,sy)!==0||m.map.width!==990||m.map.height!==690)throw Error('base '+r.id);
     if(m.open(bx,by+10)||!m.open(bx,by))throw Error('água '+r.id);
     if(r.id==='grassland'&&new Set(duneSites(m).map(pt=>pt.x+':'+pt.y)).size!==3)throw Error('dunas');
     for(const pt of waypoints(m))route(pt.x,pt.y);
     const ctx=m.map.getContext('2d');
     WLPaisagens.desenhar(ctx,{mundo:m,trilha:r.id,epoca:wet,clima:n,camada:'mapa'});
     m.map.width=1
    }
   });
   // Há um banco de areia junto ao limite da tela no quarto traçado.
   if(width===1280)await game.evaluate(()=>{
    for(const variante of [4,5]){
     const mundo=buildForest(0,0,'river',variante),ctx=mundo.map.getContext('2d');
     const pixels=()=>new Uint32Array(ctx.getImageData(0,0,W,H).data.buffer);
     const antes=pixels();
     WLPaisagens.desenhar(ctx,{mundo,trilha:'river',epoca:0,clima:0,camada:'mapa'});
     if(pixels().some((v,i)=>mundo.road[i]&&v!==antes[i]))throw Error('estrada');
     if(!mundo.open(SX,SY)||!sitesFor(mundo).some(p=>p.x>mundo.banks(mundo.by)[1]+40))throw Error('travessia');
    }
   });
   // Exercita as câmeras reais num encontro controlado, sem registrar uma saída na conta.
   const coverage=await game.evaluate(async()=>{
    if(WLCenasFauna.has('fauna-nao-catalogada'))throw Error('catálogo');
    if(WLCenasFauna.plan('lobo-guara',3,false,'grassland').action==='Comendo lobeira')throw Error('fora da vereda');
    if(WLCenasFauna.plan('lobo-guara',3,false,'savanna').action!=='Comendo lobeira')throw Error('sem lobeira');
    const expected={'tatu-galinha':'Cavando a toca','gamba-de-orelha-branca':'Filhotes no marsúpio',
      'gamba-comum':'Filhotes no marsúpio',jaguatirica:'Arranhando o tronco',ariranha:'Vocalizando'};
    closeModal();
    world=buildForest(bio,wet,trail);start(null,null,7182);
    const ids=[],legacy=[],clipped=[],frames=new Set();
    for(const ordinary of [false,true])for(const sp of species){
     const id=sp.id,custom=WLCenasFauna.has(id);
     if(!custom)legacy.push(id);
     if(custom||ordinary){
      const a=WLCenasFauna.plan(id,0,true,'savanna',ordinary),b=WLCenasFauna.plan(id,30,true,'savanna',ordinary);
      if(a.t!==b.t||a.action!==b.action||a.cue)throw Error('movimento reduzido '+id);
     }
     const zone=sp.h.findIndex(Boolean);
     trail=id==='lobo-guara'?'savanna':routes.find(r=>sp.weights[r.id]>0).id;
     bio=biomes.indexOf(routes.find(r=>r.id===trail).biome);
     const animal={id:ids.length,x:SX,y:SY,zone,sp,group:id==='capivara',fruit:true,sun:true,members:['a','b','c']};
     // Procura um indivíduo de cada tipo sem alterar o código de sorteio.
     while(WLCenasFauna.casual(session.population,animal)!==ordinary){
      if(++animal.id>300)throw Error('sorteio '+id)
     }
     confirmAnimal(session.population,animal,0);
     if(id==='ariranha')animal.callAt=7;
     encounter(sp,zone,animal);
     const q=focus,age=id==='ariranha'?7.32:3.85;
     q.controles.estado.seguir=true;q.controles.estado.fixo=true;
     const box=document.querySelector('.cameraBox');
     if(box.scrollWidth>box.clientWidth+2)clipped.push(id);
     for(const flip of [false,true]){
      q.flip=flip;
      const poses=new Set();
      for(const a of [0,1.5,2.4,3.85,4.6,6.3,8.4]){
       q.controles.estado.zoom=a===4.6?2:1;
       q.phase=-a*sp.speed*.72;
       renderFocus(q.start+a,.06);
       if(q.pausado33||!Number.isFinite(q.dist))throw Error('visor '+id);
       if(!!q.animal.casual!==ordinary)throw Error('encontro '+id);
       if(ordinary&&(q.urgent||q.instanteFlor||q.animal.band||q.animal.group||
          !['Nadando','Pairando','Empoleirado','Em observação'].includes(q.action)))throw Error('cotidiano '+id);
       if(!ordinary&&custom&&a===3.85&&(!q.quality||!WLMomentos.identificar({acao:q.action,visivel:1}).comportamento))throw Error('ação '+id+' '+q.action);
       if(!ordinary&&custom&&q.controles.estado.zoom===1){
        const data=q.frame.getContext('2d').getImageData(60,12,120,110).data;
        let stamp=0;for(let i=0;i<data.length;i+=12)stamp=Math.imul(31,stamp)+data[i]|0;
        poses.add(stamp)
       }
      }
      if(!ordinary&&custom&&poses.size<3)throw Error('poses '+id+' '+poses.size)
     }
     q.start=now()-age;q.phase=-age*sp.speed*.72;
     renderFocus(now(),.1);
     // Simular perda das camadas: só sobra o vento ou o quadro transparente.
     const testarFalha=(id==='furao-pequeno'&&!ordinary)||(id==='gato-maracaja'&&ordinary);
     const antes=session.photos.length,anterior=album[id];
     if(testarFalha){
      weather=ordinary?1:0;
      const ctx=q.frame.getContext('2d');
      ctx.clearRect(0,0,240,132);
      ctx.drawImage=()=>{};
      if(!ordinary){
       // As duas tentativas falham. Nada deve ser gravado até novo disparo.
       const proto=CanvasRenderingContext2D.prototype,draw=proto.drawImage;
       try{
        proto.drawImage=function(...args){
         if(this.canvas.width!==240)return draw.apply(this,args)
        };
        shutter();
       }finally{proto.drawImage=draw}
       if(q.shot||session.photos.length!==antes||album[id]!==anterior||
          !$('signal').textContent.includes('Foto não salva'))throw Error('foto inválida aceita');
      }
     }
     shutter();
     if(session.photos.length!==antes+1)throw Error('contagem '+id);
     if(testarFalha){
      const img=document.querySelector('.captured .photo');
      await img.decode();
      const out=canvas(180,126).getContext('2d');
      out.drawImage(img,0,0);
      const pixels=new Uint32Array(out.getImageData(0,0,180,126).data.buffer);
      if(pixels.some(v=>v>>>24!==255)||new Set(pixels).size<40||img.src!==q.shot.url)
       throw Error('PNG incompleto '+id);
     }
     if(!q.shot?.url.startsWith('data:image/png;')||q.shot.action!==q.action||!q.avaliacaoR20)throw Error('captura '+id+' '+q.action);
     if(ordinary&&(q.shot.members||q.shot.caller))throw Error('grupo '+id);
     if(!ordinary&&expected[id]&&q.shot.action!==expected[id])throw Error('foto '+id);
     if((custom||ordinary)&&!q.avaliacaoR20.itens[4].pontos)throw Error('visibilidade '+id);
     frames.add(q.shot.url);ids.push(id);
     backToTrail();
    }
    return {count:ids.length,legacy,clipped,frames:frames.size};
   });
   assert.equal(coverage.count,110);
   assert.equal(coverage.frames,110);
   assert.equal(coverage.legacy.length,24);
   assert.deepEqual(coverage.clipped,[]);
   console.log('PASS Trilhas · 110 capturas, dois tipos de encontro por espécie em '+width+'px');
   await p.locator('[data-exit]').click();
   await p.locator('[data-confirm]').click();
   await p.locator('iframe').waitFor({state:'detached'});
   await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('PASS Trilhas · both look formats, directions, stride, cover, tent and return at 390 and 1280px');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
