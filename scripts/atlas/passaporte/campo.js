// O servidor confirma os acertos e as fotos. O mapa continua consultável.
const passaporte=(()=>{
 const targets=[['ariranha','jacare-do-pantanal'],['lobo-guara','tatu-galinha'],['jaguatirica','bugio-ruivo'],['anta','ariranha'],['moco','punare'],['graxaim-do-campo','tuco-tuco-das-dunas']];
 const questions=[
 [
 ['Que animal costuma pescar em grupos familiares?','Jiboia','Ariranha','Tatu-galinha'],
 ['Como o jacaré-do-pantanal aquece o corpo na margem?','Cavando fundo','Abrindo as asas','Tomando sol'],
 ['O que transforma os campos do Pantanal ao longo do ano?','O ciclo de cheias e secas','As marés do oceano','O degelo das montanhas'],
 ['Qual destes animais é um roedor semiaquático?','Jacaré','Capivara','Ariranha'],
 ['Que ave usa o bico grande para alcançar frutos?','Tucano-toco','Ema','Carcará']
 ],[
 ['Qual fruto aparece na dieta do lobo-guará?','Pinhão','Coco-da-baía','Lobeira'],
 ['Que parte do corpo o tatu usa para abrir uma toca?','A cauda','As garras dianteiras','As orelhas'],
 ['Que palmeira acompanha as veredas?','Buriti','Coqueiro-da-baía','Dendezeiro'],
 ['Qual ave se desloca correndo e não voa?','Carcará','Tucano-toco','Ema'],
 ['Qual destes animais é um canídeo?','Puma','Lobo-guará','Jaguatirica']
 ],[
 ['Que primata anuncia sua presença com um forte ronco?','Bugio-ruivo','Sagui','Macaco-prego'],
 ['Que marca uma jaguatirica pode deixar na casca de uma árvore?','Um ninho','Goma','Riscos das garras'],
 ['Que recurso floral oferece energia ao beija-flor?','Casca','Néctar','Raízes'],
 ['Como o gato-maracajá usa sua cauda longa ao andar nos galhos?','Para se equilibrar','Para colher frutos','Para transportar filhotes'],
 ['Que estrutura oferece abrigo aos filhotes do gambá?','Uma concha','Um casulo','O marsúpio']
 ],[
 ['Como a anta ajuda a floresta ao comer frutos?','Escava canais','Dispersa sementes','Poliniza com as asas'],
 ['Que parte do corpo ajuda a ariranha a se impulsionar na água?','A cauda musculosa','O bico','As orelhas'],
 ['Qual animal envolve a presa com o corpo?','Gato-maracajá','Anta','Jiboia'],
 ['Onde procurar a cuíca-lanosa durante a noite?','No fundo de um rio','Nos galhos','Em dunas costeiras'],
 ['Qual felino tem manchas em forma de rosetas e é um bom nadador?','Onça-pintada','Puma','Jaguarundi']
 ],[
 ['Onde o mocó costuma se abrigar?','Nas copas altas','Em ninhos flutuantes','Em fendas nas rochas'],
 ['A que grupo pertence o punaré?','Felinos','Roedores','Marsupiais'],
 ['Como muitos cactos atravessam os meses secos?','Armazenam água no caule','Absorvem sal','Mantêm folhas largas'],
 ['Por que muitas árvores da Caatinga perdem folhas na seca?','Para atrair peixes','Para aumentar a sombra','Para reduzir a perda de água'],
 ['O que um sagui pode obter ao roer a casca de uma árvore?','Néctar floral','Goma','Pólen']
 ],[
 ['Que vestígio sugere a presença do tuco-tuco-das-dunas?','Areia removida na entrada de galerias','Ninho na copa','Riscos em troncos altos'],
 ['Qual destes animais é um canídeo dos campos?','Preá','Graxaim-do-campo','Zorrilho'],
 ['Que vegetação predomina nos campos do Pampa?','Manguezais','Florestas densas','Gramíneas e outras ervas'],
 ['Que ave pode ser vista nadando em banhados?','Marreca-de-coleira','Ema','Carcará'],
 ['Qual destes mamíferos usa uma secreção de cheiro forte como defesa?','Graxaim-do-campo','Preá','Zorrilho']
 ]];
 let rows=JSON.parse(decodeURIComponent(document.querySelector('meta[name=wl-pass]').content)),choice=null,serial=0,page=null;
 const known=i=>!!rows?.[i]?.open;
 const name=id=>species.find(s=>s.id===id)?.name||id;
 const available=()=>choice&&known(biomes.indexOf(choice.biome))?choice:null;
 const visits=biomes.map(()=>0);
 const random=n=>crypto.getRandomValues(new Uint32Array(1))[0]%n;
 let lottery=null;
 function draw(){
  if(available())return choice;
  if(lottery)return lottery;
  const least=Math.min(...visits);
  const ids=visits.map((v,i)=>v===least?i:-1).filter(i=>i>=0);
  const i=ids[random(ids.length)],pool=routes.filter(r=>r.biome===biomes[i]);
  return lottery=pool[random(pool.length)]
 }
 function visit(i){visits[i]++;lottery=null}
 function pick(id){choice=routes.find(r=>r.id===id&&known(biomes.indexOf(r.biome)))||null}
 const pending=new Map();
 function request(data){
  return new Promise(resolve=>{
   const seq=++serial;
   const timeout=setTimeout(()=>{pending.delete(seq);resolve(null)},10000);
   pending.set(seq,x=>{clearTimeout(timeout);resolve(x)});
   parent.postMessage({type:'wl:pass',seq,...data},'*')
  })
 }
 window.addEventListener('message',e=>{
  const d=e.data;
  if(e.source!==parent||d?.type!=='wl:pass:reply')return;
  if(d.result?.rows?.length===6)rows=d.result.rows;
  pending.get(d.seq)?.(d.result);pending.delete(d.seq)
 });
 function open(back,focus){
  const total=biomes.filter((_,i)=>known(i)).length;
  const button=(id,t,style='darkbtn')=>'<button id="pp-'+id+'" class="'+style+'">'+t+'</button>';
  const shell=(title,html,go)=>{
   popup(title,'<section id="pp">'+html+'</section>');
   btn('close',go);page=$('pp');$('title').tabIndex=-1;$('title').focus()
  };
  const list=()=>open(back);
  const done=()=>{closeModal();back()};
  const numbers=(i)=>{
   const r=rows[i],q=r.quiz+r.field.length,seen=targets[i].some(x=>r.photos.includes(x)),n=r.photos.length;
   return {q,n,seen,count:+seen+Number(q>=5)+Number(n>=6)}
  };
  if(!rows){
   shell('Passaporte','<p>Não foi possível consultar suas conquistas. A saída surpresa continua disponível.</p>'+button('retry','Tentar novamente'),done);
   btn('pp-retry',async()=>{const p=page;$('pp-retry').disabled=true;await request({});if(p===page&&p.isConnected)list()});return
  }
  function detail(i){
   const r=rows[i],{q,n,seen}=numbers(i);
   const goal=(yes,text)=>'<p class="pp-goal">'+(yes?'✓ ':'○ ')+text+'</p>';
   const options=routes.filter(x=>x.biome===biomes[i]);
   shell(biomes[i],'<strong>'+(known(i)?'Destino liberado':'Complete dois objetivos')+'</strong>'+
    goal(seen,'Fotografe '+targets[i].map(name).join(' ou ')+'.')+
    goal(q>=5,'Acerte 5 perguntas (campo + normal) · '+Math.min(q,5)+'/5')+
    goal(n>=6,'Fotografe 6 espécies diferentes · '+Math.min(n,6)+'/6')+
    '<small>Valem fotos confirmadas aqui com equipamento próprio ou câmera básica. Cada pergunta conta uma vez. O Quiz normal soma acertos nos biomas da espécie. Perguntas gerais são distribuídas entre os seis.</small>'+
    (known(i)?options.map(x=>button(x.id,'Escolher · '+trailNames[x.id],'primary')).join(''):'')+
    (r.field.length<questions[i].length?button('quiz','Quiz de campo · '+r.field.length+'/'+questions[i].length):'<p>✓ Quiz de campo concluído</p>')+
    button('list','Todos os biomas'),list);
   if(known(i))for(const x of options)btn('pp-'+x.id,()=>{pick(x.id);done()});
   if($('pp-quiz'))btn('pp-quiz',()=>quiz(i));
   btn('pp-list',list)
  }
  function quiz(i,skip=-1){
   let pool=questions[i].map((_,j)=>j).filter(j=>!rows[i].field.includes(j));
   if(!pool.length)return detail(i);
   if(pool.length>1)pool=pool.filter(j=>j!==skip);
   const j=pool[random(pool.length)],q=questions[i][j],was=known(i);
   shell('Quiz de campo','<small>'+biomes[i]+' · Sem tempo limite ou gasto de tentativas</small><h2>'+q[0]+'</h2>'+
    q.slice(1).map((s,k)=>button(k,s)).join('')+'<p role="status" id="pp-status"></p>'+button('back','Ver objetivos'),()=>detail(i));
   const p=page;
   btn('pp-back',()=>detail(i));
   for(let k=0;k<3;k++)btn('pp-'+k,async()=>{
    for(let z=0;z<3;z++)$('pp-'+z).disabled=true;
    const msg=$('pp-status');msg.textContent='Conferindo…';
    const result=await request({bio:i,question:j,option:k});
    if(page!==p||!p.isConnected)return;
    if(!result){msg.textContent='Sem confirmação. Tente novamente.';for(let z=0;z<3;z++)$('pp-'+z).disabled=false;return}
    $('pp-'+result.answer).textContent='✓ '+q[result.answer+1];
    msg.textContent=(result.correct?'Acertou! ':'Resposta correta · '+q[result.answer+1]+'. ')+
     (!was&&known(i)?'Destino liberado! ':'')+'Quiz de campo · '+rows[i].field.length+'/'+questions[i].length+' acertos.';
    if(rows[i].field.length<questions[i].length){
     const next=document.createElement('button');next.className='primary';next.textContent='Próxima pergunta';next.onclick=()=>quiz(i,j);msg.after(next)
    }
   })
  }
  if(Number.isInteger(focus))return detail(focus);
  shell('Passaporte','<strong>'+(total===6?'✦ Naturalista do Brasil':total+' de 6 biomas liberados')+'</strong><small>Cumpra dois dos três objetivos de cada bioma para escolher o destino. A saída surpresa visita todos.</small>'+
    button('random','Sortear na partida',available()?'darkbtn':'primary')+
    biomes.map((s,i)=>button('b'+i,s+' · '+(known(i)?'✓ Liberado':numbers(i).count+'/2 objetivos'))).join(''),done);
  btn('pp-random',()=>{pick(null);done()});
  biomes.forEach((_,i)=>btn('pp-b'+i,()=>detail(i)))
 }
 return {open,available,known,pick,draw,visit}
})();
