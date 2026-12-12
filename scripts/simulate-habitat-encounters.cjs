/* Offline only. Never loaded by index.html; no database or network calls. */
const routes={
 river:{biome:"Pantanal",habitats:["freshwater_margin","freshwater_open","wetland"],minutes:15,base:40},
 forest:{biome:"Pantanal",habitats:["forest","forest_edge","gallery_forest"],minutes:30,base:45},
 canopy:{biome:"Amazônia",habitats:["forest"],minutes:30,base:45},
 atlantic:{biome:"Mata Atlântica",habitats:["forest","forest_edge"],minutes:15,base:40},
 savanna:{biome:"Cerrado",habitats:["wetland","wet_grassland","freshwater_margin"],minutes:15,base:40},
 scrub:{biome:"Caatinga",habitats:["shrubland","rocky_outcrop"],minutes:30,base:45},
 grassland:{biome:"Pampa",habitats:["open_grassland","wet_grassland"],minutes:15,base:40}
};
function compatible(s,r,catalog){
 const h=catalog.get(s.species_id),f=h?.followup_review;
 return h?.review_status==="literature_reviewed"&&(!f||f.status==="alias_confirmed")&&!(f?.hold_biomes||[]).includes(r.biome)&&h.habitats.some(x=>r.habitats.includes(x));
}
function distribution(species,r,catalog,alpha=0,mode="within_weight"){
 if(!Number.isFinite(alpha)||alpha<0||alpha>1||!["within_weight","global"].includes(mode))throw Error("Invalid simulation parameters");
 const pool=species.filter(s=>s.approved_photo&&(s.biomes.some(b=>b.toLowerCase()===r.biome.toLowerCase())||s.primary_biome?.toLowerCase()===r.biome.toLowerCase()));
 if(pool.some(s=>!Number.isFinite(s.weight)||s.weight<=0)||new Set(pool.map(s=>s.species_id)).size!==pool.length)throw Error("Invalid catalog weights or IDs");
 const total=pool.reduce((a,s)=>a+s.weight,0);
 const groups=new Map();
 for(const s of pool){const k=mode==="global"?"all":s.weight;const g=groups.get(k)||[];g.push(s);groups.set(k,g)}
 const output=[];
 for(const g of groups.values()){
  const mass=g.reduce((a,s)=>a+s.weight,0)/total, fav=g.filter(s=>compatible(s,r,catalog)),w=g.reduce((a,s)=>a+s.weight,0),fw=fav.reduce((a,s)=>a+s.weight,0);
  for(const s of g){const base=s.weight/total,match=compatible(s,r,catalog),p=fw?mass*((1-alpha)*s.weight/w+(match?alpha*s.weight/fw:0)):base;output.push({id:s.species_id,name:s.common_name,weight:s.weight,match,base,p});}
 }
 return output;
}
function evaluate(species,records,alpha,mode){
 const catalog=new Map(records.map(s=>[s.species_id,s])),best=new Map(),details=[];
 for(const [id,r] of Object.entries(routes)){
  const out=distribution(species,r,catalog,alpha,mode),sum=(rows,k)=>rows.reduce((a,s)=>a+s[k],0),fav=out.filter(s=>s.match),weights=[...new Set(out.map(s=>s.weight))];
  const ratios=out.map(s=>s.p/s.base),rarityDrift=Math.max(0,...weights.map(w=>Math.abs(sum(out.filter(s=>s.weight===w),"p")-sum(out.filter(s=>s.weight===w),"base"))));
  details.push({id,pool:out.length,compatible:fav.length,baseline:sum(fav,"base"),pilot:sum(fav,"p"),minRatio:Math.min(...ratios),maxRatio:Math.max(...ratios),rarityDrift,normalized:sum(out,"p")});
  // Model: best strategy, basic gear, no quiz, weather or lens. Selection times capture chance.
  for(const s of out){const chance=(r.base+5)/100,v=best.get(s.id)||{id:s.id,name:s.name,weight:s.weight,baseAttempt:0,pilotAttempt:0,baseMinutes:Infinity,pilotMinutes:Infinity};v.baseAttempt=Math.max(v.baseAttempt,s.base*chance);v.pilotAttempt=Math.max(v.pilotAttempt,s.p*chance);v.baseMinutes=Math.min(v.baseMinutes,r.minutes/(s.base*chance));v.pilotMinutes=Math.min(v.pilotMinutes,r.minutes/(s.p*chance));best.set(s.id,v);}
 }
 const goals=[...best.values()].map(s=>({...s,attemptRatio:s.baseAttempt/s.pilotAttempt,timeRatio:s.pilotMinutes/s.baseMinutes}));
 return {alpha,mode,details,coverage:goals.length,minRatio:Math.min(...details.map(x=>x.minRatio)),maxRatio:Math.max(...details.map(x=>x.maxRatio)),maxRarityDrift:Math.max(...details.map(x=>x.rarityDrift)),meanGain:details.reduce((a,x)=>a+x.pilot-x.baseline,0)/details.length,worstAttemptRatio:Math.max(...goals.map(s=>s.attemptRatio)),worstTimeRatio:Math.max(...goals.map(s=>s.timeRatio)),rareWorstTimeRatio:Math.max(...goals.filter(s=>s.weight<1).map(s=>s.timeRatio)),slower:goals.filter(s=>s.timeRatio>1.0000001).length,faster:goals.filter(s=>s.timeRatio<0.9999999).length,goals};
}
if(typeof module!=="undefined")module.exports={routes,compatible,distribution,evaluate};
if(typeof require!=="undefined"&&require.main===module){
 const fs=require("node:fs"),path=require("node:path"),read=n=>JSON.parse(fs.readFileSync(path.join(__dirname,"..","data",n),"utf8"));
 const s=read("encounter-simulation-snapshot.json"),d=read("habitat-catalog-pilot.json");
 console.log(JSON.stringify([0,.1,.15,.2,.25].flatMap(a=>["global","within_weight"].map(m=>evaluate(s.species,d.species,a,m))),null,2));
}
