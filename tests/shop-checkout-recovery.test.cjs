const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','shop-and-album.js'),'utf8');
const a=src.indexOf('function shopOrderKey('),b=src.indexOf('function PackShop(',a);
assert.ok(a>=0&&b>a);new vm.Script(src);
const ctx={};vm.runInNewContext(src.slice(a,b),ctx);
const user='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222',id='33333333-3333-4333-8333-333333333333',product='44444444-4444-4444-8444-444444444444',newId='55555555-5555-4555-8555-555555555555';
const order={p_request:id,p_product:product,p_version:'v1',p_price:100,p_quantity:2,p_free:false};
const clone=x=>JSON.parse(JSON.stringify(x));
const store=()=>{const values=new Map();return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k),values}};
test('durable request retains exact checkout parameters across reload and account switch',()=>{
 const s=store();ctx.shopSaveOrder(s,user,{...order,token:'never-save'});
 assert.deepEqual(clone(ctx.shopReadOrder(s,user)),order);
 assert.equal(ctx.shopReadOrder(s,other),null);
 assert.ok(![...s.values.values()][0].includes('token'));
 ctx.shopSaveOrder(s,other,{...order,p_request:newId});
 ctx.shopClearOrder(s,user,id);
 assert.equal(ctx.shopReadOrder(s,user),null);
 assert.equal(ctx.shopReadOrder(s,other).p_request,newId);
});
test('a stale tab cannot replace or clear a newer order',()=>{
 const s=store();ctx.shopSaveOrder(s,user,order);
 assert.throws(()=>ctx.shopSaveOrder(s,user,{...order,p_request:newId}),/shop_order_changed/);
 ctx.shopSaveOrder(s,user,{...order,p_request:newId},id);
 assert.equal(ctx.shopClearOrder(s,user,id).p_request,newId);
 assert.equal(ctx.shopClearOrder(s,user,newId),null);
});
test('malformed or unavailable persistent storage fails closed',()=>{
 const s=store();s.setItem(ctx.shopOrderKey(user),'{');
 assert.throws(()=>ctx.shopReadOrder(s,user),/shop_order_invalid/);
 assert.throws(()=>ctx.shopSaveOrder(s,user,order),/shop_order_invalid/);
 const blocked=store();blocked.setItem=()=>{throw Error('storage blocked')};
 assert.throws(()=>ctx.shopSaveOrder(blocked,user,order),/storage blocked/);
 assert.equal(ctx.shopReadOrder(blocked,user),null);
 assert.throws(()=>ctx.shopValidateOrder({...order,p_quantity:0}),/shop_order_invalid/);
 assert.throws(()=>ctx.shopValidateOrder({...order,p_free:true}),/shop_order_invalid/);
});
test('receipt must contain the same exact unique owned cards, returned in receipt order',()=>{
 const one={card_id:id,owner_id:user},two={card_id:newId,owner_id:user};
 assert.deepEqual(clone(ctx.shopReceiptCards([id,newId],[two,one],user)),[one,two]);
 for(const cards of [[one],[one,one],[one,{...two,owner_id:other}],[one,{...two,card_id:product}]])assert.throws(()=>ctx.shopReceiptCards([id,newId],cards,user),/shop_receipt_incomplete/);
 assert.throws(()=>ctx.shopReceiptCards([id,id],[one,one],user),/shop_receipt_incomplete/);
});
