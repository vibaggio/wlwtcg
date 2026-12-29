// Próximos passos nas rotas do Alfa. Sem comandos de partida ou dados de jogadores.
(()=>{
  'use strict';
  if(!window.React)return;
  const h=React.createElement;
  function available(groups){
    const items=groups.find(g=>g.type==='group'&&g.key==='jogar')?.items||[];
    const keys=items.filter(i=>!i.disabled).map(i=>i.key);
    return {
      quiz:keys.includes('quiz'),
      jogar:keys.includes('jogar'),
      trilhas:keys.includes('trilhas')&&typeof window.WildLensTrilhas==='function',
      caderno:keys.includes('caderno')&&window.EmaeEquilibrio?.active===true&&typeof window.EmaeEquilibrio?.Game==='function'
    };
  }

  // Só sinalizar a presença de pedidos da própria aba. A tela original decide
  // se é possível recuperar o resultado ou reconectar a sala.
  function pending(owner,t){
    try{
      if(sessionStorage.getItem('emae_quiz_pending_v1_'+owner))
        return {text:t('Recupere seu resultado.','Retrieve your result.'),detail:t('Recibo pendente','Pending receipt')};
      if(/^[A-F0-9]{12}$/.test(sessionStorage.getItem('wildlens.quiz.duel.'+owner)||''))
        return {text:t('Sala salva nesta aba.','Room saved in this tab.'),detail:t('Volte para conferir o duelo','Return to check the duel')};
    }catch{}
  }
  function hint(allowed,owner,previous,en){
    if(!owner)return;
    const t=(pt,eng)=>en?eng:pt;
    const saved=allowed.quiz&&pending(owner,t);
    if(saved)return {key:'quiz',...saved};
    const next={
      trilhas:['quiz',t('Reconhece a fauna das trilhas?','Can you identify wildlife?')],
      quiz:['trilhas',t('Siga pistas para encontrar animais.','Follow wildlife clues (PT).')],
      jogar:['caderno',t('Proteja o habitat por 6 rodadas.','Protect a habitat for 6 rounds (PT).')],
      caderno:['jogar',t('Monte um time e compare atributos.','Pick a team and compare traits.')]
    }[previous];
    if(next&&allowed[next[0]])return {key:next[0],text:next[1]};
  }

  // Somente a entrada do destino. O jogador ainda escolhe se quer começar.
  function Next({to,en,open}){
    const nav=window.EmaeMobile?.useNavigation?.();
    const t=(pt,eng)=>en?eng:pt;
    const trails=to==='trilhas';
    if(!nav?.connections?.[to]||(!trails&&to!=='caderno')||typeof open!=='function')return null;
    const title=trails?t('Explorar Trilhas','Explore Trilhas'):t('Explorar Equilíbrio','Explore Equilíbrio');
    const detail=trails?t('Siga pistas e fotografe a fauna.',
      'Track wildlife (in Portuguese).'):
      t('Escolha um baralho pronto.',
        'Pick a starter deck (in Portuguese).');
    const id='ea-next-'+to;
    return h('button',{type:'button',className:'ghost ea-next-mode','data-next':to,
      'aria-labelledby':id,'aria-describedby':id+'-info',onClick:()=>open(to)},
      h('svg',{'aria-hidden':true,viewBox:'0 0 32 32',width:32,height:32,fill:'none',
        stroke:'currentColor',strokeWidth:2,strokeLinejoin:'round',strokeLinecap:'round'},
        h('path',{d:trails?'M3 10h6l3-4h8l3 4h6v16H3Z M22 18a6 6 0 1 1-12 0 6 6 0 0 1 12 0M25 14h.1':
          'M6 8H3v20h18v-3M9 4h19v19H9ZM15 19c0-7 3-10 9-11 0 7-3 10-9 11Zm0 0 5-6'})),
      h('span',null,h('strong',{id},title),h('small',{id:id+'-info'},detail)),
      h('span',{'aria-hidden':true},'›'));
  }
  window.EmaeConexoes={available,hint,Next};
})();
