// Build the self-contained, offline game from the last immutable release.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..');
const read=file=>fs.readFileSync(file,'utf8');
const part=file=>read(path.join(__dirname,file)).trimEnd();
const hash=(s,format='hex')=>crypto.createHash('sha256').update(s).digest(format);
const old=read(path.join(root,'trilhas/campo-v4.json'));
assert.equal(hash(old),'9e3eb75ee1bbef292d846c93665ad41ae020d5b71a39dbfd256baec2af125d72');
const before=JSON.parse(old).document;
let doc=before;
function replace(from,to){
 assert.equal(doc.split(from).length,2,'Review marker '+from.slice(0,95));
 doc=doc.replace(from,()=>to);
}
function section(a,b,text){
 const start=doc.indexOf(a),end=doc.indexOf(b,start+a.length);
 assert(start>=0&&end>start,a);
 replace(doc.slice(start,end),text+'\n');
}
replace('<html lang="pt-BR">','<html lang="pt-BR" data-camp="__WL_THEME__">');
replace('</style>',part('camp.css')+'\n</style>');
section(' <section id="dock"',' <section id="controls"',part('camp.html'));
section(" put('logo','<span class=\"brand\"", " put('guide',icon('book'",
 " put('logo','<span class=\"brand\" hidden>Wild<strong>Lens</strong></span><button type=\"button\" id=\"gear\" class=\"back\" aria-haspopup=\"dialog\">Oficina</button>');");
section(" const escolha=(id,icone,titulo,objetivo)=>"," btn('trips',chooseTrip);"," baseTrilhas.mount();");
section(" if(entrada32.site){\n  $('voltarSite32')"," btn('expedicao27',", " // O lançador já oferece Sair com confirmação e retorno ao jogo.");
section("  put('gear',ic(id,32)", "  $('store').setAttribute",
 "  put('gear',ic(id,22)+'Oficina');\n  $('gear').setAttribute('aria-label','Oficina de campo · '+E.por(id).nome);");
replace("  put('modo32',avisoTreino(true));","  baseTrilhas.wallet();");
replace(" mapaTrilhas.refresh();\n setMode('camp');"," mapaTrilhas.refresh();\n baseTrilhas.refresh();\n setMode('camp');");
replace("titulo='Expedição · carta de teste'","titulo='Expedição de teste'");
section("  let detalhe='Campo 3 min · Automática '","  if(a){",
 "  let detalhe='Carta temporária por sorteio · 1 tentativa · '+custo(s,s.principal);");
replace("  // Preparar as opções sem interromper a chegada à base do Guia offline.\n    abrir(inApp,true);".trimStart(),
        '// O Caderno é opcional. A entrada abre diretamente na base.');
replace("ligado?'Continuar':'Aceitar objetivos','primary')),false,exibir);","ligado?'Continuar':'Aceitar objetivos','primary')),true,exibir);");
replace("ligado?'Desativar e apagar':'Jogar sem objetivos'","ligado?'Desativar e apagar':'Voltar à base'");
// Reuse the original buttons, routes and listeners for all game actions.
section('function chooseTrip(){','function openAtlas(){',part('guided.js'));
replace("chooseTrip();modal.querySelectorAll('[data-trip]')[fieldTrips.indexOf(f)]?.focus();","chooseTrip(f.seed);");
section("  function abrir(){\n    if(mode!=='camp'||modal.open)return;\n    const principal=oficina26.estado().principal;",
        "  function trocar(){\n    if(!ready()||!session.plano)return;",part('backpack.js'));
replace('function traits(){','function traits(resume){');
replace("  btn('apply',()=>{trocarCenario(bio,s,trail,p,w,choose)})",
 "  const back=typeof resume==='function'?resume:null;\n  if(back)btn('close',back);\n  btn('apply',()=>{trocarCenario(bio,s,trail,p,w,choose,back)})");
replace(" if(mapaTrilhas.cancel(e))return;",
 " if(mapaTrilhas.cancel(e))return;\n if(mode==='camp'&&modal.open&&($('v5-compare')||$('apply')&&$('close')?.onclick!==closeModal)){\n  e.preventDefault();$('close').click();return;\n }");
replace("function initialize(){",part('camp.js')+'\nfunction initialize(){');
// Name the destination on arrival. The shared controls still use the original handlers.
replace("popup(ensaio?'Bancada de teste':'Base de campo',h);",
 "popup(ensaio?'Bancada de teste':({oficina:'Oficina',loja:'Loja',campo:'Expedição de teste',revista:'Revista'})[aba],h);");
replace("popup('Guia de campo',(mode==='camp'?pesquisa.entrada()+leituras26.entrada():''",
 "popup(tab===2?'Minhas fotos':'Guia de campo',(mode==='camp'&&tab!==2?pesquisa.entrada()+leituras26.entrada():''");
