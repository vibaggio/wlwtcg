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
function fieldPhoto(card) {
  return card.image_url && fieldH('img', {key:card.card_id, src:card.image_url, alt:'',
    style:{objectPosition:(card.focal_x ?? 50)+'% '+(card.focal_y ?? 50)+'%'},
    onError:e=>{e.currentTarget.hidden=true}});
}
function fieldQuery(value) {
  return String(value || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
}
function fieldAbilityText(card,lang) {
  if (lang !== 'en') return card.support ? fieldSupportText : fieldAbilities[card.ability];
  if (card.support) return 'Pair with a compatible species to score more for photos at the indicated site.';
  return {search:'On play, search for a Family Group in the reserve. With support, photos of this card are worth +1.',
    lagoon:'With a Family Group, photos of this card at the Lagoon are worth +1.',
    flood:'With a Family Group, photos of this card in the Flooded Field are worth +1.',
    forest:'With a Family Group, photos of this card in the Riparian Forest are worth +1.',
    none:'Photograph this habitat to score points.'}[card.ability] || fieldAbilities[card.ability];
}
function FieldDeckGuide({selected, profile, lang, onInspect}) {
  const h = fieldH, en = lang === 'en', t = (pt, eg) => en ? eg : pt;
  return h('section', {className:'field-deck-guide', 'aria-label':t('Seu baralho','Your deck')},
    h('div', {className:'field-deck-summary', role:'status'},
      h('strong', null, selected.length + '/3 ' + t('espécies','species')),
      h('span', {className:'ea-deck-marks','aria-hidden':true}, [0,1,2].map(i=>h('i',{key:i,'data-filled':!!selected[i]})))),
    selected.length > 0 && h('div', {className:'field-deck-selected'},
      selected.map(card => h('button', {key:card.card_id, type:'button', className:'ghost',
        onClick:() => onInspect(card),
        'aria-label':t('Consultar selecionada: ','Inspect selected: ') + card.common_name + (card.serial_number != null ? ' #' + card.serial_number : '')},
        fieldPhoto(card),h('span',null,card.common_name),card.serial_number != null && h('small', {className:'field-deck-serial'}, ' #' + card.serial_number)))),
    !profile ? h('p', {className:'small'}, t('Dados de estratégia indisponíveis.','Strategy details unavailable.')) :
    h('details', {className:'field-deck-details'},
      h('summary', null, t('Cobertura e Grupo familiar','Coverage and Family group')),
      h('div',{className:'ea-coverage'},
        h('span', null, profile.covered + '/4 ' + t('locais possíveis','possible sites')),
        h('span', null, t('Até ','Up to ') + profile.simultaneous + t(' em campo',' on board'))),
      h('ul', {className:'field-deck-sites'}, profile.sites.map(({site,count,support}) =>
        h('li', {key:site}, h('span', null, fieldDeckSiteLabel(site,lang)),
          h('strong', null, count + '/3'),
          support > 0 && h('small', null, support + ' ' + t('com apoio','support-compatible'))))),
      h('p', {className:'small'}, t('Grupo familiar: ','Family group: ') + profile.support + ' ' + (profile.support === 1 ? t('espécie compatível','compatible species') : t('espécies compatíveis','compatible species'))),
      h('p', {className:'small'}, t('A cobertura mostra onde você pode jogar. A pontuação depende das suas ações.','Coverage shows where you can play. Your moves determine your score.'))));
}

function FieldCard({ card, lang, flipped = false }) {
  const h = fieldH, en = lang === 'en';
  if (flipped) return h('div', { className: 'field-card-back' }, h(CardBack));
  if (card.support) return h('div', { className: 'field-support-face' },
    h('span', { className: 'field-caption' }, en ? 'Support card' : 'Carta de apoio'),
    h('strong', null, en ? 'Family group' : 'Grupo familiar'),
    h('small', null, en ? 'Pair with a compatible species' : 'Associe a uma espécie compatível'));
  return h(CardFace, { c: card, lang, fieldInfo: notebookStats(card,lang) });
}

function FieldNotebook({ client, userId, lang, target, setTarget, onNavigate }) {
  const h = fieldH, en = lang === 'en', t = (pt, eg) => en ? eg : pt;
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
  const [attempt, retry] = React.useReducer(n=>n+1,0);
  const [classic,showClassic] = useState(!!code);
  const [loadFailed, failLoad] = useState(false);
  const deck = useRef(null);
  const actionLock = useRef(false);
  const dialog = useRef(null);

  useEffect(() => {
    if (code || cards !== null) return;
    let active = true;
    failLoad(false);
    (async () => {
      try {
        const {data,error:failure} = await client.rpc('app_field_notebook_cards');
        if (failure) throw failure;
        if (active) setCards(data || []);
      } catch { if (active) failLoad(true); }
    })();
    return () => { active = false; };
  }, [code, cards, client, attempt]);

  useEffect(() => {
    if (!code) return;
    let active = true;
    let timer;
    async function poll() {
      let data, failure;
      try {
        ({data,error:failure} = await client.rpc('app_field_notebook_room', {p_action:'state', p_code:code}));
      } catch { failure = true; }
      if (!active) return;
      if (failure?.message === 'Sala indisponível.') {
        clearNotebookObservations(userId,code);
        setObservations({code:null,seen:[]});
        localStorage.removeItem(storageKey);
        setRoom(null);
        setCode('');
        setError(t('A sala não está mais disponível.','This room is no longer available.'));
        return;
      }
      setSyncError(failure || !data ? t('Reconectando à partida…','Reconnecting to the match…') : '');
      if (data) setRoom(current => current && current.code === data.code &&
        (current.step > data.step || (!current.waiting && data.waiting)) ? current : data);
      if (!data || data.step < 20) timer = setTimeout(poll, 1400);
    }
    poll();
    return () => { active = false; clearTimeout(timer); };
  }, [code, client, storageKey, lang]);

  useEffect(() => {
    if (!detail) return;
    const element = dialog.current, trigger = document.activeElement;
    if (!element.open) element.showModal();
    return () => {
      element.close();
      if (trigger?.isConnected) trigger.focus({preventScroll:true});
      else deck.current?.focus({preventScroll:true});
    };
  }, [detail]);

  async function send(action, args) {
    if (actionLock.current || (action !== 'move' && selected.length !== 3)) return;
    if (action === 'join' && !/^[0-9A-F]{12}$/.test(args.p_code)) return;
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
      setError(failure.message || t('Não foi possível concluir a ação.','Could not complete this action.'));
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
    if (busy || actionLock.current) return;
    const exists = selected.some(item => item.card_id === card.card_id);
    if (exists) select(selected.filter(item => item.card_id !== card.card_id));
    else {
      const other = selected.filter(item => item.species_id !== card.species_id);
      if (other.length === 3) {
        setError(t('Remova uma espécie para adicionar outra.','Remove a species to add another.'));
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
    setInvite('');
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
  const query = fieldQuery(filter);
  const visible = cards?.filter(card => (!altOnly || card.alt_art) &&
    (!query || [card.common_name,card.scientific_name].some(name=>fieldQuery(name).includes(query))) &&
    fieldDeckMatches(card, habitatFilter, selected, deckProfile));
  const ids = selected.map(card => card.card_id);
  const same = card => selected.some(c=>c.species_id===card.species_id);
  const fullFor = card => ids.length === 3 && !same(card);
  const ready = ids.length === 3 && !busy;
  const family = t('Grupo familiar','Family group');

  function choice(card,long=false) {
    if (ids.includes(card.card_id)) return long ? t('Remover do baralho','Remove from deck') : t('Remover','Remove');
    if (same(card)) return long ? t('Trocar a cópia no baralho','Swap copy in deck') : t('Trocar cópia','Swap copy');
    return long ? t('Escolher para o baralho','Add to deck') : t('Escolher','Choose');
  }

  function cardTile(card, source) {
    const collection = source==='collection', marked = ids.includes(card.card_id);
    const name = (card.support ? family : card.common_name) + (card.alt_art ? t(', foto alternativa',', alternate photo') : '') +
      (card.serial_number != null ? t(', número ',', number ') + card.serial_number : '');
    return h('div', {key:card.card_id, className:'field-tile'},
      h('button', {type:'button', className:'field-card-button', onClick:()=>inspect(card, source),
        title:t('Ver carta','View card'),'aria-haspopup':'dialog',
        'aria-label':name,'aria-pressed':collection ? marked : undefined}, h(FieldCard, {card, lang})),
      collection && h(React.Fragment,null,
        h('small', {className:'field-card-label'}, [card.alt_art && t('Foto alternativa','Alternate photo'),rarityLabel(card.rarity_tier,en)].filter(Boolean).join(' · ')),
        h('button',{type:'button',className:'ea-pick',disabled:busy || fullFor(card),
          'aria-label':choice(card)+' · '+name, 'data-selected':marked,
          onClick:()=>toggleCard(card)}, h('span',{'aria-hidden':true},marked?'−':same(card)?'↔':'+'), choice(card))));
  }

  function siteTile(site) {
    const playerCard = own.sites[site], taken = playerCard && playerCard.photo_day === room.day;
    const row = player => {
      const item=player.sites[site];
      return h('div',{className:'field-site-row'},h('span',null,player.name), item ?
        h('button',{className:'ghost', onClick:()=>inspect(item.card,'board')},fieldPhoto(item.card),
          h('span',null,item.card.common_name, item.support && h('small',null,family))) : h('span',null,t('Vazio','Empty')));
    };
    return h('article', {className:'field-site',key:site},
      h('h3',null,fieldDeckSiteLabel(site,lang)),
      !finished && h('small',null,room.first_photos[site] ? t('Primeira foto já registrada','First photo taken') : t('Primeira foto do dia +1','First photo today +1')),
      row(own),row(rival),
      !finished && h('button',{disabled:disabled || !playerCard || taken,onClick:()=>move('photo',{site})},
        taken ? t('Já fotografada','Already photographed') : t('Fotografar','Take photo')));
  }

  function detailActions() {
    const {card, source} = detail;
    if (source === 'collection') {
      return h(React.Fragment,null,
        fullFor(card) && h('p',null,t('Remova uma espécie para adicionar outra.','Remove a species to add another.')),
        h('button',{disabled:busy || fullFor(card),onClick:()=>toggleCard(card)},choice(card,true)));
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
          (card.support ? t('Associar em ','Pair at ') : t('Jogar em ','Play at ')) + fieldDeckSiteLabel(site,lang) + (!card.support && own.sites[site] ? t(' · substituir',' · replace') : '')),
        card.ability === 'search' && own.reserve && h('button', {className: 'ghost', disabled,
          onClick: () => move('play', {site, card: card.card_id, search: true})}, t('Jogar em ','Play at ') + fieldDeckSiteLabel(site,lang) + t(' e buscar apoio',' and get support')))))
      : h('p', null, t('Você precisa ter uma espécie compatível no local indicado.','Play a compatible species at the indicated site first.'));
  }

  let outcome;
  if (finished) {
    const gap = own.points - rival.points || Object.keys(own.visited).length - Object.keys(rival.visited).length;
    outcome = gap === 0 ? t('Empate','Draw') : (gap > 0 ? own.name : rival.name) + t(' venceu',' won');
  }
  const rules = h('details',{className:'field-rules'},
    h('summary',null,t('Como jogar','How to play')),
    h('ul',null,[
      t('Escolha três espécies diferentes do Pantanal. Você recebe uma carta Grupo familiar na mão e outra na reserva.',
        'Choose three different Pantanal species. One Family Group card goes into your hand and another into the reserve.'),
      t('A partida dura cinco dias. Cada pessoa faz duas ações por dia, alternando as jogadas.',
        'Play for five days. Take turns, with two actions per player each day.'),
      t('A cada vez, jogue uma espécie, fotografe, associe um Grupo familiar ou compre o apoio da reserva.',
        'On your turn, play a species, take a photo, pair a Family Group or draw support from the reserve.'),
      t('Cada foto vale 1 ponto. A primeira de cada local no dia vale mais 1. Fotografe cada carta em campo uma vez por dia.',
        'Each photo scores 1 point. The first at each site each day earns an extra point. Each card can be photographed once a day.'),
      t('Em caso de empate, vence quem fotografou em mais locais diferentes.',
        'If scores are tied, the player who photographed at more sites wins.')
    ].map((line,i)=>h('li',{key:i},line))));
  const enough = cards && new Set(cards.map(card=>card.species_id)).size >= 3;
  return h('section',{className:'field-notebook','data-room':!!code},
    h('div',{className:'ea-field-cover'},
      h('header',{className:'field-heading'},
        h('span',{className:'field-caption'},code ? t('Pantanal · Partida amistosa','Pantanal · Friendly match') : 'Pantanal'),
        h('h1',null,t('Caderno de Campo','Field Notebook'))),
      !code && window.WildLensTraining && h(window.WildLensTraining,{key:userId,userId,client,cards,busy,lang,failed:loadFailed})),
    code && rules,
    error && h('p',{role:'alert',className:'field-alert'},error),
    syncError && h('p',{role:'status'},syncError),
    !code && h(window.WildLensTraining ? 'details' : React.Fragment,
      window.WildLensTraining ? {className:'ptl-legacy',open:classic,onToggle:e=>{if(e.target===e.currentTarget)showClassic(e.currentTarget.open)}} : null,
      window.WildLensTraining && h('summary',null,t('Salas clássicas · 3 espécies · códigos antigos','Classic rooms · 3 species · old codes')),
      (!window.WildLensTraining || classic) && h(React.Fragment,null,
      h('div',{className:'ea-field-title'},
        h('h2',null,t('Partida por código','Play by code')),rules),
      cards === null && !loadFailed && h('p',{role:'status'},t('Carregando sua coleção…','Loading your collection…')),
      loadFailed && h('div',{className:'field-alert',role:'alert'},
        t('Não foi possível carregar suas cartas.','Could not load your cards.'),' ',
        h('button',{type:'button',onClick:retry},t('Tentar novamente','Try again'))),
      cards && h(React.Fragment,null,
        h('p',{className:'ea-deck-hint'},enough ?
          t('Escolha três espécies diferentes.','Choose three different species.') :
          t('Você precisa de três espécies do Pantanal para jogar por código. No treino, pode usar cartas emprestadas.',
            'You need three Pantanal species to play by code. You can use loan cards in practice.')),
        cards.length > 0 && h('div',{className:'ea-field-lobby'},
          h('div',{className:'ea-field-deck',ref:deck,tabIndex:-1},
            h(FieldDeckGuide, {selected, profile:deckProfile, lang, onInspect:card => inspect(card,'collection')}),
            h('div',{className:'field-lobby-actions'},
              h('button',{disabled:!ready,onClick:()=>send('create', {p_cards: ids})},t('Criar sala','Create room')),
              h('details',null,h('summary',null,t('Tenho um código','I have a code')),
                h('form',{onSubmit:event=>{
                  event.preventDefault();
                  if (ready && invite.length===12) send('join', {p_cards: ids, p_code: invite});
                }},
                  h('label',null,t('Código da sala','Room code'),h('input',{value:invite,autoCapitalize:'characters',autoComplete:'off',
                    placeholder:t('12 caracteres','12 characters'),spellCheck:false,
                    onChange:event=>setInvite(event.target.value.toUpperCase().replace(/[^0-9A-F]/g,'').slice(0,12))})),
                  h('button',{disabled:!ready || invite.length!==12},t('Entrar na sala','Join room')))))),
          h('div',{className:'ea-field-cards'},
            h('div',{className:'field-filters'},
              h('input',{type:'search','aria-label':t('Buscar espécie','Search species'),placeholder:t('Buscar','Search'),
                value:filter,onChange:event=>setFilter(event.target.value)}),
              h('select',{'aria-label':t('Local','Site'),value:habitatFilter,onChange:event=>setHabitatFilter(event.target.value)},
                h('option',{value:'all'},t('Todos os locais','All sites')),
                h('option',{value:'missing'},t('Novos locais','New sites')),
                fieldSites.map(site=>h('option',{key:site,value:site},fieldDeckSiteLabel(site,lang)))),
              h('label',null,h('input',{type:'checkbox',checked:altOnly,onChange:event=>setAltOnly(event.target.checked)}),t('Fotos alternativas','Alternate photos'))),
            visible.length ? h('div',{className:'field-card-grid'},visible.map(card=>cardTile(card,'collection'))) :
              h('div',{className:'ea-field-empty',role:'status'},
                h('p',null,t('Nenhuma carta encontrada com estes filtros.','No cards match these filters.')),
                h('button',{onClick:()=>{setFilter('');setAltOnly(false);setHabitatFilter('all')}},t('Limpar filtros','Clear filters'))),
            !!selected.length && h('button',{className:'ea-back-deck',onClick:()=>{
              deck.current.focus({preventScroll:true});deck.current.scrollIntoView({block:'start'});
            }},t('Ver baralho','View deck')+' · '+ids.length+'/3 ↑')))))),
    code && !room && h('p',{role:'status'},t('Conectando à sala…','Connecting to the room…')),
    room?.waiting && h('div',{className:'field-waiting'},
      h('h2',null,t('Convide alguém para jogar','Invite another player')),
      h('p',null,t('Envie o código. A partida começa quando a outra pessoa entrar.','Share this code. Play starts when the other player joins.')),
      h('strong',{className:'field-code'},code),
      h('button',{onClick:async()=>{
        try { await navigator.clipboard.writeText(code); setCopied(true); }
        catch { setCopied(false); }
      }},copied ? t('Copiado','Copied') : t('Copiar código','Copy code')),
      h('button',{className:'ghost',onClick:returnToLobby},t('Voltar à seleção','Back to selection'))),
    room && !room.waiting && h(React.Fragment,null,
      h('div',{className:'field-score'},
        h('strong',null,own.name,h('b',null,own.points)),
        h('p',{role:'status','aria-live':'polite'},finished ? outcome : t('Dia ','Day ')+room.day+'/5 · '+(turn?t('Sua vez','Your turn'):t('Vez de ','Turn for ')+rival.name)),
        h('strong',null,rival.name,h('b',null,rival.points))),
      finished && h(MatchDiscoveries,{seen:mergeRevealed(observations.code===room.code?observations.seen:loadNotebookObservations(userId,room.code),notebookRevealed(room)),userId,lang,target,setTarget,onNavigate}),
      h('div',{className:'field-sites'},fieldSites.map(siteTile)),
      h('h2',null,t('Sua mão','Your hand')),
      h('div',{className:'field-card-grid'},hand.map(card=>cardTile(card,'hand'))),
      hand.length===0 && h('p',null,t('Sua mão está vazia.','Your hand is empty.')),
      h('div',{className:'field-controls'},
        finished ? h('button',{onClick:returnToLobby},t('Voltar à seleção','Back to selection')) : h(React.Fragment,null,
          h('button',{disabled:disabled || !own.reserve,onClick:()=>move('draw')},t('Comprar apoio da reserva','Draw support from reserve')),
          h('button',{className:'ghost',disabled,onClick:()=>move('pass')},t('Passar a vez','Pass turn')))),
      h('details',{className:'field-rules'},h('summary',null,t('Diário da partida','Match log')),
        h('ol',null,room.history.slice().reverse().map((entry,index)=>
          h('li',{key:room.history.length-index},t('Dia ','Day ')+entry.day+' · '+room.players[entry.player].name+' · '+entry.note))))),
    detail && h('dialog',{className:'field-dialog',ref:dialog,onClose:()=>setDetail(null),
        'aria-labelledby':'field-card-title','data-species-id':detail.card.species_id || '',
        'data-ecology-profile': fieldNotebookEcologyProfileForCard(detail.card) ? 'available' : 'missing'},
      h('div',{className:'field-dialog-top'},
        h('h2',{id:'field-card-title'},detail.card.support?family:detail.card.common_name),
        h('button',{className:'ghost',onClick:()=>dialog.current.close(),'aria-label':t('Fechar carta','Close card')},t('Fechar','Close'))),
      h('div',{className:'field-dialog-card'},h(FieldCard,{card:detail.card,lang,flipped})),
      h('button',{className:'ghost',onClick:()=>setFlipped(!flipped)},flipped?t('Ver frente','Show front'):t('Ver verso','Show back')),
      detail.card.alt_art && h('p',{className:'field-caption'},t('Foto alternativa','Alternate photo')),
      h('p',null,fieldAbilityText(detail.card,lang)),
      h(FieldEcologyNote, {card:detail.card, lang}),
      error && h('p',{role:'alert',className:'field-alert'},error),
      detailActions()));
}

const NotebookView = React.createContext(null);

function notebookStats(rule,lang='pt') {
  const h = React.createElement,en=lang==='en';
  const habitats = rule?.habitats || [];
  const short = en?{Rio:'River',Lagoa:'Lagoon','Campo inundável':'Flooded field','Mata ciliar':'Riparian forest'}:{'Campo inundável':'Campo','Mata ciliar':'Mata'};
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
    if(mode!=='campo'||globalThis.EmaeAcervo){setRules(null);setFailure(false);setLoading(false);return}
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
      h('div',null,
        h('h1',null,en?'Field collection':'Coleção de campo')),
      h('div',{className:'notebook-view-switch',role:'group','aria-label':en?'Card view':'Visualização das cartas'},
        [['super',en?'Super Trump':'Super Trunfo'],['campo',globalThis.EmaeAcervo?'Equilíbrio':en?'Field Notebook':'Caderno de Campo']].map(([key,title])=>
          h('button',{key,type:'button',className:mode===key?'':'ghost','aria-pressed':mode===key,onClick:()=>changeMode(key)},title)))),
    mode==='campo'&&loading&&h('p',{className:'wl-collection-mode-status',role:'status'},en?'Loading Field Notebook details…':'Carregando dados do Caderno de Campo…'),
    mode==='campo'&&failure&&h('div',{className:'wl-collection-mode-error',role:'alert'},
      h('span',null,en?'Field Notebook details are unavailable.':'Os dados do Caderno de Campo estão indisponíveis.'),
      h('button',{type:'button',className:'ghost',onClick:()=>retry(value=>value+1)},en?'Try again':'Tentar novamente')),
    mode==='campo'&&globalThis.EmaeAcervo&&h(EmaeAcervo.Shelf,{key:userId,client,userId,en}),
    h(NotebookView.Provider,{value:mode==='campo'&&globalThis.EmaeAcervo?{equilibrio:true,lang}:mode==='campo'?{rules,failure,lang}:null},children));
}
function notebookDetails(view,card) {
  if(view.equilibrio)return EmaeAcervo.details(card,view.lang);
  const rule=view.rules?.get(card.card_id),en=view.lang==='en',t=(pt,eg)=>en?eg:pt;
  if(!rule)return React.createElement('p',null,view.failure?t('Dados do Caderno indisponíveis.','Field Notebook data is unavailable.'):view.rules?t('Esta espécie ainda não participa do teste do Pantanal.','This species is not part of the Pantanal pilot yet.'):t('Carregando dados do Caderno…','Loading Field Notebook data…'));
  return React.createElement('div',null,React.createElement('b',null,t('Habitats','Habitats')),React.createElement('p',null,rule.habitats.map(site=>fieldDeckSiteLabel(site,view.lang)).join(' · ')),
    React.createElement('b',null,t('Função no Caderno de Campo','Field Notebook role')),React.createElement('p',null,fieldAbilityText(rule,view.lang)),React.createElement(FieldEcologyNote,{card:rule,lang:view.lang}));
}
