// This module runs only inside the existing sandbox. Coordinates are projected
// once, offline. Only the game's catalog determines which routes can be used.
const mapaTrilhas=(()=>{
  const geo=__GEOMETRY__;
  const template=__TEMPLATE__;
  const svgNS='http://www.w3.org/2000/svg';
  let visitou=false,active=null;
  const choices=i=>routes.filter(r=>r.biome===geo.names[i]);
  const ready=()=>mode==='camp'&&entrada32.conferir()&&!document.documentElement.inert;
  function shape(tag,attrs,parent){
    const el=document.createElementNS(svgNS,tag);
    Object.keys(attrs).forEach(k=>el.setAttribute(k,attrs[k]));
    parent.append(el);
    return el;
  }
  function mount(){
    const button=$('allTrails');
    const prev=button.querySelector('svg');
    shape('path',{d:geo.wire,fill:'none',stroke:'#a1d7c42b','stroke-width':10},prev);
    shape('path',{d:geo.earth,fill:'#bfc6bc'},prev);
    shape('path',{d:geo.body,fill:'none',stroke:'#1c484052','stroke-width':10},prev);
    geo.regions.forEach((d,i)=>shape('path',{d,fill:'var(--c'+i+')'},prev));
    $('place').setAttribute('aria-haspopup','dialog');
  }
  function refresh(){
    $('trilhaAtual').textContent=trailNames[trail];
    $('allTrails').setAttribute('aria-label','Mapa de trilhas. Destino atual: '+biomes[bio]+', '+trailNames[trail]);
  }
  function dispose(){active?.stop();active=null}
  function cancel(e){
    if(!active||!active.alive())return false;
    e.preventDefault();active.back();return true;
  }
  function open(resume=null){
    if(!ready() || modal.open&&!resume)return;
    dispose();
    popup('Mapa de trilhas',template);
    const root=$('trilhas-atlas'), q=name=>root.querySelector('.tl-'+name);
    const alive=()=>modal.open&&root.isConnected&&ready()&&active?.alive===alive;
    const area=q('stage'),layer=q('layer'),info=q('anchors'),br=q('brazil'),group=q('pins');
    const pins=[],paths=[];
    let regional=visitou||!!resume,picked=-1,chosen='',flying=null,observer;
    let width=0,height=0,serial=0;
    function stop(){
      serial++;
      observer?.disconnect();
      window.removeEventListener('resize',resize);
      modal.removeEventListener('close',closed);
      flying?.cancel();flying=null;
    }
    function closed(){if(!modal.open&&active?.alive===alive)dispose()}
    function dismiss(){
      if(!alive())return;
      dispose();
      if(resume)resume();
      else closeModal();
    }
    function back(){
      if(regional)move(false,true);
      else dismiss();
    }
    active={alive,stop,back};
    modal.addEventListener('close',closed);
    btn('close',dismiss);
    $('close').setAttribute('aria-label',resume?'Voltar à mochila':'Voltar à base');
    $('p-abrir').hidden=!!resume;
    btn('p-abrir',()=>{
      if(!alive()||flying!==null)return;
      dispose();paisagensCampo.mostrar(chosen||choices(picked)[0]?.id||trail);
    });
    for(const [part,source] of [['wire','wire'],['earth','earth'],['shelf','earth'],['etch','earth'],['lands','body']]){
      q(part).setAttribute('d',geo[source]);
    }
    function highlight(i){
      paths.forEach((p,j)=>{
        p.classList.toggle('tl-hot',i===j);
        p.classList.toggle('tl-soft',i>=0&&i!==j);
      });
    }
    geo.regions.forEach((d,i)=>{
      const color='var(--c'+i+')',name=geo.names[i];
      const path=shape('path',{d,'data-region':name},q('regions'));
      const button=document.createElement('button'),label=document.createElement('span');
      button.type='button';button.className='tl-pin';button.dataset.n=String(i);
      label.textContent=name;button.append(label);group.append(button);
      pins.push(button);paths.push(path);
      for(const el of [path,button]){
        el.style.setProperty('--paint',color);
        el.onclick=e=>{
          if(!alive()||flying!==null)return;
          if(!regional)return move(true,e.detail===0);
          select(i);
          if(el===path)button.focus({preventScroll:true});
        };
        el.onpointerenter=e=>{if(e.pointerType==='mouse'&&regional&&flying===null)highlight(i)};
        el.onpointerleave=e=>{if(e.pointerType==='mouse')highlight(picked)};
      }
    });
    function frame(near){
      const [[a,b],[c,d]]=near?geo.bb:geo.bounds;
      const narrow=width<520;
      const s=near?
        Math.min(width*(narrow?.746:.64)/(c-a),(height-(narrow?76:40))/(d-b)):
        Math.min((width-14)/(c-a),(height-12)/(d-b));
      return [s,width/2-(a+c)*.5*s,height/2-(b+d)*.5*s+(near&&narrow?4:0)];
    }
    function draw([s,x,y]){
      layer.setAttribute('transform','translate('+x+' '+y+') scale('+s+')');
    }
    function pin(button,point,X,Y,west){
      const [s,tx,ty]=frame(regional);
      const x=tx+s*point[0],y=ty+s*point[1];
      const hw=button.offsetWidth/2,hh=button.offsetHeight/2;
      const px=Math.max(hw+5,Math.min(width-hw-5,X));
      const py=Math.max(hh+2,Math.min(height-hh-4,Y));
      button.style.left=px+'px';button.style.top=py+'px';
      const end=px+(west?1:-1)*(hw-7);
      shape('path',{d:'M'+x+','+y+' L'+(end+(x-end)*.44)+','+py+' L'+end+','+py},info);
      shape('circle',{cx:x,cy:y,r:regional?4:width<465?2.5:3.5},info);
    }
    function place(){
      info.replaceChildren();
      br.hidden=regional;group.hidden=!regional;q('back').hidden=!regional;
      const [s,x,y]=frame(regional);
      if(!regional){
        const left=x+s*geo.mid[0],top=y+s*geo.mid[1];
        pin(br,geo.mid,left-Math.min(width*.204,176),top+Math.max(47,Math.min(78,width*.08)),true);
        return;
      }
      const narrow=width<520,short=height<310;
      const dx=Math.min(width*.33,(geo.bb[1][0]-geo.bb[0][0])*s*.5+86);
      const positions=[
        [-1,narrow?.214:.24],[1,narrow?.176:.225],[1,narrow?(width<361?.61:.558):.47],
        [1,narrow?.81:.757],[-1,.86],[-1,.585]
      ];
      positions.forEach(([dir,frac],i)=>{
        const left=dir===-1;
        let px=width/2+dir*dx;
        if(narrow)px=left?pins[i].offsetWidth*.5+5:width-pins[i].offsetWidth*.5-5;
        const py=i===0?Math.max(short?76:79,height*frac):height*frac;
        pin(pins[i],geo.anchor[i],px,py,left);
      });
    }
    function settle(keyboard=false){
      flying=null;root.removeAttribute('aria-busy');
      q('wire').setAttribute('d',regional?geo.closeWire:geo.wire);
      area.classList.toggle('is-close',regional);
      draw(frame(regional));place();
      q('map').setAttribute('aria-label',regional?
        'Biomas do Brasil. Selecione uma área colorida ou o nome do bioma.':
        'Mapa-múndi. Brasil disponível. As regiões em cinza ainda não têm trilhas.');
      if(keyboard)(regional?pins[Math.max(picked,0)]:br).focus({preventScroll:true});
    }
    function resize(){
      if(!alive()||!area.clientWidth||!area.clientHeight)return;
      if(width===area.clientWidth&&height===area.clientHeight)return;
      width=area.clientWidth;height=area.clientHeight;
      const wasMoving=flying!==null;
      if(wasMoving){serial++;flying.cancel()}
      settle(wasMoving);paintScene(q('panorama'),picked);
    }
    function move(near,keyboard){
      if(!alive()||near===regional||flying!==null)return;
      const a=frame(regional),b=frame(near),ticket=++serial;
      regional=near;
      select(-1);
      info.replaceChildren();group.hidden=br.hidden=q('back').hidden=true;
      root.setAttribute('aria-busy','true');
      const plane=q('zoom');
      if(motionPreference?.matches||typeof plane.animate!=='function')return settle(keyboard);
      // Move one composite layer. Keep the map vector-based at both stops
      // instead of repainting every border at every frame on mobile.
      const worldFrame=frame(false);
      draw(worldFrame);
      q('wire').setAttribute('d',geo.wire);
      area.classList.remove('is-close');
      const keys=Array.from({length:37},(_,j)=>{
        const t=j/36, u=t*t*(3-2*t);
        const scale=a[0]*Math.pow(b[0]/a[0],u);
        const k=(scale-a[0])/(b[0]-a[0]),z=scale/worldFrame[0];
        const x=a[1]+(b[1]-a[1])*k-worldFrame[1]*z;
        const y=a[2]+(b[2]-a[2])*k-worldFrame[2]*z;
        return {transform:'translate3d('+x+'px,'+y+'px,0) scale('+z+')'};
      });
      flying=plane.animate(keys,{duration:570,easing:'linear',fill:'both'});
      flying.onfinish=()=>{
        if(ticket!==serial||!alive())return;
        flying.cancel();
        settle(keyboard);
      };
    }
    function select(i,id=''){
      picked=i;chosen='';
      const options=choices(i);
      const tracks=q('tracks');
      tracks.replaceChildren();
      pins.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
      highlight(i);
      q('title').textContent=i<0?'Mapa de trilhas':geo.names[i];
      q('key').hidden=i>=0;
      q('actions').hidden=true;tracks.hidden=true;
      q('apply').hidden=!!resume;
      q('ready').firstChild.textContent=resume?'Continuar na mochila ':'Planejar saída ';
      paintScene(q('panorama'),i);
      if(i<0){
        q('where').textContent=regional?'Escolha o bioma':'Mapa-múndi';
        q('sr').textContent=regional?'Brasil. Selecione um dos seis biomas.':'Mapa-múndi. Brasil disponível.';
        return;
      }
      if(!options.length)return;
      const route=options.find(r=>r.id===id)||(options.length===1?options[0]:null);
      if(route){
        chosen=route.id;
        q('where').textContent=trailNames[chosen];
        q('actions').hidden=false;
        q('sr').textContent=geo.names[i]+'. '+trailNames[chosen]+'.';
        if(options.length>1){
          const change=document.createElement('button');
          change.type='button';change.className='tl-swap';
          change.textContent='Trocar trilha';
          change.onclick=()=>{select(i);tracks.firstChild.focus({preventScroll:true})};
          q('where').append(change);
        }
      }else{
        q('where').textContent='Escolha a trilha';
        q('sr').textContent=geo.names[i]+'. Escolha entre '+options.length+' trilhas.';
        tracks.hidden=false;
        for(const r of options){
          const opt=document.createElement('button');
          opt.type='button';opt.dataset.route=r.id;opt.textContent=trailNames[r.id];
          opt.onclick=()=>{
            if(!alive()||!opt.isConnected||flying!==null)return;
            select(i,r.id);q('ready').focus({preventScroll:true});
          };
          tracks.append(opt);
        }
      }
    }
    function apply(plan){
      if(!alive()||flying!==null||!chosen)return;
      const route=choices(picked).find(r=>r.id===chosen);
      if(!route||biomes.indexOf(route.biome)<0)return;
      dispose();
      trocarCenario(biomes.indexOf(route.biome),wet,route.id,period,weather,
        ()=>open(resume),()=>{
          visitou=true;
          if(resume)resume();
          else if(plan)expedicao.abrir();
          else $('allTrails').focus({preventScroll:true});
        });
    }
    q('ready').onclick=()=>apply(true);
    q('apply').onclick=()=>apply(false);
    br.onclick=e=>move(true,!e.detail);
    q('back').onclick=e=>move(false,!e.detail);
    if(window.ResizeObserver){observer=new ResizeObserver(resize);observer.observe(area)}
    window.addEventListener('resize',resize);
    resize();
    select(regional?geo.names.indexOf(biomes[bio]):-1,trail);
    (regional?pins[picked]||q('back'):br).focus({preventScroll:true});
  }
  __PAINT__
  return Object.freeze({mount,refresh,open,cancel});
})();