replace("if(mode==='camp'){pesquisa.ligar();leituras26.ligar(tab)}","if(mode==='camp'&&tab!==2){pesquisa.ligar();leituras26.ligar(tab)}");
replace("Ainda não há fotos. Use Vasculhar na trilha e fotografe com a mira verde.",
 "Ainda não há fotos. Na Saída guiada, siga uma pista e fotografe com a mira verde. No resumo, selecione a foto e revele.");
replace("<b>Carteira WildLens</b> As fotos ficam nesta visita. As moedas ficam na conta.<br>Espécies já pagas nesta semana · ",
 "<b>Como ganhar moedas?</b> Faça uma saída livre sem empréstimos. Revele uma foto e confirme a oferta antes de voltar à base. Cada nova espécie rende 5 moedas na semana.<br>Espécies já pagas · ");
replace("No resumo, selecione e revele suas fotos. Confirme uma oferta antes de voltar à base. A Revista aceita uma foto por saída. Cada espécie nova na semana vale 5 moedas, até 25 por conta.",
 "A Revista aceita uma foto por saída. As fotos duram só nesta visita. As moedas ficam na conta.");
replace("opcao('Ir a campo',3)","opcao('Ir a campo',3)+'<small>Fotografe o alvo e antecipe o sorteio.</small>'");
replace("opcao('Só automática',p.minutos)","opcao('Só automática',p.minutos)+'<small>Deixe a câmera trabalhar sozinha.</small>'");
replace("As duas opções ativam a câmera. Você pode entrar uma vez na mesma tentativa. ",
 "Uma tentativa inclui a câmera automática e uma entrada na trilha. ");
replace("Fotografe o alvo antes do fim da automática para antecipar o mesmo sorteio.",
 "O sorteio é o mesmo nas duas opções. A carta dura só nesta visita.");
replace("Em Planejar saída você pode variar o mapa e levar uma tenda.", "Em Saída livre, abra Outros acessórios para levar uma tenda ou Kits e cenário para variar o terreno.");
replace("function gearButtons(){","function gearButtons(){\n $('use').hidden=!!session.plano&&!session.plano.ids.length;");
replace("function useKit(){\n if(!ready())return;","function useKit(){\n if(!ready()||$('use').hidden)return;");
replace("hint(gear[i].name+' em uso.',1.5);","hint(baseTrilhas.active(gear[i]),3);");
replace("if(kit===3&&session.active)extra=m.kind+' · Possível '+m.animal.sp.name+'. Vasculhe aqui.'",
 "if(kit===3&&session.active)extra=m.kind+' · Possível '+m.animal.sp.name+'. '+baseTrilhas.nearby(session.plano);");
replace("gear[i].name+'</b><small>'+gear[i].desc", "gear[i].name+'</b><small>'+(baseTrilhas.short[gear[i].id]||gear[i].desc)");
replace("O botão do acessório <b>(Q)</b> liga e desliga seu efeito.","Na saída livre, toque no equipamento <b>(Q)</b> para trocar o acessório antes de vasculhar.");
section("  ['book','Volte ao guia'", " ].map(([id,h,p])=>",
 "  ['bin','Antes de vasculhar','Os binóculos sugerem qual espécie seguir. Troque para o tripé se quiser firmar a mira ou para o monopé se precisar de foco rápido. Os efeitos dos três não se somam.'],\n  ['book','Fotos e moedas','A saída guiada é treino. Na livre, a câmera básica, o guia e os itens próprios permitem publicar na Revista. Um empréstimo deixa a saída sem moedas. Revele e confirme uma oferta no resumo. A primeira publicação de cada espécie na semana vale 5 moedas, até 25. Fotos e cartas de teste duram só nesta visita. Compras usam moedas da conta.']");
const scripts=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const initial=scripts(before),updated=scripts(doc);
assert.equal(initial.length,updated.length);
updated.forEach((src,i)=>{
 if(src===initial[i])return;
 new vm.Script(src);
 replace("'sha256-"+hash(initial[i],'base64')+"'","'sha256-"+hash(src,'base64')+"'");
});
const body=JSON.stringify({version:5,document:doc})+'\n';
// The archived build still reproduces v5 byte for byte. Never overwrite the
// current launcher's digest with that of the archived version.
const launcher=read(path.join(root,'trilhas/play.js'));
const current=read(path.join(root,'trilhas/campo-v10.json'));
assert.equal(JSON.parse(current).version,10);
assert(launcher.includes('campo-v10.json')&&launcher.includes(hash(current))&&launcher.includes('payload.version !== 10'));
const target=path.join(root,'trilhas/campo-v5.json');
if(process.argv.includes('--check'))assert(read(target)===body,'Regenerate trilhas/campo-v5.json');
else fs.writeFileSync(target,body);
console.log('Trilhas v5',Buffer.byteLength(body),'bytes',hash(body));
