// RA03 · A ficha da Coleção e o Álbum revisam os mesmos exemplares.
(() => {
  'use strict';
  const {createElement:h, useState, useRef, useLayoutEffect, useId} = React;
  const photoCredit = value => typeof cardAuthor === 'function' ? cardAuthor(value) : String(value || '').trim();
  const valid = id => typeof id === 'string' && !!id.trim();
  const changed = en => en
    ? 'Your album or collection has changed. Close this window and check the cards again.'
    : 'Seu álbum ou sua coleção mudou. Feche esta janela e confira os exemplares de novo.';
  const offline = en => en
    ? 'Could not verify the cards. Check your connection and reopen the album.'
    : 'Não foi possível conferir os exemplares. Verifique a conexão e abra o álbum novamente.';
  const unknown = en => en
    ? 'No confirmation received. Check your album before trying again.'
    : 'A confirmação não chegou. Confira o álbum antes de tentar de novo.';

  function protection({ownerId,card,old,previous,en}) {
    const t = (pt,eng) => en ? eng : pt;
    if (!valid(ownerId) || !valid(card.card_id) || (previous && (!old || previous !== old.card_id ||
        !valid(previous) || previous === card.card_id)) || (card.owner_id !== ownerId || (old?.owner_id != null && old.owner_id !== ownerId)))
      return changed(en);
    const ids = previous ? [card.card_id,previous] : [card.card_id];
    const states = ids.map(id => {
      try { return globalThis.EmaeProtecao?.estado(ownerId,id); }
      catch { return 'indisponivel'; }
    });
    const locked = states.indexOf('protegida');
    if (locked !== -1) return locked === 1
      ? t('O exemplar do álbum está protegido neste navegador. Mantenha a carta atual ou reveja a proteção.',
          'The album copy is protected in this browser. Keep it or review its protection.')
      : t('Este exemplar está protegido neste navegador. Escolha outro ou reveja a proteção na Coleção.',
          'This copy is protected in this browser. Choose another or review its protection in Collection.');
    if (states.some(state => state !== 'livre'))
      return t('Não foi possível verificar a proteção neste navegador. Feche e recarregue antes de tentar novamente.',
        'Protection could not be checked in this browser. Close and reload before trying again.');
    return '';
  }

  // A identificação é sempre por conta e ID. Os demais campos detectam uma prévia desatualizada.
  function matches(a,b) {
    return !!a && !!b && ['card_id','owner_id','species_id','primary_biome','serial_number','image_url','photographer','common_name','frame_key','art_style_key','minted_at']
      .every(k => (a[k] ?? null) === (b[k] ?? null));
  }
  async function current(client,{card,ownerId,old,previous}) {
    const [inventory,album] = await Promise.all([
      client.from('v_card_full').select('*').eq('card_id',card.card_id),
      client.from('album_entries').select('species_id,biome,deposited_card')
        .eq('user_id',ownerId).eq('species_id',card.species_id).eq('biome',card.primary_biome)
    ]);
    if (inventory.error || album.error || !Array.isArray(inventory.data) || !Array.isArray(album.data)) throw Error();
    const copies = inventory.data.filter(c => c.card_id === card.card_id);
    const rows = album.data.filter(r => r.species_id === card.species_id && r.biome === card.primary_biome);
    const fresh = copies[0];
    const media=globalThis.EmaeMedia;
    // Não confirmar uma perda com uma prévia revogada após a escolha.
    return copies.length === 1 && media?.visible?.(fresh) && matches(card,fresh) && fresh.species_id === card.species_id &&
      fresh.primary_biome === card.primary_biome && fresh.owner_id === ownerId &&
      (previous ? rows.length === 1 && media.visible(rows[0]) &&
          media.visible(rows[0].deposited_card) && matches(old,rows[0].deposited_card) : !rows.length);
  }

  async function commit(client,ownerId,id,review,present=()=>true) {
    if (!review || review.pending || review.done || !review.live()) return {cancelled:true};
    const {card,previous,en} = review;
    if (ownerId !== review.ownerId || id !== card.card_id || !card.species_id || !card.primary_biome)
      return {warning:changed(en)};
    review.pending = true;
    try {
      const initial = protection(review);
      if (initial) return {warning:initial};
      if (!navigator.onLine) return {warning:offline(en)};
      if (!globalThis.EmaeLab?.protect) return {warning:offline(en)};
      if (!await globalThis.EmaeLab.protect(client,ownerId,[id],en)) return {cancelled:true};
      if (!review.live()) return {cancelled:true};
      if (!await current(client,review)) {
        review.stale=true;
        return {warning:changed(en)};
      }
      if (!review.live()) return {cancelled:true};
      if (!navigator.onLine) return {warning:offline(en)};
      const apply=async()=>{
        if(!await globalThis.EmaeProtecao?.activeOwner?.(client,ownerId))return {warning:changed(en)};
        if(!review.live())return {cancelled:true};
        if(!present())return {warning:changed(en)};
        if(!navigator.onLine)return {warning:offline(en)};
        // Após verificar decks e reler os dados, não há espera entre esta consulta e o envio.
        const last = protection(review);
        if (last) return {warning:last};
        review.done = true;
        const result = previous
          ? await client.rpc('app_replace_album_card',{p_card:id,p_previous:previous})
          : await client.rpc('app_paste_card',{p_card:id});
        if (!await globalThis.EmaeProtecao?.activeOwner?.(client,ownerId)) {
          review.stale=true;
          return {warning:unknown(en)};
        }
        if (result.error || !result.data) return {warning:unknown(en)};
        return result.data;
      };
      const exclusive=globalThis.EmaeProtecao?.withOwner;
      if(!exclusive)return {warning:protection(review)||offline(en)};
      try{return await exclusive(ownerId,en,apply)}
      catch(err){
        if(review.done)return {warning:unknown(en)};
        return {warning:en?'Check the copies again. Another action may be in progress.':'Confira as cópias novamente. Pode haver outra ação em andamento.'};
      }
    } catch {
      return {warning:review.done ? unknown(en) : offline(en)};
    } finally {
      review.pending = false;
    }
  }

  function serial(card,en) {
    const n = card.serial_number;
    return !/^[1-9]\d*$/.test(String(n)) ? (en?'Unnumbered':'Sem número') : '#'+n;
  }
  function describe(card,en) {
    const author = photoCredit(card.photographer);
    return [card.common_name,serial(card,en),author && '© '+author].filter(Boolean).join(' · ');
  }

  function Copy({card,label,en}) {
    const [broken,fail] = useState(false);
    const name = card.common_name || (en ? 'Unknown species' : 'Espécie não identificada');
    const credit = photoCredit(card.photographer);
    return h('figure',null,
      h('div',{className:'ar-label'},label),
      h('div',{className:'ar-photo'},card.image_url && !broken
        ? h('img',{src:card.image_url,alt:name,onError:()=>fail(true)})
        : h('span',null,en ? 'Photo unavailable' : 'Foto indisponível')),
      h('figcaption',null,
        h('strong',null,name),
        h('b',null,serial(card,en)),
        h('small',null,credit ? '© '+credit : (en?'Credit unavailable':'Crédito não informado'))));
  }

  function Review({ownerId,card,previous=null,old,en,busy,cancel,run,shortcut=false,warning,selection}) {
    const root=useRef(null),safe=useRef(null),id=useId();
    const [review] = useState(()=>({ownerId,card:{...card},previous,old:old && {...old},en,
      live:()=>!review.stale && !!root.current?.closest('dialog')?.open}));
    const [issue,block] = useState(()=>protection(review));
    const t = (pt,eng) => en ? eng : pt;
    const stale = review.ownerId !== ownerId || review.previous !== previous ||
      !matches(review.card,card) || (previous && !matches(review.old,old));
    const problem = issue || warning || (stale ? changed(en) : '');
    useLayoutEffect(()=>{
      if (stale) {review.stale=true;block(changed(en))}
    },[review,stale]);
    useLayoutEffect(()=>{
      const check=()=>{const reason=protection(review);if(reason)block(reason)};
      window.addEventListener('storage',check);
      window.addEventListener('focus',check);
      return ()=>{window.removeEventListener('storage',check);window.removeEventListener('focus',check)};
    },[review]);
    useLayoutEffect(()=>{
      if (busy) return;
      // O diálogo da ficha é aberto pelo efeito do componente pai.
      queueMicrotask(()=>safe.current?.focus({preventScroll:true}));
      root.current.scrollTop=0;
      root.current.closest('dialog').scrollTop=0;
    },[busy,problem]);
    function confirm(event) {
      // Um segundo toque na posição do seletor não pode confirmar a ação recém-aberta.
      if (selection && event.detail && event.timeStamp-selection.time < 450 &&
          Math.hypot(event.clientX-selection.x,event.clientY-selection.y)<32) return;
      const reason=protection(review);
      if (reason) block(reason);
      else run(review);
    }
    const title=previous ? t('Substituir no álbum?','Replace in album?') : t('Colar no álbum?','Paste into album?');
    const text=previous
      ? t('A troca é definitiva. O exemplar anterior não volta à coleção. O novo sai da coleção disponível e fica no álbum.',
          'This is permanent. The old copy will not return to your collection. The new one leaves your available collection and stays in the album.')
      : t('Este exemplar fica no álbum e sai da sua coleção disponível.',
          'This copy stays in the album and leaves your available collection.');
    return h('section',{className:'ar-review','data-swap':!!previous,'aria-labelledby':id},
      h('header',null,h('div',null,h('span',null,review.card.primary_biome),h('h2',{id},title)),
        h('button',{type:'button',disabled:busy,onClick:cancel,'aria-label':t('Fechar confirmação','Close confirmation')},'×')),
      h('div',{className:'ar-body',ref:root,tabIndex:0,role:'group','aria-labelledby':id},
        problem && h('p',{role:'alert'},problem),
        !review.stale && !stale && h('div',{className:'ar-copies'},
          previous && review.old && h(Copy,{card:review.old,label:t('Sai do álbum','Leaves album'),en}),
          h(Copy,{card:review.card,label:t('Entra no álbum','Goes into album'),en})),
        h('p',{id:id+'-note',className:'ar-note'},text),
        busy && h('span',{role:'status'},t('Aguarde a confirmação…','Waiting for confirmation…'))),
      h('footer',null,
        h('button',{type:'button',className:'ghost',ref:safe,disabled:busy,onClick:cancel,
          'aria-describedby':id+'-note'},t('Cancelar','Cancel')),
        !problem && h('button',{type:'button',className:'ar-accept',disabled:busy,'aria-describedby':id+'-note',
          onClick:confirm},
          previous ? t('Substituir','Replace') : shortcut ? t('Confirmar','Confirm') : t('Colar','Paste'))));
  }
  globalThis.EmaeConfirmacaoAlbum = Object.freeze({Review,commit,describe});
})();
