/* Offline release gate. Checks metadata and the deployed 87.5/12.5 model.
   A passing result is NOT scientific verification, photo-rights verification or a deployment. */
const {routes,distribution,evaluate}=require("./simulate-habitat-encounters.cjs");
const ALPHA=.125,EPS=1e-9,MAX_TIME_RATIO=1.18,BOOST_WARNING=2;
const weights=new Set([1,.6,.35,.2,.1]);
const biomes=new Set(Object.values(routes).map(r=>r.biome));
const statuses=new Set(["literature_reviewed","provisional"]);
const followups=new Set(["confirmed_restriction","conservative_hold","alias_confirmed","seasonality_confirmed","conflicting_evidence","provisional_hold","confirmed_local_record","confirmed_taxonomic_revision","native_introduced_confirmed"]);
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const nonempty=x=>typeof x==="string"&&x.trim().length>0;
const date=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const url=x=>{try{return typeof x==="string"&&["https:","http:"].includes(new URL(x).protocol)}catch{return false}};
const taxon=x=>x.trim().replace(/\s+/g," ").toLowerCase();
function validateCatalog(habitat,snapshot){
 const errors=[],warnings=[],err=(code,id,detail)=>errors.push({code,id,detail}),warn=(code,id,detail)=>warnings.push({code,id,detail});
 const result=metrics=>({ok:errors.length===0,policy:{alpha:ALPHA,probabilityFloor:1-ALPHA,maxTimeRatio:MAX_TIME_RATIO,boostWarning:BOOST_WARNING},errors,warnings,metrics});
 if(!habitat||habitat.schema_version!==3||!habitat.habitat_types||typeof habitat.habitat_types!=="object"||!Array.isArray(habitat.species)||!Array.isArray(snapshot?.species)){
  err("INVALID_SCHEMA",null,"Expected habitat schema v3 and snapshot species arrays");return result(null);
 }
 const hs=new Map(),ss=new Map(),names=new Map();
 const types=new Set(Object.keys(habitat.habitat_types));
 for(const r of Object.values(routes))for(const h of r.habitats)if(!types.has(h))err("UNKNOWN_ROUTE_HABITAT",h,"Used by simulator");
 for(const h of habitat.species){
  if(!h||typeof h.species_id!=="string"||!uuid.test(h.species_id)||h.species_id!==h.species_id.toLowerCase()){err("INVALID_ID",null,"Expected canonical lowercase UUID");continue}
  const id=h.species_id;
  if(hs.has(id)){err("DUPLICATE_HABITAT_ID",id,"Duplicate species id");continue}hs.set(id,h);
  if(!nonempty(h.common_name)||!nonempty(h.scientific_name))err("INVALID_NAME",id,"Missing common or scientific name");
  else{
   const name=nonempty(h.accepted_scientific_name)?h.accepted_scientific_name:h.scientific_name,k=taxon(name);
   if(names.has(k))err("DUPLICATE_TAXON",id,"Same accepted scientific name as "+names.get(k));else names.set(k,id);
  }
  if(!statuses.has(h.review_status))err("INVALID_REVIEW",id,"Unknown review status");
  if(!Array.isArray(h.habitats)||!h.habitats.length||h.habitats.some(x=>!types.has(x))||new Set(h.habitats).size!==h.habitats.length)err("INVALID_HABITATS",id,"Missing, unknown or duplicate habitat");
  if(!Array.isArray(h.evidence)||!h.evidence.length||h.evidence.some(e=>!e||!url(e.url)||!date(e.accessed)||!nonempty(e.note)||!nonempty(e.scope)))err("INVALID_EVIDENCE",id,"Require source URL, date, note and scope");
  if(!Array.isArray(h.review_flags))err("INVALID_FLAGS",id,"Expected review flags array");
  if(typeof h.encounter_eligible!=="boolean")err("INVALID_ELIGIBILITY_METADATA",id,"Expected boolean; metadata does not control runtime eligibility");
  if(h.review_status==="provisional")warn("PROVISIONAL_REVIEW",id,"Requires human ecological review; no bonus");
  const f=h.followup_review;
  if(f!=null){
   if(!followups.has(f.status)||!date(f.date)||!nonempty(f.conclusion)||!Array.isArray(f.sources)||!f.sources.length||f.sources.some(x=>!url(x))||(f.hold_biomes!==undefined&&(!Array.isArray(f.hold_biomes)||f.hold_biomes.some(x=>!biomes.has(x)))))err("INVALID_FOLLOWUP",id,"Invalid review or restricted biomes");
   if(f.status!=="alias_confirmed")warn("FOLLOWUP_REVIEW",id,"Excluded from bonus by current conservative model: "+f.status);
  }
  if(h.accepted_scientific_name!==undefined&&(!nonempty(h.accepted_scientific_name)||f?.status!=="alias_confirmed"))err("INVALID_ALIAS",id,"Accepted name requires confirmed alias");
 }
 for(const s of snapshot.species){
  if(!s||typeof s.species_id!=="string"||!uuid.test(s.species_id)||s.species_id!==s.species_id.toLowerCase()){err("INVALID_SNAPSHOT_ID",null,"Expected canonical lowercase UUID");continue}
  const id=s.species_id;
  if(ss.has(id)){err("DUPLICATE_SNAPSHOT_ID",id,"Duplicate species id");continue}ss.set(id,s);
  if(!weights.has(s.weight))err("INVALID_WEIGHT",id,"Not a configured conservation weight");
  if(typeof s.approved_photo!=="boolean")err("INVALID_PHOTO_STATUS",id,"Expected boolean");
  if(!Array.isArray(s.biomes)||s.biomes.some(x=>!biomes.has(x))||new Set(s.biomes).size!==s.biomes.length||!nonempty(s.primary_biome))err("INVALID_BIOMES",id,"Require canonical biome links and nonempty legacy primary biome");
  if(!nonempty(s.common_name))err("INVALID_SNAPSHOT_NAME",id,"Missing name");
  if(!hs.has(id)){if(s.approved_photo)err("MISSING_REVIEW",id,"Approved species lacks habitat record");else warn("PENDING_REVIEW",id,"Not currently eligible");}
  else if(s.common_name!==hs.get(id).common_name)err("NAME_MISMATCH",id,"Catalog and snapshot names differ");
  if(s.approved_photo===false)warn("NO_APPROVED_PHOTO",id,"Not accessible until photo approval");
 }
 for(const id of hs.keys())if(!ss.has(id))warn("CATALOG_ONLY",id,"Not present in encounter snapshot");
 if(errors.length)return result(null);
 const approved=snapshot.species.filter(s=>s.approved_photo),catalog=hs;
 if(!approved.length){err("EMPTY_APPROVED_POOL",null,"No approved species");return result(null);}
 const model=evaluate(snapshot.species,habitat.species,ALPHA,"within_weight");
 const reachable=new Set(model.goals.map(g=>g.id));
 for(const s of approved)if(!reachable.has(s.species_id))err("UNREACHABLE",s.species_id,"Approved species cannot be selected on any current trail");
 for(const r of model.details){
  if(!r.pool){err("EMPTY_TRAIL",r.id,"No approved species on trail");continue}
  if(Math.abs(r.normalized-1)>EPS||r.rarityDrift>EPS)err("PROBABILITY_MASS",r.id,"Probability or rarity group drift");
  if(r.minRatio<1-ALPHA-EPS)err("PROBABILITY_FLOOR",r.id,"Individual probability floor violated");
  if(r.pilot+EPS<r.baseline)err("COMPATIBILITY_REGRESSION",r.id,"Reduced ecological compatibility");
  if(r.maxRatio>BOOST_WARNING+EPS)warn("BONUS_CONCENTRATION",r.id,"A species has more than "+BOOST_WARNING+"x its baseline selection probability");
  const zero=distribution(snapshot.species,routes[r.id],catalog,0);
  if(zero.some(s=>Math.abs(s.p-s.base)>EPS))err("ZERO_INFLUENCE_DRIFT",r.id,"Original distribution not reproduced");
 }
 if(!Number.isFinite(model.worstTimeRatio)||model.worstTimeRatio>MAX_TIME_RATIO+EPS)err("EXPECTED_TIME",null,"Worst modeled time increase above 18%");
 return result({approved:approved.length,coverage:model.coverage,reviewed:habitat.species.filter(h=>h.review_status==="literature_reviewed").length,provisional:habitat.species.filter(h=>h.review_status==="provisional").length,worstTimeRatio:model.worstTimeRatio,maxBoost:model.maxRatio,rarityDrift:model.maxRarityDrift,trails:model.details.map(r=>({...r,minRatio:Number.isFinite(r.minRatio)?r.minRatio:null,maxRatio:Number.isFinite(r.maxRatio)?r.maxRatio:null}))});
}
module.exports={validateCatalog,ALPHA};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path"),read=p=>JSON.parse(fs.readFileSync(p,"utf8"));
 try{
  const args=process.argv.slice(2);
  if(args.length!==0&&args.length!==2)throw Error("Usage: node scripts/validate-catalog-expansion.cjs [habitat.json snapshot.json]");
  const report=validateCatalog(read(args[0]||path.join(__dirname,"../data/habitat-catalog-pilot.json")),read(args[1]||path.join(__dirname,"../data/encounter-simulation-snapshot.json")));
  console.log(JSON.stringify(report,null,2));if(!report.ok)process.exitCode=1;
 }catch(e){console.error(e.message);process.exitCode=1}
}
