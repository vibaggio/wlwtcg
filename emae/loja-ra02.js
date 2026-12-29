// Loja · o estúdio continua responsável pela seleção e pelo provador.
(() => {
  'use strict';
  const {createElement:h, useLayoutEffect, useRef, useState} = React;

  function Filters({options, value, set, label, en}) {
    const [open, expand] = useState(false);
    const row = useRef(null), toggle = useRef(null);
    const id = React.useId();
    const title = open ? (en ? 'Collapse categories' : 'Recolher categorias')
      : (en ? 'Show all categories' : 'Mostrar todas as categorias');

    function reveal(el) {
      if (!el || open) return;
      const strip = row.current;
      const x = el.getBoundingClientRect().left - strip.getBoundingClientRect().left;
      if (x < 0 || x + el.offsetWidth > strip.clientWidth)
        strip.scrollLeft += x;
    }
    useLayoutEffect(() => {
      const selected = () => reveal(row.current?.querySelector('[aria-pressed=true]'));
      selected();
      if(!globalThis.ResizeObserver)return;
      const resize = new ResizeObserver(selected);
      resize.observe(row.current);
      return () => resize.disconnect();
    }, [open, value, options.length, en]);

    // Reserva espaço para a navegação fixa ao abrir a grade.
    useLayoutEffect(() => {
      if (open) row.current.scrollIntoView({block:'nearest',inline:'nearest'});
    }, [open]);

    function navigate(e) {
      const buttons = Array.from(row.current.children);
      const i = buttons.indexOf(e.target);
      if (e.key === 'Escape' && open) {
        e.preventDefault();
        expand(false);
        toggle.current.focus();
        return;
      }
      const next = {Home:0, End:buttons.length-1, ArrowRight:i+1, ArrowLeft:i-1}[e.key];
      if (next == null) return;
      e.preventDefault();
      buttons[(next + buttons.length) % buttons.length].focus();
    }
    return h(React.Fragment, null,
      h('button', {type:'button', className:'el-categories', ref:toggle, title,
        'aria-label':title, 'aria-expanded':open, 'aria-controls':id,
        onClick:()=>expand(!open), onKeyDown:e=>{if(open && e.key==='Escape')expand(false)}},
        h('svg', {viewBox:'0 0 24 24', width:20, height:20, fill:'currentColor', 'aria-hidden':true},
          [3,13].flatMap(x=>[3,13].map(y=>h('rect',{key:x+'-'+y,x,y,width:8,height:8,rx:2})))),
        h('span',null,label),
        h('svg',{width:12,height:8,viewBox:'0 0 12 8','aria-hidden':true},
          h('path',{d:open?'M1 7L6 2L11 7':'M1 1L6 6L11 1',fill:'none',stroke:'currentColor',strokeWidth:2}))),
      h('div',{id, className:'fs-tabs',role:'group','aria-label':label,ref:row,onKeyDown:navigate},
        options.map(([key,name])=>h('button',{
          key,type:'button',className:'fs-tab','aria-pressed':value===key,
          onFocus:e=>reveal(e.currentTarget),
          onClick:e=>{
            const item=e.currentTarget;
            set(key);
            expand(false);
            requestAnimationFrame(()=>{
              if (!item.isConnected) return;
              item.focus({preventScroll:true});
              item.scrollIntoView({block:'nearest',inline:'nearest'});
            });
          }
        },name))));
  }

  function Return({en,originItem,previewRef,active}) {
    if (!active) return null;
    function back() {
      const rack = previewRef.current.closest('.fs-layout').querySelector('.fs-rack');
      const item = originItem.current;
      const dest = rack.contains(item) ? item : rack.querySelector('[aria-pressed=true]');
      dest?.focus({preventScroll:true});
      dest?.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    return h('button',{type:'button',className:'fs-plain el-return',onClick:back},
      en ? 'Back to items' : 'Voltar aos itens', h('span',{'aria-hidden':true},' ↓'));
  }

  globalThis.EmaeLojaRA02 = {Filters,Return};
})();
