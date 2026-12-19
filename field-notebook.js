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
        clearNotebookObservations(userId,code);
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
    !code && window.WildLensTraining && h(window.WildLensTraining, {key:userId, userId, client, cards, busy, lang, failed: !!error}),
    h(!code && window.WildLensTraining ? 'details' : React.Fragment, !code && window.WildLensTraining ? {className:'ptl-legacy'} : null,
    !code && window.WildLensTraining && h('summary', null, 'Salas clássicas · 3 espécies · códigos antigos'),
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
      visible?.length === 0 && cards.length > 0 && h('p', null, 'Nenhuma carta encontrada com estes filtros.'))),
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
