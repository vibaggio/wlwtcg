const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const src=require('node:fs').readFileSync(require.resolve('../app.min.js'),'utf8');
const read=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const {badge,label}=vm.runInNewContext('const '+read('IUCN_BADGE=','function conservLabel')+read('function attrUnitLabel','function AttrIcon')+';({badge:iucnBadge,label:attrUnitLabel})');
test('Longevidade só traduz anos declarados e conserva unidades e ausências',()=>{
 for(const en of [true,false]){
  for(const years of ['anos','yr','years'])assert.equal(label('lifespan',years,en),en?'yr':'anos');
  for(const unit of ['meses','months','dias'])assert.equal(label('lifespan',unit,en),unit);
  for(const blank of [null,undefined,'','  '])assert.equal(label('lifespan',blank,en),'');
  assert.equal(label('length','cm',en),'cm');
 }
});
test('Conservação usa apenas siglas conhecidas',()=>{
 assert.equal(badge(' Em perigo ').code,'EN');
 assert.equal(badge('lc').code,'LC');
 for(const unknown of ['Revisão local','__proto__','constructor','',null])assert.equal(badge(unknown),null);
});
