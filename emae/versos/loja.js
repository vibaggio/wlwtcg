// Card backs are cosmetic. Only the collection viewer may render a personal back.
window.EmaeVersos=(()=>{
  'use strict';
  const {createElement:h,useState:state,useRef:ref,useEffect:effect,useLayoutEffect:layout}=React;
  const tones=["damasco","verde","indigo","azul","azul","ouro","ameixa","damasco","verde","azul","rosa","indigo","verde","areia","azul","mel","areia","azul","mel","damasco"];
  const art=[
  {
    "id": "guara",
    "nome": "Guará de papel",
    "serie": "tracos",
    "texto": "Um lobo-guará de origami ergue o focinho até quase tocar uma estrela dourada.",
    "en": "A paper maned wolf lifts its nose toward a golden star."
  },
  {
    "id": "legado",
    "nome": "Entre copas",
    "serie": "fauna",
    "texto": "Dois tucanos emolduram a cachoeira. As camadas de papel vão clareando até a última serra.",
    "en": "Two toucans frame a waterfall, with paper ridges fading into the distance."
  },
  {
    "id": "ceu",
    "nome": "Céu nas asas",
    "serie": "tracos",
    "texto": "Um mapa de constelações atravessa as asas azuis de uma mariposa.",
    "en": "A constellation stretches across the blue wings of a moth."
  },
  {
    "id": "mare-de-azulejos",
    "nome": "Maré de azulejos",
    "serie": "fauna",
    "texto": "Uma rosa dos ventos ocupa o centro do casco. O azul-cobalto das ondas dá forma a cavalos-marinhos e conchas.",
    "en": "A compass rose on a shell, surrounded by cobalt waves and seahorses."
  },
  {
    "id": "mare",
    "nome": "Linha de maré",
    "serie": "tracos",
    "texto": "A cauda de uma baleia encontra a lua sobre um horizonte traçado em ouro.",
    "en": "A whale’s tail meets the moon above a golden horizon."
  },
  {
    "id": "reserva",
    "nome": "Guardiãs da mata",
    "serie": "fauna",
    "texto": "Duas onças se curvam em torno de uma flor de oito pétalas. Os fios dourados passam das rosetas para as folhas.",
    "en": "Two jaguars curl around a flower as gold threads trace their rosettes."
  },
  {
    "id": "micelio",
    "nome": "Micélio",
    "serie": "tracos",
    "texto": "Sob três cogumelos luminosos, fios delicados revelam a vida que conecta a floresta.",
    "en": "Under three glowing mushrooms, fine strands connect the forest."
  },
  {
    "id": "fotograma",
    "nome": "Última luz",
    "serie": "fauna",
    "texto": "O obturador se abre na hora em que o tuiuiú cruza o sol. As bordas perfuradas completam a tira de filme.",
    "en": "A jabiru crosses the sun in a single frame of film."
  },
  {
    "id": "nascente",
    "nome": "Nascente",
    "serie": "tracos",
    "texto": "A nervura de uma folha se abre em um rio entre as copas. O sol cabe num ponto de cor.",
    "en": "The veins of a leaf become a river beneath the canopy."
  },
  {
    "id": "atlas",
    "nome": "Rios nas asas",
    "serie": "fauna",
    "texto": "Nas asas da borboleta azul, as nervuras douradas viram rios. As curvas de nível continuam pelo papel marfim.",
    "en": "A butterfly’s golden veins flow into a map on ivory paper."
  },
  {
    "id": "voo-solar",
    "nome": "Voo solar",
    "serie": "tracos",
    "texto": "O próprio fundo rubro desenha o beija-flor dentro de um disco de ouro.",
    "en": "A hummingbird takes shape inside a disc of gold."
  },
  {
    "id": "luar-do-cerrado",
    "nome": "Luar do Cerrado",
    "serie": "fauna",
    "texto": "O lobo-guará ergue o focinho para a lua. Vaga-lumes costuram o capim sob dois ipês em flor.",
    "en": "Fireflies trace the grass beneath a maned wolf and two flowering trees."
  },
  {
    "id": "entre-manchas",
    "nome": "Entre manchas",
    "serie": "tracos",
    "texto": "O fundo verde completa o rosto da onça. Uma estrela se esconde entre as rosetas douradas.",
    "en": "A single star hides among the golden rosettes of a jaguar."
  },
  {
    "id": "caderneta",
    "nome": "Estudo de voo",
    "serie": "fauna",
    "texto": "O beija-flor toca a helicônia. No canto da página, dois esboços registram posições da asa.",
    "en": "A hummingbird brushes a heliconia beside two studies of its wings."
  },
  {
    "id": "agua-quieta",
    "nome": "Água quieta",
    "serie": "tracos",
    "texto": "A ponta da libélula toca a água. Os círculos de luz registram esse instante.",
    "en": "A dragonfly touches the water, leaving rings of light."
  },
  {
    "id": "jubileu",
    "nome": "Coroa solar",
    "serie": "fauna",
    "texto": "As caudas das araras se cruzam sob um sol dourado. As folhas de palmeira repetem os raios nas extremidades.",
    "en": "Macaws cross their tails beneath a golden sun."
  },
  {
    "id": "norte",
    "nome": "Norte",
    "serie": "tracos",
    "texto": "A andorinha faz o papel de agulha da bússola. Um único ponto vermelho marca o eixo do voo.",
    "en": "A swallow becomes a compass needle on a red pivot."
  },
  {
    "id": "varzea",
    "nome": "Dança dos botos",
    "serie": "fauna",
    "texto": "O reflexo da lua marca o centro da roda. Entre as vitórias-régias, dois botos deixam rastros de luz na água.",
    "en": "Two river dolphins circle a moonlit pool of water lilies."
  },
  {
    "id": "olho-da-lente",
    "nome": "Olho da lente",
    "serie": "tracos",
    "texto": "No centro do obturador, uma pupila felina devolve o olhar de quem fotografa.",
    "en": "A feline eye looks back from the center of a shutter."
  },
  {
    "id": "pena-de-tinta",
    "nome": "Pena de tinta",
    "serie": "tracos",
    "texto": "Uma pena azul e verde termina com uma volta de tinta no papel kraft.",
    "en": "A blue and green feather ends in a flourish of ink."
  }
];

  const path='emae/versos/';
  const translate=lang=>(pt,en)=>lang==='en'?en:pt;
  const series=(a,t)=>a.serie==='tracos'?t('Traços de origem','Lines of origin'):t('Fauna em nove versos','Wildlife in nine backs');
  const money=(n,t)=>n+' '+t(n===1?'Pétala':'Pétalas',n===1?'Petal':'Petals');
  const known=key=>art.find(a=>a.id===key);
  function personal(key,t){
    if(key==='alfa')return {id:key,nome:'Sementes da Conexão'};
    return window.EmaeCyclePrizes?.design(key,t)||known(key)||window.EmaeDateArt?.design(key,t)||{id:'original',nome:t("Padrão do Ema'ẽ","Ema'ẽ original")};
  }
  const button=(label,click,extra={})=>h('button',{type:'button',className:'vb-btn',onClick:click,...extra},label);
  const primary=(label,click,extra)=>button(label,click,{className:'vb-btn vb-primary',...extra});
  const row=(...children)=>h('div',{className:'vb-row'},...children);
  const note=(s,role='status')=>h('p',{role,className:'vb-note'},s);
  function picture(a,mini=false){
    if(a.cycle)return h(EmaeCyclePrizes.Back,{cycle:a.cycle});
    if(a.id==='original')return h(CardBack);
    if(a.code&&window.EmaeDateArt)return h(EmaeDateArt.Plate,{a,key:a.id});
    const file=a.id==='alfa'?'pessoal/alfa':'artes/'+(mini?'mini/':'')+a.id;
    return h('img',{className:'vb-image',key:a.id,src:path+file+'.webp',width:63,height:88,alt:a.nome,
      loading:mini?'lazy':'eager',draggable:false});
  }
  async function request(userId,operation,args={}){
    const client=await shopCheckoutClient(userId);
    const {data,error}=await client.rpc('app_card_backs',{p_player:userId,p_operation:operation==='buy'?'buy_petals':operation,...args});
    if(error||!data)throw error||Error('Missing response');
    if(['store','buy'].includes(operation)&&!globalThis.FieldRewards?.validWallet?.(data))throw Error('quote_changed');
    return data;
  }
  function useRemote(userId,operation){
    const [data,set]=state(null),[failed,fail]=state(false),[generation,refresh]=state(0);
    effect(()=>{
      if(!userId)return;
      let live=true;
      fail(false);
      request(userId,operation).then(r=>{if(live)set(r)},()=>{if(live)fail(true)});
      return ()=>{live=false};
    },[userId,operation,generation]);
    return [data,set,failed,()=>refresh(n=>n+1)];
  }
  function loading(t,failed,retry){
    return failed?row(note(t('Não foi possível carregar os versos.','Could not load card backs.'),'alert'),
      button(t('Tentar novamente','Try again'),retry)):note(t('Carregando versos…','Loading card backs…'));
  }
  function Modal({title,kind='',close,children,t,keys,busy=false}){
    const node=ref(null),id=React.useId();
    layout(()=>{
      const dlg=node.current,prev=document.activeElement;
      dlg.showModal();
      dlg.querySelector('button')?.focus({preventScroll:true});
      return ()=>{dlg.close();if(prev?.isConnected)prev.focus({preventScroll:true})};
    },[]);
    function cancel(e){
      e.stopPropagation();
      if(e.type==='cancel')e.preventDefault();
      if(e.target!==node.current||busy)return;
      const r=node.current.getBoundingClientRect();
      if(e.type==='cancel'||e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
    }
    return ReactDOM.createPortal(h('dialog',{ref:node,className:'vb vb-modal '+kind,'aria-labelledby':id,
      onCancel:cancel,onClick:cancel,onKeyDown:e=>{e.stopPropagation();keys?.(e)}},
      h('div',{className:'vb-top'},h('h2',{id,className:'vb-title'},title),
        button('×',close,{disabled:busy,'aria-label':t('Fechar','Close'),className:'vb-btn vb-round'})),
      children),document.querySelector('#root .wl-book'));
  }
  function Back({card,manage,lang}){
    const [mine,setMine]=useRemote(manage?card.owner_id:null,'mine');
    effect(()=>{
      if(!manage)return;
      function change(e){if(e.detail.userId===card.owner_id)setMine(e.detail.data)}
      window.addEventListener('emae-backs',change);
      return ()=>window.removeEventListener('emae-backs',change);
    },[card.owner_id,manage]);
    if(!manage||!mine)return h(CardBack);
    return picture(personal(mine.cards[card.card_id]||mine.base,translate(lang)));
  }
  function Picker({userId,card,lang,close,onSave,initial}){
    const nav=globalThis.EmaeMobile?.useNavigation();
    const t=translate(lang),[data,set,failed,retry]=useRemote(userId,'mine');
    const [key,choose]=state(null),[confirm,ask]=state(false),[busy,wait]=state(false),[error,report]=state(''),lock=ref(false);
    const title=card?t('Verso desta carta','Back for this card'):t('Meus versos','My card backs');
    if(!data)return h(Modal,{title,close,t},loading(t,failed,retry));
    const old=card?(data.cards[card.card_id]||'inherit'):data.base;
    const current=key??(!card&&data.owned.includes(initial)?initial:old),count=Object.keys(data.cards).length;
    const active=personal(current==='inherit'?data.base:current,t);
    const options=[...(card?['inherit']:[]),...data.owned.filter(k=>window.EmaeCyclePrizes?.design(k,t)||known(k)||['alfa','original'].includes(k)||window.EmaeDateArt?.design(k,t))];
    const saveLabel=card?t('Salvar nesta carta','Save for this card'):t('Usar em todas','Use on all cards');
    async function save(){
      if(lock.current)return;
      lock.current=true;wait(true);report('');
      try{
        const r=await request(userId,card?'card':'all',{p_card:card?.card_id||null,p_code:current,p_revision:data.revision});
        set(r);
        if(r.status==='saved'){
          window.dispatchEvent(new CustomEvent('emae-backs',{detail:{userId,data:r}}));
          onSave?.();close();
        }else{
          choose(null);
          report(r.status==='changed'?t('As escolhas mudaram. Confira novamente.','Your selections changed. Please review them again.'):
            t('Esta carta ou este verso não está mais disponível.','This card or design is no longer available.'));
        }
      }catch{report(t('Não foi possível confirmar. Confira suas escolhas e tente de novo.','Could not confirm. Check your selections and try again.'))}
      finally{wait(false);lock.current=false;ask(false)}
    }
    return h(Modal,{t,title,close,kind:'vb-picker',busy},
      !card&&nav?.shop&&button(t('Loja de versos','Card back shop'),()=>{close();nav.pick('versos')},
        {className:'vb-btn ea-bridge',disabled:busy||confirm}),
      h('div',{className:'vb-split'},
        h('div',{className:'vb-choice'},h('div',{className:'vb-cover'},picture(active)),h('strong',null,active.nome)),
        h('div',{className:'vb-column'},
          h('strong',null,card?card.common_name+(card.serial_number?' · #'+card.serial_number:''):t('Escolher para todas','Choose for all cards')),
          note(card?t('Da coleção acompanha as próximas mudanças do padrão.','Collection default follows future changes.'):
            t('Padrão atual: ','Current default: ')+personal(data.base,t).nome+' · '+t('Escolhas individuais: ','Individual choices: ')+count),
          h('div',{className:'vb-options'},options.map(k=>{
            const a=personal(k==='inherit'?data.base:k,t);
            return button(h(React.Fragment,null,h('span',{className:'vb-swatch'},picture(a,true)),
              h('span',null,k==='inherit'?t('Da coleção','Collection default'):a.nome,
                k===old&&h('small',null,t('Em uso','In use')))),()=>{choose(k);report('')},
              {key:k,className:'vb-btn vb-option','aria-pressed':current===k});
          })))),
      error&&note(error,'alert'),
      h('div',{className:'vb-foot'},button(t('Cancelar','Cancel'),close),
        primary(saveLabel,()=>card?save():ask(true),{disabled:busy||(old===current&&(!!card||count===0))})),
      confirm&&h(Modal,{title:t('Aplicar em todas?','Apply to all cards?'),close:()=>ask(false),t,busy},
        h('p',{className:'vb-note'},active.nome+t(' será o padrão de todas as cartas atuais e futuras. Escolhas individuais que serão removidas: ',
          ' will be used for all current and future cards. Individual selections to remove: ')+count+'.'),
        h('div',{className:'vb-foot'},button(t('Voltar','Back'),()=>ask(false),{disabled:busy}),primary(t('Confirmar','Confirm'),save,{disabled:busy}))));
  }
  function Collection({userId,lang}){
    const [open,show]=state(false),t=translate(lang);
    return h(React.Fragment,null,h('button',{className:'ghost',type:'button','aria-haspopup':'dialog',onClick:()=>show(true)},
      t('Escolher verso para todas','Choose back for all cards')),
      open&&h(Picker,{userId,lang,close:()=>show(false)}));
  }

  // Read a bounded page from the signed-in player's collection. Do not send
  // the candidate back to the server until the final confirmation.
  function useCards(userId,query=''){
    const [rows,set]=state([]),[page,more]=state(0),[busy,wait]=state(true);
    const [failed,fail]=state(false),[again,retry]=state(0),[next,hasNext]=state(false);
    const size=24;
    effect(()=>{
      let live=true;
      wait(true);fail(false);
      if(!page)set([]);
      const timer=setTimeout(async()=>{
        try{
          const client=await shopCheckoutClient(userId);
          let q=client.from('v_card_full').select('*').eq('owner_id',userId);
          const term=query.trim().replace(/[%_\\*]/g,'');
          if(term)q=q.ilike('common_name','%'+term+'%');
          const {data,error}=await q.order('minted_at',{ascending:false}).order('card_id').range(page*size,(page+1)*size);
          if(error||!Array.isArray(data)||data.some(c=>c.owner_id!==userId))throw Error('collection');
          if(live){
            set(old=>Array.from(new Map([...(page?old:[]),...data.slice(0,size)].map(c=>[c.card_id,c])).values()));
            hasNext(data.length>size);
          }
        }catch{if(live)fail(true)}
        finally{if(live)wait(false)}
      },query?220:0);
      return ()=>{live=false;clearTimeout(timer)};
    },[userId,page,query,again]);
    return {rows,failed,busy,next,more:()=>more(p=>p+1),reset:()=>more(0),retry:()=>retry(n=>n+1)};
  }
  const caption=c=>c.common_name+(c.serial_number?' · #'+c.serial_number:'');
  function ChooseCard({userId,t,close,select,card}){
    const [q,search]=state(''),list=useCards(userId,q);
    return h(Modal,{title:t('Trocar carta','Change card'),t,close},
      h('input',{className:'vb-field',type:'search',placeholder:t('Buscar pelo nome','Search by name'),
        'aria-label':t('Buscar pelo nome','Search by name'),maxLength:90,value:q,onChange:e=>{list.reset();search(e.target.value)}}),
      h('div',{className:'vb-options'},list.rows.map(c=>button(caption(c),()=>{select(c);close()},
        {className:'vb-btn vb-option',key:c.card_id,'aria-pressed':c.card_id===card?.card_id}))),
      list.failed?button(t('Tentar novamente','Try again'),list.retry):
        list.busy?note(t('Buscando cartas…','Finding cards…')):
        list.next?button(t('Carregar mais','Load more'),list.more):
        !list.rows.length&&note(t('Nenhuma carta encontrada.','No cards found.')));
  }
  function Checkout({offer,balance,t,close,finish,userId}){
    const [busy,wait]=state(false),lock=ref(false);
    async function pay(){
      if(lock.current)return;
      lock.current=true;wait(true);
      try{
        const data=await request(userId,'buy',{p_code:offer.id,p_price:offer.price});
        finish(data,data.status);
      }catch{
        // A lost response might have committed. Reconcile without another debit.
        let data;
        try{data=await request(userId,'store')}catch{}
        finish(data,data?.offers[offer.id]?.owned?'owned':'uncertain');
      }
    }
    const after=balance-offer.price;
    return h(Modal,{title:t('Confirmar compra','Confirm purchase'),t,close,busy,kind:'vb-checkout'},
      h('div',{className:'vb-review'},picture(offer,true),
        h('div',{className:'vb-column'},h('strong',null,offer.nome),h('small',null,series(offer,t)),
          h('dl',null,[[t('Saldo atual','Balance'),balance],[t('Preço','Price'),offer.price],[t('Após a compra','After purchase'),after]]
            .map(([k,v])=>h('div',{key:k},h('dt',null,k),h('dd',null,money(v,t))))))),
      note(t('Uma compra libera este verso para todas as suas cartas. Você escolhe onde usar depois.',
        'Buy once for all your cards. Choose where to use it later.')),
      h('div',{className:'vb-foot'},button(t('Cancelar','Cancel'),close,{disabled:busy}),
        primary(busy?t('Confirmando…','Confirming…'):t('Confirmar por ','Confirm for ')+money(offer.price,t),pay,{disabled:busy||after<0})));
  }
  function Trial({userId,lang,store,update,order,initial,close,onNavigate,onChanged}){
    const t=translate(lang),[index,move]=state(order.indexOf(initial)),[mode,view]=state('pair');
    const [chosen,select]=state(null),[selector,show]=state(false),[checking,check]=state(false);
    const [notice,report]=state(''),list=useCards(userId),card=chosen||list.rows[0];
    const id=order[index],a=known(id),offer=store.offers[id];
    const current=card?mode:'back',many=order.length>1;
    const gesture=ref(null),suppress=ref(false),stage=ref(null);
    const step=n=>{
      if(!many||selector||checking)return;
      report('');move(i=>(i+n+order.length)%order.length);
    };
    function keys(e){
      if(e.altKey||e.ctrlKey||e.metaKey||!many)return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
    }
    function start(e){
      if(!e.isPrimary||e.button!==0)return;
      suppress.current=false;gesture.current={x:e.clientX,y:e.clientY,id:e.pointerId};
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    function end(e){
      const p=gesture.current;
      if(!p||p.id!==e.pointerId)return;
      gesture.current=null;
      const dx=e.clientX-p.x,dy=e.clientY-p.y;
      suppress.current=Math.max(Math.abs(dx),Math.abs(dy))>10;
      if(Math.abs(dx)>=36&&Math.abs(dx)>1.4*Math.abs(dy))step(dx<0?1:-1);
    }
    function flip(e){
      if(suppress.current&&e.detail){suppress.current=false;return}
      if(card&&mode!=='pair')view(mode==='front'?'back':'front');
    }
    function finish(data,status){
      if(data)update(data);
      check(false);
      if(['purchased','owned'].includes(status)){
        report(t('Comprado. Escolha onde usar na coleção.','Purchased. Choose where to use it in your collection.'));
        window.FieldRewards?.notify();
        onChanged?.();
      }else report(({
        price_changed:t('O preço mudou. Confira o novo valor antes de confirmar.','The price changed. Review it before confirming.'),
        denied:t('Compras indisponíveis para esta conta.','Purchases are unavailable for this account.'),
        unavailable:t('Este verso saiu da loja.','This back is no longer on sale.'),
        insufficient:t('Seu saldo mudou. Confira o valor disponível.','Your balance changed. Check your funds.')
      })[status]||t('A resposta não chegou. Confira seus versos antes de tentar de novo.','Response lost. Check your card backs before trying again.'));
    }
    const deficit=offer?offer.price-store.balance:0;
    const pair=current==='pair',canFlip=card&&!pair;
    const arrow=(n,label)=>many&&button(n<0?'‹':'›',()=>step(n),{className:'vb-btn vb-round vb-arrow '+(n<0?'vb-prev':'vb-next'),'aria-label':label});
    return h(Modal,{t,title:t('Experimentar','Try on'),kind:'vb-trial',close:()=>close(id),keys},
      h('div',{className:'vb-modes'},card&&[['pair',t('Lado a lado','Side by side')],['front',t('Frente','Front')],['back',t('Verso','Back')]]
        .map(([m,label])=>button(label,()=>view(m),{key:m,'aria-pressed':mode===m}))),
      h('div',{className:'vb-carousel','aria-label':t('Versos de carta','Card backs')},
        arrow(-1,t('Verso anterior','Previous back')),
        h('div',{className:'vb-stage',ref:stage,'data-pair':pair,onPointerDown:start,onPointerUp:end,
          onPointerCancel:()=>{gesture.current=null;suppress.current=true},onClick:flip,
          role:canFlip?'button':undefined,tabIndex:canFlip?0:undefined,
          'aria-label':canFlip?t('Virar carta','Flip card'):undefined,
          onKeyDown:e=>{if(canFlip&&(e.key==='Enter'||e.key===' ')){e.preventDefault();flip(e)}}},
          current!=='back'&&card&&h('div',{className:'vb-cover'},h(CardFace,{c:card,lang})),
          current!=='front'&&h('div',{className:'vb-cover'},picture(a))),
        h('div',{className:'vb-index'},(index+1)+' / '+order.length),
        arrow(1,t('Próximo verso','Next back'))),
      h('div',{className:'vb-center','aria-live':'polite','aria-atomic':true},
        h('h3',{className:'vb-title'},a.nome),h('small',null,series(a,t))),
      card?h('div',{className:'vb-row vb-picked'},h('span',null,caption(card)),button(t('Trocar carta','Change card'),()=>show(true))):
        list.failed?row(note(t('Não foi possível carregar a coleção.','Could not load collection.')),button(t('Tentar novamente','Retry'),list.retry)):
        note(list.busy?t('Buscando sua carta…','Finding your card…'):t('Quando você tiver uma carta, poderá comparar a frente com este verso.','Once you own a card you can compare it with this back.')),
      notice&&note(notice),
      !offer?.owned&&offer&&(!store.allowed?note(t('Compras indisponíveis para esta conta.','Purchases unavailable for this account.')):
        deficit>0&&note(t('Faltam ','You need ')+money(deficit,t)+t(' para comprar este verso.',' more to buy this back.'))),
      h('div',{className:'vb-foot'},h('span',null,offer?.owned?t('Já obtido','Owned'):t('Saldo: ','Balance: ')+money(store.balance,t)),
        offer?.owned?primary(t('Ir à coleção','Go to collection'),()=>onNavigate('colecao')):
        offer?primary(t('Comprar · ','Buy · ')+money(offer.price,t),()=>check(true),{disabled:deficit>0||!store.allowed}):
          note(t('Fora de venda','Unavailable'))),
      selector&&h(ChooseCard,{userId,card,t,select,close:()=>show(false)}),
      checking&&offer&&h(Checkout,{t,offer:{...a,...offer},balance:store.balance,userId,close:()=>check(false),finish}));
  }

  function Store({userId,lang,onChanged,onNavigate}){
    const nav=globalThis.EmaeMobile?.useNavigation();
    const t=translate(lang),[data,set,failed,retry]=useRemote(userId,'store');
    const [filter,filterBy]=state('all'),[group,groupBy]=state('all'),[featured,feature]=state('');
    const [session,open]=state(null),[help,explain]=state(false),origin=ref(null),grid=ref(null),reset=ref(null);
    layout(()=>{
      if(!session&&origin.current){
        const {node,index,top}=origin.current;
        const other=grid.current?.children;
        const target=node.isConnected?node:other?.[Math.min(index,other.length-1)]||reset.current;
        target?.focus({preventScroll:true});
        if(target&&target!==reset.current)window.scrollBy({top:target.getBoundingClientRect().top-top,behavior:'instant'});
        else target?.scrollIntoView({block:'nearest'});
        origin.current=null;
      }
    },[session]);
    if(!data)return h('section',{className:'vb'},loading(t,failed,retry));
    const items=art.filter(a=>{
      const o=data.offers[a.id];
      return o&&(group==='all'||a.serie===group)&&(filter==='all'||o.owned===(filter==='mine'));
    });
    const active=items.find(a=>a.id===featured)||items[0];
    const price=a=>data.offers[a.id].owned?t('Já obtido','Owned'):money(data.offers[a.id].price,t);
    function trial(a,e){
      const node=e.currentTarget;
      origin.current={node,index:items.indexOf(a),top:node.getBoundingClientRect().top};
      open({order:items.map(x=>x.id),initial:a.id});
    }
    const tryLabel=t('Experimentar','Try on');
    return h('section',{className:'vb vb-store'},
      h('div',{className:'vb-top'},h('h1',{className:'vb-title'},t('Versos de carta','Card backs')),
        row(h('strong',{className:'vb-coins'},t('Saldo: ','Balance: ')+money(data.balance,t)),
          nav&&button(t('Meus versos','My card backs'),()=>nav.backs(),{'aria-haspopup':'dialog'}),
          button(t('Como funciona','How it works'),()=>explain(true)))),
      active&&h('section',{className:'vb-hero'},
        button(h(React.Fragment,null,picture(active),h('span',{'aria-hidden':true},'⤢')),e=>trial(active,e),
          {className:'vb-display','aria-label':tryLabel+' · '+active.nome,'aria-haspopup':'dialog'}),
        h('div',{className:'vb-editorial'},
          h('span',{className:'vb-tag'},series(active,t)),h('h2',{className:'vb-title'},active.nome),
          h('p',null,t(active.texto,active.en)),h('strong',null,price(active)),
          primary(tryLabel,e=>trial(active,e),{'aria-haspopup':'dialog'}))),
      h('div',{className:'vb-top'},
        h('h2',{className:'vb-title'},t('Catálogo','Catalog'),' ',h('small',{'aria-live':'polite'},items.length)),
        row(h('select',{className:'vb-field',value:group,'aria-label':t('Filtrar por série','Filter by series'),onChange:e=>groupBy(e.target.value)},
          h('option',{value:'all'},t('Todas as séries','All series')),['tracos','fauna'].map(serie=>h('option',{key:serie,value:serie},series({serie},t)))),
          h('div',{className:'vb-modes'},[['all',t('Todos','All')],['sale',t('À venda','For sale')],['mine',t('Obtidos','Owned')]]
            .map(([k,label])=>button(label,()=>filterBy(k),{key:k,'aria-pressed':filter===k,ref:k==='all'?reset:undefined}))))),
      h('div',{ref:grid,className:'vb-grid'},items.map(a=>button(h(React.Fragment,null,
        h('span',{className:'vb-mat','data-tone':tones[art.indexOf(a)]},picture(a,true)),h('strong',null,a.nome),
        h('span',{className:'vb-price'},price(a))),e=>trial(a,e),
        {className:'vb-tile',key:a.id,'aria-haspopup':'dialog','aria-label':tryLabel+' · '+a.nome+' · '+price(a)}))),
      !items.length&&row(note(t('Nenhum verso corresponde aos filtros.','No matching card backs.')),
        button(t('Ver catálogo completo','Clear filters'),()=>{groupBy('all');filterBy('all')})),
      session&&h(Trial,{...session,userId,lang,store:data,update:set,onNavigate,onChanged,close:id=>{feature(id);open(null)}}),
      help&&h(Modal,{title:t('Como funciona','How it works'),close:()=>explain(false),t},
        note(t('Selecione uma arte para experimentar com uma carta sua. Deslize para comparar outros versos. Só a confirmação final usa Pétalas.',
          'Select a design to try it with your card. Swipe to compare backs. Only final confirmation spends Petals.')),
        note(t('Versos são vendidos separadamente ou recebidos como recompensas especiais. Eles não vêm em pacotes.',
          'Backs are sold separately or earned as special rewards. Packs contain no backs.')),
        note(t('Em Meus versos, escolha o padrão da coleção. Abra uma carta para personalizar só aquele exemplar.',
          'Choose a default in My card backs. Open a card to customize just that copy.'))));
  }
  // Claim a message only in a quiet, visible part of the game. The award
  // itself is permanent and is issued exclusively by the level trigger.
  function AlphaNotice({userId,lang,level,view,blocked,openBacks}){
    const t=translate(lang),[visible,show]=state(false),done=ref(false);
    const quiet=['hoje','colecao','albuns','conta','especies','conquistas','ranking','instrucoes'].includes(view);
    effect(()=>{
      if(done.current||visible||blocked||!quiet||!level)return;
      let cancelled=false,timer,attempt=0,checking=false;
      const busy=()=>document.hidden||Array.from(document.querySelectorAll('dialog[open],.overlay,[aria-modal="true"]'))
        .some(el=>el.getClientRects().length>0);
      function schedule(delay){
        clearTimeout(timer);
        if(!cancelled&&!done.current&&!document.hidden)timer=setTimeout(check,delay);
      }
      async function check(){
        if(cancelled||done.current||checking||document.hidden)return;
        if(busy()){schedule(1000);return}
        checking=true;
        try{
          const data=await request(userId,'level_notice');
          if(cancelled)return;
          if(data.status==='pending'&&!busy()){
            done.current=true;show(true);
          }else if(data.status==='seen')done.current=true;
          else if(data.status==='reserved'||data.status==='pending')schedule(61000);
        }catch{if(++attempt<=2)schedule(5000*attempt)}
        finally{checking=false}
      }
      function resume(){schedule(450)}
      document.addEventListener('visibilitychange',resume);
      resume();
      return ()=>{cancelled=true;clearTimeout(timer);document.removeEventListener('visibilitychange',resume)};
    },[userId,level,quiet,view,blocked,visible]);
    effect(()=>{
      if(!visible)return;
      // Acknowledge after showModal, never on the initial eligibility check.
      request(userId,'notice_seen').catch(()=>{});
    },[visible,userId]);
    if(!visible||blocked||!quiet)return null;
    const close=()=>show(false);
    return h(Modal,{title:t('Você ganhou um verso!','You earned a card back!'),t,kind:'vb-reward',close},
      h('div',{className:'vb-gift'},
        h('span',null,t('Alfa · Nível 3','Alpha · Level 3')),
        picture(personal('alfa',t)),
        h('h3',{className:'vb-title'},'Sementes da Conexão')),
      note(t("Ao alcançar o nível 3 durante o alfa, você ganhou este verso exclusivo. Agradecemos por ajudar o Ema'ẽ a criar raízes!",
        "You reached level 3 during the alpha and earned this exclusive card back. Thank you for helping Ema'ẽ take root!")),
      h('div',{className:'vb-foot'},button(t('Agora não','Not now'),close),
        primary(t('Ver em Meus versos','View my card backs'),()=>{close();openBacks()})));
  }
  return {Store,Back,Picker,Collection,AlphaNotice};
})();
