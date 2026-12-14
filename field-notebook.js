/* Loaded before the main bundle. CardFace and CardBack are shared with the collection. */
const fieldSites = ['Rio', 'Lagoa', 'Campo inundável', 'Mata ciliar'];
const fieldAbilities = {
  search: 'Ao jogar, pode buscar Grupo familiar na reserva. Com o apoio, suas fotos desta carta valem +1.',
  lagoon: 'Com Grupo familiar, suas fotos desta carta na Lagoa valem +1.',
  flood: 'Com Grupo familiar, suas fotos desta carta no Campo inundável valem +1.',
  forest: 'Com Grupo familiar, suas fotos desta carta na Mata ciliar valem +1.',
  none: 'Fotografe neste habitat para marcar pontos.'
};
const fieldShortEffects = {
  search: 'Busca Grupo familiar',
  lagoon: 'Grupo familiar · Lagoa',
  flood: 'Grupo familiar · Campo',
  forest: 'Grupo familiar · Mata ciliar',
  none: 'Registro fotográfico'
};
const fieldSupportText = 'Associe a uma espécie com efeito de Grupo familiar para aumentar a pontuação das fotos no local indicado.';
const fieldH = React.createElement;

// Advisory deck preparation, using only the official rules returned with owned cards.
function fieldDeckRule(card) {
  return !!card && typeof card.card_id === 'string' && !!card.card_id && typeof card.species_id === 'string' && !!card.species_id &&
    Array.isArray(card.habitats) && card.habitats.length > 0 && new Set(card.habitats).size === card.habitats.length &&
    card.habitats.every(site => fieldSites.includes(site)) && typeof card.ability === 'string' && Object.prototype.hasOwnProperty.call(fieldAbilities, card.ability);
}
function fieldDeckSupportSites(card) {
  if (!fieldDeckRule(card)) return [];
  const allowed = {search: fieldSites, lagoon: ['Lagoa'], flood: ['Campo inundável'], forest: ['Mata ciliar'], none: []};
  return card.habitats.filter(site => allowed[card.ability].includes(site));
}
function fieldDeckProfile(selected) {
  if (!Array.isArray(selected) || selected.length > 3 || !selected.every(fieldDeckRule) ||
      new Set(selected.map(card => card.species_id)).size !== selected.length ||
      new Set(selected.map(card => card.card_id)).size !== selected.length) return null;
  const sites = fieldSites.map(site => ({site, count: selected.filter(card => card.habitats.includes(site)).length,
    support: selected.filter(card => fieldDeckSupportSites(card).includes(site)).length}));
  // Maximum number of selected species that can occupy distinct locations simultaneously.
  function assign(i, used) {
    if (i === selected.length) return 0;
    let best = assign(i + 1, used);
    for (const site of selected[i].habitats) {
      const bit = 1 << fieldSites.indexOf(site);
      if (!(used & bit)) best = Math.max(best, 1 + assign(i + 1, used | bit));
    }
    return best;
  }
  return {sites, covered: sites.filter(s => s.count > 0).length, simultaneous: assign(0, 0),
    support: selected.filter(card => fieldDeckSupportSites(card).length > 0).length};
}
function fieldDeckMatches(card, filter, selected, profile) {
  if (filter === 'all') return true;
  if (!fieldDeckRule(card)) return false;
  if (fieldSites.includes(filter)) return card.habitats.includes(filter);
  if (filter !== 'missing' || !profile || selected.some(item => item.species_id === card.species_id)) return false;
  return profile.sites.some(s => !s.count && card.habitats.includes(s.site));
}
function fieldDeckSiteLabel(site, lang) {
  return lang === 'en' ? ({Rio:'River',Lagoa:'Lagoon','Campo inundável':'Flooded field','Mata ciliar':'Riparian forest'}[site] || site) : site;
}
function FieldDeckGuide({selected, profile, lang, onInspect}) {
  const h = fieldH, en = lang === 'en', t = (pt, eg) => en ? eg : pt;
  return h('section', {className:'field-deck-guide', 'aria-label':t('Seu baralho','Your deck')},
    h('p', {className:'field-deck-summary', role:'status'},
      h('strong', null, selected.length + '/3 ' + t('espécies','species')),
      profile && h('span', null, profile.covered + '/4 ' + t('locais possíveis','possible sites')),
      profile && h('span', null, t('Até ','Up to ') + profile.simultaneous + t(' em campo',' on board'))),
    selected.length > 0 && h('div', {className:'field-deck-selected'},
      selected.map(card => h('button', {key:card.card_id, type:'button', className:'ghost',
        onClick:() => onInspect(card),
        'aria-label':t('Consultar selecionada: ','Inspect selected: ') + card.common_name + (card.serial_number != null ? ' #' + card.serial_number : '')},
        card.common_name, card.serial_number != null && h('small', {className:'field-deck-serial'}, ' #' + card.serial_number)))),
    !profile ? h('p', {className:'small'}, t('Dados de estratégia indisponíveis.','Strategy details unavailable.')) :
    h('details', {className:'field-deck-details'},
      h('summary', null, t('Cobertura e Grupo familiar','Coverage and Family group')),
      h('ul', {className:'field-deck-sites'}, profile.sites.map(({site,count,support}) =>
        h('li', {key:site}, h('span', null, fieldDeckSiteLabel(site,lang)),
          h('strong', null, count + '/3'),
          support > 0 && h('small', null, support + ' ' + t('com apoio','support-compatible'))))),
      h('p', {className:'small'}, t('Grupo familiar: ','Family group: ') + profile.support + ' ' + (profile.support === 1 ? t('espécie compatível','compatible species') : t('espécies compatíveis','compatible species'))),
      h('p', {className:'small'}, t('Locais possíveis, não pontos ou garantia de vitória.','Possible sites, not points or a guaranteed win.'))));
}

