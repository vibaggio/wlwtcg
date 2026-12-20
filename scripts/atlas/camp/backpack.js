  // A draft lives in this screen only. Returning from the map, weather,
  // preview or cancelled travel must leave it intact.
  function abrir(initial){
    if(mode!=='camp'||modal.open)return;
    const chosen=typeof initial==='string'?initial:oficina26.estado().principal;
    const byId=id=>itens.find(i=>i.id===id);
    let plano=preparar(byId(chosen)?[chosen]:[]),preferido=null;
    let more=false,config=false;
    const own=id=>banco54.propria([id]);
    const primeiro=()=>plano.ativos.includes(preferido)?preferido:
      plano.ativos.includes('binoculars')?'binoculars':plano.ativos[1]||'basic';
    function toggle(id){
      const i=byId(id);
      if(!plano.ids.includes(id)&&i.custo>plano.livres){
        const n=i.custo-plano.livres;
        return 'Libere '+n+(n===1?' espaço':' espaços')+' para levar '+i.nome.toLowerCase()+'.';
      }
      plano=alternar(plano,id);return '';
    }
    function exibir(tenda=chosen==='tenda',variar=false,focusId,warning=''){
      const chances=prever(changeWeather,weather,bio,wet);
      const forecast=chances.map((n,i)=>n?weathers[i]+' '+n+'%':'').filter(Boolean).join(' · ');
      const [suggested,why]=baseTrilhas.suggest();
      const core=['binoculars','tripod','monopod'];
      function row(i){
        return '<button type="button" class="v5-item" id="item-'+i.id+'" aria-pressed="false">'+icon(i.icone,27)+
         '<span><b>'+i.nome+'</b><small>'+i.custo+(i.custo===1?' espaço':' espaços')+' · '+
         (i.id==='guia'?'incluído':own(i.id)?'item próprio':'empréstimo')+'</small>'+
         '<span>'+baseTrilhas.short[i.id]+'</span></span><i aria-hidden="true"></i></button>';
      }
      popup('Saída livre','<section class="v5-page" id="v5-bag">'+
        '<div class="boletim"><button type="button" id="mapaMochila" aria-haspopup="dialog">'+
        '<span><small>'+biomes[bio]+'</small><b>'+trailNames[trail]+'</b></span><span>Mapa ›</span></button>'+
        '<button type="button" id="v5-climate" aria-haspopup="dialog">'+icon(skies[weather],20)+
        '<span>'+periods[period]+' · '+weathers[weather]+'<small>'+seasons[bio][wet]+' · Alterar</small></span></button></div>'+
        '<div class="v5-line"><h2>Mochila</h2><div><div id="espacos" aria-hidden="true">'+
        '<i></i>'.repeat(limite)+'</div><small id="carga"></small></div></div>'+
        '<div id="v5-advice"><b>Sugestão · '+byId(suggested).nome+'</b> '+why+
        (own(suggested)?'':' <strong>Empréstimo só para treino.</strong>')+'</div>'+
        '<div>'+core.map(id=>row(byId(id))).join('')+'</div>'+
        '<div class="v5-line"><button type="button" class="v5-link" id="v5-test">Ver diferenças</button>'+
        '<button type="button" class="v5-link" id="esvaziar">Só câmera</button></div>'+
        '<details id="v5-more"><summary>Outros acessórios</summary>'+
        itens.filter(i=>!core.includes(i.id)).map(row).join('')+
        '<label><input type="checkbox" id="tenda"><span>Tenda de fotografia · '+(own("tenda")?'própria':'empréstimo')+
        '<small>Troca a moita pela tenda, sem ocupar espaço. Efeito visual.</small></span></label></details>'+
        '<details id="v5-config"><summary>Kits e cenário</summary><div class="v5-presets">'+
        perfis.map((p,i)=>'<button id="perfil-'+i+'">'+p.nome+'<small>'+p.ids.map(id=>byId(id).nome).join(' · ')+'</small></button>').join('')+'</div>'+
        '<label><input type="checkbox" id="variar">Variar o terreno desta saída</label>'+
        '<small>O tempo pode mudar a partir de 48 s, fora do visor. '+forecast+'.</small></details>'+
        '<div id="escolhaKit"><label for="inicialKit">Começar usando</label><select id="inicialKit"></select></div>'+
        '<small id="v5-order"></small></section>'+
        '<div id="v5-depart"><div class="v5-note" id="v5-eligibility">'+
        '<div id="retornoPlano" role="status"></div><button class="v5-link" id="v5-remove" hidden>Retirar empréstimos</button></div>'+
        '<button class="v5-gold" type="button" id="partir" aria-describedby="retornoPlano"></button></div>');
      const t=$('tenda'),v=$('variar'),drawer=$('v5-more'),settings=$('v5-config');
      const advice=$('v5-advice'),suggestion=advice.innerHTML;
      t.checked=tenda;v.checked=variar;
      drawer.open=more;settings.open=config;
      function update(message=''){
        if(!plano.ativos.includes(preferido))preferido=null;
        const active=primeiro();
        put('inicialKit',plano.ativos.map(id=>'<option value="'+id+'">'+gear.find(g=>g.id===id).name+'</option>').join(''));
        $('inicialKit').value=active;
        $('escolhaKit').hidden=plano.ativos.length<2;
        const pair=active==='binoculars'&&plano.ativos.find(id=>id==='tripod'||id==='monopod');
        advice.innerHTML=pair?'<b>Comece com os binóculos</b> Localize uma pista. Antes de vasculhar, abra a mochila e troque para o '+
          (pair==='tripod'?'tripé para firmar a mira.':'monopé para focar mais rápido.'):suggestion;
        $('v5-order').textContent=plano.ativos.length<2?'A câmera básica vai sempre com você.':
          'Um acessório em uso por vez. Troque pela mochila antes de vasculhar.';
        [...$('espacos').children].forEach((el,i)=>el.classList.toggle('cheio',i<plano.usados));
        $('carga').textContent=plano.usados+' de '+limite+' espaços';
        for(const i of itens){
          const b=$('item-'+i.id),on=plano.ids.includes(i.id);
          b.setAttribute('aria-pressed',on);
          b.dataset.full=!on&&i.custo>plano.livres;
        }
        const others=plano.ids.filter(id=>!core.includes(id)).map(id=>byId(id).nome);
        if(t.checked)others.push('Tenda');
        drawer.querySelector('summary').textContent='Outros acessórios'+(others.length?' · '+others.join(', '):'');
        perfis.forEach((p,i)=>$('perfil-'+i).setAttribute('aria-pressed',plano.perfil===p.nome));
        const ok=banco54.propria(plano.ids,t.checked);
        const borrowed=plano.ids.filter(id=>!own(id)).map(id=>byId(id).nome);
        if(t.checked&&!own('tenda'))borrowed.push('Tenda');
        const limitReached=banco54.estado.paid.length>=5;
        const reward=ok?(limitReached?'Limite de 25 moedas atingido nesta semana.':
          'Revista · 5 moedas pela primeira publicação de cada espécie na semana.'):
          'Treino sem moedas · Você leva '+borrowed.join(', ')+' por empréstimo. Mesmo sem usar, esta saída não rende moedas.';
        $('v5-eligibility').classList.toggle('loan',!ok||!!message);
        $('retornoPlano').textContent=(message?message+' ':'')+reward;
        $('v5-remove').hidden=ok;
        $('partir').textContent=ok?'Partir · até 3 min · grátis':'Treinar · até 3 min · sem moedas';
        $('partir').dataset.loan=String(!ok);
      }
      const restore=(id,msg='')=>exibir(t.checked,v.checked,id,msg);
      function remember(){more=drawer.open;config=settings.open}
      btn('mapaMochila',()=>{remember();mapaTrilhas.open(()=>restore('mapaMochila'))});
      btn('v5-climate',()=>{remember();traits(()=>restore('v5-climate'))});
      btn('v5-test',()=>{
        remember();
        const resume=id=>restore('v5-test',id?toggle(id):'');
        resume.packed=plano.ids;
        baseTrilhas.compare(primeiro()==='basic'?'tripod':primeiro(),resume);
      });
      $('inicialKit').onchange=e=>{if(plano.ativos.includes(e.target.value)){preferido=e.target.value;update()}};
      for(const i of itens)btn('item-'+i.id,()=>update(toggle(i.id)));
      perfis.forEach((p,i)=>btn('perfil-'+i,()=>{preferido=null;plano=preparar(p.ids);update()}));
      btn('esvaziar',()=>{plano=preparar([]);preferido=null;t.checked=false;update()});
      btn('v5-remove',()=>{
        if(!own('tenda'))t.checked=false;
        plano=preparar(plano.ids.filter(own));
        update();$('partir').focus();
      });
      t.onchange=()=>update();
      const partir=$('partir');
      partir.onclick=()=>{
        if(mode!=='camp'||!modal.open||$('partir')!==partir||!partir.isConnected)return;
        // If the inventory changed while the form was open, show the new terms first.
        if((partir.dataset.loan==='true')===banco54.propria(plano.ids,t.checked)){
          update('Os equipamentos disponíveis mudaram. Confira a mochila.');return;
        }
        remember();
        const tent=t.checked,vary=v.checked;
        const variante=vary?1+crypto.getRandomValues(new Uint32Array(1))[0]%3:0;
        viagemCampo.abrir(bio,wet,trail,mapa=>{
          closeModal();returnPlan={kit,bio,period,wet,trail,weather,world:vary?world:mapa};
          kit=gear.findIndex(g=>g.id===primeiro());world=mapa;
          start(null,plano);session.tenda=tent;banco54.iniciar(session,trail,tent);
          if(kit)hint(baseTrilhas.active(gear[kit]),3.4);
        },()=>exibir(tent,vary),{hora:period,clima:weather,variante,atual:vary?null:world});
      };
      update(warning);
      if(focusId)$(focusId).focus();
    }
    exibir();
  }
