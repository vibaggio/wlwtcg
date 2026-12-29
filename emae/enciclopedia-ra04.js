// RA04 · Catálogo, coleção e fotografias mantêm suas origens independentes.
(()=>{
  'use strict';
  const {createElement:h,useState,useLayoutEffect,useRef}=React;
  const text=v=>typeof v==='string'?v.trim():'';
  const choose=en=>(pt,eg)=>en?eg:pt;
  const icon=d=>h('svg',{viewBox:'0 0 24 24',width:21,height:21,fill:'none',stroke:'currentColor',
    strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d}));
  const leaf='M4 17C1 6 15 7 21 3c0 14-7 18-15 16M3 22l12-12';
  const cards='M9 4h12v17H9zM6 18l-3-13 3-1M12 8h6m-6 4h3';
  const enlarge='M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6';
  const button=(content,props)=>h('button',{type:'button',...props},content);

  // Autoridade de descoberta: exclusivamente o retorno de app_encyclopedia_photos.
  // Descartar também o crédito antes de resolver qualquer endereço bloqueado.
  function photo(row,db){
    const hidden={src:null};
    if(!row||!(text(row.photo_id)||Number.isSafeInteger(row.photo_id))||
       !globalThis.EmaeMedia?.visible?.(row))return hidden;
    try{
      const src=text(row.url)||(text(row.storage_path)&&db.storage.from('fotos').getPublicUrl(row.storage_path).data.publicUrl);
      if(!EmaeMedia.approved(src))return hidden;
      return {id:row.photo_id,src,credit:text(row.credit)?row.credit:""};
    }catch{return hidden}
  }

  function ImageView({item,name,en,full=false}){
    const [broken,fail]=useState(false);
    const Media=(!full&&globalThis.EmaePortfolio?.Card)||globalThis.EmaeMedia?.[full?'Full':'Card']||'img';
    return broken?h('span',{className:'ex-unavailable',role:'status'},en?'Photo unavailable':'Foto indisponível'):
      h(Media,{src:item.src,alt:name,decoding:'async',referrerPolicy:'no-referrer',onError:()=>fail(true)});
  }
  function Credit({item,en}){
    return h('span',{className:'photocred',key:item.id},item.credit||
      (en?'Credit unavailable':'Crédito não informado'));
  }
  function Viewer({item,row,en,close,trigger}){
    const dialog=useRef();
    useLayoutEffect(()=>{
      const el=dialog.current;
      el.showModal();
      return ()=>{el.close();if(trigger?.isConnected)trigger.focus({preventScroll:true})};
    },[]);
    return h('dialog',{ref:dialog,className:'wl-seal-popup ex-viewer','aria-label':row.common_name,
      onCancel:e=>{e.preventDefault();close()},onClick:e=>{if(e.target===dialog.current)close()}},
      button(en?'Close':'Fechar',{onClick:close}),
      h('figure',null,h(ImageView,{item,name:row.common_name,en,full:true}),
        h('figcaption',null,h('b',null,row.common_name),h(Credit,{item,en}))));
  }
  function Thumbnail({item,index}){
    const [broken,fail]=useState(false);
    return broken?String(index+1):h(globalThis.EmaePortfolio?.Thumb||globalThis.EmaeMedia?.Thumb||'img',
      {src:item.src,alt:'',loading:'lazy',referrerPolicy:'no-referrer',onError:()=>fail(true)});
  }
  function Gallery({row,en,portfolio,counts}){
    const t=choose(en),list=row.photos;
    const [selected,set]=useState(null),[trigger,open]=useState(null);
    const index=list.findIndex(p=>p.src&&p.id===selected);
    const active=index>=0?index:list.findIndex(p=>p.src);
    const item=list[active],name=row.common_name;
    const available=list.filter(p=>p.src);
    const position=new Map(available.map((p,i)=>[p,i+1]));
    const unknown=t('Fotografia ainda não descoberta','Undiscovered photograph');
    const label=t('Fotografias e créditos','Photographs and credits');
    if(row.photoError)return h('p',{role:'status'},t('Fotografias indisponíveis no momento.','Photographs temporarily unavailable.'));
    return h('section',{className:'wl-species-photos ex-gallery','aria-label':label},
      !item?h('p',{className:'ex-locked'},h('b',{'aria-hidden':true},'?'),unknown):
      h('figure',null,
        button(h(React.Fragment,null,h(ImageView,{key:item.src,item,name,en}),icon(enlarge)),
          {className:'ex-main','aria-label':t('Abrir fotografia ','Open photograph ')+position.get(item)+' · '+name,
           'aria-haspopup':'dialog',onClick:e=>open(e.currentTarget)}),
        h('figcaption',null,h(Credit,{item,en}),
          available.length>1&&h('span',null,position.get(item)+' / '+available.length))),
      item?.credit&&portfolio&&globalThis.EmaePortfolio&&h(EmaePortfolio.Entry,{
        ...portfolio,row,item,en,counts,Credit,Viewer,Science,key:JSON.stringify([row.species_id,item.id,item.credit,item.src])}),
      list.length>1&&h('div',{className:'ex-strip'},list.map((p,i)=>
        p.src?button(h(Thumbnail,{item:p,index:i}),
          {key:i,'aria-label':t('Ver foto ','Show photo ')+position.get(p)+(p.credit?' · '+p.credit:''),
           'aria-pressed':i===active,onClick:()=>set(p.id)}):
          h('span',{key:i,role:'img','aria-label':unknown},'?'))),
      trigger&&item&&h(Viewer,{item,row,en,close:()=>open(null),trigger}));
  }

  function Ecology({row,en}){
    if(typeof fieldNotebookEcologyProfileForCard!=='function')return null;
    const profile=fieldNotebookEcologyProfileForCard(row);
    const normalized=v=>text(v).toLowerCase();
    const name=normalized(row.scientific_name);
    if(!profile||!name||![profile.scientific_name,profile.accepted_scientific_name].some(v=>normalized(v)===name))return null;
    const lang=en?'en':'pt',t=choose(en);
    if(!text(profile.role?.[lang])||!text(profile.observation?.[lang])||!Array.isArray(profile.sources))return null;
    const sources=new Map();
    for(const s of profile.sources){
      if(!text(s?.title)||!text(s.url))continue;
      try{
        const link=new URL(s.url);
        if(link.protocol==='https:'&&!link.username&&!link.password)sources.set(link.href,s);
      }catch{/* Referência incompleta. */}
    }
    if(!sources.size)return null;
    return h('details',{className:'ex-ecology'},
      h('summary',null,t('Observação de campo','Field note')),
      h('strong',null,profile.role[lang]),h('p',null,profile.observation[lang]),
      h('p',null,t('Perfil geral da espécie. A ocorrência local requer confirmação.',
        'General species profile. Local occurrence requires confirmation.')),
      h('h4',null,t('Fontes desta observação','Sources for this note')),
      [...sources.values()].map(s=>h('a',{key:s.url,href:s.url,target:'_blank',rel:'noopener noreferrer'},s.title)));
  }
  function facts(rows){
    return h('dl',null,rows.map(([title,value])=>
      h('div',{key:title},h('dt',null,title),h('dd',null,value))));
  }
  // Avaliações editoriais independentes do exemplar e do cálculo de raridade.
  // IUCN 2026-1, T9948A284507933. MMA 1.704/2026, anexo, item 584.
  function assessments(row,en){
    if(text(row?.species_id).toLowerCase()!=='74655998-0675-4c3d-a324-e634b3bccaae'||
       text(row.scientific_name).toLowerCase()!=='herpailurus yagouaroundi')return null;
    const t=choose(en);
    return [
      [t('Global · IUCN 2026','Global · IUCN 2026'),t('NT · Quase ameaçada','NT · Near Threatened')],
      [t('Brasil · MMA 2026','Brazil · MMA 2026'),t('VU · Vulnerável','VU · Vulnerable')]
    ];
  }
  function Nature({row,habitats,en}){
    const t=choose(en),empty=t('Não informado','Not provided');
    const status=text(row.conservation_status),current=assessments(row,en);
    return h('section',{className:'ex-nature'},
      h('h3',null,icon(leaf),t('Na natureza','In nature')),
      text(row.description)&&h('p',{className:'wl-species-description'},row.description),
      facts([[t('Família','Family'),text(row.family)||t('Não informada','Not provided')],
        [t('Biomas do catálogo','Catalog biomes'),habitats.join(' · ')||empty],
        ...(current||[[t('Estado de conservação','Conservation status'),status?conservLabel(status,en?'en':'pt'):empty]])]),
      current?h('p',{className:'ex-note'},t('A categoria impressa pode corresponder a uma edição anterior.','The printed category may reflect an earlier edition.')):
      status&&h('p',{className:'ex-note'},t('O catálogo não informa a fonte, o ano ou a abrangência desta avaliação.',
        'The catalog gives no source, year or geographic scope for this assessment.')),
      globalThis.EmaeBiometria?.version==='rc04.1'&&h(EmaeBiometria.Panel,{row,en,catalog:true}),
      h(Ecology,{row,en}));
  }
  const number=v=>(typeof v==='number'||/^\d+(\.\d+)?$/.test(text(v)))&&Number.isFinite(Number(v))&&Number(v)>=0;
  function range(attr,en){
    const t=choose(en),unit=text(attr?.unit);
    if(!number(attr?.min)||!number(attr?.max)||Number(attr.min)>Number(attr.max)||!unit)
      return t('Faixa incompleta','Incomplete range');
    const local=v=>String(v).trim().replace('.',en?'.':',');
    return local(attr.min)+' – '+local(attr.max)+' '+(en&&unit==='anos'?'years':unit);
  }
  function Game({row,stats,habitats,counts,en,progressOK}){
    const t=choose(en),attrs=row.attribute_ranges;
    const labels={mass:t('Massa','Mass'),length:t('Comprimento','Length'),lifespan:t('Longevidade','Lifespan')};
    const ranges=ATTR_ORDER.filter(key=>attrs?.[key]!=null).map(key=>[labels[key],range(attrs[key],en)]);
    const tiers=[['comum','n_comum'],['incomum','n_incomum'],['rara','n_rara'],['lendaria','n_lendaria']];
    const reported=tiers.filter(([,key])=>number(stats?.[key])&&Number.isInteger(Number(stats[key])));
    return h('section',{className:'ex-game'},
      h('h3',null,icon(cards),t('Neste jogo','In this game')),
      h('p',null,t('Cada carta recebe valores de jogo. Eles não são medidas do animal fotografado.',
        'Each card receives game values. They are not measurements of the animal in the photo.')),
      ranges.length>0&&h(React.Fragment,null,h('h4',null,t('Valor da carta · faixas de sorteio','Card value · draw ranges')),facts(ranges)),
      h('details',null,h('summary',null,t('Minha coleção','My collection')),
        h('h4',null,t('Cartas por raridade','Cards by rarity')),
        h('p',{className:'ex-note'},t('A raridade da carta não indica o risco de extinção da espécie.',
          'Card rarity does not indicate the species’ extinction risk.')),
        reported.length?facts(reported.map(([key,count])=>[rarityLabel(key,en),stats[count]])):
          h('p',null,t('Contagens por raridade indisponíveis.','Rarity counts unavailable.')),
        progressOK&&number(stats?.best_float)&&Number(stats.best_float)<=1&&
          facts([['Float', (Number(stats.best_float)*100).toFixed(1).replace('.',en?'.':',')+'%']]),
        h('h4',null,t('Minhas cartas por bioma','My cards by biome')),
        counts&&habitats.length?facts(habitats.map(b=>[b,counts[row.species_id+'|'+b]??0])):
          h('p',null,t('Contagens por bioma indisponíveis.','Biome counts unavailable.'))));
  }
  function Science(props){
    return h('section',{className:'wl-species-science ex-science','aria-label':props.en?'Scientific data and collection':'Dados científicos e coleção'},
      h(Nature,props),h(Game,props));
  }
  function Detail(props){
    return h(React.Fragment,null,h(Gallery,props),h(Science,props));
  }
  globalThis.EmaeEnciclopedia=Object.freeze({photo,Detail,assessments});
})();