function FieldCard({ card, lang, flipped = false }) {
  const h = fieldH;
  if (flipped) return h('div', { className: 'field-card-back' }, h(CardBack));
  if (card.support) return h('div', { className: 'field-support-face' },
    h('span', { className: 'field-caption' }, 'Carta de apoio'),
    h('strong', null, 'Grupo familiar'),
    h('small', null, 'Associe a uma espécie compatível'));
  return h(CardFace, { c: card, lang, fieldInfo: notebookStats(card,lang) });
}

/* WL_NOTEBOOK_PRACTICE_BEGIN */
// Individual practice is not a multiplayer engine or a source of rewards.
// It uses the exact owned cards and the official habitat/ability metadata.
function notebookPracticeStart(cards) {
  if (!Array.isArray(cards) || cards.length !== 3 || !cards.every(fieldDeckRule) ||
    new Set(cards.map(c => c.species_id)).size !== 3 || new Set(cards.map(c => c.card_id)).size !== 3) return null;
  return {step:0,points:0,hand:Object.fromEntries(cards.map(c=>[c.card_id,c])),
    sites:{},support:1,reserve:true,visited:{}};
}
function notebookPracticeMove(state,action) {
  if (!state || state.step >= 10 || !action) return state;
  const day=Math.floor(state.step/2)+1, site=action.site, placed=state.sites[site], card=state.hand[action.card];
  let next={...state,hand:{...state.hand},sites:{...state.sites},visited:{...state.visited}};
  if (action.kind==='play') {
    if (!fieldSites.includes(site) || !fieldDeckRule(card) || !card.habitats.includes(site)) return state;
    delete next.hand[action.card];
    next.sites[site]={card,support:false,photo_day:0};
    if (action.search===true && card.ability==='search' && state.reserve) { next.reserve=false;next.support++; }
  } else if (action.kind==='support') {
    if (!fieldSites.includes(site)||!placed||placed.support||state.support<1||!fieldDeckSupportSites(placed.card).includes(site)) return state;
    next.support--;next.sites[site]={...placed,support:true};
  } else if (action.kind==='photo') {
    if (!fieldSites.includes(site)||!placed||placed.photo_day===day) return state;
    // One photographer: the first photo at a site that day gives +1.
    // Replacing the subject at that site does not restore the first-photo bonus.
    const first=state.visited[site]!==day;
    next.points+=1+(first?1:0)+(placed.support&&fieldDeckSupportSites(placed.card).includes(site)?1:0);
    next.sites[site]={...placed,photo_day:day};next.visited[site]=day;
  } else if (action.kind==='draw') {
    if (!state.reserve) return state;
    next.reserve=false;next.support++;
  } else if (action.kind!=='pass') return state;
  next.step++;
  return next;
}
function FieldNotebookPractice({client,userId,lang,onNavigate}) {
  const h=fieldH,{useState,useEffect}=React,en=lang==='en',t=(pt,english)=>en?english:pt;
  const [cards,setCards]=useState(null),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0),[selected,select]=useState([]);
  const [state,setState]=useState(null),[query,setQuery]=useState(''),[inspect,setInspect]=useState(null);
  useEffect(()=>{
    let active=true;setFailed(false);setCards(null);select([]);setState(null);setInspect(null);
    (async()=>{try{
      const {data,error}=await client.rpc('app_field_notebook_cards');
      if(error||!Array.isArray(data))throw Error('cards');
      if(active)setCards(data.filter(fieldDeckRule));
    }catch{if(active)setFailed(true)}})();
    return()=>{active=false};
  },[client,userId,retry]);
  function choose(card){
    select(old=>{
      if(old.some(c=>c.card_id===card.card_id))return old.filter(c=>c.card_id!==card.card_id);
      const remaining=old.filter(c=>c.species_id!==card.species_id);
      return remaining.length<3?[...remaining,card]:old;
    });
  }
  function move(action){setState(old=>notebookPracticeMove(old,action));setInspect(null)}
  const day=state?Math.min(5,Math.floor(state.step/2)+1):1,done=state?.step===10;
  return h('section',{className:'field-notebook','data-notebook-practice':state?'active':'setup'},
    h('header',{className:'field-heading'},h('span',{className:'field-caption'},t('Pantanal · Treino individual','Pantanal · Solo practice')),h('h1',null,t('Caderno de Campo','Field Notebook'))),
    h('p',{className:'muted small'},t('Fotografe no habitat certo, no seu ritmo. Nenhuma sala online, sorteio ou recompensa comercial.','Photograph wildlife in the right habitat, at your own pace. No online room, random draw or commercial reward.')),
    h('details',{className:'field-rules'},h('summary',null,t('Como jogar','How to play')),
      h('p',null,t('Escolha três espécies. São cinco dias, com duas ações por dia. Jogue uma carta no habitat indicado, fotografe, use Grupo familiar ou retire o apoio da reserva. Cada foto vale 1 ponto; a primeira do local no dia vale +1. Apoio compatível vale +1.','Choose three species. Play five days, two actions per day. Place a card in a suitable habitat, photograph it, use Family Group or draw support from reserve. Each photo scores 1; the first at a site each day adds 1. Compatible support adds 1.'))),
    !state?h(React.Fragment,null,
      h('h2',null,t('Prepare seu baralho','Prepare your deck')),
      h(FieldDeckGuide,{selected,profile:fieldDeckProfile(selected),lang,onInspect:setInspect}),
      inspect&&h('div',{className:'panel'},h('strong',null,inspect.common_name),h('p',{className:'small'},inspect.habitats.map(s=>fieldDeckSiteLabel(s,lang)).join(' · ')),h(FieldEcologyNote,{card:inspect,lang}),h('button',{className:'ghost',onClick:()=>setInspect(null)},t('Fechar','Close'))),
      failed?h('div',null,h('p',{role:'status'},t('Não foi possível consultar suas cartas.','Could not load your cards.')),h('button',{onClick:()=>setRetry(n=>n+1)},t('Tentar novamente','Try again'))):
      cards===null?h('p',{role:'status'},t('Carregando sua coleção…','Loading your collection…')):
      h(React.Fragment,null,
        new Set(cards.map(c=>c.species_id)).size<3&&h('div',{className:'panel'},h('p',null,t('Você precisa de três espécies elegíveis do Pantanal.','You need three eligible Pantanal species.')),h('button',{onClick:()=>onNavigate?.('expedition')},t('Explorar espécies','Explore species'))),
        h('label',null,t('Buscar espécie','Find species'),h('input',{type:'search',value:query,onChange:e=>setQuery(e.target.value)})),
        h('div',{className:'field-card-grid'},cards.filter(c=>c.common_name?.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).map(c=>
          h('div',{key:c.card_id,className:'field-tile'},h('button',{className:'field-card-button','aria-pressed':selected.some(x=>x.card_id===c.card_id),'aria-label':c.common_name+(c.serial_number?' #'+c.serial_number:''),onClick:()=>choose(c)},h(FieldCard,{card:c,lang})),
           h('small',null,selected.some(x=>x.card_id===c.card_id)?t('Selecionada','Selected'):t('Escolher','Choose'))))),
        h('button',{disabled:selected.length!==3,onClick:()=>{setState(notebookPracticeStart(selected));setInspect(null)}},t('Iniciar treino','Start practice')))):
    h(React.Fragment,null,
      h('div',{className:'field-score'},h('strong',null,t('Dia ','Day ')+day+'/5'),h('p',{role:'status'},done?t('Treino concluído','Practice complete'):t('Ação ','Action ')+(state.step%2+1)+'/2'),h('strong',null,state.points+' '+t('pontos','points'))),
      done?h('div',{className:'panel'},h('h2',null,t('Seu diário de campo','Your field journal')),h('p',null,Object.keys(state.visited).length+' / 4 '+t('locais fotografados','sites photographed')),
        h('p',{className:'small muted'},t('Este placar é apenas do treino e não gera cartas ou moedas.','This practice score does not grant cards or coins.')),
        h('button',{onClick:()=>{setState(null);setInspect(null)}},t('Treinar novamente','Practice again'))):
      h(React.Fragment,null,
       h('div',{className:'field-sites'},fieldSites.map(site=>{
        const placed=state.sites[site];
        return h('article',{className:'field-site',key:site},h('h3',null,fieldDeckSiteLabel(site,lang)),h('p',null,placed?placed.card.common_name+(placed.support?' · '+t('Grupo familiar','Family group'):''):t('Vazio','Empty')),
          h('button',{className:'ghost',disabled:!placed||placed.photo_day===day,onClick:()=>move({kind:'photo',site})},t('Fotografar','Photograph')),
          placed&&!placed.support&&state.support>0&&fieldDeckSupportSites(placed.card).includes(site)&&h('button',{className:'ghost',onClick:()=>move({kind:'support',site})},t('Associar apoio','Attach support')));
       })),
       h('h2',null,t('Sua mão','Your hand')),
       h('div',{className:'field-card-grid'},Object.values(state.hand).map(c=>h('div',{className:'field-tile',key:c.card_id},h('button',{className:'field-card-button','aria-label':c.common_name,onClick:()=>setInspect(c)},h(FieldCard,{card:c,lang}))))),
       inspect&&state.hand[inspect.card_id]&&h('div',{className:'panel'},h('strong',null,inspect.common_name),h(FieldEcologyNote,{card:inspect,lang}),
        inspect.habitats.map(site=>h('div',{key:site},h('button',{onClick:()=>move({kind:'play',card:inspect.card_id,site})},t('Jogar em ','Play at ')+fieldDeckSiteLabel(site,lang)+(state.sites[site]?t(' · substituir',' · replace'):'')),
          inspect.ability==='search'&&state.reserve&&h('button',{className:'ghost',onClick:()=>move({kind:'play',card:inspect.card_id,site,search:true})},t('Jogar e buscar apoio','Play and draw support')+' · '+fieldDeckSiteLabel(site,lang)))),
        h('button',{className:'ghost',onClick:()=>setInspect(null)},t('Fechar','Close'))),
       h('p',{className:'small'},t('Apoios na mão: ','Support in hand: ')+state.support),
       h('div',{className:'field-controls'},h('button',{className:'ghost',disabled:!state.reserve,onClick:()=>move({kind:'draw'})},t('Retirar apoio da reserva','Draw support from reserve')),h('button',{className:'ghost',onClick:()=>move({kind:'pass'})},t('Passar ação','Pass action'))),
       h('button',{className:'ghost',onClick:()=>{setState(null);setInspect(null)}},t('Voltar à seleção','Back to selection')))));
}
/* WL_NOTEBOOK_PRACTICE_END */

