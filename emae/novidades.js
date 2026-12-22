// Os destaques e a lista de Hoje compartilham a edição e o leitor de Main.
(()=>{
  if(typeof React==='undefined'||typeof JournalCover!=='function'||typeof NewsTab!=='function'||typeof NewsModal!=='function')return;
  const {createElement:h,useState,useRef,useLayoutEffect}=React;
  const Cover=JournalCover, readers=new WeakMap(), batch=3;

  // A edição é própria da sessão. Main já filtra o destino pelo menu disponível.
  JournalCover=function NewsCover(props){
    const {posts,onRead}=props;
    useLayoutEffect(()=>{
      if(!Array.isArray(posts)||typeof onRead!=='function')return;
      readers.set(posts,onRead);
      return ()=>readers.delete(posts);
    },[posts,onRead]);
    return h(React.Fragment,null,h(Cover,props),
     window.EmaeCycles&&h(EmaeCycles,{mode:'today',lang:props.lang}),
     window.EmaeDates&&h(EmaeDates.Trigger,{place:'today'}));
  };

  function secureUrl(value){
    if(!/^https:\/\//i.test(value))return null;
    try{return new URL(value).href}catch{return null}
  }
  function icon(name){
    const path={
      page:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',
      pin:'m14 3 7 7-3 1-4 4-1 4-8-8 4-1 4-4zM9 15l-6 6',
      arrow:'M4 12h16m-6-6 6 6-6 6',
      close:'m6 6 12 12M18 6 6 18',
      external:'M14 4h6v6M11 13l9-9M9 5H4v15h15v-5'
    }[name];
    return h('svg',{width:20,height:20,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
      strokeWidth:1.8,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:path}));
  }
  function Metadata({post,en}){
    const date=post.published_at&&new Date(post.published_at);
    const pin=en?'Pinned':'Fixada';
    return h('span',{className:'ea-news-meta'},
      post.pinned&&h('span',{role:'img','aria-label':pin,title:pin},icon('pin')),
      post.category&&h('b',null,post.category),
      date&&Number.isFinite(date.valueOf())&&h('time',{dateTime:date.toISOString()},
        date.toLocaleDateString(en?'en-US':'pt-BR',{day:'numeric',month:'short',year:'numeric'})));
  }
  function Photo({post,full}){
    const src=secureUrl(post.image_url);
    const [broken,setBroken]=useState(null);
    const image=src&&broken!==src&&h('img',{src,alt:full?post.image_alt||'':'',referrerPolicy:'no-referrer',
      loading:full?'eager':'lazy',onError:()=>setBroken(src)});
    if(!full)return h('span',{className:'ea-news-photo'},image||icon('page'));
    return image&&h('figure',null,image,post.image_credit&&h('figcaption',null,post.image_credit));
  }

  NewsTab=function NewsWithCalendar(props){
    return h(React.Fragment,null,window.EmaeDates&&h(EmaeDates.Trigger,{place:'news'}),h(NewsList,props));
  };
  function NewsList({posts,lang}){
    const en=lang==='en',list=useRef(null),target=useRef(null);
    const [limit,setLimit]=useState(batch);
    const items=posts?.filter(post=>post.is_published&&post.title?.trim());
    useLayoutEffect(()=>{
      if(target.current===null)return;
      const node=list.current?.children[target.current];
      target.current=null;
      node?.focus({preventScroll:true});
      node?.scrollIntoView({block:'nearest'});
    },[limit]);
    if(!items?.length)return h('p',{className:'ea-news-status',role:'status'},!items?
      (en?'Loading news…':'Carregando notícias…'):(en?'No news to show right now.':'Sem novidades por enquanto.'));
    const more=items.length>limit;
    return h('div',{className:'ea-news'},
      h('div',{className:'ea-news-list',ref:list},items.slice(0,limit).map(post=>
        h('button',{type:'button',key:post.id,className:'ea-news-story','aria-haspopup':'dialog',
          onClick:()=>readers.get(posts)?.(post)},
          h(Photo,{post}),
          h('span',{className:'ea-news-copy'},
            h(Metadata,{post,en}),
            h('strong',null,post.title),
            post.summary?.trim()&&post.summary.trim()!==post.title.trim()&&h('span',{className:'ea-news-deck'},post.summary)),
          icon('arrow')))),
      items.length>batch&&h('div',{className:'ea-news-pages'},
        h('span',{role:'status'},Math.min(limit,items.length),en?' of ':' de ',items.length),
        h('button',{type:'button',onClick:()=>{
          target.current=more?limit:0;
          setLimit(more?limit+batch:batch);
        }},more?(en?'Show more':'Mostrar mais'):(en?'Show less':'Mostrar menos'))));
  };

  NewsModal=function NewsReader({p,onClose,onNavigate,lang}){
    const en=lang==='en',dialog=useRef(null),url=secureUrl(p.link_url);
    const summary=p.summary?.trim(),body=p.body?.trim();
    useLayoutEffect(()=>{
      const node=dialog.current;
      node.showModal();
      return ()=>node.close();
    },[]);
    return h('dialog',{className:'wl-news-dialog ea-news-reader',ref:dialog,'aria-labelledby':'ea-news-heading',
      onCancel:event=>{event.preventDefault();onClose()},
      onClick:event=>{
        if(event.target!==dialog.current)return;
        const {top,bottom,left,right}=dialog.current.getBoundingClientRect();
        if(event.clientY<top||event.clientY>bottom||event.clientX<left||event.clientX>right)onClose();
      }},
      h('div',{className:'ea-news-bar'},h(Metadata,{post:p,en}),
        h('button',{type:'button',onClick:onClose},en?'Close':'Fechar',icon('close'))),
      h('article',{tabIndex:0,'aria-labelledby':'ea-news-heading'},
        h('h2',{id:'ea-news-heading'},p.title),
        summary&&summary!==p.title.trim()&&!body?.startsWith(summary)&&h('p',{className:'ea-news-intro'},summary),
        h(Photo,{post:p,full:true}),
        body&&h('p',null,body),
        (p.cta_tab||url)&&h('footer',null,
          p.cta_tab&&h('button',{type:'button',onClick:()=>{onNavigate(p.cta_tab);onClose()}},
            p.cta_label||(en?'Open':'Abrir'),icon('arrow')),
          url&&h('a',{href:url,target:'_blank',rel:'noopener noreferrer'},en?'Learn more':'Saiba mais',icon('external')))));
  };
})();
