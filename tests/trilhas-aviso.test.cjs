'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const content=n=>typeof n==='string'?n:n.children.map(content).join('');
function render(lang){
  const window={addEventListener(){},HTMLDialogElement:{prototype:{showModal(){}}},crypto:{subtle:{},randomUUID(){}}};
  const React={Fragment:'fragment',useRef:()=>({}),useState:v=>[v,()=>{}],useEffect(){},
    createElement:(tag,props,...children)=>({tag,props:props||{},children:children.filter(Boolean)})};
  vm.runInNewContext(read('trilhas/play.js'),{window,React});
  const nodes=[];
  function walk(n){if(typeof n==='object'){nodes.push(n);n.children.forEach(walk)}}
  walk(window.WildLensTrilhas({lang}));
  return nodes;
}
for(const lang of ['pt','en'])test('Trilhas apresenta a perda temporária antes de jogar e mantém as regras acessíveis · '+lang,()=>{
  const nodes=render(lang);
  const button=nodes.find(n=>n.props.className==='trails-start');
  const warning=nodes.find(n=>n.tag==='strong'&&/recarregar|reload/i.test(content(n)));
  assert.ok(button&&warning);
  assert.ok(nodes.indexOf(warning)<nodes.indexOf(button),'Aviso de recarga depois do botão');
  const linked=button.props['aria-describedby'].split(/\s+/).map(id=>{
    const matches=nodes.filter(n=>n.props.id===id);
    assert.equal(matches.length,1);
    return content(matches[0]);
  });
  assert.ok(linked[0].startsWith(content(warning)));
  assert.match(linked.join(' '),lang==='pt'?/5 moedas, até 25 por semana/:/5 coins per new species, up to 25 per week/);
  assert.equal(button.props.disabled,false);
  assert.equal(button.props['aria-haspopup'],'dialog');
});