function FieldNotebook({ client, userId, lang, target, setTarget, onNavigate }) {
  const h = fieldH;
  const {useState, useEffect, useRef} = React;
  const storageKey = 'wildlens.field-notebook.' + userId;
  const [code, setCode] = useState(() => localStorage.getItem(storageKey) || '');
  const [invite, setInvite] = useState('');
  const [room, setRoom] = useState(null);
  const [observations, setObservations] = useState(()=>({code,seen:loadNotebookObservations(userId,code)}));
  useEffect(()=>{if(!room||room.waiting)return;setObservations(prev=>({code:room.code,seen:mergeRevealed(prev.code===room.code?prev.seen:loadNotebookObservations(userId,room.code),notebookRevealed(room))}));},[room,userId]);
  useEffect(()=>{if(observations.code)saveNotebookObservations(userId,observations.code,observations.seen);},[observations,userId]);
  const [cards, setCards] = useState(null);
  const [selected, select] = useState([]);
  const [filter, setFilter] = useState('');
  const [altOnly, setAltOnly] = useState(false);
  const [habitatFilter, setHabitatFilter] = useState('all');
  const [detail, setDetail] = useState(null);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [syncError, setSyncError] = useState('');
  const [copied, setCopied] = useState(false);
  const actionLock = useRef(false);
  const dialog = useRef(null);

  useEffect(() => {
    if (code || cards !== null) return;
    let active = true;
    client.rpc('app_field_notebook_cards').then(({data, error: failure}) => {
      if (!active) return;
      if (failure) setError(failure.message);
      else setCards(data || []);
    });
    return () => { active = false; };
  }, [code, cards, client]);

  useEffect(() => {
    if (!code) return;
    let active = true;
    let timer;
    async function poll() {
      const {data, error: failure} = await client.rpc('app_field_notebook_room', {p_action: 'state', p_code: code});
      if (!active) return;
      if (failure?.message === 'Sala indisponível.') {
        setObservations({code:null,seen:[]});
        localStorage.removeItem(storageKey);
        setRoom(null);
        setCode('');
        setError('A sala não está mais disponível.');
        return;
      }
      setSyncError(failure ? 'Reconectando à partida…' : '');
      if (data) setRoom(current => current && current.code === data.code &&
        (current.step > data.step || (!current.waiting && data.waiting)) ? current : data);
      if (!data || data.step < 20) timer = setTimeout(poll, 1400);
    }
    poll();
    return () => { active = false; clearTimeout(timer); };
  }, [code, client, storageKey]);

  useEffect(() => {
    if (detail && !dialog.current.open) dialog.current.showModal();
  }, [detail]);

  async function send(action, args) {
    if (actionLock.current) return;
    actionLock.current = true;
    setBusy(true);
    setError('');
    try {
      const {data, error: failure} = await client.rpc('app_field_notebook_room', {p_action: action, ...args});
      if (failure) throw failure;
      localStorage.setItem(storageKey, data.code);
      setRoom(current => current && current.code === data.code && current.step > data.step ? current : data);
      setCode(data.code);
      setDetail(null);
    } catch (failure) {
      if (failure.message === 'Sala indisponível.') {
        setRoom(null);setCode('');setDetail(null);setObservations({code:null,seen:[]});
        try { localStorage.removeItem(storageKey); } catch {}
      }
      setError(failure.message || 'Não foi possível concluir a ação.');
    } finally {
      actionLock.current = false;
      setBusy(false);
    }
  }

  function move(kind, options = {}) {
    send('move', {p_code: code, p_step: room.step, p_move: {kind, ...options}});
  }

  function inspect(card, source) {
    setDetail({card, source});
    setFlipped(false);
  }

  function toggleCard(card) {
    const exists = selected.some(item => item.card_id === card.card_id);
    if (exists) select(selected.filter(item => item.card_id !== card.card_id));
    else {
      const other = selected.filter(item => item.species_id !== card.species_id);
      if (other.length === 3) {
        setError('Remova uma espécie para adicionar outra.');
        return;
      }
      select([...other, card]);
    }
    setError('');
    setDetail(null);
  }

  function returnToLobby() {
    clearNotebookObservations(userId,code);
    setObservations({code:null,seen:[]});
    localStorage.removeItem(storageKey);
    setRoom(null);
    setCode('');
    setError('');
    setSyncError('');
    setCopied(false);
    setCards(null);
    setHabitatFilter('all');
    select([]);
  }

  const own = room?.players[room.me];
  const rival = room?.players[1 - (room?.me ?? 0)];
  const turn = room && !room.waiting && room.step < 20 && room.turn === room.me;
  const finished = room?.step === 20;
  const disabled = !turn || busy || !!syncError;
  const hand = own ? Object.values(own.hand).sort((a,b) => a.common_name.localeCompare(b.common_name,'pt-BR') || a.card_id.localeCompare(b.card_id)) : [];
  const deckProfile = fieldDeckProfile(selected);
  const visible = cards?.filter(card => (!altOnly || card.alt_art) &&
    card.common_name.toLocaleLowerCase('pt-BR').includes(filter.trim().toLocaleLowerCase('pt-BR')) &&
    fieldDeckMatches(card, habitatFilter, selected, deckProfile));
  const ids = selected.map(card => card.card_id);

  function cardTile(card, source, marked) {
    return h('div', {key: card.card_id, className: 'field-tile'},
      h('button', {className: 'field-card-button', onClick: () => inspect(card, source),
        'aria-label': card.common_name + (card.alt_art ? ', foto alternativa' : '') + (card.serial_number ? ', número ' + card.serial_number : ''),
        'aria-pressed': source === 'collection' ? marked : undefined},
        h(FieldCard, {card, lang})),
      source === 'collection' && h('small', {className: 'field-card-label'},
        [marked && 'Selecionada', card.alt_art && 'Foto alternativa', rarityLabel(card.rarity_tier, lang === 'en')].filter(Boolean).join(' · ')));
  }

  function siteTile(site) {
    const playerCard = own.sites[site];
    const opponentCard = rival.sites[site];
    return h('article', {className: 'field-site', key: site},
      h('h3', null, site),
      h('small', null, room.first_photos[site] ? 'Primeira foto do dia já registrada' : 'Primeira foto do dia vale +1'),
      h('div', {className: 'field-site-row'}, h('span', null, own.name), playerCard ?
        h('button', {className: 'ghost', onClick: () => inspect(playerCard.card, 'board')},
          playerCard.card.common_name + (playerCard.support ? ' · Grupo familiar' : '')) : h('span', null, 'Vazio')),
      h('div', {className: 'field-site-row'}, h('span', null, rival.name), opponentCard ?
        h('button', {className: 'ghost', onClick: () => inspect(opponentCard.card, 'board')},
          opponentCard.card.common_name + (opponentCard.support ? ' · Grupo familiar' : '')) : h('span', null, 'Vazio')),
      h('button', {className: 'ghost', disabled: disabled || !playerCard || playerCard.photo_day === room.day,
        onClick: () => move('photo', {site})}, 'Fotografar'));
  }

  function detailActions() {
    const {card, source} = detail;
    if (source === 'collection') {
      const marked = ids.includes(card.card_id);
      const swap = selected.some(item => item.species_id === card.species_id);
      return h('button', {onClick: () => toggleCard(card)}, marked ? 'Remover do baralho' : swap ? 'Trocar a cópia no baralho' : 'Escolher para o baralho');
    }
    if (source !== 'hand' || !turn || !own.hand[card.card_id]) return null;
    const sites = card.support ? fieldSites.filter(site => {
      const target = own.sites[site];
      const allowed = {search: fieldSites, lagoon: ['Lagoa'], flood: ['Campo inundável'], forest: ['Mata ciliar']};
      return target && !target.support && allowed[target.card.ability]?.includes(site);
    }) : card.habitats;
    return sites.length ? h('div', {className: 'field-detail-actions'}, sites.map(site =>
      h('div', {key: site},
        h('button', {disabled, onClick: () => move(card.support ? 'support' : 'play', {site, card: card.card_id})},
          (card.support ? 'Associar em ' : 'Jogar em ') + site + (!card.support && own.sites[site] ? ' · substituir' : '')),
        card.ability === 'search' && own.reserve && h('button', {className: 'ghost', disabled,
          onClick: () => move('play', {site, card: card.card_id, search: true})}, 'Jogar em ' + site + ' e buscar apoio'))))
      : h('p', null, 'Você precisa ter uma espécie compatível no local indicado.');
  }

  let outcome;
  if (finished) {
    const gap = own.points - rival.points || Object.keys(own.visited).length - Object.keys(rival.visited).length;
    outcome = gap === 0 ? 'Empate' : (gap > 0 ? own.name : rival.name) + ' venceu';
  }
  return h('section', {className: 'field-notebook'},
    h('header', {className: 'field-heading'}, h('span', {className: 'field-caption'}, code ? 'Pantanal · Partida amistosa' : 'Pantanal · Escolha como jogar'),
      h('h1', null, 'Caderno de Campo')),
    !code && window.WildLensTraining && h(window.WildLensTraining, {client, cards, busy, lang, failed: !!error}),
    h('details', {className: 'field-rules'}, h('summary', null, code ? 'Como jogar' : 'Como jogar a partida por código'),
      h('p', null, 'São cinco dias, com duas ações alternadas por pessoa a cada dia. Jogue uma espécie, fotografe uma carta sua em campo, use Grupo familiar ou compre o apoio da reserva. Uma foto vale 1 ponto e a primeira do local no dia vale +1. Cada carta em campo pode ser fotografada uma vez por dia. Em empate de pontos, vence quem fotografou em mais locais diferentes.')),
    error && h('p', {role: 'alert', className: 'field-alert'}, error),
    syncError && h('p', {role: 'status'}, syncError),
    !code && h(React.Fragment, null,
      h('h2', null, 'Partida por código · Prepare seu baralho'),
      h('p', null, 'Escolha três espécies do Pantanal da sua coleção. Uma carta Grupo familiar entra na mão e outra fica na reserva.'),
      h(FieldDeckGuide, {selected, profile:deckProfile, lang, onInspect:card => inspect(card,'collection')}),
      h('div', {className: 'field-lobby-actions'},
        h('button', {disabled: selected.length !== 3 || busy, onClick: () => send('create', {p_cards: ids})}, 'Criar sala'),
        h('form', {onSubmit: event => { event.preventDefault(); send('join', {p_cards: ids, p_code: invite}); }},
          h('label', null, 'Código da sala', h('input', {value: invite, maxLength: 12, autoCapitalize: 'characters',
            onChange: event => setInvite(event.target.value.toUpperCase().replace(/[^0-9A-F]/g, ''))})),
          h('button', {disabled: selected.length !== 3 || invite.length !== 12 || busy}, 'Entrar na sala'))),
      cards && h('div', {className: 'field-filters'},
        h('label', null, 'Buscar espécie', h('input', {type: 'search', value: filter, onChange: event => setFilter(event.target.value)})),
        h('label', null, lang === 'en' ? 'Site' : 'Local', h('select', {value:habitatFilter, onChange:event => setHabitatFilter(event.target.value)},
          h('option', {value:'all'}, lang === 'en' ? 'All sites' : 'Todos os locais'),
          h('option', {value:'missing'}, lang === 'en' ? 'Uncovered sites' : 'Locais não cobertos'),
          fieldSites.map(site => h('option', {key:site,value:site}, fieldDeckSiteLabel(site,lang))))),
        h('label', null, h('input', {type: 'checkbox', checked: altOnly, onChange: event => setAltOnly(event.target.checked)}), 'Fotos alternativas')),
      cards && new Set(cards.map(card => card.species_id)).size < 3 &&
        h('p', null, 'A sala por código exige três espécies elegíveis da sua coleção. Você já pode jogar o treino com empréstimos.'),
      cards === null && !error && h('p', {role: 'status'}, 'Carregando sua coleção…'),
      visible && h('div', {className: 'field-card-grid'}, visible.map(card => cardTile(card, 'collection', ids.includes(card.card_id)))),
      visible?.length === 0 && cards.length > 0 && h('p', null, 'Nenhuma carta encontrada com estes filtros.')),
    code && !room && h('p', {role: 'status'}, 'Conectando à sala…'),
    room?.waiting && h('div', {className: 'field-waiting'},
      h('h2', null, 'Convide outro jogador'),
      h('p', null, 'Envie este código à outra pessoa. A partida começa assim que ela entrar com seu baralho.'),
      h('strong', {className: 'field-code'}, code),
      h('button', {className: 'ghost', onClick: async () => {
        try { await navigator.clipboard.writeText(code); setCopied(true); }
        catch { setCopied(false); }
      }}, copied ? 'Copiado' : 'Copiar código'),
      h('button', {className: 'ghost', onClick: returnToLobby}, 'Voltar à seleção')),
    room && !room.waiting && h(React.Fragment, null,
      h('div', {className: 'field-score'},
        h('strong', null, own.name + ' · ' + own.points),
        h('p', {role: 'status', 'aria-live': 'polite'}, finished ? outcome : 'Dia ' + room.day + '/5 · ' + (turn ? 'Sua vez' : 'Vez de ' + rival.name)),
        h('strong', null, rival.name + ' · ' + rival.points)),
      finished && h(MatchDiscoveries,{seen:mergeRevealed(observations.code===room.code?observations.seen:loadNotebookObservations(userId,room.code),notebookRevealed(room)),userId,lang,target,setTarget,onNavigate}),
      h('div', {className: 'field-sites'}, fieldSites.map(siteTile)),
      h('h2', null, 'Sua mão'),
      h('div', {className: 'field-card-grid'}, hand.map(card => cardTile(card, 'hand'))),
      hand.length === 0 && h('p', null, 'Sua mão está vazia.'),
      h('div', {className: 'field-controls'},
        finished ? h('button', {onClick: returnToLobby}, 'Voltar à seleção') : h(React.Fragment, null,
          h('button', {className: 'ghost', disabled: disabled || !own.reserve, onClick: () => move('draw')}, 'Comprar apoio da reserva'),
          h('button', {className: 'ghost', disabled, onClick: () => move('pass')}, 'Passar a vez'))),
      h('details', {className: 'field-rules'}, h('summary', null, 'Diário da partida'),
        h('ol', null, room.history.slice().reverse().map((entry, index) =>
          h('li', {key: room.history.length - index}, 'Dia ' + entry.day + ' · ' + room.players[entry.player].name + ' · ' + entry.note))))),
    detail && h('dialog', {className: 'field-dialog', ref: dialog, onClose: () => setDetail(null),
        'aria-labelledby': 'field-card-title', 'data-species-id': detail.card.species_id || '',
        'data-ecology-profile': fieldNotebookEcologyProfileForCard(detail.card) ? 'available' : 'missing'},
      h('div', {className: 'field-dialog-top'},
        h('h2', {id: 'field-card-title'}, detail.card.common_name),
        h('button', {className: 'ghost', onClick: () => dialog.current.close(), 'aria-label': 'Fechar carta'}, 'Fechar')),
      h('div', {className: 'field-dialog-card'}, h(FieldCard, {card: detail.card, lang, flipped})),
      h('button', {className: 'ghost', onClick: () => setFlipped(!flipped)}, flipped ? 'Ver frente' : 'Ver verso'),
      detail.card.alt_art && h('p', {className: 'field-caption'}, 'Foto alternativa'),
      h('p', null, detail.card.support ? fieldSupportText : fieldAbilities[detail.card.ability]),
      h(FieldEcologyNote, {card:detail.card, lang}),
      error && h('p', {role: 'alert', className: 'field-alert'}, error),
      detailActions()));
}

