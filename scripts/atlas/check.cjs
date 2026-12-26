'use strict';
// Run inside the full launcher fixture. No account and no live API.
const assert=require('node:assert/strict');
module.exports=async function atlas(page,game){
  const f=page.frames().find(x=>x.parentFrame()===page.mainFrame());
  const el=s=>game.locator(s),click=s=>el(s).click();
  const pick=name=>el('.tl-pin').filter({hasText:name}).click();
  const route=()=>f.evaluate(()=>[biomes[bio],trail,mode,session===null]);
  const sizes=[[320,520],[390,844],[568,320],[667,375],[844,390],[768,1024],[1280,820]];
  async function fit(){
    const errors=await el('#modal').evaluate(dialog=>{
      const errors=[],all=Array.from(dialog.querySelectorAll('button')).filter(b=>b.offsetHeight);
      if(dialog.scrollWidth>dialog.clientWidth+1||dialog.scrollHeight>dialog.clientHeight+1)errors.push('overflow');
      all.forEach((button,i)=>{
        const a=button.getBoundingClientRect();
        if(a.height<43.8||a.width<43.8||a.left<0||a.top<0||a.bottom>innerHeight+1||a.right>innerWidth+1)
          errors.push('bounds '+button.textContent);
        for(const other of all.slice(i+1)){
          const b=other.getBoundingClientRect();
          if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>.5&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>.5)
            errors.push('overlap '+button.textContent+' / '+other.textContent);
        }
      });
      return errors;
    });
    assert.deepEqual(errors,[]);
  }
  const initial=await route();
  assert.equal(await el('#biomes button').count(),0);
  await click('#allTrails');
  await fit();
  assert.equal(await el('[data-region]').count(),6);
  await click('.tl-brazil');
  assert.equal(await el('.tl-pin').count(),6);
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height});
    await pick('Pantanal');await fit();
    await click('[data-route=forest]');await fit();
    await pick('Mata Atlântica');await fit();
  }
  await page.setViewportSize({width:390,height:844});
  await click('#close');assert.deepEqual(await route(),initial);
  await click('#allTrails');
  await click('.tl-brazil');
  const catalog=await f.evaluate(()=>routes.map(r=>[r.id,r.biome,trailNames[r.id]]));
  assert.equal(catalog.length,7);
  for(const [id,name,label] of catalog){
    await pick(name);
    if(name==='Pantanal')await click('[data-route='+id+']');
    await click('.tl-ready');
    assert.deepEqual(await route(),[name,id,'camp',true]);
    assert.equal(await el('.boletim b').first().textContent(),label);
    await click('#close');await click('#allTrails');
    assert.equal(await el('.tl-pin[aria-pressed=true]').textContent(),name);
  }
  await pick('Pantanal');await click('[data-route=river]');await click('.tl-apply');
  assert.deepEqual(await route(),initial);
  await click('#begin');await click('#v5-more summary');await click('#tenda');await click('#v5-config summary');await el('#terrenoLivre').waitFor();
  await click('#mapaMochila');await pick('Cerrado');await click('.tl-ready');
  assert.deepEqual(await route(),['Cerrado','savanna','camp',true]);
  assert.ok(await el('#tenda').isChecked());assert.match(await el('#terrenoLivre').textContent(),/cada saída livre/);
  await click('#mapaMochila');await pick('Pantanal');await click('[data-route=river]');
  await click('.tl-ready');await click('#close');assert.deepEqual(await route(),initial);
  await click('#allTrails');await click('.tl-back');await el('.tl-brazil').press('Enter');
  await el('.tl-pin').first().waitFor();await pick('Pampa');
  await click('#p-abrir');await el('#p-mapa').waitFor();
  assert.equal(await el('#p-trilha').textContent(),'Campos do sul');
  assert.deepEqual(await route(),initial);
  await click('#close');
  assert.deepEqual(await page.evaluate(()=>window.calls.filter(([n,op])=>n==='app_trilhas_wallet'&&op!=='status')),[]);
  console.log('PASS Atlas, seven routes, small screens and rotation, backpack, return, no wallet writes');
};
