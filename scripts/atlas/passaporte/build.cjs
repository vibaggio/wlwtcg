'use strict';
module.exports=(edit,read)=>{
 const code=read('scripts/atlas/passaporte/campo.js');
 if(/<\/script/i.test(code))throw Error('passaporte');
 edit('<meta name="wl-look"',`<meta name="wl-pass" content="__WL_PASS__">
<style>
#pp{display:grid;gap:10px;text-align:left;padding:8px 2px;max-height:68dvh;overflow:auto}
#pp strong{font-size:18px;color:var(--v5-green)}
#pp small,#pp p{font:15px/1.45 system-ui,sans-serif;margin:0}
#pp .pp-goal{padding:10px;background:var(--v5-card);border:1px solid var(--v5-edge);border-radius:10px}
#modal #pp button{width:100%;white-space:normal;height:auto;min-height:46px;line-height:1.25;padding:10px}
#modal #pp button:disabled{opacity:.72}
#modal #pp-open{font-weight:700;text-align:center;width:100%;min-height:44px;background:var(--v5-card);color:var(--v5-green);border:1px solid var(--v5-edge);border-radius:10px}
</style>
<meta name="wl-look"`);
 edit('const expedicao=(()=>{',code+'\nconst expedicao=(()=>{');
 edit('WLTerrenos.remember(trail,world)','WLTerrenos.remember(trail,world);passaporte.visit(bio)');
 edit("const chances=prever(changeWeather,weather,bio,wet);","const selected=passaporte.available();\n      const chances=prever(changeWeather,weather,biomes.indexOf(passaporte.draw().biome),wet);");
 edit("'<span><small>'+biomes[bio]+'</small><b>'+trailNames[trail]+'</b></span><span>Mapa ›</span></button>'",`'<span><small>'+(selected?.biome||'Destino')+'</small><b>'+(selected?trailNames[selected.id]:'Surpresa')+'</b></span><span>Mapa ›</span></button>'`);
 edit("'<div id=\"v5-advice\"><b>Sugestão",`'<button type="button" id="pp-open">Passaporte · Quiz de campo ›</button>'+
        '<div id="v5-advice"><b>Sugestão`);
 edit("btn('mapaMochila',()=>{remember();",`btn('pp-open',()=>{remember();passaporte.open(()=>restore('pp-open'))});
      btn('mapaMochila',()=>{remember();`);
 edit("const tent=t.checked;\n        const variante=WLTerrenos.next(trail);\n        viagemCampo.abrir(bio,wet,trail,mapa=>{",`const tent=t.checked,dest=passaporte.draw(),destBio=biomes.indexOf(dest.biome);
        const variante=WLTerrenos.next(dest.id);
        viagemCampo.abrir(destBio,wet,dest.id,mapa=>{`);
 edit("kit=gear.findIndex(g=>g.id===primeiro());world=mapa;", "bio=destBio;trail=dest.id;kit=gear.findIndex(g=>g.id===primeiro());world=mapa;");
 edit("if(!route||biomes.indexOf(route.biome)<0)return;\n      dispose();",`if(!route||biomes.indexOf(route.biome)<0)return;
      dispose();
      const idx=biomes.indexOf(route.biome);
      if(!passaporte.known(idx))return passaporte.open(()=>resume?resume():expedicao.abrir(),idx);
      passaporte.pick(route.id);`);
 edit("q('where').textContent=trailNames[chosen];",`q('where').textContent=trailNames[chosen];
        const unlocked=passaporte.known(biomes.indexOf(route.biome));
        q('apply').textContent=unlocked?'Usar na base':'Ver metas';
        q('ready').textContent=unlocked?'Planejar saída':'Passaporte';`);
 edit("const {trilha,bioma}=selecao();\n      closeModal();trail=trilha;",`const {trilha,bioma}=selecao();
      if(!passaporte.known(bioma))return passaporte.open(()=>expedicao.abrir(),bioma);
      passaporte.pick(trilha);
      closeModal();trail=trilha;`);
 edit("world=mapa;start()","world=mapa;const plano=WLMochila.preparar([]);start(null,plano);banco54.iniciar(session,trail,false)");
 edit("const b=anterior?.bio??bio,e=anterior?.epoca??Number(wet),tr=anterior?.rota??trail,",`const selected=anterior?null:passaporte.draw();
  const b=anterior?.bio??biomes.indexOf(selected.biome),e=anterior?.epoca??Number(wet),tr=anterior?.rota??selected.id,`);
 edit("const a=s.ativa,r=rota(trail),p=E.prever", "const a=s.ativa,r=rota(a?.rota||passaporte.draw().id),p=E.prever");
 edit("trailNames[a?.rota||trail]+'</h3><small id=\"o26-tentativas\">'+biomes[a?.bio??bio]", "(a?trailNames[a.rota]:passaporte.available()?trailNames[passaporte.available().id]:'Destino surpresa')+'</h3><small id=\"o26-tentativas\">'+(a?biomes[a.bio]:passaporte.available()?.biome||'Brasil')");
};