const NotebookView = React.createContext(null);

function notebookStats(rule,lang='pt') {
  const h = React.createElement,en=lang==='en';
  const habitats = rule?.habitats || [];
  const short = en?{'Campo inundável':'Flooded field','Mata ciliar':'Riparian forest'}:{'Campo inundável':'Campo','Mata ciliar':'Mata'};
  const cell = (value, label) => h('div', {className:'stat'}, h('div',{className:'v'},value),h('div',{className:'l'},label));
  const action = en?{search:'Search',lagoon:'Lagoon',flood:'Field',forest:'Forest',none:'Photo'}:{search:'Buscar',lagoon:'Lagoa',flood:'Campo',forest:'Mata',none:'Foto'};
  return h('div',{className:'statrow notebook-statrow'},
    cell(habitats.map(site=>short[site] || site).join(' / ') || '—',en?'Habitat':'Habitat'),
    cell(action[rule?.ability] || '—',rule?.ability && rule.ability !== 'none' ? (en?'Family group':'Grupo familiar') : (en?'Field record':'Registro')));
}

function NotebookCollection({client,userId,lang='pt',children}) {
  const h=React.createElement,en=lang==='en',storageKey='wl_collection_view_'+userId;
  const [mode,setMode]=React.useState(()=>{try{return localStorage.getItem(storageKey)==='campo'?'campo':'super'}catch{return 'super'}});
  const [rules,setRules]=React.useState(null),[failure,setFailure]=React.useState(false),[loading,setLoading]=React.useState(false),[attempt,retry]=React.useState(0);
  React.useEffect(()=>{
    if(mode!=='campo'){setRules(null);setFailure(false);setLoading(false);return}
    let active=true;setRules(null);setFailure(false);setLoading(true);
    client.rpc('app_field_notebook_cards').then(({data,error})=>{
      if(!active)return;
      if(error){setFailure(true);return}
      setRules(new Map((data||[]).map(card=>[card.card_id,card])));
    }).catch(()=>{if(active)setFailure(true)}).finally(()=>{if(active)setLoading(false)});
    return ()=>{active=false};
  },[client,userId,mode,attempt]);
  function changeMode(next){
    setMode(next);
    try{localStorage.setItem(storageKey,next)}catch{}
  }
  return h('section',{className:'wl-collection-view','data-mode':mode},
    h('div',{className:'wl-collection-view-head'},
      h('div',null,h('span',{className:'wl-eyebrow'},en?'WILDLENS • COLLECTION':'WILDLENS • ACERVO'),
        h('h1',null,en?'Field collection':'Coleção de campo')),
      h('div',{className:'notebook-view-switch',role:'group','aria-label':en?'Card view':'Visualização das cartas'},
        [['super',en?'Super Trump':'Super Trunfo'],['campo',en?'Field Notebook':'Caderno de Campo']].map(([key,title])=>
          h('button',{key,type:'button',className:mode===key?'':'ghost','aria-pressed':mode===key,onClick:()=>changeMode(key)},title)))),
    mode==='campo'&&loading&&h('p',{className:'wl-collection-mode-status',role:'status'},en?'Loading Field Notebook details…':'Carregando dados do Caderno de Campo…'),
    mode==='campo'&&failure&&h('div',{className:'wl-collection-mode-error',role:'alert'},
      h('span',null,en?'Field Notebook details are unavailable.':'Os dados do Caderno de Campo estão indisponíveis.'),
      h('button',{type:'button',className:'ghost',onClick:()=>retry(value=>value+1)},en?'Try again':'Tentar novamente')),
    h(NotebookView.Provider,{value:mode==='campo'?{rules,failure,lang}:null},children));
}
function notebookDetails(view,card) {
  const rule=view.rules?.get(card.card_id),en=view.lang==='en',t=(pt,eg)=>en?eg:pt;
  if(!rule)return React.createElement('p',null,view.failure?t('Dados do Caderno indisponíveis.','Field Notebook data is unavailable.'):view.rules?t('Esta espécie ainda não participa do teste do Pantanal.','This species is not part of the Pantanal pilot yet.'):t('Carregando dados do Caderno…','Loading Field Notebook data…'));
  return React.createElement('div',null,React.createElement('b',null,t('Habitats','Habitats')),React.createElement('p',null,rule.habitats.map(site=>fieldDeckSiteLabel(site,view.lang)).join(' · ')),
    React.createElement('b',null,t('Função no Caderno de Campo','Field Notebook role')),React.createElement('p',null,en?({search:'On play, search for a Family Group in the reserve. With support, photos of this card are worth +1.',lagoon:'With a Family Group, photos of this card at the Lagoon are worth +1.',flood:'With a Family Group, photos of this card in the Flooded Field are worth +1.',forest:'With a Family Group, photos of this card in the Riparian Forest are worth +1.',none:'Photograph this habitat to score points.'}[rule.ability]||fieldAbilities[rule.ability]):fieldAbilities[rule.ability]),React.createElement(FieldEcologyNote,{card:rule,lang:view.lang}));
}
