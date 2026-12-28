// Adaptador puro para A1 e para o ensaio de navegador. Sem gravação de arquivos.
module.exports=function integrate(file,source){
  function edit(from,to){
    if(source.split(from).length!==2)throw Error('Revisar ponto de integração em '+file+' · '+from.slice(0,48));
    source=source.replace(from,()=>to);
  }
  if(file==='index.html'){
    edit('</head>','<link rel="stylesheet" href="emae/colecao-ra01.css?v=1">\n</head>');
    edit('<script src="field-notebook.js?', '<script src="emae/colecao-ra01.js?v=1"></script>\n<script src="field-notebook.js?ra01-a2&');
    edit('app.min.js?v=', 'app.min.js?ra01-a2&v=');
  }
  if(file==='field-notebook.js'){
    edit("return h('section',","return h(globalThis.EmaeCollection?.Layout||'section',");
    edit('h(EmaePlanner,{client,userId,en,mode,onPrepare})),',
      'h(EmaePlanner,{client,userId,en,mode,onPrepare}),\n        globalThis.EmaeCollection&&h(EmaeCollection.Trigger,{en})),');
  }
  if(file==='app.min.js'){
    edit('const [scope,setScope]=useState(()=>trail?',`const [collectionFailed,failCollection]=useState(false);
globalThis.EmaeCollection?.useIndicators(f);
const [scope,setScope]=useState(()=>trail?`);
    edit('async function load(){const[{data:sum},{data:coll},{data:ci}]=await Promise.all([db.rpc("app_my_summary"),readCollectionCards(),db.from("card_instances").select("id, showcase")]);setSummary(sum&&sum[0]?sum[0]:null),setCollection(coll||[]);const sc={};(ci||[]).forEach(x=>sc[x.id]=x.showcase),setShowcase(sc),setLoading(!1)}',
    `async function load(){
 try{
  const [stats,cards,flags]=await Promise.all([db.rpc("app_my_summary"),readCollectionCards(),db.from("card_instances").select("id, showcase")]);
  if(cards.error||!Array.isArray(cards.data)||flags.error||!Array.isArray(flags.data))throw Error("collection");
  const sc={};flags.data.forEach(x=>sc[x.id]=x.showcase);
  setSummary(stats.data?.[0]||null);setCollection(cards.data);setShowcase(sc);failCollection(false);
 }catch{failCollection(true)}finally{setLoading(false)}
}`);
    edit('if(loading)return React.createElement("p",{className:"muted"},en?"Loading...":"Carregando...");const remaining=',
    `if(collectionFailed&&!loading){
 const retry=()=>{setLoading(true);load()};
 return globalThis.EmaeCollection?.unavailable(en,retry)||React.createElement("button",{type:"button",onClick:retry},en?"Try again":"Tentar novamente");
}
if(loading)return React.createElement("p",{className:"muted"},en?"Loading...":"Carregando...");const remaining=`);
    edit('key:c.card_id,className:"selcard"+(sel[c.card_id]?', 'key:c.card_id,...globalThis.EmaeCollection?.selection(c,sel[c.card_id],toggleSel),className:"selcard"+(sel[c.card_id]?');
  }
  return source;
};
