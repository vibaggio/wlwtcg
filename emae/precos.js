// Consulta sob demanda. Preços em moedas. Nenhum controle altera o anúncio.
(()=>{
 'use strict';
 if(!window.React||!window.ReactDOM||!window.HTMLDialogElement?.prototype.showModal)return;
 const {createElement:h,useEffect,useLayoutEffect,useRef,useState}=React;
 const dayMs=86400000;
 const instant=day=>Date.parse(day+'T00:00:00Z');
 const add=(day,n)=>new Date(instant(day)+n*dayMs).toISOString().slice(0,10);
 const fmt=(n,en,digits=2)=>Number(n).toLocaleString(en?'en-US':'pt-BR',{maximumFractionDigits:digits});
 const score=(v,en)=>Number(v).toFixed(6).replace('.',en?'.':',');
 const stamp=(s,en)=>en?s.slice(5).replace('-','/'):s.slice(-2)+'/'+s.slice(5,7);
 const range=(start,end,en)=>stamp(start,en)+(start===end?'':' – '+stamp(end,en));
 const count=(n,en)=>fmt(n,en)+(en?(n===1?' sale':' sales'):(n===1?' venda':' vendas'));
 const chartIcon=h('svg',{width:18,height:18,viewBox:'0 0 20 20',stroke:'currentColor',strokeWidth:1.7,
  strokeLinecap:'round',strokeLinejoin:'round',fill:'none','aria-hidden':true},
  h('path',{d:'M2 3v14h16M5 12l4-5 4 3 5-7'}));
 function modelLabel(value,en){
  const [frame,art,rarity]=value.split(':');
  const frameName=frame==='original'?(en?'Original Legacy':'Legado original'):
   window.WildLensCards?.modelName?.(frame,en)||frame;
  const style=globalThis.EmaeAcervo?.finishLabel(art,en)||(art==='common_frame'?(en?'Standard finish':'Acabamento comum'):art);
  return [frameName,style,rarityLabel(rarity,en)].join(' · ');
 }
 function Metric({name,value,kind,en}){
  return h('div',{'data-stat':kind},h('dt',null,name),h('dd',null,fmt(value,en)));
 }
 function Series({data,en,t}){
  const {start,end,step,series,sales}=data;
  const [at,select]=useState(series.length-1);
  const box=useRef(null),[width,resize]=useState(320);
  useLayoutEffect(()=>{
   const measure=()=>resize(Math.max(180,Math.floor(box.current.clientWidth)));
   measure();
   if(!window.ResizeObserver)return;
   const observer=new ResizeObserver(measure);
   observer.observe(box.current);
   return ()=>observer.disconnect();
  },[]);
  const slots=Math.floor((instant(end)-instant(start))/dayMs/step);
  const slot=day=>Math.round((instant(day)-instant(start))/dayMs/step);
  const last=day=>add(day,step-1)>end?end:add(day,step-1);
  const dates=day=>range(day,last(day),en);
  const selected=series[at];
  const n=slots+1;
  const amount=v=>v<10000?fmt(v,en):Intl.NumberFormat(en?'en-US':'pt-BR',{notation:'compact',maximumFractionDigits:1}).format(v);
  const gap=Math.max(1,Math.ceil((sales.high-sales.low)/5));
  const low=Math.max(0,sales.low-gap),high=sales.high+gap;
  const pad=12+Math.max(...[low,high,Math.round((high+low)/2)].map(v=>amount(v).length))*7;
  const right=width-20,top=10,bottom=145;
  const x=i=>pad+12+i*(right-pad-12)/(n-1);
  const y=v=>top+(high-v)*(bottom-top)/(high-low);
  const sx=row=>x(slot(row.bucket));
  const ticks=[low,Math.round((high+low)/2),high].filter((v,i,l)=>!i||amount(v)!==amount(l[i-1]));
  const labels=width<350?[0,n-1]:[0,Math.floor((n-1)/2),n-1];
  function move(next){select(Math.max(0,Math.min(series.length-1,next)))}
  function inspect(event){
   const rect=event.currentTarget.getBoundingClientRect();
   const pos=(event.clientX-rect.left)*width/rect.width;
   const near=series.reduce((best,row,i)=>Math.abs(sx(row)-pos)<Math.abs(sx(series[best])-pos)?i:best,0);
   if(Math.abs(sx(series[near])-pos)<=Math.max(16,(right-pad)/n/2))select(near);
  }
  function keyboard(e){
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
   e.preventDefault();move(e.key==='Home'?0:e.key==='End'?series.length-1:at+(e.key==='ArrowLeft'?-1:1));
  }
  const terms=[['low',t('Mínimo','Low')],['mean',t('Média','Mean')],['high',t('Máximo','High')]];
  return h('section',{className:'ep-trend','aria-label':t('Preços pagos em moedas','Prices paid in coins')},
   h('div',{className:'ep-caption'},h('strong',null,t('Preços pagos · moedas','Paid prices · coins')),
    h('span',null,count(sales.n,en))),
   h('dl',{className:'ep-metrics'},terms.map(([key,name])=>h(Metric,{key,name,kind:key,value:sales[key],en}))),
   sales.n<5&&h('p',{className:'ep-small'},sales.n===1?
    t('Só uma venda. Os três valores são iguais.','Only one sale. All three values are the same.'):
    t('Poucas vendas. Uma única venda pode mudar bastante a média.','Few sales. A single sale can change the mean considerably.')),
   h('div',{className:'ep-chart',ref:box},
    h('svg',{viewBox:'0 0 '+width+' 176',width:'100%',height:176,'aria-hidden':true,onClick:inspect,
      onPointerMove:e=>{if(e.pointerType==='mouse')inspect(e)}},
     ticks.map(v=>h('g',{key:v},
      h('line',{x1:pad,y1:y(v),x2:width-4,y2:y(v),className:'ep-line'}),
      h('text',{x:pad-6,y:y(v)+4,textAnchor:'end'},amount(v)))),
     labels.map(i=>h('text',{key:i,x:x(i),y:166,textAnchor:'middle'},stamp(add(start,i*step),en))),
     h('line',{className:'ep-cursor',x1:sx(selected),x2:sx(selected),y1:top,y2:bottom}),
     series.map((r,i)=>{
      const prev=series[i-1],cx=sx(r),cy=y(r.mean),single=r.low===r.high;
      const joined=prev&&add(prev.bucket,step)===r.bucket;
      return h('g',{key:r.bucket,className:'ep-point'},
       joined&&h('line',{className:'ep-mean',x1:sx(prev),y1:y(prev.mean),x2:cx,y2:cy}),
       !single&&h('line',{className:'ep-bar',x1:cx,x2:cx,y1:y(r.low),y2:y(r.high)}),
       !single&&['high','low'].map(k=>h('line',{className:'ep-'+k,key:k,x1:cx-3,x2:cx+3,y1:y(r[k]),y2:y(r[k])})),
       at===i&&h('circle',{cx,cy,r:7,className:'ep-halo'}),
       h('circle',{cx,cy,r:at===i?4:width<390&&n>20?2.3:3.5}));
     }))),
   h('p',{className:'ep-note'},step===1?
    t('Cada ponto é a média do dia. A barra vai do mínimo ao máximo.','Dots show the daily mean. Bars span the low and high.'):
    t('Cada ponto é a média de até 7 dias. A barra vai do mínimo ao máximo.','Dots show the mean for up to 7 days. Bars span the low and high.')),
   h('div',{className:'ep-inspect',onKeyDown:keyboard},
    h('button',{type:'button','aria-disabled':at===0,onClick:()=>move(at-1),'aria-label':t('Período anterior','Previous period')},'‹'),
    h('div',{'aria-live':'polite','aria-atomic':true},
      h('strong',null,dates(selected.bucket),' · ',count(selected.n,en)),
      h('div',null,terms.map(([key,name])=>h('span',{key},name,' ',fmt(selected[key],en))))),
    h('button',{type:'button','aria-disabled':at===series.length-1,onClick:()=>move(at+1),'aria-label':t('Próximo período','Next period')},'›')),
   h('details',null,h('summary',null,t('Ver valores em tabela','View data table')),
    h('table',null,h('caption',null,t('Somente períodos com vendas, em moedas','Only periods with sales, in coins')),
     h('thead',null,h('tr',null,[t('Data','Date'),t('Vendas','Sales'),...terms.map(a=>a[1])].map(s=>h('th',{key:s,scope:'col'},s)))),
     h('tbody',null,series.map(r=>h('tr',{key:r.bucket},h('th',{scope:'row'},dates(r.bucket)),
       h('td',null,r.n),terms.map(([k])=>h('td',{key:k},fmt(r[k],en)))))))));
 }
 function Asking({data,t,en}){
  const a=data.asking;
  if(!a.n)return null;
  return h('aside',{className:'ep-asking'},h('strong',null,t('À venda agora','For sale now')),
   h('span',null,fmt(a.n,en),t(a.n===1?' anúncio':' anúncios',a.n===1?' listing':' listings'),' · ',
    fmt(a.low,en),a.low!==a.high?' – '+fmt(a.high,en):'',t(' moedas',' coins')),
   h('small',null,t('Preços pedidos. Não entram na média.','Asking prices are excluded from the mean.')));
 }
 // As respostas são vinculadas à seleção. Uma resposta tardia nunca substitui outra consulta.
 function useRead(method,args,enabled,retry){
  const key=JSON.stringify([method,args,retry]);
  const [result,set]=useState(null);
  useEffect(()=>{
   if(!enabled)return;
   let live=true;
   const timer=setTimeout(()=>{if(live){live=false;set({key,error:true})}},12000);
   (async()=>{
    try{
     const {data,error}=await db.rpc(method,args);
     if(error||!data||!(method==='app_price_species'?Array.isArray(data):
       data.sales&&data.asking&&Array.isArray(data.series)&&Array.isArray(data.models)&&
       (data.sales.n===0||data.series.length>0)))throw Error();
     if(live)set({key,data});
    }catch{if(live)set({key,error:true})}
    finally{clearTimeout(timer)}
   })();
   return ()=>{live=false;clearTimeout(timer)};
  },[key,enabled]);
  return enabled&&result?.key===key?result:{};
 }
 function History({card,en,close}){
  const t=(pt,english)=>en?english:pt;
  const id=React.useId(),dialog=useRef(null);
  const [days,setDays]=useState(30),[scope,setScope]=useState(card?'same':'species');
  const [radius,setRadius]=useState('0.05'),[species,pick]=useState('');
  const [retry,again]=useState(0),[catalogRetry,reloadCatalog]=useState(0);
  const catalog=useRead('app_price_species',{},!card,catalogRetry);
  const selected=species||catalog.data?.[0]?.id;
  const params={p_card:card?.card_id||null,p_species:card?null:selected,p_days:days,p_scope:scope,
    p_radius:card&&radius?Number(radius):null};
  const history=useRead('app_price_history',params,!!(card||selected),retry);
  const data=history.data;
  useLayoutEffect(()=>{
   const node=dialog.current;
   node.showModal();
   return ()=>node.close();
  },[]);
  const choose=(name,value,change,items)=>h('label',null,name,
    h('select',{value,onChange:e=>change(e.target.value)},items.map(([k,v])=>h('option',{key:k,value:k},v))));
  const variants=data?.models||[];
  const models=scope==='species'||variants.includes(scope)?variants:[scope,...variants];
  const empty=!card&&catalog.data?.length===0;
  function expand(){setScope('species');setRadius('')}
  return h('dialog',{ref:dialog,className:'ep-history','aria-labelledby':id,
   onCancel:e=>{e.preventDefault();e.stopPropagation();close()},
   onClick:e=>{e.stopPropagation();if(e.target!==dialog.current)return;
    const b=dialog.current.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close()}},
   h('header',null,h('div',null,h('small',null,t('Mercado · Moedas','Market · Coins')),
     h('h2',{id},t('Histórico de preços','Price history'))),
     h('button',{type:'button',className:'ep-close',onClick:close,'aria-label':t('Fechar histórico','Close history')},'×')),
   h('div',{className:'ep-body'},
    card&&h('div',{className:'ep-reference'},
      h('strong',null,card.common_name,card.serial_number?' · #'+card.serial_number:''),
      h('span',null,'Float ',score(data?.float??card.float_score,en)),
      data?.model&&h('small',null,modelLabel(data.model,en))),
    !card&&selected&&choose(t('Espécie','Species'),selected,v=>{pick(v);setScope('species')},
      [...catalog.data].sort((a,b)=>a.name.localeCompare(b.name,en?'en':'pt-BR')).map(s=>[s.id,s.name])),
    !empty&&(card||selected)&&h('div',{className:'ep-filters'},
     card?choose(t('Comparar com','Compare with'),scope,setScope,[
       ['same',t('Mesmo modelo','Same model')],['species',t('Todos os modelos','All models')]]):
       choose(t('Modelo','Model'),scope,setScope,[['species',t('Todos os modelos','All models')],
        ...models.map(m=>[m,modelLabel(m,en)])]),
     card&&choose(t('Distância do float','Float range'),radius,setRadius,
       ['0.01','0.05','0.10',''].map(v=>[v,v?'± '+v.replace('.',en?'.':','):t('Todos','All')])),
     choose(t('Período','Period'),String(days),v=>setDays(Number(v)),[7,30,90].map(n=>[n,n+t(' dias',' days')]))),
    !card&&scope!=='species'&&h('p',{className:'ep-note ep-model'},modelLabel(scope,en)),
    card&&data&&h('p',{className:'ep-note'},scope==='same'?
      t('Mesma espécie, moldura, acabamento e raridade.','Same species, frame, finish and rarity.'):
      t('Mesma espécie, todos os modelos e raridades.','Same species, all models and rarities.'),
      ' ',radius?'Float '+score(data.lowFloat,en)+' – '+score(data.highFloat,en)+'.':t('Todos os floats.','All floats.')),
    (catalog.error||history.error)?h('div',{className:'ep-empty',role:'alert'},
      h('p',null,t('Não foi possível consultar os preços.','Could not load prices.')),
      h('button',{type:'button',onClick:()=>catalog.error?reloadCatalog(x=>x+1):again(x=>x+1)},t('Tentar de novo','Try again'))):
     empty?h('p',{role:'status'},t('Ainda não há vendas ou anúncios no Mercado.','No sales or listings in the Market yet.')):
     !data?h('p',{role:'status'},t('Consultando preços…','Loading prices…')):
     h(React.Fragment,null,
      data.sales.n>0?h(Series,{key:JSON.stringify(params),data,en,t}):
        h('div',{className:'ep-empty',role:'status'},chartIcon,h('strong',null,t('Nenhuma venda nesta seleção','No sales for this selection')),
         h('p',null,t('O gráfico aparece após a primeira venda concluída.','The chart appears after the first completed sale.')),
         (scope!=='species'||card&&radius)?h('button',{type:'button',onClick:expand},
          t('Ver todos os modelos e floats','See all models and floats')):days<90&&
          h('button',{type:'button',onClick:()=>setDays(90)},t('Ver últimos 90 dias','View past 90 days'))),
      h(Asking,{data,t,en}),
      h('p',{className:'ep-note'},range(data.start,data.end,en),t(' · Horário de Brasília. Cada venda conta uma vez, pelo preço antes da taxa. Períodos em branco não tiveram vendas.',
        ' · Brasília time. Each sale counts once at its price before fees. Blank periods had no sales.')))));
 }
 function Button({card,lang,short=false}){
  const [visible,open]=useState(false),anchor=useRef(null),en=lang==='en';
  if(card&&!card.card_id)return null;
  const title=en?'Price history':'Histórico de preços';
  function close(){open(false);requestAnimationFrame(()=>anchor.current?.focus({preventScroll:true}))}
  return h(React.Fragment,null,
   h('button',{ref:anchor,type:'button',className:'ep-open','aria-haspopup':'dialog',
    'aria-label':card?title+' · '+card.common_name+(card.serial_number?' #'+card.serial_number:''):title,
    onClick:()=>open(true)},chartIcon,short?(en?'Prices':'Preços'):title),
   visible&&ReactDOM.createPortal(h(History,{en,card,close}),document.querySelector('#root .wl-book')||document.body));
 }
 window.EmaePrices=Object.freeze({Button});
})();
