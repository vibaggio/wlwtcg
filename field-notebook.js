// Compatibilidade com a preferência local da coleção. O identificador campo representa Equilíbrio.
const NotebookView = React.createContext(null);

function NotebookCollection({client,userId,lang='pt',children,onPrepare}) {
  const h=React.createElement,en=lang==='en',storageKey='wl_collection_view_'+userId;
  const [mode,setMode]=React.useState(()=>{try{return localStorage.getItem(storageKey)==='campo'?'campo':'super'}catch{return 'super'}});
  function changeMode(next){
    setMode(next);
    try{localStorage.setItem(storageKey,next)}catch{}
  }
  return h(globalThis.EmaeCollection?.Layout||'section',{className:'wl-collection-view','data-mode':mode},
    h('div',{className:'wl-collection-view-head'},
      h('div',{className:'ep-title'},
        h('h1',null,en?'Field collection':'Coleção de campo'),
        globalThis.EmaePlanner&&h(EmaePlanner,{client,userId,en,mode,onPrepare}),
        globalThis.EmaeCollection&&h(EmaeCollection.Trigger,{en})),
      h('div',{className:'notebook-view-switch',role:'group','aria-label':en?'Card view':'Visualização das cartas'},
        [['super',en?'Super Trump':'Super Trunfo'],['campo','Equilíbrio']].map(([key,title])=>
          h('button',{key,type:'button',className:mode===key?'':'ghost','aria-pressed':mode===key,onClick:()=>changeMode(key)},title)))),
    mode==='campo'&&!globalThis.EmaeAcervo&&h('p',{className:'wl-collection-mode-error',role:'alert'},
      en?'Equilíbrio is unavailable. Reload the page.':'Equilíbrio indisponível. Recarregue a página.'),
    mode==='campo'&&globalThis.EmaeAcervo&&h(EmaeAcervo.Shelf,{key:userId,client,userId,en}),
    h(NotebookView.Provider,{value:mode==='campo'&&globalThis.EmaeAcervo?{equilibrio:true,lang}:null},children));
}
function notebookDetails(view,card) {
  return EmaeAcervo.details(card,view.lang);
}
