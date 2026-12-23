const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),app=read('app.min.js'),shop=read('shop-and-album.js');
const slice=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i+1);assert.ok(i>=0&&j>i);return app.slice(i,j)};
let selected=null;
const ctx={React:{Fragment:'fragment',createElement:(type,props,...children)=>({type,props,children}),useState:()=>[selected,id=>{selected=id}]},PackCardIdentity:()=>null,CardModal:()=>null};
vm.runInNewContext(slice('function packRewardStats(','function PackRewardLabel(')+slice('function packAdditionalCards(','function PackReveal('),ctx);
const cards=[{card_id:'a',species_id:'s',common_name:'Animal',serial_number:101},{card_id:'b',species_id:'s',common_name:'Animal',serial_number:102},{card_id:'c',species_id:'s',common_name:'Animal',serial_number:103}];
const summary={discoveries:['a'],discoveriesKnown:true};
const all=(node,type)=>Array.isArray(node)?node.flatMap(x=>all(x,type)):node&&typeof node==='object'?[...(node.type===type?[node]:[]),...all(node.children,type)]:[];
test('additional specimens preserve exact card identity and exclude repeats of the same card id',()=>{
 const rows=ctx.packAdditionalCards([...cards,cards[1]],summary);
 assert.equal(rows.length,2);assert.equal(rows[0],cards[1]);assert.equal(rows[1],cards[2]);
 assert.equal(ctx.packAdditionalCards(cards,{...summary,discoveriesKnown:false}).length,0);
 assert.equal(ctx.packAdditionalCards(cards,{discoveries:['a','b','c']}).length,0);
});
test('selecting an exemplar opens the existing modal in read-only mode for its exact card',()=>{
 selected=null;const props={cards,summary,lang:'en',onNavigate:()=>{}};
 const buttons=all(ctx.PackAdditionalGuide(props),'button');
 buttons.find(b=>b.props['aria-label']==='View specimen Animal #103').props.onClick();
 const modal=all(ctx.PackAdditionalGuide(props),ctx.CardModal)[0];assert.equal(modal.props.c,cards[2]);assert.equal(modal.props.manage,false);assert.equal(modal.props.onRelease,undefined);assert.equal(modal.props.onPaste,undefined);
 modal.props.onClose();assert.equal(selected,null);
});
test('pack decisions never open a market, even with legacy flags',()=>{
 const destinations=[],props={cards,summary,lang:'en',onNavigate:v=>destinations.push(v)};
 const buttons=all(ctx.PackAdditionalGuide(props),'button');assert.ok(!buttons.some(b=>b.children[0]==='Browse market'||b.children[0]==='Browse trades'));
 const enabled=all(ctx.PackAdditionalGuide({...props,showMarket:true}),'button');
 assert.ok(!enabled.some(b=>b.children[0]==='Browse market'||b.children[0]==='Browse trades'));
 for(const label of ['Prepare a match','Compare in collection'])enabled.find(b=>b.children[0]===label).props.onClick();
 assert.deepEqual(destinations,['jogar','colecao']);
});
test('collection source closes its reveal instead of navigating to the current page',()=>{
 let closed=0;const b=all(ctx.PackAdditionalGuide({cards,summary,lang:'pt',fromCollection:true,onClose:()=>closed++,onNavigate:()=>{throw Error('unexpected navigation')}}),'button').find(b=>b.children[0]==='Comparar na coleção');
 b.props.onClick();assert.equal(closed,1);
});
test('no guide for unknown discoveries or all new species, no mutation added to the guide',()=>{
 assert.equal(ctx.PackAdditionalGuide({cards,summary:{discoveries:[],discoveriesKnown:false},lang:'pt'}),null);
 assert.equal(ctx.PackAdditionalGuide({cards,summary:{discoveries:['a','b','c']},lang:'pt'}),null);
 assert.doesNotMatch(slice('function PackAdditionalGuide(','function PackReveal('),/db\.|\.rpc\(|localStorage|onRelease|onPaste/);
 assert.match(app,/fromCollection:true,goTrail,onOpenDiary,onClose:/);
 assert.match(app,/allowBuy:F&&V,showShopOptions:F,lang:t/);
 assert.match(shop,/h\(PackReveal,\{lang,coins,onNavigate,userId,target,goTrail,/);
 new vm.Script(app);new vm.Script(shop);
});

test('no coin market or trading in the player client',()=>{
 assert.doesNotMatch(app+shop,/TradesTab|TradeSides|forTrade|onToggleTrade|for_trade|app_\w*trade|app_player_binder|v_trade_offers_detail|['"]trocas['"]/i);
 assert.doesNotMatch(app+shop,/MarketTab|app_buy_listing|app_list_card|app_cancel_listing|batchList|v_market_active|market_listings|app_price_history|app_price_species/);
});
