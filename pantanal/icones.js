'use strict';
const simbolo=key=>{
  const path={
    bateria:'M5 7h19v18H5zM24 13h3v6h-3M16 10l-5 7h6l-3 5',
    tripe:'M9 5h14v8H9zM14 5V3h5v2M16 13v15m0-14L6 28m10-14 10 14M18 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    lente:'M5 12h6v8H5zM11 10h7v12h-7zM18 9l9-4v22l-9-4zM14 11v10',
    cheia:'M3 11l8-7 6 6 4-3 8 5M3 16q4-4 9 0t9 0 8-1M3 21q4-4 9 0t9 0 8-1M3 26q4-4 9 0t9 0 8-1',
    ipe:'M8 18a6 6 0 0 1 0-12q7-8 14 0a6 6 0 0 1 1 12zM16 27V11m0 8-5-6m5 4 5-6M9 28h14',
    capim:'M11 28Q11 16 3 9q11 4 12 17M21 28q-1-10 8-18-9 1-12 14M17 20Q14 10 18 3M7 28h19',
    nevoa:'M4 12h23q2-8-7-6-8-7-12 1-6 0-4 5M2 17h15m4 0h9M6 22h20M3 27h8m4 0h14',
    poeira:'M3 12h19a4 4 0 1 0-4-4M3 17h23a3 3 0 1 1-3 4M4 22h10a3 3 0 1 1-3 3M6 7h.3M26 27h.3M12 5h.3',
    sun:'M22 16a6 6 0 1 1-12 0 6 6 0 1 1 12 0M16 3v3m0 20v3M3 16h3m20 0h3M7 7l2 2m14 14 2 2M7 25l2-2M23 9l2-2',
    foto:'M3 10h6l2-4h10l2 4h6v16H3zM22 17a6 6 0 1 1-12 0 6 6 0 1 1 12 0'
  };
  return '<svg class="symbol" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path[key]+'"/></svg>';
};
