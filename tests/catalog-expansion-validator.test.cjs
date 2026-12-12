const test=require("node:test"),assert=require("node:assert/strict");
const {validateCatalog,ALPHA}=require("../scripts/validate-catalog-expansion.cjs");
const habitat=require("../data/habitat-catalog-pilot.json"),snapshot=require("../data/encounter-simulation-snapshot.json");
const copy=x=>JSON.parse(JSON.stringify(x));
const errors=(h,s)=>validateCatalog(h,s).errors.map(e=>e.code);
test("current catalog passes deployed policy with full dynamic coverage",()=>{const r=validateCatalog(habitat,snapshot);assert.ok(r.ok,JSON.stringify(r.errors));assert.equal(ALPHA,.125);assert.equal(r.metrics.coverage,snapshot.species.filter(s=>s.approved_photo).length);assert.ok(r.metrics.worstTimeRatio<=1/.875+1e-9);assert.ok(r.metrics.rarityDrift<1e-9);assert.equal(r.metrics.trails.length,7)});
test("duplicate identifiers and accepted scientific names are rejected",()=>{const h=copy(habitat),s=copy(snapshot);h.species.push(copy(h.species[0]));s.species.push(copy(s.species[0]));assert.ok(errors(h,s).includes("DUPLICATE_HABITAT_ID"));assert.ok(errors(h,s).includes("DUPLICATE_SNAPSHOT_ID"));h.species.pop();s.species.pop();h.species[1].scientific_name=h.species[0].scientific_name;delete h.species[1].accepted_scientific_name;assert.ok(errors(h,s).includes("DUPLICATE_TAXON"))});
test("invalid evidence, habitats, weights, photo status and biome links fail",()=>{const h=copy(habitat),s=copy(snapshot);h.species[0].evidence[0].url="javascript:alert(1)";h.species[0].habitats=["not_a_habitat"];s.species[0].weight=0;s.species[0].approved_photo="true";s.species[0].biomes=["unknown"];for(const code of ["INVALID_EVIDENCE","INVALID_HABITATS","INVALID_WEIGHT","INVALID_PHOTO_STATUS","INVALID_BIOMES"])assert.ok(errors(h,s).includes(code),code)});
test("approved species requires a matching review, but pending photos can be staged",()=>{const h=copy(habitat),s=copy(snapshot),id=s.species[0].species_id;h.species=h.species.filter(x=>x.species_id!==id);assert.ok(errors(h,s).includes("MISSING_REVIEW"));s.species[0].approved_photo=false;const r=validateCatalog(h,s);assert.ok(r.ok,JSON.stringify(r.errors));assert.ok(r.warnings.some(w=>w.code==="PENDING_REVIEW"&&w.id===id));assert.ok(r.warnings.some(w=>w.code==="NO_APPROVED_PHOTO"))});
test("unreachable approved species and empty trails are detected",()=>{const h=copy(habitat),s=copy(snapshot);s.species[0].biomes=[];s.species[0].primary_biome="unknown";assert.ok(errors(h,s).includes("UNREACHABLE"));for(const row of s.species){row.biomes=row.biomes.filter(b=>b!=="Caatinga");if(row.primary_biome.toLowerCase()==="caatinga")row.primary_biome="unknown"}assert.ok(errors(h,s).includes("EMPTY_TRAIL"))});
test("holds and provisional reviews are warnings, not exclusion from baseline",()=>{const h=copy(habitat),s=copy(snapshot);const id=s.species[0].species_id,row=h.species.find(x=>x.species_id===id);row.review_status="provisional";const r=validateCatalog(h,s);assert.ok(r.ok);assert.ok(r.warnings.some(w=>w.code==="PROVISIONAL_REVIEW"&&w.id===id));assert.equal(r.metrics.coverage,s.species.filter(x=>x.approved_photo).length)});
function expanded(n,sparse){
 const h=copy(habitat),s=copy(snapshot);const templates=s.species.filter(x=>x.approved_photo),index=new Map(h.species.map(x=>[x.species_id,x]));
 for(let i=s.species.length;i<n;i++){
  const base=templates[i%templates.length],original=index.get(base.species_id),id="ffffffff-0000-4000-8000-"+i.toString(16).padStart(12,"0"),name="Synthetic fixture "+i;
  const hr={...copy(original),species_id:id,common_name:name,scientific_name:"Fixture taxon "+i,review_status:sparse?"provisional":"literature_reviewed",review_flags:[]};
  delete hr.followup_review;delete hr.accepted_scientific_name;
  h.species.push(hr);s.species.push({...copy(base),species_id:id,common_name:name});
 }
 return {h,s};
}
for(const n of [100,500,1000])for(const sparse of [false,true])test("synthetic "+n+" species, "+(sparse?"sparse":"broad")+" review",()=>{const {h,s}=expanded(n,sparse),r=validateCatalog(h,s);assert.ok(r.ok,JSON.stringify(r.errors));assert.equal(r.metrics.coverage,n);assert.ok(r.metrics.worstTimeRatio<=1/.875+1e-9);assert.ok(r.metrics.rarityDrift<1e-9);if(sparse&&n===1000)assert.ok(r.warnings.some(w=>w.code==="BONUS_CONCENTRATION"))});
test("validator rejects empty or malformed input",()=>{assert.equal(validateCatalog(null,null).ok,false);const h=copy(habitat),s=copy(snapshot);s.species=[];assert.ok(errors(h,s).includes("EMPTY_APPROVED_POOL"))});
