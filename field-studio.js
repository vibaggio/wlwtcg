/* WildLens • fitting room, avatar gallery and expedition equipment.
   Keep previews local. Purchases and changes of appearance are separate actions. */
const FieldStudio = (() => {
  const { createElement: h, useState, useRef, useEffect } = React;
  const { Portrait, Character, Item, Pixel } = FieldSprites;
  const empty = { outfit: 'comum', cabeca: 'none', olhos: 'none', mao: 'none' };
  const slots = ['outfit', 'cabeca', 'olhos', 'mao'];
  const labels = {
    outfit: ['Roupas', 'Clothes'],
    cabeca: ['Cabeça', 'Headwear'],
    olhos: ['Óculos', 'Eyewear'],
    mao: ['Mãos', 'Hands'],
    frame: ['Molduras','Frames'],
    cover: ['Capas','Covers'],
    effect: ['Efeitos','Effects'],
    camera: ['Câmeras','Cameras'],
    more: ['Mais itens','More items'],
    looks: ['Conjuntos', 'Sets'],
    scene: ['Cenários', 'Scenes'],
    hair: ['Cabelo', 'Hair'],
    skin: ['Pele', 'Skin'],
    shape: ['Corpo', 'Body'],
    stance: ['Postura', 'Stance'],
    details: ['Detalhes', 'Details'],
    all: ['Tudo', 'All'],
  };
  const itemsEn = {
    anorak: 'Rain jacket',
    safari: 'Field shirt',
    pala: 'Gaucho poncho',
    cangaceiro: 'Leather hat',
    touca: 'Wool hat',
    viseira: 'Sun visor',
    ambar: 'Amber lenses',
    bussola: 'Compass',
    cantil: 'Canteen',
    rede: 'Insect net',
    comum: 'Trail shirt',
    jaleco: 'Research coat',
    colete: 'Field vest',
    chapeu: 'Field hat',
    camera: 'Camera',
    moletom: 'Hoodie',
    regata: 'Tank top',
    poncho: 'Rain poncho',
    xadrez: 'Plaid shirt',
    bone: 'Cap',
    gorro: 'Beanie',
    bandana: 'Bandana',
    palha: 'Straw hat',
    capacete: 'Field helmet',
    binoculo: 'Binoculars',
    prancheta: 'Clipboard',
    lanterna: 'Flashlight',
    lupa: 'Magnifier',
    oculos: 'Glasses',
    sol: 'Sunglasses',
    protecao: 'Safety goggles',
  };
  const namesEn = {
    av1: 'Forest',
    av2: 'Cerrado',
    av3: 'River',
    av4: 'Sky',
    av5: 'Earth',
    av6: 'Sun',
    av7: 'Night',
    av8: 'Sand',
    ins_saber: 'Wisdom',
    ins_especie: 'Specialist',
    ins_arena: 'Podium',
    ins_familia: 'Complete family',
    ins_bioma: 'Life in the biome',
    ins_colecao: 'Collection',
    ins_completo: 'Completionist',
  };
  // Both the public profile and the unlock hint receive a title without an internal key.
  const awardsEn = new Map([
    ['Primeira carta','First card'],['Primeira lendária','First legendary card'],
    ['5 pacotes abertos','5 packs opened'],['25 pacotes abertos','25 packs opened'],
    ['Primeiras 10 cartas','First 10 cards'],['50 cartas na coleção','50 cards in the collection'],
    ['Um quarto das espécies','One quarter of all species'],['Metade das espécies','Half of all species'],
    ['Três quartos das espécies','Three quarters of all species'],['Todas as espécies','All species'],
    ['Três lendas na coleção','Three legends in the collection'],['Olhar do bioma','A closer look at the biome'],
    ['Vida no bioma','Life in the biome'],['Domínio do bioma','Biome mastery'],
    ['Todas as raridades • 1 espécie','All rarities • 1 species'],
    ['Todas as raridades • 3 espécies','All rarities • 3 species'],
    ['Todas as raridades • 6 espécies','All rarities • 6 species'],
    ['Família completa','Complete family'],['Aprendiz','Learner'],['Olhar atento','Keen eye'],
    ['Especialista','Specialist'],['Maestria em fauna','Wildlife mastery'],
    ['Presença na Arena','Arena debut'],['Experiência na Arena','Arena experience'],
    ['Destaque da Arena','Arena spotlight'],['Lenda da Arena','Arena legend'],
    ['Sangue-frio','Cool under pressure'],['Mente extrema','Extreme mind'],
    ['Os felinos do Brasil','Wild cats of Brazil'],['Naturalista','Naturalist'],['Complecionista','Completionist'],
  ]);
  const awardTitle = (title,en) => en ? awardsEn.get(title) || title : title;
  const scenes = [
    ['Pantanal', 'Pantanal'],
    ['Mata', 'Forest'],
    ['Anoitecer', 'Nightfall'],
    ['Amazônia na chuva', 'Amazon rain'],
    ['Caatinga em flor', 'Caatinga in bloom'],
    ['Cerrado dourado', 'Golden Cerrado'],
    ['Pampa de geada', 'Frosty Pampa'],
    ['Serra das Araucárias', 'Araucaria highlands'],
    ['Manguezal ao luar', 'Moonlit mangrove'],
  ];
  const hairs = {
    cafe: ['Café', 'Coffee'], cobre: ['Cobre', 'Copper'], ameixa: ['Ameixa', 'Plum'], preto: ['Preto', 'Black'], castanho: ['Castanho', 'Brown'],
    loiro: ['Loiro', 'Blond'], ruivo: ['Ruivo', 'Auburn'], vermelho: ['Vermelho', 'Red'],
    grisalho: ['Grisalho', 'Silver'],
    azul: ['Azul', 'Blue'], violeta: ['Violeta', 'Violet'], rosa: ['Rosa', 'Pink'],
  };
  const cuts = {
    topete: ['Topete curto', 'Short quiff'], tranca_lateral: ['Trança lateral', 'Side braid'],
    cachos_laterais: ['Cachos laterais', 'Side curls'],
    liso_curto: ['Liso curto', 'Short straight'], liso_longo: ['Liso longo', 'Long straight'],
    cacheado_curto: ['Cacheado curto', 'Short curly'], cacheado_longo: ['Cacheado longo', 'Long curly'],
    crespo_curto: ['Crespo curto', 'Short coily'], crespo_longo: ['Crespo longo', 'Long coily'],
    trancas: ['Duas tranças', 'Twin braids'], coques: ['Dois coques', 'Twin buns'],
    sem_cabelo: ['Sem cabelo', 'No hair'],
  };
  const shapes = {
    a: ['Tronco reto','Straight torso'], b: ['Tronco estreito','Narrow torso'],
    c: ['Ombros largos','Broad shoulders'], d: ['Quadris largos','Wide hips'],
    e: ['Tronco arredondado','Rounded torso'],
  };
  const stances = {
    close: ['Pés próximos','Feet together'], lean: ['Apoio à esquerda','Weight to the left'],
    wide: ['Pés afastados','Feet apart'],
  };
  const detailGroups = [
    ['brows', ['Sobrancelhas','Eyebrows'], [['line','Finas','Fine'],['arch','Arqueadas','Arched'],['bold','Espessas','Thick']]],
    ['lashes', ['Cílios','Lashes'], [[false,'Discretos','Subtle'],[true,'Marcados','Defined']]],
    ['stud', ['Brinco','Earring'], [['none','Sem brinco','No earring'],['gold','Dourado','Gold'],['aqua','Turquesa','Turquoise']]],
    ['cuffs', ['Barra da calça','Trouser cuffs'], [[false,'Reta','Straight'],[true,'Dobrada','Rolled']]],
  ];
  const free = ['shape','stance','hair','skin','details'];
  const sharedCategories = [...slots, 'scene'];
  const personalCategories = [...free, ...sharedCategories];
  const accents = ['camera','frame','cover','effect','more'];
  const shopCategories = ['all','looks','scene',...slots,...accents];
  // Preview-only fallback during rollout. The server supplies the purchasable sets.
  const looks = [
    ['Safari fotográfico', 'Photo safari', 0, 'colete', 'chapeu', 'none', 'camera'],
    ['Na mata', 'Into the forest', 1, 'poncho', 'bandana', 'none', 'binoculo'],
    ['Ronda noturna', 'Night watch', 2, 'moletom', 'gorro', 'oculos', 'lanterna'],
    ['Pesquisa de campo', 'Field research', 1, 'jaleco', 'none', 'oculos', 'prancheta'],
    ['À beira do rio', 'Riverside', 0, 'regata', 'palha', 'sol', 'lupa'],
    ['Entre rochas', 'Rocky trails', 2, 'xadrez', 'capacete', 'protecao', 'lanterna'],
  ].map(([pt, en, scene, outfit, cabeca, olhos, mao]) => ({
    pt,
    en,
    scene,
    parts: { outfit, cabeca, olhos, mao },
  }));
  const same = (a, b) => Object.keys(b).every((k) => a[k] === b[k]);
  // Scene IDs are shared with app_set_character. Older profiles have no scene.
  const sceneOf = (c) =>
    Number.isInteger(c?.scene) && c.scene >= 0 && c.scene < scenes.length ? c.scene : 0;
  const normalize = (c) => ({
    ...Object.fromEntries(Object.keys(empty).map((k) => [k, c?.[k] || empty[k]])),
    scene: sceneOf(c),
    ...FieldSprites.appearance(c || {}),
  });
  const owns = (items, slot, key) =>
    key === empty[slot] || items.some((i) => i.slot === slot && i.key === key && i.owned === true);
  function sceneItem(items, id) {
    if (!Number.isInteger(id) || !scenes[id]) return null;
    const key = 'scene_' + id;
    const row = id < 3 ? { key, slot: 'scene', owned: true, price: 0, free: true }
      : items.find((i) => i.slot === 'scene' && i.key === key);
    return row ? { ...row, id, name: scenes[id][0] } : null;
  }
  function missing(items, c) {
    const absent = slots.filter((s) => !owns(items, s, c[s]));
    if (c.scene !== undefined && !sceneItem(items, c.scene)?.owned) absent.push('scene');
    return absent;
  }
  // Quote only the missing pieces from a server-defined set. The RPC rechecks
  // the exact keys and total under the same lock as the debit.
  function quoteLook(data, look) {
    if (!look?.parts || !look.pt || !look.en) return null;
    const members = [sceneItem(data.items, look.scene)];
    for (const slot of slots) {
      const key = look.parts[slot];
      if (key !== empty[slot]) members.push(data.items.find((i) => i.slot === slot && i.key === key));
    }
    if (members.some((i) => !i || (!i.owned && !costOk(i)))) return null;
    const due = members.filter((i) => !i.owned);
    const keys = due.map((i) => i.key).sort();
    const subtotal = due.reduce((sum, i) => sum + i.price, 0);
    const pct = data.look_discount_pct, min = data.look_min_items;
    const bundle = !!look.key && Number.isInteger(pct) && pct > 0 && pct < 100 &&
      Number.isInteger(min) && min >= 2 && keys.length >= min;
    const savings = bundle ? Math.floor(subtotal * pct / 100) : 0;
    return { ...look, slot: 'look', members, keys, bundle, subtotal, savings, pct, price: subtotal - savings };
  }
  const sameKeys = (a, b) => Array.isArray(a) && a.length === b.length && [...a].sort().every((k, n) => k === b[n]);
  const costOk = (i) => Number.isSafeInteger(i?.price) && i.price > 0;
  const keyOf = (i) => i.slot + '-' + i.key;
  const fmt = (n, en, gear = false) =>
    n.toLocaleString(en ? 'en-US' : 'pt-BR') +
    (gear ? (en ? (n === 1 ? ' coin' : ' coins') : n === 1 ? ' moeda' : ' moedas')
      : (en ? (n === 1 ? ' Petal' : ' Petals') : n === 1 ? ' Pétala' : ' Pétalas'));
  const textOf = (i, en) =>
    i.slot === 'scene' ? scenes[i.id][+en] : i.key === 'none' ? (en ? 'None' : 'Sem acessório') : en ? itemsEn[i.key] || i.name : i.name;
  const tr = (en) => (pt, english) => (en ? english : pt);
  const ownedLabel = (t) => t('Já obtido', 'Owned');
  const btn = (name, fn, opts = {}, cls = 'plain') =>
    h('button', { type: 'button', className: 'fs-' + cls, onClick: fn, ...opts }, name);
  function Icon({ id }) {
    const d = {
      close: 'M6 6l12 12M6 18 18 6',
      expand: 'M4 10V4h6m4 0h6v6M4 14v6h6m4 0h6v-6',
      left: 'M15 5l-7 7 7 7',
      right: 'M9 5l7 7-7 7',
      reset: 'M3 4v6h6 M3 10a9 9 0 1 1 2 8',
      check: 'm4 12 5 5L20 6',
      lock: 'M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3M12 14v2',
      mix: 'M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3c2 0 3-2 4-3.5m4-5C15 8 16 6 18 6h3m-3-3 3 3-3 3',
      clear: 'M4 4l16 16M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
      coin: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7l4 5-4 5-4-5z',
    }[id];
    return h(
      'svg',
      {
        width: 18,
        height: 18,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { d }),
    );
  }
  function Dialog({ title, en, close, locked = false, children, small = false, tools, enlarged = false }) {
    const ref = useRef(null);
    React.useLayoutEffect(() => {
      const dialog = ref.current,
        trigger = document.activeElement;
      dialog.showModal();
      if (!small) dialog.querySelector('h2')?.focus({preventScroll:true});
      return () => {
        dialog.close();
        if (trigger?.isConnected) trigger.focus({ preventScroll: true });
      };
    }, []);
    return ReactDOM.createPortal(
      h(
        'dialog',
        {
          ref,
          className: 'fs-modal fs-root' + (small ? ' fs-small' : enlarged ? ' fs-large-preview' : ' fs-edit'),
          'aria-label': title,
          onCancel: (e) => {
            e.stopPropagation();
            e.preventDefault();
            if (!locked) close();
          },
          onClick: (e) => {
            e.stopPropagation();
            if (e.target === ref.current && !locked) close();
          },
        },
        h(
          'div',
          { className: 'fs-inner' },
          h(
            'header',
            { className: 'fs-header' },
            h('h2', {tabIndex:-1}, title), tools,
            btn(
              h(Icon, { id: 'close' }),
              close,
              { 'aria-label': en ? 'Close' : 'Fechar', disabled: locked },
              'icon',
            ),
          ),
          children,
        ),
      ),
      document.body,
    );
  }
  function Enlarge({en, changed, render, className=''}) {
    const [open, show] = useState(false), t = tr(en);
    const label = changed ? t('Ampliar e comparar','Enlarge and compare') : t('Ampliar prévia','Enlarge preview');
    return h(React.Fragment,null,
      btn(h(Icon,{id:'expand'}),()=>show(true),{'aria-label':label,title:label,'aria-haspopup':'dialog'},'icon fs-enlarge '+className),
      open && h(Dialog,{en,enlarged:true,title:changed?t('Comparar','Compare'):t('Prévia','Preview'),close:()=>show(false)},
        h('div',{className:'fs-pair','data-pair':changed},
          (changed ? [true,false] : [false]).map(saved=>h('figure',{key:String(saved)},
            changed && h('figcaption',null,saved ? t('No perfil','On profile') : t('Prévia','Preview')),
            render(saved))))));
  }
  function Postcard({ scene, cfg, change, en, mini = false, locked = false }) {
    const live = typeof FieldRewards === "undefined" ? null : FieldRewards.current();
    const t = tr(en);
    return h(
      'div',
      { className: 'fs-postcard' + (mini ? ' fs-mini' : '') },
      h(Pixel, { className: 'fs-land', token: scene, draw: () => fieldPostcard(scene) }),
      h('span', { className: 'fs-shadow' }),
      h(Character, { cfg: {...cfg,camera:live?.wear?.camera}, scale: mini ? 2.4 : 5 }),
      !mini && live && h(FieldRewardArt.Layer,{visitor:live.wear.visitor,effect:live.wear.effect,scene,still:live.still}),
      change &&
        h(
          React.Fragment,
          null,
          [-1, 1].map((step) =>
            btn(
              h(Icon, { id: step < 0 ? 'left' : 'right' }),
              () => change(step),
              {
                key: step,
                'aria-label':
                  step < 0 ? t('Cenário anterior', 'Previous scene') : t('Próximo cenário', 'Next scene'),
              },
              'scene',
            ),
          ),
          h(
            'span',
            {
              className: 'fs-scene-name',
              'aria-live': 'polite',
              title: locked ? t('Cenário em prévia', 'Scene preview') :
                t('O cenário é salvo com o visual do perfil.', 'The scene is saved with your profile outfit.'),
            },
            locked && h(Icon, { id: 'lock' }),
            scenes[scene][+en],
          ),
        ),
    );
  }
  function Failure({ retry, en }) {
    return h(
      'div',
      { role: 'alert', className: 'fs-warning' },
      en ? 'Could not load this section.' : 'Não foi possível carregar esta seção.',
      ' ',
      btn(en ? 'Retry' : 'Tentar novamente', retry),
    );
  }
  function Tabs({ options, value, set, label }) {
    return h(
      'div',
      { className: 'fs-tabs', role: 'group', 'aria-label': label },
      options.map(([key, title]) => btn(title, () => set(key), { key, 'aria-pressed': key === value }, 'tab')),
    );
  }
  async function rpc(name, args) {
    const { data, error } = await db.rpc(name, args || {});
    if (error || data == null) throw error || Error(name);
    return data;
  }
  // Only an explicit pick of an owned portrait may be committed.
  function Gallery({ lang, onChanged, busy, run, wear, still }) {
    const en = lang === 'en',
      t = tr(en),
      [selected, select] = useState(''),
      [group, groupBy] = useState('all'), [original, compare] = useState(false);
    const [list, set] = useState(null),
      [rewards, describe] = useState({}),
      [epoch, retry] = useState(0),
      [msg, tell] = useState('');
    useEffect(() => {
      let live = true;
      rpc('app_my_avatars')
        .then((rows) => {
          if (!Array.isArray(rows) || !rows.length) throw Error();
          if (live) {
            set(rows);
            select((rows.find((a) => a.selected) || rows.find((a) => a.owned) || rows[0]).key);
          }
        })
        .catch(() => {
          if (live) set(false);
        });
      // The title comes from the game's active achievements. Missing metadata must never block selection.
      (async () => {
        try {
          const { data } = await db
            .from('achievements')
            .select('title,reward_avatar_key')
            .not('reward_avatar_key', 'is', null);
          if (live && data) describe(Object.fromEntries(data.map((row) => [row.reward_avatar_key, row.title])));
        } catch {}
      })();
      return () => {
        live = false;
      };
    }, [epoch]);
    if (list === false)
      return h(Failure, {
        en,
        retry: () => {
          set(null);
          retry(epoch + 1);
        },
      });
    if (!list) return h('p', { role: 'status' }, t('Carregando avatares…', 'Loading avatars…'));
    const count = list.filter((a) => a.owned).length;
    const levelOf = a => /^lvl([1-9][0-9]*)$/.exec(a.key)?.[1] || a.sort_order;
    const label = (a) =>
      a.category === 'level'
        ? levelOf(a) ? t('Nível ', 'Level ') + levelOf(a) : a.name || t('Avatar de nível', 'Level avatar')
        : en
          ? namesEn[a.key] || a.name
          : a.key === 'av4'
            ? 'Céu'
            : a.name;
    const current = list.find((a) => a.key === selected) || list[0];
    const equipped = list.find((a) => a.selected);
    const showing = original && equipped && !current.selected;
    const portrait = showing ? equipped : current;
    const matches = (a, g) => g === 'all' || (g === 'owned' ? a.owned : a.category === g);
    const visible = list.filter(a => matches(a, group));
    function changeGroup(g) {
      groupBy(g);
      tell('');
      compare(false);
      if (!matches(current,g)) select(list.find((a) => matches(a,g))?.key || selected);
    }
    async function apply() {
      if (showing || !current.owned || current.selected) return;
      await run(async () => {
        tell('');
        try {
          const key = await rpc('app_set_avatar', { p_key: current.key });
          if (key !== current.key) throw Error();
          set(list.map((a) => ({ ...a, selected: a.key === key })));
          tell(t('Avatar atualizado.', 'Avatar updated.'));
          await onChanged?.();
        } catch {
          tell(t('Confira seu perfil antes de tentar novamente.', 'Check your profile before trying again.'));
        }
      });
    }
    const how = current.owned
      ? current.selected
        ? t('Seu avatar atual', 'Your current avatar')
        : t('Disponível', 'Unlocked')
      : current.category === 'level'
        ? levelOf(current) ? t('Alcance o nível ', 'Reach level ') + levelOf(current) + '.'
          : t('Avance de nível para desbloquear.', 'Level up to unlock.')
        : rewards[current.key]
          ? t('Conquista necessária · ', 'Required achievement · ') + awardTitle(rewards[current.key],en)
          : t('Desbloqueie em Conquistas.', 'Unlock in Achievements.');
    return h(
      'div',
      { className: 'fs-gallery' },
      h(
        'div',
        { className: 'fs-portrait-detail' },
        h('div',{className:'fs-avatar-wrap'},
          h(Portrait, { akey: portrait.key, size: 118, frame: wear?.frame, stage: wear?.stage, still }),
          h(Enlarge,{en,changed:!!equipped&&!current.selected,render:saved=>{
            const a=saved?equipped:current;
            return h('div',{className:'fs-big-face'},h(Portrait,{akey:a.key,size:220,frame:wear?.frame,stage:wear?.stage,still}),label(a))
          }})),
        h(
          'div',
          { 'aria-live': 'polite' },
          h('strong', null, label(portrait)),
          h('p', null, showing ? t('Seu avatar atual','Your current avatar') : how),
          msg && h('small', null, msg),
        ),
        h('div',{className:'fs-actions'},
        btn(showing ? t('Ver prévia','Show preview') : t('Ver atual','Show current'),
          () => compare(!showing), {disabled:busy || !equipped || current.selected, 'aria-pressed':!!showing}, 'plain'),
        btn(
          current.selected
            ? t('Em uso', 'In use')
            : !current.owned
              ? t('Bloqueado', 'Locked')
              : t('Usar avatar', 'Use avatar'),
          apply,
          { disabled: busy || !!showing || !current.owned || current.selected },
          'primary',
        )),
      ),
      h(
        'div',
        { className: 'fs-between' },
        h(Category, {
          en, busy, value: group,
          set: changeGroup,
          label: t('Tipos de avatar', 'Avatar types'),
          options: [
            ['all', t('Todos', 'All')],
            ['owned', t('Meus avatares', 'My avatars')],
            ['base', t('Iniciais', 'Starters')],
            ['level', t('Níveis', 'Levels')],
            ['insignia', t('Conquistas', 'Achievements')],
          ],
        }),
        h('small', null, count + ' / ' + list.length + t(' disponíveis', ' unlocked')),
      ),
      h(
        'div',
        { className: 'fs-faces fs-scroll', key:group, role:'group','aria-label':t('Avatares','Avatars') },
        !visible.length && h('p',null,t('Sem avatares nesta categoria.','No avatars in this category.')),
        visible.map((a) =>
          btn(
            h(
              React.Fragment,
              null,
              h('span',{'aria-hidden':true},h(Portrait, { akey: a.key, size: 66 })),
              h('span', null, label(a), h('span',{className:'fs-sr'},
                a.selected ? t(', em uso', ', in use') : !a.owned ? t(', bloqueado', ', locked') : '')),
              (!a.owned || a.selected) &&
                h('span', { className: 'fs-state' }, h(Icon, { id: a.selected ? 'check' : 'lock' })),
            ),
            () => {
              compare(false); select(a.key);
              tell('');
            },
            {
              key: a.key,
              'aria-pressed': current.key === a.key, 'data-equipped':!!a.selected,
              disabled: busy,
            },
            'face',
          ),
        ),
      ),
    );
  }
  function Equipment({ en, onPick, items, selected }) {
    const t = tr(en);
    return h(
      'div',
      { className: 'fs-gear-list' },
      items.map((i) =>
        btn(
          h(
            React.Fragment,
            null,
            h('span', { className: 'fs-art' }, h(Item, { item: i })),
            h(
              'span',
              null,
              h('b', null, i.name),
              h('span', { className: 'fs-note' }, expeditionGearNotes[i.key][+en]),
            ),
            h(
              'strong',
              null,
              i.key === 'basic'
                ? t('Inicial', 'Starter')
                : i.owned
                  ? ownedLabel(t)
                  : fmt(i.price, en, true),
            ),
          ),
          () => onPick(i),
          { key: i.key, 'aria-pressed': i.key === selected },
          'gear',
        ),
      ),
    );
  }
  const equipmentRows = (data, en) =>
    Object.entries(expeditionGear)
      .filter(([key]) => expeditionGearNotes[key])
      .map(([key, pair]) => ({
        key,
        slot: 'gear',
        name: pair[+en],
        price: data.price,
        owned: key === 'basic' || data.owned.includes(key),
      }));
  function Scenery({ item }) {
    return h('span', { className: 'fs-landscape' },
      h(Pixel, { className: 'fs-land', token: item.id, draw: () => fieldPostcard(item.id) }));
  }
  function Receipt({ look, en, cfg, camera }) {
    const t = tr(en);
    return h(React.Fragment, null,
      h('div', { className: 'fs-receipt-cover' },
        h(Postcard, { scene: look.scene, cfg, en, mini: true }),
        h('div', null, h('strong', null, en ? look.en : look.pt),
          h('p', null, t('Você só paga pelo que falta.', 'Pay only for missing items.')))),
      h('ul', { className: 'fs-breakdown' }, look.members.map((i) =>
        h('li', { key: keyOf(i) },
          i.slot === 'scene' ? h(Scenery, { item: i }) : h(Item, { item: i, camera }),
          h('span', null, textOf(i, en)),
          h('b', null, i.free ? t('Grátis', 'Free') : i.owned ? ownedLabel(t) : fmt(i.price, en))))),
      h('div', { className: 'fs-between' },
        h('span', null, t('Itens avulsos', 'Individual items')), h('b', null, fmt(look.subtotal, en))),
      h('div', { className: 'fs-between fs-saving' },
        h('span', null, t('Desconto', 'Discount') + ' · ' + look.pct + '%'),
        h('b', null, '−' + fmt(look.savings, en))),
      h('small', null, t('Após a compra, toque em Salvar visual para usar o conjunto.',
        'After purchase, select Save outfit to wear the set.')));
  }
  // The price and ownership checked here come from the current server snapshot.
  function Confirm({ item, en, busy, cancel, confirm, coins, allowed, error, cfg, camera }) {
    const t = tr(en),
      gear = item.slot === 'gear', bundle = item.slot === 'look', scenic = item.slot === 'scene';
    return h(
      Dialog,
      { en, small: true, title: t('Confirmar compra', 'Confirm purchase'), close: cancel, locked: busy },
      h(
        'div',
        { className: 'fs-purchase' },
        bundle ? h(Receipt, { look: item, cfg, en, camera }) :
          scenic ? h(Scenery, { item }) : h('span', { className: 'fs-art' }, h(Item, { item, camera })),
        !bundle && h('strong', null, textOf(item, en)),
        !bundle && h(
          'p',
          null,
          gear
            ? expeditionGearNotes[item.key][+en] + t(' Sem efeito em Trilhas.', ' No effect in Trilhas.')
            : scenic ? t('Este cenário fica disponível para todos os seus visuais.',
              'Use this scene with any outfit.') : t(
                'Esta peça muda apenas o visual do personagem.',
                'This item only changes how your character looks.',
              ),
        ),
        h('b', { className: 'fs-total' }, (bundle ? 'Total · ' : '') + fmt(item.price, en, gear)),
        Number.isFinite(coins) && coins < item.price &&
          h('small', null, t('Saldo insuficiente. Faltam ', 'Insufficient balance. You need ') +
            fmt(item.price - coins, en, gear) + (en ? ' more.' : '.')),
        Number.isFinite(coins) &&
          coins >= item.price &&
          h('small', null, t('Saldo após a compra · ', 'Remaining balance · ') + fmt(coins - item.price, en, gear)),
        error && h('p', { role: 'alert' }, error),
        h(
          'div',
          { className: 'fs-actions' },
          btn(t('Cancelar', 'Cancel'), cancel, { disabled: busy }),
          btn(t('Confirmar compra', 'Confirm purchase'), confirm, { disabled: busy || !allowed }, 'primary'),
        ),
      ),
    );
  }
  function useLock() {
    const guard = useRef(false),
      [busy, lock] = useState(false);
    async function run(action) {
      if (guard.current) return;
      guard.current = true;
      lock(true);
      try {
        await action();
      } finally {
        guard.current = false;
        lock(false);
      }
    }
    return { busy, run };
  }
  // One native list with direct access to every category, plus one-step navigation.
  function Category({ label, value, options, set, en, busy }) {
    const offset = options.findIndex(([id]) => id === value);
    const arrow = step => {
      const [id,name] = options[(offset + step + options.length) % options.length];
      const hint = (step < 0 ? (en ? 'Previous category · ' : 'Categoria anterior · ') : (en ? 'Next category · ' : 'Próxima categoria · ')) + name;
      return btn(h(Icon,{id:step < 0 ? 'left' : 'right'}), () => set(id),
        {disabled:busy, 'aria-label':hint, title:hint},'icon');
    };
    return h('div',{className:'fs-category'},
      arrow(-1),
      h('select',{value,'aria-label':label,disabled:busy,onChange:e=>set(e.target.value)},
        options.map(([id,name])=>h('option',{key:id,value:id},name))),
      arrow(1));
  }
  function Recall({en, locked, active}) {
    const ref=useRef(null);
    useEffect(()=>{
      const button=ref.current;
      if (!active || !button || !window.IntersectionObserver) return;
      const dialog=button.closest('dialog');
      const observer=new IntersectionObserver(([entry])=>{
        button.dataset.onscreen=String(entry.isIntersecting);
      },{root:dialog});
      const observe=()=>{
        const preview=button.closest('.fs-pane')?.querySelector('.fs-enlarge');
        if(preview)observer.observe(preview);
      };
      observe();
      const added=new MutationObserver(observe);
      added.observe(button.parentElement,{childList:true});
      return ()=>{added.disconnect();observer.disconnect()};
    },[active]);
    return btn(en?'Enlarge preview':'Ampliar prévia',()=>{
      ref.current?.closest('.fs-pane')?.querySelector('.fs-enlarge')?.click();
    },{ref,'aria-haspopup':'dialog',disabled:locked},'plain fs-recall');
  }
  function Studio({ lang, profileData, onChanged, onClose, shop = false, initial = 'character' }) {
    const en = lang === 'en',
      t = tr(en),
      { busy, run } = useLock();
    const previewRef = useRef(null);
    const originItem = useRef(null);
    const shopUI = shop && globalThis.EmaeLojaRA02;
    const [decoration,tryOn] = useState(null);
    // As opções podem mudar de altura. Mantenha a peça escolhida no mesmo
    // ponto do catálogo ao trocar de cenário, roupa ou efeito.
    function holdItem(item) {
      if (!item) return;
      const layout = item.closest('.fs-layout');
      const scene = layout.querySelector('.fs-preview .fs-postcard, .fs-preview .fr-trim');
      if (!scene || scene.getBoundingClientRect().top <= layout.getBoundingClientRect().top + 1) return;
      const top = item.getBoundingClientRect().top;
      requestAnimationFrame(() => {
        if (!item.isConnected) return;
        const delta = item.getBoundingClientRect().top - top;
        if (Math.abs(delta) > 1) window.scrollBy({top:delta, behavior:'instant'});
      });
    }
    function revealPreview() {
      const panel = previewRef.current;
      const first = panel?.querySelector('button:not(:disabled,.el-options button)');
      if (first) first.focus({preventScroll:true});
      panel?.closest('.fs-layout')?.scrollIntoView({block:'start',inline:'nearest'});
    }
    const rewards = globalThis.FieldRewards?.current();
    const equippedCamera = rewards?.wear?.camera;
    const nav = globalThis.EmaeMobile?.useNavigation();
    // Only the appearance and category travel between these two screens.
    // Ownership, prices, balance and permissions always come from a fresh read.
    const bridge = nav?.wardrobe.current;
    const [resume] = useState(() => bridge?.next);
    const [view, show] = useState(initial),
      [data, set] = useState(null),
      [access, allow] = useState(null);
    const [epoch, refresh] = useState(0),
      [draft, wear] = useState(normalize);
    const [category, choose] = useState(resume?.category),
      [focus, inspect] = useState(null),
      [confirm, ask] = useState(null);
    const [notice, tell] = useState(''),
      [error, fail] = useState(''),
      [unverified, block] = useState(false);
    const accountProfile = profileData || rewards?.profile;
    const hasStation = !shop && !!(accountProfile?.username && window.EmaeRoots && window.EmaeStationArt && window.EmaeHorizons?.regions);
    const [needsCharacter, activate] = useState(initial === 'character' || (initial === 'station' && !hasStation));
    const [needsStation, loadStation] = useState(initial === 'station');
    const [needsAvatar, loadAvatar] = useState(initial === 'avatar');
    const [stationDraft, markStation] = useState(false), [stationBusy, lockStation] = useState(false);
    const [original, compare] = useState(false), [leaving, exit] = useState('');
    const shownView = view === 'station' && !hasStation ? 'character' : view;
    useEffect(() => {
      if (!needsCharacter) return;
      let live = true;
      rpc('app_my_character')
        .then((d) => {
          if (!Array.isArray(d.items) || (shop && !globalThis.FieldRewards?.validWallet?.(d))) throw Error();
          if (live) {
            set(d);
            const saved = normalize(d.character);
            const valid = (state) => state && same(saved, state.base) && !missing(d.items, state.draft).length;
            const draftToUse = !epoch && valid(resume) ? resume : null;
            wear(draftToUse ? draftToUse.draft : saved);
            if (draftToUse && !same(saved, draftToUse.draft))
              tell(t('Rascunho recuperado. Salve para usar.', 'Draft restored. Save to use it.'));
            if (bridge && bridge.next === resume) delete bridge.next;
          }
        })
        .catch(() => {
          if (live) set(false);
        });
      if (shop) {
        rpc('app_my_access')
          .then((x) => {
            if (live) allow(x);
          })
          .catch(() => {
            if (live) allow(false);
          });
      }
      return () => {
        live = false;
      };
    }, [needsCharacter, epoch, shop]);
    const list = data?.items || [],
      base = normalize(data?.character),
      changed = !same(base, draft);
    const canSee = shop && access?.show_purchases === true,
      categories = !shop ? personalCategories : canSee ? shopCategories : sharedCategories,
      filter = categories.includes(category) ? category : categories[0];
    const scenery = scenes.map((_, id) => sceneItem(list, id)).filter((i) => i && (i.owned || canSee));
    const all = [...list.filter((i) => slots.includes(i.slot)), ...scenery],
      bySlot = (slot, key) => all.find((i) => i.slot === slot && i.key === key);
    const absent = missing(list, draft);
    const picked = focus && bySlot(focus.slot, focus.key);
    const extrasOnly=accents.includes(filter);
    const extras=canSee && (extrasOnly||filter==='all') ? (globalThis.FieldRewards?.stock?.(rewards?.data)||[]).filter(item=>
      filter==='all'||(filter==='more'?!accents.includes(item.slot):item.slot===filter)) : [];
    const detail=extras.find(item=>item.id===decoration)||(extrasOnly?extras[0]:null);
    const looksInStock = canSee && data
      ? (Array.isArray(data.looks) ? data.looks : looks).map((l) => quoteLook(data, l)).filter(Boolean)
          .sort((a, b) => Number(b.scene >= 3) - Number(a.scene >= 3))
      : [];
    const selected = looksInStock.find((l) => draft.scene === l.scene && same(draft, l.parts));
    const wallet = rewards?.data;
    const petals = globalThis.FieldRewards?.validWallet?.(wallet) ? wallet.balance : data?.balance;
    const coins = petals;
    const canBuy = canSee && access?.allow_purchases === true && Number.isFinite(coins) && !unverified;
    const available = (i) => !!i && i.slot !== 'gear' && !i.owned && costOk(i) && canBuy && coins >= i.price;
    function retry() {
      if (shop) rewards?.call();
      set(null);
      allow(null);
      block(false);
      tell('');
      fail('');
      inspect(null);
      refresh(epoch + 1);
    }
    function preview(i) {
      if(shop)tryOn(null);
      compare(false);
      inspect(i);
      tell('');
      fail('');
      wear({ ...draft, [i.slot]: i.slot === 'scene' ? i.id : i.key });
    }
    function backdrop(step) {
      const n = scenery.findIndex((i) => i.id === (original ? base : draft).scene);
      preview(scenery[(n + step + scenery.length) % scenery.length]);
    }
    function filterBy(id) {
      tryOn(null);
      compare(false);
      choose(id);
      inspect(null);
      tell('');
      fail('');
    }
    function reset() {
      compare(false);
      wear(base);
      inspect(null);
      tell('');
      fail('');
    }
    function shuffle() {
      compare(false);
      const next = { ...draft };
      for (const slot of slots) {
        const keys = [
          empty[slot],
          ...list.filter((i) => i.slot === slot && i.owned && i.key !== empty[slot]).map((i) => i.key),
        ];
        next[slot] = keys[Math.floor(Math.random() * keys.length)];
      }
      if (same(next, draft)) {
        const other = list.find((i) => i.owned && i.key !== draft[i.slot] && slots.includes(i.slot));
        if (other) next[other.slot] = other.key;
        else for (const slot of slots) next[slot] = empty[slot];
      }
      wear(next);
      inspect(null);
      tell(t('Combinação com as suas peças.', 'A mix of your own pieces.'));
      fail('');
    }
    async function save() {
      if (!changed || original || absent.length || busy) return;
      await run(async () => {
        tell('');
        fail('');
        try {
          const result = await rpc('app_set_character', { p_character: draft });
          if (!same(result.character || {}, draft)) throw Error();
          set({ ...data, character: result.character });
          if (bridge) { delete bridge.mine; delete bridge.next; }
          tell(t('Visual salvo.', 'Outfit saved.'));
        } catch {
          fail(
            t(
              'Não foi possível confirmar o visual. Tente novamente.',
              'Could not confirm your outfit. Try again.',
            ),
          );
          return;
        }
        try {
          await onChanged?.();
        } catch {
          tell(t('Visual salvo. Atualize o perfil.', 'Outfit saved. Refresh your profile.'));
        }
      });
    }
    async function buy() {
      if (!confirm) return;
      const bundle = confirm.slot === 'look';
      const i = bundle ? selected : bySlot(confirm.slot, confirm.key);
      if (!available(i) || confirm.price !== i.price) return;
      if (bundle && (!i.bundle || i.key !== confirm.key || !sameKeys(i.keys, confirm.keys))) return;
      await run(async () => {
        fail('');
        tell('');
        try {
          const keys = bundle ? i.keys : [i.key];
          const result = await rpc('app_buy_visual', {
            p_player: rewards.account, p_kind: bundle ? 'look' : 'item', p_key: i.key,
            p_expected_price: i.price, p_expected_items: bundle ? keys : null,
          });
          if (result.ok !== true || result.key !== i.key || result.price !== i.price ||
              !FieldRewards.validWallet(result) || !sameKeys(result.items, keys)) throw Error();
          set({ ...data, balance: result.balance, items: list.map((row) =>
            keys.includes(row.key) ? { ...row, owned: true } : row) });
          await rewards.reconcile(result);
        } catch {
          ask(null);
          block(true);
          fail(
            t(
              'Compra não confirmada. Atualize a coleção antes de tentar de novo.',
              'Purchase unconfirmed. Refresh your collection before trying again.',
            ),
          );
          return;
        }
        ask(null);
        tell(t('Compra concluída.', 'Purchase complete.'));
        try {
          await onChanged?.();
        } catch {
          block(true);
          fail(t('Atualize seu saldo.', 'Refresh your balance.'));
        }
      });
    }
    function filters() {
      return h(shop ? (shopUI?.Filters || Tabs) : Category, {
        en, busy, value: filter,
        options: categories.map((id) => [id, labels[id][+en]]),
        set: filterBy,
        label: t('Categorias', 'Categories'),
      });
    }
    function appearance() {
      const skin = filter === 'skin';
      const setChoice = (field, key) => {
        compare(false);
        wear({ ...draft, [field]: key });
        tell('');
        fail('');
      };
      function portrait(field, key, title, tone) {
        // The main preview keeps all the player's accessories. The smaller
        // portraits reveal the cut and skin underneath the hat and glasses.
        const cfg = { ...draft, [field]: key, cabeca: 'none', olhos: 'none', mao: 'none' };
        return btn(h(React.Fragment, null,
          h('span', { className: 'fs-hair-cut', 'aria-hidden': true }, h(Character, { cfg })),
          h('b', null, title),
          tone && h('span', { className: 'fs-tone', style: { backgroundColor: tone } })),
        () => setChoice(field, key),
        { key, ['data-' + field]: key, 'aria-pressed': draft[field] === key }, 'item');
      }
      if (filter === 'shape' || filter === 'stance') {
        const poses = filter === 'stance';
        return h(React.Fragment,null,
          shop && h('p',{className:'fs-hint'},t('Combine os detalhes como quiser. Você pode mudar depois.',
            'Mix and match the details. You can always change them later.')),
          h('div',{className:'fs-forms',role:'group','aria-label':labels[filter][+en]},
            Object.entries(poses ? stances : shapes).map(([key,name]) =>
              btn(h(React.Fragment,null,
                h('span',{className:'fs-mannequin','aria-hidden':true},
                  h(Character,{cfg:{...draft,[filter]:key,camera:equippedCamera}})),
                h('b',null,name[+en])),
                ()=>setChoice(filter,key),{key,['data-'+filter]:key,'aria-pressed':draft[filter]===key},'item'))));
      }
      if (filter === 'details') return h('div',{className:'fs-detail-list'},
        detailGroups.map(([field,name,options])=>h('div',{key:field},
          h('div',{className:'fs-caption'},name[+en]),
          h(Tabs,{value:draft[field],label:name[+en],set:key=>setChoice(field,key),
            options:options.map(([key,pt,eng])=>[key,t(pt,eng)])}))));
      if (skin) return h('div', { className: 'fs-catalog fs-hair-grid fs-tones',
        role: 'group', 'aria-label': t('Tom de pele', 'Skin tone') },
        FieldSprites.skinTones.map((tone, i) => portrait('skin', i + 1, t('Tom ', 'Tone ') + (i + 1), tone)));
      return h(React.Fragment, null,
        draft.hairstyle === 'sem_cabelo' && h('p', { className: 'fs-hint', role: 'status' },
          t('A cor fica guardada para quando você escolher outro penteado.',
            'Your color is kept for the next time you choose a hairstyle.')),
        h('div', { className: 'fs-colors', role: 'group', 'aria-label': t('Cor do cabelo', 'Hair color') },
          Object.entries(hairs).map(([key, names]) =>
            btn(h('span', { className: 'fs-dye', 'aria-hidden': true,
              style: { backgroundColor: FieldSprites.hairColors[key] } }),
            () => setChoice('hair', key), { key, 'data-hair': key, title: names[+en],
              'aria-label': names[+en], 'aria-pressed': draft.hair === key }, 'color'))),
        h('div', { className: 'fs-between fs-caption' }, t('Estilo de cabelo', 'Hairstyle'),
          h('small', null, cuts[draft.hairstyle][+en])),
        h('div', { className: 'fs-catalog fs-hair-grid', role: 'group',
          'aria-label': t('Estilo de cabelo', 'Hairstyle') },
          FieldSprites.styles.map((key) => portrait('hairstyle', key, cuts[key][+en]))));
    }
    function finishTile(i){
      if(i.slot==='effect'){
        const scene=({chuva:3,neblina:7,folhas:5,'vaga-lumes':2})[i.id]??0;
        return h('span',{className:'fs-weather-tile'},
          h(Pixel,{className:'fs-weather-land',token:scene,draw:()=>fieldPostcard(scene)}),
          h(FieldRewardArt.Layer,{effect:i.id,scene,still:true}));
      }
      if(FieldRewards.FinishSample&&['display','opening','mat'].includes(i.slot))
        return h(FieldRewards.FinishSample,{id:i.id,slot:i.slot,still:true,mini:true});
      return h(FieldRewardArt.Icon,{item:i.id,stage:1});
    }
    function decorations(){
      if(!extras.length){
        if(rewards?.fault||extrasOnly)return h('div',{className:'fs-empty',role:'status'},
          t('Não há itens disponíveis nesta categoria agora.','No items are available in this category right now.'),
          rewards?.call&&btn(t('Atualizar','Refresh'),()=>rewards.call(),{},'plain'));
        return null;
      }
      const wallet=rewards.data;
      return [...new Set(extras.map(i=>i.slot))].map(slot=>h('section',{className:'fs-extras',key:slot},
        h('h3',null,(labels[slot]||FieldRewards.fields[slot])[+en]),
        h('div',{className:'fs-catalog'},extras.filter(i=>i.slot===slot).map(i=>
          btn(h(React.Fragment,null,
            h('span',{className:'fs-art'},finishTile(i)),
            h('b',null,i.name[+en]),
            h('small',null,wallet.wear[slot]===i.id?t('Em uso','Equipped'):
              wallet.owned[i.id]?ownedLabel(t):fmt(wallet.prices[i.id],en))),
            ()=>tryOn(i.id),
            {key:i.id,'data-cosmetic':i.id,'aria-pressed':detail?.id===i.id},'item')))));
    }
    const categoryInView=filter;
    function catalogue(filter=categoryInView) {
      if (free.includes(filter)) return appearance();
      if (filter==='looks' && canSee && !looksInStock.length)
        return h('p',{className:'fs-note'},t('Nenhum conjunto disponível agora.','No sets available right now.'));
      if (filter === 'looks' && canSee && looksInStock.length)
        return h(
          'div',
          { className: 'fs-looks' },
          looksInStock.map((l) => {
            return btn(
              h(
                React.Fragment,
                null,
                h(Postcard, { scene: l.scene, cfg: { ...draft, ...l.parts }, mini: true, en }),
                l.bundle && h('span', { className: 'fs-discount' }, '−' + l.pct + '%'),
                h('b', null, en ? l.en : l.pt),
                h('small', null, scenes[l.scene][+en] === (en ? l.en : l.pt)
                  ? t('Cenário e peças', 'Scene and items') : scenes[l.scene][+en]),
                h('span', { className: 'fs-look-price' },
                  l.bundle && h('s', null, l.subtotal.toLocaleString(en ? 'en-US' : 'pt-BR')),
                  l.keys.length ? fmt(l.price, en) : ownedLabel(t)),
              ),
              () => {
                tryOn(null);
                wear({ ...draft, ...l.parts, scene: l.scene });
                inspect(null);
                tell('');
                fail('');
              },
              { key: l.key || l.pt, 'data-look': l.key, 'aria-pressed': l === selected },
              'look',
            );
          }),
        );
      const slot = slots.includes(filter) ? filter : null;
      const stock = filter === 'scene' ? scenery : list.filter(
        (i) => slots.includes(i.slot) && (!slot || i.slot === slot) && (i.owned || canSee),
      );

      if (slot && slot !== 'outfit') stock.unshift({ slot, key: 'none', owned: true });
      return h(
        React.Fragment,
        null,
        h(
          'div',
          { className: 'fs-catalog' },
          stock.map((i) => {
            const scenic = i.slot === 'scene', value = scenic ? i.id : i.key;
            const active = draft[i.slot] === value, equipped = base[i.slot] === value;
            const acquired = shop && i.owned && !i.free && i.key !== empty[i.slot];
            let status;
            if (i.free) status = t('Grátis', 'Free');
            else if (acquired) status = ownedLabel(t);
            else if (shop && i.key === empty.outfit) status = t('Inicial', 'Starter');
            else if (active && i.owned) status = equipped ? t('Em uso', 'In use') : t('Na prévia', 'Preview');
            else if (i.key === 'none') status = t('Remover', 'Remove');
            else if (i.owned) status = t('Adquirido', 'Owned');
            else status = costOk(i) ? fmt(i.price, en) : t('Indisponível', 'Unavailable');
            return btn(
              h(
                React.Fragment,
                null,
                scenic ? h(Scenery, { item: i }) : h(
                  'span',
                  { className: 'fs-art' },
                  i.key === 'none' ? h(Icon, { id: 'clear' }) : h(Item, { item: i, camera: equippedCamera }),
                ),
                h(
                  'b',
                  null,
                  i.key === 'binoculo' ? t('Binóculos visuais', 'Cosmetic binoculars') : textOf(i, en),
                ),
                h('small', null, status),
                acquired && equipped && h('span', { className: 'fs-state', role: 'img',
                  'aria-label': t('Em uso', 'In use'), title: t('Em uso', 'In use') }, h(Icon, { id: 'check' })),
              ),
              () => preview(i),
              { key: keyOf(i), 'aria-pressed': active, 'data-piece': i.key },
              'item',
            );
          }),
        ),
        stock.length <= 1 &&
          !canSee &&
          h(
            'p',
            { className: 'fs-note' },
            t('Nenhuma outra peça nesta categoria.', 'No other items in this category.'),
          ),
      );
    }
    function controls() {
      const individual = picked && !picked.owned && filter !== 'looks';
      const bundle = !individual && selected?.bundle ? selected : null;
      const buyItem = bundle ? null :
        picked && !picked.owned
          ? picked
          : absent.length === 1
            ? absent[0] === 'scene' ? sceneItem(list, draft.scene) : bySlot(absent[0], draft[absent[0]])
            : null;
      const warning =
        buyItem &&
        (!costOk(buyItem)
          ? t('Indisponível', 'Unavailable')
          : !canBuy
            ? t('Compra indisponível.', 'Purchases unavailable.')
            : coins < buyItem.price
              ? t(buyItem.price - coins === 1 ? 'Falta ' : 'Faltam ', 'You need ') +
                fmt(buyItem.price - coins, en) +
                (en ? ' more.' : '.')
              : '');
      return h(
        'div',
        { className: 'fs-controls' },
          h(
            'div',
            { className: 'fs-slots' },
            slots.map((s) => {
              const i = bySlot(s, draft[s]),
                locked = absent.includes(s);
              const name = labels[s][+en] + ' · ' + (i ? textOf(i, en) : t('Sem acessório', 'None'));
              return btn(
                h(
                  React.Fragment,
                  null,
                  i ? h(Item, { item: i, camera: equippedCamera }) : h(Icon, { id: 'clear' }),
                  locked && h('span', { className: 'fs-state' }, h(Icon, { id: 'lock' })),
                ),
                () => {
                  filterBy(s);
                  inspect(i || null);
                },
                {
                  key: s,
                  title: name,
                  'aria-label': name + (locked ? t(', prévia', ', preview') : ''),
                  'aria-pressed': s === filter,
                },
                'slot',
              );
            }),
          ),
        bundle && h(React.Fragment, null,
          h('small', null, t('Economize ', 'Save ') + fmt(bundle.savings, en)),
          btn(t('Ver conjunto · ', 'Review set · ') + fmt(bundle.price, en), () => {
            fail(''); ask(bundle);
          }, { disabled: !canBuy, 'data-review-look': bundle.key }, 'primary')),
        !bundle &&
          absent.length > 0 &&
          !buyItem &&
          h(
            'p',
            null,
            t(
              'Prévia · Selecione uma peça ou cenário para comprar.',
              'Preview · Choose an item or scene to purchase.',
            ),
          ),
        buyItem &&
          canSee &&
          h(
            React.Fragment,
            null,
              h('p', null, h('b', null, textOf(buyItem, en)), t(' · Apenas visual', ' · Cosmetic only')),
            costOk(buyItem) &&
              btn(
                t('Comprar por ', 'Buy for ') + fmt(buyItem.price, en),
                () => {
                  fail('');
                  ask(buyItem);
                },
                { disabled: !available(buyItem) },
                'primary',
              ),
            warning && h('small', null, warning),
          ),
          h(
            'div',
            { className: 'fs-actions' },
            btn(
              h(Icon, { id: 'mix' }),
              shuffle,
              {
                'aria-label': t('Sortear entre minhas peças', 'Shuffle owned items'),
                disabled: !changed && !list.some((i) => i.owned && i.key !== 'comum'),
                title: t('Sortear entre minhas peças', 'Shuffle owned items'),
              },
              'icon',
            ),
            btn(
              h(Icon, { id: 'reset' }),
              reset,
              {
                disabled: !changed,
                'aria-label': t('Restaurar visual salvo', 'Restore saved outfit'),
                title: t('Restaurar visual salvo', 'Restore saved outfit'),
              },
              'icon',
            ),
            !shop && btn(original ? t('Ver prévia','Show preview') : t('Ver salvo','Show saved'),
              () => compare(!original), {disabled:!changed||busy, 'aria-pressed':original}, 'plain fs-compare'),
            !absent.length &&
              btn(t('Salvar visual', 'Save outfit'), save, { disabled: !changed || busy || original }, 'primary'),
            !!absent.length &&
              btn(
                t('Retirar prévias', 'Remove previews'),
                () => {
                  wear({ ...draft, ...Object.fromEntries(absent.map((s) => [s, base[s]])) });
                  inspect(null);
                  tell('');
                },
                {},
                'plain',
              ),
          ),
        !shop && h('span',{className:'fs-sr',role:'status'},original ? t('Exibindo visual salvo','Showing saved outfit') :
          changed ? t('Exibindo prévia','Showing preview') : ''),
        notice && h('small', { role: 'status' }, notice),
        error && h('small', { role: 'alert' }, error),
        unverified &&
          btn(t('Atualizar', 'Refresh'), async () => {
            try {
              await onChanged?.();
              retry();
            } catch {
              fail(t('Recarregue a página.', 'Reload the page.'));
            }
          }),
      );
    }
    function wardrobe() {
      if (data === false) return h(Failure, { en, retry });
      if (!data || (shop && access === null))
        return h('p', { role: 'status' }, t('Carregando peças…', 'Loading items…'));
      const render = original ? base : draft;
      return h(
        'fieldset',
        { className: 'fs-layout', disabled: busy || (shop && !!rewards?.busy) },
        h(shopUI?'div':React.Fragment,shopUI?{className:'el-panel'}:null,
        h(
          'div',
          { className: 'fs-preview'+(detail?' fs-decoration':''), ref: previewRef, tabIndex: -1,
            role: 'group', 'aria-label': t('Prévia', 'Preview') },
          shop && (detail || changed || picked) && h('div',{className:'el-options'},
            h('button',{type:'button',onClick:revealPreview},t('Opções','Options'))),
          detail ? h(FieldRewards.ShopPreview,{key:detail.id,initial:detail.id,inline:true,outfit:render,allowed:canBuy}) :
          h(React.Fragment,null,
          h(Postcard, { scene: render.scene, cfg: render, change: backdrop, en, locked: absent.includes('scene') }),
          (!shop || (shopUI && changed)) && h(Enlarge,{en,changed,className:'fs-outfit-zoom',render:saved=>{
            const cfg = saved ? base : draft;
            return h('div',{role:'img','aria-label':[scenes[cfg.scene][+en],shapes[cfg.shape][+en],stances[cfg.stance][+en],
              cuts[cfg.hairstyle][+en],hairs[cfg.hair][+en],t('Tom ','Tone ')+cfg.skin,
              ...slots.map(k=>bySlot(k,cfg[k])).filter(Boolean).map(i=>textOf(i,en))].join(' · ')},
              h(Postcard,{scene:cfg.scene,cfg,en}));
          }}),
          !shop && changed && h('span',{className:'fs-mode'},original ? t('Salvo','Saved') : t('Prévia','Preview')),
          controls()),
          shopUI && h(shopUI.Return,{en,originItem,previewRef,active:!!(detail||changed||picked)}),
        )),
        h(
          'div',
          { className: 'fs-rack', onClickCapture:shop ? e=>{
            const item = e.target.closest('.fs-look,.fs-item');
            if (item) originItem.current = item;
            holdItem(item || e.target.closest('.fs-tab'));
          } : undefined },
          filters(),
          !shop && h('div',{className:'fs-scroll', key:filter, role:'group','aria-label':labels[filter][+en]},
            filter === 'hair' && h('div',{className:'fs-caption fs-between'},t('Cor do cabelo','Hair color'),
              h('small',null,hairs[draft.hair][+en])),
            catalogue()),
          shop && h(React.Fragment,null,
          access === false && h(Failure, { en, retry }),
          canSee &&
            !access.allow_purchases &&
            h(
              'small',
              null,
              t('As compras precisam de autorização do responsável.', 'Purchases require guardian approval.'),
            ),
          !extrasOnly&&h(React.Fragment,null,
          filter==='all'&&looksInStock.length>0&&h(React.Fragment,null,
            h('h3',{className:'fs-group-title'},labels.looks[+en]),catalogue('looks')),
          h(
            'div',
            { className: 'fs-between fs-caption' },
            h(
              'span',
              null,
              filter === 'hair' ? t('Cor do cabelo · ', 'Hair color · ') + hairs[draft.hair][+en]
                : filter === 'skin' ? t('Tom de pele · ', 'Skin tone · ') + draft.skin
                : filter === 'shape' ? shapes[draft.shape][+en]
                : filter === 'stance' ? stances[draft.stance][+en]
                : filter === 'details' ? t('Acabamentos', 'Finishing touches')
                : filter === 'scene' ? t('Cenários do perfil', 'Profile scenes')
                : filter === 'looks' && canSee
                  ? t('Experimente uma combinação', 'Try a combination')
                  : t('Peças de personagem', 'Character items'),
            ),
            free.includes(filter) && h('small', null, t('Grátis', 'Free')),
            !free.includes(filter) &&
              h(
                'small',
                null,
                filter === 'scene' ? scenery.filter((i) => i.owned).length + ' / ' + scenery.length :
                  filter === 'looks' && canSee ? looksInStock.length + (looksInStock.length === 1 ? t(' conjunto', ' set') : t(' conjuntos', ' sets')) :
                  list.filter((i) => i.owned && slots.includes(i.slot)).length + ' / ' +
                  list.filter((i) => slots.includes(i.slot)).length + t(' peças', ' items'),
              ),
          ),
          filter === 'looks' && canSee && looksInStock.some((l) => l.bundle) &&
            h('p', { className: 'fs-offer-note' },
              t('O cenário faz parte do conjunto. Se faltarem dois ou mais itens, você ganha ',
                'Each set includes its scene. If you need two or more items, save ') +
              data.look_discount_pct + t('% sobre o que falta.', '% on the missing items.')),
          catalogue(),
          filter==='all'&&scenery.length>0&&h(React.Fragment,null,
            h('h3',{className:'fs-group-title'},labels.scene[+en]),catalogue('scene'))),
          (extrasOnly||filter==='all')&&decorations(),
          btn(t('Voltar à prévia', 'Back to preview'), () => {
            revealPreview();
          }, {}, 'plain fs-jump')),
        ),
      );
    }
    function switchScreen() {
      if (!nav?.shop || busy || rewards?.busy || confirm) return;
      const snapshot = data && { base, draft, category: filter };
      if (shop) {
        bridge.next = snapshot && !absent.length && changed
          ? { ...snapshot, category: sharedCategories.includes(filter) ? filter : bridge.mine?.category || 'outfit' }
          : bridge.mine;
        nav.personal();
      } else {
        if (snapshot && !absent.length) bridge.next = bridge.mine = snapshot;
        onClose();
        nav.visitShop();
      }
    }
    const locked = busy || stationBusy;
    function leave(to) {
      if (locked) return;
      if (stationDraft || (to === 'close' && data && changed)) exit(to);
      else if (to === 'shop') switchScreen();
      else onClose();
    }
    const header = shop
      ? h(
          'header',
          { className: 'fs-header' },
          h(
            'div',
            null,
            h('h1', null, t('Cosméticos', 'Cosmetics')),
            h(
              'p',
              null,
              t(
                'Experimente à vontade. Você só gasta Pétalas ao confirmar a compra.',
                'Try things on for free. You only spend Petals when you confirm a purchase.',
              ),
            ),
          ),
          Number.isSafeInteger(coins) && h('div', { className: 'fs-balance', 'data-currency': 'petals' },
            fmt(coins, en)),
        )
      : h(Tabs, {
          value: shownView,
          set: (id) => {
            if (!locked) {
              if (id === 'station') loadStation(true);
              if (id === 'avatar') loadAvatar(true);
              if (id === 'character') activate(true);
              show(id);
            }
          },
          label: t('Personalizar', 'Customize'),
          options: [
            ['character', t('Personagem', 'Character')],
            ['avatar', t('Avatares', 'Avatars')],
            ...(hasStation ? [['station',t('Estação','Station')]] : []),
          ],
        });
    // For enlarged type and very short screens the page scrolls as one.
    // Keep comparison within reach and avoid moving the focused choice.
    const recall = id => h(Recall,{en,locked,active:shownView===id});
    const body = h(
      React.Fragment,
      null,
      header,
      shop && nav?.shop && h('button', {
        type: 'button', className: 'ea-bridge', disabled: busy || !!rewards?.busy || !!confirm,
        onClick: switchScreen, 'aria-haspopup': shop ? 'dialog' : undefined,
      }, t('Personalizar', 'Customize'),
        h('span', { 'aria-hidden': true }, ' →')),
      shop ? wardrobe() : h(React.Fragment,null,
        needsCharacter && h('div',{className:'fs-pane',hidden:shownView!=='character'},wardrobe(),data && recall('character')),
        (needsAvatar || shownView==='avatar') && h('div',{className:'fs-pane',hidden:shownView!=='avatar'},
          h(Gallery, { lang, onChanged, busy, run, wear:rewards?.wear, still:rewards?.still }),recall('avatar')),
        needsStation && hasStation && h('div',{className:'fs-pane',hidden:shownView!=='station'},
          h(EmaeRoots,{key:rewards?.account,lang,owner:true,editor:true,
            data:{...accountProfile,character:data?.character || accountProfile.character},
            markStation,lockStation}),recall('station')),
        leaving && h(Dialog,{en,small:true,title:t('Descartar alterações?','Discard changes?'),close:()=>exit('')},
          h('p',null,leaving==='shop' ? t('As alterações da estação ainda não foram salvas.','Your station has unsaved changes.') :
            t('Você ainda tem alterações sem salvar.','You have unsaved changes.')),
          h('div',{className:'fs-actions'},
            btn(t('Continuar editando','Keep editing'),()=>exit(''),{},'primary'),
            btn(t('Descartar e sair','Discard and leave'),()=>leaving==='shop' ? switchScreen() : onClose())))),
      confirm &&
        h(Confirm, {
          item: confirm,
          cfg: draft, camera: equippedCamera,
          en,
          busy,
          coins,
          allowed: available(confirm),
          cancel: () => ask(null),
          confirm: buy,
        }),
    );
    return shop
      ? h('section', { className: 'panel wl-shop-page wl-cosmetics-shop fs-root' }, body)
      : h(
          Dialog,
          { en, title:t('Personalizar','Customize'),close:()=>leave('close'),locked,
            tools:nav?.shop && btn(t('Loja ↗','Shop ↗'),()=>leave('shop'),
              {disabled:locked,'aria-label':t('Loja de cosméticos','Cosmetics shop')},'plain ea-bridge') },
          body,
        );
  }
  // Expedition entry point. The caller equips a newly purchased item as before.
  function FieldEquipment({ lang, onPurchase }) {
    const en = lang === 'en',
      t = tr(en),
      { run, busy } = useLock();
    const [status, set] = useState(null),
      [pending, ask] = useState(null),
      [access, allow] = useState(null);
    const [retry, bump] = useState(0),
      [message, tell] = useState('');
    useEffect(() => {
      let live = true;
      Promise.all([rpc('app_timed_expedition', {}), rpc('app_my_access')])
        .then(([kit, rights]) => {
          if (!Array.isArray(kit.owned) || !costOk(kit)) throw Error();
          if (live) {
            allow(rights);
            set(kit);
          }
        })
        .catch(() => {
          if (live) set(false);
        });
      return () => {
        live = false;
      };
    }, [retry]);
    if (status === false)
      return h(Failure, {
        en,
        retry: () => {
          set(null);
          bump(retry + 1);
        },
      });
    if (!status) return h('p', { role: 'status' }, t('Carregando…', 'Loading…'));
    const rows = equipmentRows(status, en).filter((i) => i.owned || access?.show_purchases === true);
    const allowed = access?.show_purchases === true && access.allow_purchases === true;
    function pick(i) {
      if (busy) return;
      if (i.owned)
        return tell(
          t(
            'Use o seletor de equipamento ao planejar a saída.',
            'Use the equipment menu when planning your outing.',
          ),
        );
      if (!allowed)
        return tell(t('A compra requer autorização do responsável.', 'Guardian approval is required.'));
      tell('');
      ask(i);
    }
    async function buy() {
      if (!allowed || !pending || pending.owned || !costOk(pending)) return;
      await run(async () => {
        let result;
        try {
          result = await rpc('app_timed_expedition', { p_action: 'buy', p_tactic: pending.key });
          if (!result.owned?.includes(pending.key)) throw Error();
        } catch {
          ask(null);
          set(false);
          return;
        }
        set(result);
        ask(null);
        onPurchase?.(result, pending.key);
      });
    }
    return h(
      'section',
      { className: 'field-picker fs-root' },
      h('h3', null, t('Equipamentos de campo', 'Field equipment')),
      h(
        'p',
        null,
        t('Equipamentos permanentes. Leve um por saída.', 'Permanent equipment. Bring one per outing.'),
      ),
      h(Equipment, { items: rows, en, onPick: pick, selected: pending?.key }),
      message && h('p', { role: 'status' }, message),
      pending && h(Confirm, { item: pending, en, busy, allowed, cancel: () => ask(null), confirm: buy }),
    );
  }
  return {
    Studio, Enlarge,
    FieldEquipment,
    Equipment,
    Confirm,
    equipmentRows,
    useLock,
    owns,
    missing,
    looks,
    sceneOf,
    quoteLook,
    awardTitle,
    sceneItem,
    normalize,
  };
})();
