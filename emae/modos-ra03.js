// O menu recebe as mesmas opções e o mesmo destino do navegador do Alfa.
// Nenhum acesso à conta, ao inventário ou aos motores para desenhar a escolha.
(()=>{
  if(!window.React)return;
  const h=React.createElement;
  const path=(fill,d)=>h('path',{fill,d});
  const dot=(fill,cx,cy,r)=>h('circle',{fill,cx,cy,r});
  const ink='#133e35',paper='#fff4d7',sun='#ffc452';

  // Vinhetas vetoriais locais. Uma silhueta central continua legível no celular.
  function scene(key){
    switch(key){
      case 'trilhas':return h('g',null,
        dot(paper,69,26,15),
        path('#6db299','M0 48 23 23 50 47 75 33 100 51V100H0Z'),
        path('#307968','M0 38Q25 57 55 55T100 38V100H0Z'),
        path(ink,'M0 59Q19 64 31 84L74 78Q90 59 100 62V100H0Z'),
        path(sun,'M18 72V36H33L39 27H61L67 36H82V72Z'),
        path(paper,'M18 45H82V66H18Z'),
        dot(ink,50,54,20),dot('#43847a',50,54,14),dot(ink,50,54,9),
        dot(paper,44,48,4),dot(ink,73,41,2.5));
      case 'quiz':return h('g',null,
        dot('#ffe5a3',40,48,36),
        path('#c4763c','M0 54Q20 59 26 83Q22 60 40 57L55 100H0Z'),
        path(ink,'M14 100Q35 78 34 58C30 31 62 27 69 53Q76 77 64 100Z'),
        path(paper,'M68 53Q59 39 49 46Q38 51 46 65Q57 82 58 100H64Q76 77 68 53Z'),
        path('#e36735','M62 45Q96 46 93 72Q82 59 60 61Z'),
        path(ink,'M84 52Q95 58 93 72L84 65Z'),dot(ink,53,53,4),dot(paper,54,52,1.4),
        h('path',{d:'M19 25C19 12 40 12 40 24C40 32 29 31 29 38',fill:'none',stroke:ink,strokeWidth:6,strokeLinecap:'round'}),
        dot(ink,29,48,3.5));
      case 'jogar':return h('g',null,
        dot('#ffd59a',52,49,37),
        path('#ac4d34','M0 69Q47 91 100 60V100H0Z'),
        h('rect',{x:19,y:27,width:40,height:55,rx:5,fill:ink,transform:'rotate(-16 39 55)'}),
        h('g',{transform:'rotate(12 59 49)'},
          h('rect',{x:37,y:17,width:44,height:62,rx:5,fill:paper}),
          path('#ce572f','M46 58Q58 32 72 57C75 69 64 62 59 62S42 68 46 58Z'),
          dot(ink,47,44,4),dot(ink,55,37,4),dot(ink,64,37,4),dot(ink,72,44,4)));
      case 'caderno':return h('g',null,
        dot('#fff2a6',65,32,21),
        path('#91b065','M0 49Q24 35 55 62L100 44V100H0Z'),
        path('#477c49','M0 51Q56 85 100 57V100H0Z'),
        path(ink,'M0 87Q22 73 48 74V61Q15 63 14 31Q43 31 48 49V45Q48 18 84 15Q82 48 53 48V74Q76 74 100 92V100H0Z'),
        path('#bed875','M51 43Q59 30 74 23ZM45 57 23 39Q39 46 45 57Z'),
        path(paper,'M72 49Q86 68 72 68Q58 68 72 49Z'));
    }
  }
  window.EmaeModos=function Modos({items,en,name,pick,item}){
    const t=(pt,eng)=>en?eng:pt;
    const modes={
      trilhas:[t('Siga pistas e fotografe a fauna.','Photograph wildlife (PT)'),
        t('Sem cartas · Até 3 min','No cards needed · Up to 3 min')],
      quiz:[t('Teste o que sabe sobre a fauna.','Test your wildlife knowledge.'),
        t('Solo · 5 perguntas · Sem cartas','Solo · 5 questions · No cards')],
      jogar:[t('Compare atributos dos animais.','Compare animal traits.'),
        t('5 cartas da coleção · 5 rodadas','5 of your cards · 5 rounds'),t('Super Trunfo','Super Trump')],
      caderno:[t('Proteja o habitat por 6 rodadas.','Protect your habitat in six rounds (PT)'),
        t('Baralho pronto · Tutorial do Quati','Starter deck · Coati tutorial')]
    };
    const hint=window.EmaeMobile?.useNavigation?.()?.modeHint;
    const buttons=items.map(({key,disabled})=>{
      if(!Object.hasOwn(modes,key))return item(key);
      const [action,facts,alias]=modes[key],title=name(key),id='ea-mode-'+key;
      const note=!disabled&&hint?.key===key?hint.text:null;
      return h('button',{key,type:'button','data-hint':note?'':undefined,className:'ea-destination ea-mode','data-to':key,
        disabled,onClick:()=>pick(key),'aria-label':title,'aria-describedby':(alias?id+'-alias ':'')+id},
        h('span',{className:'ea-art ea-game-mark','aria-hidden':true},
          h('svg',{viewBox:'0 0 100 100',focusable:false,preserveAspectRatio:'xMidYMid slice'},scene(key))),
        h('span',{className:'ea-dest-copy'},
          h('strong',null,title,alias&&h('span',{id:id+'-alias'},alias)),
          h('span',{id},h('small',null,note||action),h('span',{className:'ea-mode-facts'},note&&hint.detail||facts))),
        h('span',{className:'ea-arrow','aria-hidden':true},'›'));
    });
    if(!en)return buttons;
    return h(React.Fragment,null,buttons,h('p',{className:'ea-mode-note'},
      'PT means the game is in Portuguese. Quiz and bonus questions may also appear in Portuguese.'));
  };
})();
