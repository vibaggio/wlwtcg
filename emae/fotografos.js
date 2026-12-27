// Carregado após perfil.js e antes da primeira renderização autenticada.
const EmaePhotography=(()=>{
 'use strict';
 const {createElement:h,useState:state,useEffect:effect,useRef:ref}=React;
 const rpc=(name,params={})=>fieldResult(db.rpc(name,params));
 const btn=(title,action,props={})=>h('button',{type:'button',onClick:action,...props},title);
 const field=(label,name,props={})=>h('label',null,label,h('input',{name,...props}));
 const check=(label,name,props={})=>h('label',{className:'ea-check'},h('input',{type:'checkbox',name,...props}),label);
 const area=(label,name,props={})=>h('label',null,label,h('textarea',{rows:3,maxLength:800,name,...props}));
 const option=(id,label)=>h('option',{key:id,value:id},label);
 const catalog=async()=>{
   const list=[];
   for(let at=0;;at+=200){
     const rows=await fieldResult(db.from('species').select('id,common_name,scientific_name')
       .order('common_name').order('id').range(at,at+199));
     list.push(...rows);
     if(rows.length<200)return list;
   }
 };
 const changed=()=>window.dispatchEvent(new Event('emae-photo-change'));
 function picker(items,name,caption,empty,props={}){
   return h('label',null,caption,h('select',{name,...props},option('',empty),
     items.map(x=>option(x.id,x.common_name+' · '+x.scientific_name))));
 }
 function safeMessage(e,en){
   if(e?.local)return e.message;
   if(e?.code==='P0001'&&!en)return e.message;
   return en?'Could not complete this action. Check the data and try again.':'Não foi possível concluir. Confira os dados e tente novamente.';
 }
 function inputError(message){throw Object.assign(Error(message),{local:true})}
 function work(){
   const [busy,set]=state(false),[message,tell]=state(null),held=ref(false);
   async function run(fn,en=false){
     if(held.current)return;
     held.current=true;set(true);tell(null);
     try{const text=await fn();if(text)tell({text})}
     catch(e){tell({error:true,text:safeMessage(e,en)})}
     finally{held.current=false;set(false)}
   }
   return {busy,run,feedback:message&&h('p',{role:message.error?'alert':'status',className:'ea-message'},message.text)};
 }
 async function jpeg(file,t){
   if(!file||file.size>12*1024*1024||!/^image\/(jpeg|webp|png)$/.test(file.type))
     inputError(t('Escolha uma foto JPG, PNG ou WebP de até 12 MB.','Choose a JPG, PNG or WebP up to 12 MB.'));
   const bitmap=await createImageBitmap(file).catch(()=>inputError(t('Não foi possível abrir a imagem.','Cannot open image.')));
   try{
     if(bitmap.width*bitmap.height>50000000)inputError(t('Reduza a imagem para até 50 megapixels.','Use up to 50 megapixels.'));
     const canvas=document.createElement('canvas');
     for(const [side,quality] of [[1600,.84],[1440,.78],[1200,.74],[960,.7],[800,.65]]){
       const fraction=Math.min(1,side/Math.max(bitmap.width,bitmap.height));
       canvas.width=Math.max(1,Math.round(bitmap.width*fraction));canvas.height=Math.max(1,Math.round(bitmap.height*fraction));
       const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
       ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
       const result=canvas.toDataURL('image/jpeg',quality).split(',')[1];
       if(result?.startsWith('/9j/')&&result.length<=480000)return result;
     }
     inputError(t('Reduza a resolução da imagem.','Reduce the image resolution.'));
   }finally{bitmap.close()}
 }
 // A versão que aparece na tela vem do mesmo registro que valida o envio.
 function useContract(en,id=null){
   const lang=en?'en':'pt';
   return useFieldProfile(async()=>{
     const doc=await rpc('app_photo_contract',{p_id:id,p_lang:lang});
     if(!doc?.text||!doc.version||!['pt','en'].includes(doc.lang)||(!id&&doc.lang!==lang)||
        (id&&doc.receipt?.submission!==id))throw Error('Contrato indisponível');
     const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(doc.text));
     if(Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('')!==doc.hash)throw Error('Contrato inconsistente');
     return doc;
   },lang+'/'+(id||'atual'));
 }
 function Contract({source,en}){
   const doc=source.data;
   if(!doc)return h(FieldStatus,{state:source,en});
   const t=(pt,eng)=>en?eng:pt,r=doc.receipt;
   const lines=r?[
     t('Envio','Submission')+' · '+r.submission,t('Conta','Account')+' · '+r.account,
     t('Crédito','Credit')+' · '+r.credit,t('Aceite','Accepted')+' · '+new Date(r.accepted).toISOString(),
     t('JPEG enviado','Submitted JPEG')+' · SHA-256 · '+r.imageHash
   ]:[];
   const label=r?t('Contrato aceito','Accepted agreement'):t('Contrato de licença de uso','Photograph license');
   function download(){
     const text=[doc.text,...lines,doc.version+' · '+doc.lang+' · SHA-256 · '+doc.hash].join('\n');
     const a=document.createElement('a');
     a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
     a.download='Emae-'+(r?'Aceite-'+r.submission:doc.version+'-'+doc.lang)+'.txt';
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   }
   return h('div',{className:'ep-contract'},
     r&&h('div',{className:'ep-proof'},lines.map((line,i)=>h('p',{key:i},line))),
     h('div',{className:'ep-document',tabIndex:0,role:'region','aria-label':label,lang:doc.lang},
       doc.text.trim().split('\n\n').map((part,i)=>{
         const [title,...body]=part.split('\n');
         return h('div',{key:i},h('strong',null,title),body.map((p,j)=>h('p',{key:j},p)));
       })),
     btn(r?t('Baixar comprovante','Download receipt'):t('Baixar contrato','Download agreement'),download));
 }
 function Terms({source,en,registration=false}){
   const t=(pt,eng)=>en?eng:pt;
   return h('section',{className:'ep-license'},
     h('h3',null,t('Licença de uso da fotografia','Photograph license')),
     h('p',null,t('Você mantém a autoria e pode licenciar a foto a outras pessoas. O Ema’ẽ usará a imagem aprovada no jogo com o crédito informado.',
       'You retain authorship and may license the photo to others. Ema’ẽ will use the approved photo in the game with your credit.')),
     h('p',{className:'ep-payment'},h('strong',null,t('Licença gratuita nesta fase. ','Free license at this stage. ')),
       t('O plano é remunerar quem fotografa assim que o retorno financeiro do jogo puder sustentar o programa. Ainda não há garantia de pagamento, valor, percentual ou data.',
         'We plan to compensate photographers once the game can financially sustain the program. Payment, amount, percentage and start date are not guaranteed.')),
     h('p',null,t('O envio direto é para quem tem 18 anos ou mais. A foto aprovada e seu crédito poderão ficar públicos, inclusive no alfa.',
       'You must be at least 18 to submit directly. Approved photos and credits may be public, including during the alpha.')),
     registration?h('details',null,h('summary',null,t('Ler o contrato antes do cadastro','Read the agreement before applying')),h(Contract,{source,en})):
       h(Contract,{source,en}));
 }
 function Receipt({s,en}){
   const [open,toggle]=state(false);
   if(!s.aceite_foto_em)return h('p',null,en?'Earlier authorization. No receipt under this version.':'Autorização anterior, sem comprovante desta versão.');
   return h('details',{className:'ep-receipt',onToggle:e=>toggle(e.currentTarget.open)},
     h('summary',null,en?'Accepted agreement and receipt':'Contrato aceito e comprovante'),
     open&&h(ReceiptBody,{id:s.id,en}),
     open&&h('a',{href:'mailto:contato@wildlens.com.br?subject='+encodeURIComponent('Ema’ẽ · '+s.id)},
       en?'Request withdrawal or correction':'Solicitar retirada ou correção'));
 }
 function ReceiptBody({id,en}){
   const source=useContract(en,id);
   return h(Contract,{source,en});
 }
 function Join({declined,refresh,en,t}){
   const contract=useContract(en);
   const {run,busy,feedback}=work();
   function apply(e){
     e.preventDefault();const statement=e.currentTarget.elements.intro.value.trim();
     run(async()=>{
       if(!statement)inputError(t('Escreva sua apresentação.','Write a short introduction.'));
       await rpc('app_request_photographer',{p_statement:statement});
       const result=await rpc('app_photo_desk',{p_admin:false,p_page:0});
       if(!['aprovada','pendente'].includes(result.state))inputError(t('Confira o cadastro da sua conta e o aceite dos termos.','Check your account details and the terms.'));
       refresh();
     },en);
   }
   return h('div',{className:'ep-grid'},
    h('section',{className:'ep-box'},h('h2',null,t('Credenciamento para enviar fotos','Apply to submit photos')),
     h('p',null,t('Use sua conta atual. A equipe vai analisar a apresentação antes de liberar os envios.',
        'Use your current account. Our team reviews your introduction before enabling uploads.')),
     h(Terms,{source:contract,en,registration:true}),
     declined&&h('p',{role:'status'},t('Pedido recusado. Você pode completar os dados e tentar de novo.','Declined. Update your introduction to try again.')),
     h('form',{onSubmit:apply},area(t('O que você fotografa na natureza?','What do you photograph in nature?'),'intro',
       {required:true,maxLength:1200,rows:5,placeholder:t('Conte um pouco sobre seu trabalho. Se quiser, inclua um link para seu portfólio.','Tell us about your work. A portfolio link is optional.')}),
      h('button',{className:'ea-primary',disabled:busy},t('Solicitar credenciamento','Apply')),feedback)),
    h('aside',{className:'ep-guide'},h('h3',null,t('Da foto à carta','From photo to card')),
     h('ol',null,[
      t('Envie uma foto sua e escolha como quer aparecer no crédito.','Submit your own photo and choose your credit.'),
      t('Se faltar a espécie, sugira um nome. A equipe recebe um aviso para pesquisar a identificação e os biomas.','Suggest missing species. Our team is notified to research identification and biomes.'),
      t('Acompanhe a análise aqui. Só a foto aprovada entra no jogo.','Track the review here. Only approved photos enter the game.')
     ].map(x=>h('li',{key:x},x)))));
 }
 function Restricted({en,t}){
   const navigation=globalThis.EmaeMobile?.useNavigation();
   const contract=useContract(en);
   return h('section',{className:'ep-box'},
     h('h2',null,t('Envio indisponível para esta conta','Submissions unavailable for this account')),
     h('p',null,t('Confira a confirmação do e-mail, os dados da conta e os termos do alfa. Se você tiver menos de 18 anos ou precisar de assistência, fale com a equipe junto com seu responsável.',
        'Check email verification, account details and alpha terms. If you are under 18 or need assistance, contact our team with your guardian.')),
     navigation?btn(t('Feedback e contato','Feedback and contact'),()=>navigation.pick('feedback')):
       h('a',{href:'mailto:contato@wildlens.com.br'},'contato@wildlens.com.br'),
     h(Terms,{source:contract,en,registration:true}));
 }
 function Send({en,t,refresh}){
   const contract=useContract(en),doc=contract.data;
   const [accepted,accept]=state(null);
   function formChanged(e){
     request.current='';
     if(e.target.name!=='consent')accept(null);
   }
   const data=useFieldProfile(catalog,'species'),[suggest,set]=state(false);
   const {run,busy,feedback}=work(),[preview,show]=state(null),seq=ref(0),request=ref('');
   const authorized=!!preview&&!!doc&&accepted===doc.hash;
   function choose(e){
     const file=e.target.files[0],turn=++seq.current;
     show(null);
     if(file)run(async()=>{
       const image=await jpeg(file,t);
       if(turn===seq.current)show(image);
     },en);
   }
   function submit(e){
     e.preventDefault();const f=e.currentTarget.elements;
     run(async()=>{
       if(!authorized||!preview||!f.credit.value.trim()||!f.consent.checked)inputError(t('Confira foto, crédito e autorização.','Check photo, credit and permission.'));
       if(suggest&&!f.common.value.trim()&&!f.scientific.value.trim())inputError(t('Informe pelo menos um nome.','Provide at least one name.'));
       if(!request.current)request.current=crypto.randomUUID();
       await rpc('app_photo_submit',{p_request:request.current,p_credit:f.credit.value.trim(),p_consent:f.consent.checked,p_jpeg:preview,
         p_version:doc.version,p_lang:doc.lang,p_hash:doc.hash,
         p_species:suggest?null:f.species.value,p_common:suggest?f.common.value.trim():null,p_scientific:suggest?f.scientific.value.trim():null});
       refresh(t('Foto recebida. Acompanhe a análise em Meus envios.','Photo received. Track the review under My submissions.'));
     },en);
   }
   if(!data.data)return h(FieldStatus,{state:data,en});
   return h('section',{className:'ep-box'},h('h2',null,t('Enviar fotografia','Submit a photo')),
     h('p',null,t('Até 10 envios em 24 horas. A prévia já está reduzida e sem os dados de localização do arquivo.','Up to 10 submissions in 24 hours. The preview is resized and file location metadata is removed.')),
     h('form',{onSubmit:submit,onChange:formChanged},
      field(t('Sua foto · JPG, PNG ou WebP até 12 MB','Your photo · JPG, PNG or WebP up to 12 MB'),'file',
        {type:'file',required:true,disabled:busy,accept:'image/jpeg,image/webp,image/png',onChange:choose}),
      preview&&h('img',{src:'data:image/jpeg;base64,'+preview,alt:t('Prévia da fotografia','Photo preview')}),
      field(t('Nome ou pseudônimo no crédito público','Name or pseudonym for public credit'),'credit',{maxLength:100,required:true}),
      !suggest&&picker(data.data,'species',t('Espécie','Species'),t('Escolha pelo nome popular ou científico','Choose a common or scientific name'),{required:true}),
      check(t('Não encontrei a espécie','Species missing from the list'),'suggest',{checked:suggest,onChange:e=>set(e.target.checked)}),
      suggest&&h('fieldset',null,h('legend',null,t('Sugerir espécie','Suggest a species')),
       h('p',null,t('Informe pelo menos um nome. Evite locais precisos. Uma espécie nova abre uma ficha de pesquisa e avisa a equipe.','Enter at least one name. Avoid precise locations. New species start a research file and notify the team.')),
       field(t('Nome popular','Common name'),'common',{maxLength:100,minLength:2}),field(t('Nome científico, se souber','Scientific name, if known'),'scientific',{maxLength:120,minLength:3})),
      h(Terms,{source:contract,en}),
      check(t('Tenho 18 anos ou mais, esta foto é de minha autoria, li e aceito o contrato de licença para este envio e entendo que não há pagamento garantido.',
              'I am at least 18, took this photo, have read and accept the license for this submission and understand that payment is not guaranteed.'),
        'consent',{required:true,checked:authorized,disabled:busy||!preview||!doc,onChange:e=>accept(e.target.checked?doc.hash:null)}),
      h('button',{className:'ea-primary',disabled:busy||!authorized},t('Enviar para análise','Submit for review')),feedback));
 }
 function History({items,t,en}){
   const labels={pendente:t('Em análise','Under review'),aceita:t('Preparando publicação','Preparing publication'),
    aprovada:t('Publicada','Published'),rejeitada:t('Recusada','Declined')};
   return h('section',{className:'ep-box'},h('h2',null,t('Meus envios','My submissions')),
    !items.length&&h('p',null,t('Seus envios vão aparecer aqui.','Your submissions will appear here.')),
    items.map(s=>h('article',{key:s.id},h('strong',null,s.common_name||s.proposta),h('p',null,s.scientific_name),
     h('p',null,s.credit,' · ',new Date(s.created_at).toLocaleDateString(en?'en':'pt-BR')),
     h('span',{className:'ep-tag'},s.status==='pendente'&&!s.species_id?t('Espécie em pesquisa','Species under research'):labels[s.status]),
     h(Receipt,{s,en}),s.reason&&h('p',null,s.reason))));
 }

 const habitats={forest:'Floresta',forest_edge:'Borda da mata',gallery_forest:'Mata ciliar',freshwater_margin:'Margem de água doce',
   freshwater_open:'Água doce aberta',wetland:'Área úmida',wet_grassland:'Campo alagado',open_grassland:'Campo aberto',
   savanna:'Savana',shrubland:'Vegetação arbustiva',modified_landscape:'Área modificada',rocky_outcrop:'Afloramento rochoso',coastal_dunes:'Dunas costeiras'};
 const biomes=['Pantanal','Amazônia','Caatinga','Cerrado','Mata Atlântica','Pampa'];
 const status={'Pouco preocupante':'Pouco preocupante','Quase ameacada':'Quase ameaçada',Vulneravel:'Vulnerável','Em perigo':'Em perigo','Criticamente em perigo':'Criticamente em perigo'};
 async function raster(file){
   if(file.type!=='image/png'||file.size>2097152)inputError('Use um desenho PNG com transparência de até 2 MB.');
   const im=await createImageBitmap(file);
   try{
     const c=document.createElement('canvas');c.width=48;c.height=36;
     const ctx=c.getContext('2d'),z=Math.min(48/im.width,36/im.height);
     const w=Math.round(im.width*z),h=Math.round(im.height*z);
     ctx.drawImage(im,Math.floor((48-w)/2),Math.floor((36-h)/2),w,h);
     return btoa(String.fromCharCode(...ctx.getImageData(0,0,48,36).data));
   }finally{im.close()}
 }
 function Art({pixels}){
   const canvas=ref(null);
   effect(()=>{
     if(pixels?.length!==9216)return;
     const bytes=Uint8ClampedArray.from(atob(pixels),c=>c.charCodeAt(0));
     canvas.current.getContext('2d').putImageData(new ImageData(bytes,48,36),0,0);
   },[pixels]);
   return pixels?h('canvas',{ref:canvas,width:48,height:36,'aria-label':'Arte para o Trilhas',role:'img'}):null;
 }
 function Research({s,form,revision,busy,run,locked}){
   const d=s.draft||{},[art,setArt]=state(null),[note,tell]=state('');
   effect(()=>{
     let live=true;
     if(s.rev)rpc('app_photo_art',{p_id:s.pauta_id}).then(data=>{if(live)setArt(x=>x||data)}).catch(()=>{if(live)tell('Falha ao carregar a arte. Reabra a ficha.')});
     return ()=>{live=false};
   },[s.pauta_id]);
   function save(){
     run(async()=>{
       const data=new FormData(form.current),values=Object.fromEntries(data);
       for(const key of ['habitats','biomes'])values[key]=data.getAll(key);
       for(const key of ['quiz','verified'])values[key]=data.has(key);
       delete values.artfile; if(art)values.sprite=art;
       const rev=await rpc('app_photo_draft',{p_id:s.pauta_id,p_rev:revision.current,p_data:values});
       revision.current=rev;revision.dirty=false;tell('Pesquisa salva · revisão '+rev);
     });
   }
   const input=(title,key,props={})=>field(title,key,{maxLength:100,defaultValue:d[key]||'',...props});
   const choices=(title,key,options)=>h('fieldset',null,h('legend',null,title),h('div',{className:'ep-cols'},
     Object.entries(options).map(([id,name])=>h(React.Fragment,{key:id},check(name,key,{value:id,defaultChecked:d[key]?.includes(id)})))));
   return h('form',{ref:form,onSubmit:e=>e.preventDefault(),onChange:()=>{tell('Salve as mudanças antes de aprovar.');revision.dirty=true}},
     h('fieldset',{disabled:busy||locked},h('legend',null,'Pesquisa da espécie'),
     h('p',null,'Salve o progresso mesmo com dados parciais. Confira a identificação em cada foto.'),
     input('Nome popular','common',{defaultValue:d.common??s.popular??''}),
     input('Nome científico aceito','scientific',{defaultValue:d.scientific??s.taxon??'',maxLength:120}),
     input('Família','family'),area('Descrição para o jogo','description',{defaultValue:d.description||''}),
     h('label',null,'Conservação',h('select',{name:'status',defaultValue:d.status||''},option('','Selecione'),Object.entries(status).map(([id,n])=>option(id,n)))),
     choices('Biomas com ocorrência confirmada','biomes',Object.fromEntries(biomes.map(x=>[x,x]))),
     choices('Ambientes de ocorrência','habitats',habitats),
     h('div',{className:'ep-cols'},[['mass','Massa (kg)'],['length','Comprimento (cm)'],['lifespan','Longevidade (anos)']].flatMap(([key,name])=>
      ['Min','Max'].map(kind=>h(React.Fragment,{key:key+kind},input(name+(kind==='Min'?' · mín.':' · máx.'),key+kind,{type:'number',step:'any',min:'0'}))))),
     input('Fonte de taxonomia · URL','taxonomy',{type:'url',maxLength:800}),
     input('Fonte de distribuição e conservação · URL','distribution',{type:'url',maxLength:800}),
     input('Fonte dos atributos · URL','traits',{type:'url',maxLength:800}),
     input('Data de consulta','date',{type:'date'}),
     area('Evidências, sinônimos e restrições verificadas','evidence',{defaultValue:d.evidence||''}),
     h('h3',null,'Trilhas'),h('p',null,'Use uma ilustração autorizada da espécie, em perfil, com fundo transparente. A prévia mostra como ela aparecerá em campo.'),
     field('Arte de campo · PNG até 2 MB','artfile',{type:'file',accept:'image/png',onChange:e=>{
       const file=e.currentTarget.files[0];if(file)run(async()=>setArt(await raster(file)));
     }}),h(Art,{pixels:art}),
     h('h3',null,'Equilíbrio'),h('p',null,'Proponha um ponto de base para teste no ensaio privado. A equipe ainda precisa validar o efeito nas partidas.'),
     h('label',null,'Bioma da proposta',h('select',{name:'point',defaultValue:d.point||''},
       option('','Sem proposta de ponto'),biomes.map(x=>option(x,x)))),
     h('label',null,'Ponto de base',h('select',{name:'axis',defaultValue:d.axis||''},
       option('','Escolha o fator'),option('A','Água'),option('R','Refúgio'),option('C','Conexão'),option('T','Teia'))),
     input('Época e recorte regional','season',{maxLength:200}),
     input('Fonte do papel ecológico · URL','pointSource',{type:'url',maxLength:800}),
     area('Papel ecológico e justificativa do ponto','role',{defaultValue:d.role||'',maxLength:300}),
     check('Incluir no quiz uma pergunta sobre o nome científico.','quiz',{defaultChecked:!!d.quiz}),
     check('Validei as fontes, a distribuição, os atributos e a arte.','verified',{defaultChecked:!!d.verified}),
     !locked&&btn('Salvar pesquisa',save,{className:'ea-primary'})),
     note&&h('p',{role:'status'},note));
 }
 function Review({s,catalog,refresh}){
   const form=ref(null),revision=ref(s.rev),[link,setLink]=state(''),[rights,confirm]=state(false),[reason,reject]=state('');
   const {busy,feedback,run}=work(),pending=s.status==='pendente',research=!s.species_id&&!link;
   const image=useFieldProfile(async()=>{
     const row=await fieldResult(db.from('photo_submissions').select('jpeg').eq('id',s.id).single());
     // Reprocessar inclusive envios legados, sem reutilizar metadados do arquivo recebido.
     const file=new Blob([Uint8Array.from(atob(row.jpeg),x=>x.charCodeAt(0))],{type:'image/jpeg'});
     return jpeg(file,(pt)=>pt);
   },s.id);
   function publish(){
     run(async()=>{
       if(!rights||!image.data)inputError('Confira a foto e a autorização.');
       if(pending&&research&&revision.dirty)inputError('Salve a pesquisa antes de aprovar.');
       if(!window.confirm(research?'Publicar a espécie, a foto e os dados revisados no jogo?':'Publicar a foto na espécie selecionada?'))return;
       if(pending){
         await rpc('app_photo_accept',{p_id:s.id,p_rev:revision.current,p_link:link||null,p_rights:true});
       }
       try{
         const content=new Blob([Uint8Array.from(atob(image.data),x=>x.charCodeAt(0))],{type:'image/jpeg'});
         const {error}=await db.storage.from('fotos').upload('submissions/'+s.id+'.jpg',content,{contentType:'image/jpeg',upsert:false});
         if(error&&!/duplicate|already exists/i.test(error.message)&&error.error!=='Duplicate')throw error;
         await rpc('app_photo_finish',{p_id:s.id});
       }catch(e){
         refresh('Foto aceita. Publicação incompleta. Abra a revisão e use “Concluir publicação”.');return;
       }
       refresh('Publicação concluída.');
     });
   }
   return h('div',{className:'ep-review'},
    h(Receipt,{s,en:false}),
    h(FieldStatus,{state:image,en:false}),image.data&&h('img',{src:'data:image/jpeg;base64,'+image.data,alt:'Foto para análise · '+s.credit}),
    !s.species_id&&pending&&picker(catalog,'link','Identificação','Pesquisar nova espécie', {value:link,disabled:busy,onChange:e=>{setLink(e.target.value);confirm(false)}}),
    research&&h(Research,{s,form,revision,busy,run,locked:!pending}),
    check('Conferi a identificação, o crédito e a autorização de uso desta fotografia.','rights',{checked:rights,onChange:e=>confirm(e.target.checked)}),
    btn(pending?'Aprovar e publicar':'Concluir publicação',publish,{className:'ea-primary',disabled:busy||!rights||!image.data}),
    pending&&h('details',null,h('summary',null,'Recusar foto'),
     area('Motivo que será enviado a quem fez a foto','reason',{value:reason,onChange:e=>reject(e.target.value),maxLength:500}),
     btn('Confirmar recusa',()=>run(async()=>{
       await rpc('review_submission',{p_id:s.id,p_accept:false,p_reason:reason.trim()});refresh('Foto recusada.');
     }),{disabled:busy||!reason.trim()})),feedback);
 }
 function Editorial({desk,refresh}){
   const data=useFieldProfile(catalog,'admin'),[selected,select]=state(null),{run,busy,feedback}=work();
   const n=desk.alerts;
   function exportPoints(){
     run(async()=>{
       const rows=await rpc('app_species_expansion',{p_mode:'equilibrio'});
       if(!rows.length)return 'Não há pontos propostos para espécies publicadas.';
       const file=new Blob([JSON.stringify({version:1,points:rows},null,2)],{type:'application/json'});
       const a=document.createElement('a');a.href=URL.createObjectURL(file);
       a.download='Emae-Equilibrio-Candidatas.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
       return 'Propostas exportadas para o ensaio privado.';
     });
   }
   function decide(id,yes){
     run(async()=>{await rpc('app_review_photographer',{p_user:id,p_approve:yes});refresh(yes?'Credenciamento aprovado.':'Credenciamento recusado.')});
   }
   return h('div',{className:'ep-box'},
    h('h2',null,'Curadoria de fotografias'),
    h('p',null,'Credenciamentos · '+n.applications+'   /   Fotos · '+n.photos+'   /   Espécies em pesquisa · '+n.research),
    btn('Exportar propostas do Equilíbrio',exportPoints,{disabled:busy}),
    desk.applications.map(a=>h('article',{key:a.id},h('strong',null,a.name),h('p',null,a.text),
     !a.self&&h('div',{className:'ep-actions'},btn('Aprovar cadastro',()=>decide(a.id,true),{disabled:busy,className:'ea-primary'}),
      btn('Recusar cadastro',()=>decide(a.id,false),{disabled:busy})))),feedback,
    h(FieldStatus,{state:data,en:false}),
    desk.items.slice(0,10).map(s=>h('article',{key:s.id},
      h('span',{className:'ep-tag'},s.status==='aceita'?'Publicação pendente':s.species_id?'Espécie do catálogo':s.researching?'Pesquisa em andamento':'Nova espécie sugerida'),
      h('h3',null,s.common_name||s.proposta),h('p',null,[s.scientific_name,s.credit,new Date(s.created_at).toLocaleDateString('pt-BR')].filter(Boolean).join(' · ')),
      s.species_id&&s.proposta&&h('p',null,'Sugestão original · '+s.proposta),
      s.ready&&s.ready!==s.id&&!s.species_id?h('p',null,'Aguardando a publicação da primeira foto.'):
       btn(selected===s.id?'Fechar revisão':'Revisar foto',()=>select(selected===s.id?null:s.id),{disabled:!data.data,'aria-expanded':selected===s.id}),
      selected===s.id&&h(Review,{s,catalog:data.data,refresh}))));
 }

 function Panel({admin=false,lang,user}){
   const en=lang==='en',t=(pt,eng)=>en?eng:pt;
   const [page,set]=state(0),[notice,tell]=state(''),[generation,bump]=state(0);
   const read=useFieldProfile(()=>rpc('app_photo_desk',{p_admin:admin,p_page:page}),[user,admin,page,generation].join('/'));
   const desk=read.data;
   function refresh(message=''){
     tell(message);set(0);bump(x=>x+1);changed();
   }
   return h('section',{className:'ep-panel'+(admin?' ea-personal ep-admin':'')},
    h('header',null,h('strong',null,admin?'Administração · Fotografias':desk?.state==='aprovada'?t('Credenciamento aprovado','Application approved'):t('Fotografia de natureza','Nature photography')),
      btn(t('Atualizar','Refresh'),()=>refresh(),{disabled:read.loading})),
    notice&&h('p',{role:'status',className:'ea-message'},notice),h(FieldStatus,{state:read,en}),
    desk&&(admin?h(Editorial,{desk,refresh}):
     desk.canLicense!==true&&desk.state!=='aprovada'?h(Restricted,{en,t}):
     desk.state==='pendente'?h('p',{role:'status',className:'ep-guide'},t('Cadastro enviado. A equipe vai analisar seu pedido. Acompanhe a resposta aqui.','Application sent. Check back here for our decision.')):
     desk.state==='aprovada'?h('div',{className:'ep-grid'},desk.canLicense===true?h(Send,{t,en,refresh}):h(Restricted,{t,en}),h(History,{items:desk.items.slice(0,10),t,en})):
       h(Join,{t,en,refresh,declined:desk.state==='recusada'})),
    desk&&(page>0||desk.items.length>10)&&h('nav',{className:'ep-actions'},
       btn(t('Anterior','Previous'),()=>set(page-1),{disabled:!page}),
       h('span',null,page+1),btn(t('Próxima','Next'),()=>set(page+1),{disabled:desk.items.length<=10})));
 }
 if(typeof AdminTab==='function'){
   const Original=AdminTab;
   AdminTab=function PhotoAdmin(props){
     return h(React.Fragment,null,h(Panel,{admin:true}),h(Original,props));
   };
 }
 if(typeof AtlasNav==='function'){
   const Nav=AtlasNav;
   AtlasNav=function PhotoAlerts(props){
     const admin=props.items.some(i=>(i.items||[i]).some(x=>x.key==='admin'));
     const [counts,update]=state(null),[dismissed,dismiss]=state(null);
     effect(()=>{
       if(!admin){update(null);return}
       let live=true,seq=0;
       async function refresh(){
         if(document.hidden)return;
         const ticket=++seq;
         try{const n=await rpc('app_photo_alerts');if(live&&ticket===seq)update(n)}catch{}
       }
       refresh();
       const timer=setInterval(refresh,90000);
       window.addEventListener('emae-photo-change',refresh);document.addEventListener('visibilitychange',refresh);
       return ()=>{live=false;clearInterval(timer);window.removeEventListener('emae-photo-change',refresh);document.removeEventListener('visibilitychange',refresh)};
     },[admin]);
     const total=admin&&counts?counts.applications+counts.photos:0;
     const stamp=total+'/'+counts?.research;
     return h(React.Fragment,null,h(Nav,{...props,badges:{...props.badges,admin:total}}),
       total>0&&dismissed!==stamp&&props.current!=='admin'&&h('div',{role:'status',className:'ep-alert'},
        btn(counts.research?'Pesquisa de espécies · '+counts.research:'Curadoria de fotos · '+total,
         ()=>props.pick('admin'),{title:'Abrir a fila de fotografias e credenciamentos'}),
        btn('×',()=>dismiss(stamp),{'aria-label':'Dispensar aviso de curadoria'})));
   };
 }
 return Panel;
})();

// Separate proposals from photo applications. Each form keeps its own draft
// while the player explores the other options on this page.
function PartnerMessage({artist,lang,user}){
 const h=React.createElement,t=(pt,en)=>lang==='en'?en:pt;
 const [body,write]=React.useState(''),[link,setLink]=React.useState('');
 const [status,setStatus]=React.useState(''),guard=React.useRef(false);
 const busy=status==='busy';
 async function submit(event){
  event.preventDefault();
  if(guard.current||!body.trim()||status==='sent')return;
  let url=link.trim();
  if(url){
   try{
    const parsed=new URL(url);
    if(!['http:','https:'].includes(parsed.protocol)||parsed.username||parsed.password)throw Error();
   }catch{setStatus('link');return}
  }
  guard.current=true;setStatus('busy');
  try{
   const auth=await db.auth.getSession();
   if(auth.error||auth.data?.session?.user?.id!==user)throw Error();
   const area=artist?'Parceria artística':'Proposta de parceria';
   const result=await db.rpc('app_send_feedback',{p_category:'outro',p_area:area,
    p_message:area+' — '+body.trim()+(url?'\n'+url:''),p_context:{source:'partners',kind:artist?'artist':'proposal'}});
   if(result.error||!result.data)throw Error();
   write('');setLink('');setStatus('sent');
  }catch{setStatus('error')}finally{guard.current=false}
 }
 if(status==='sent')return h('p',{role:'status',className:'ea-message'},t('Recebemos sua mensagem. Obrigado por compartilhar sua ideia com o Ema’ẽ!','We received your message. Thank you for sharing your idea with Ema’ẽ!'));
 return h('form',{className:'part-form',onSubmit:submit},
  h('label',null,artist?t('Que tipo de arte você faz?','What kind of art do you make?'):t('O que você gostaria de fazer com o Ema’ẽ?','What would you like to do with Ema’ẽ?'),
   h('textarea',{value:body,required:true,maxLength:1200,rows:4,disabled:busy,onChange:e=>write(e.target.value),
    placeholder:artist?t('Conte sobre o seu trabalho e como imagina vê-lo no jogo.','Tell us about your work and how you picture it in the game.'):
     t('Apresente o projeto e conte quem participaria.','Tell us about the project and who would take part.')})),
  h('label',null,artist?t('Link do portfólio (opcional)','Portfolio link (optional)'):t('Página do projeto (opcional)','Project page (optional)'),
   h('input',{type:'url',value:link,placeholder:'https://',maxLength:400,disabled:busy,onChange:e=>{setLink(e.target.value);if(status==='link')setStatus('')}})),
  h('small',null,t('Envie apenas links públicos. Não inclua documentos ou dados pessoais.','Only share public links. Leave out documents and personal information.')),
  h('small',null,t('Essa conversa não autoriza o uso da sua obra nem garante contratação ou pagamento.','This message does not authorize use of your work or guarantee a contract or payment.')),
  status==='link'&&h('p',{role:'alert'},t('Confira o link. Use um endereço público que comece com https:// ou http://.','Check your link. Use a public address starting with https:// or http://.')),
  status==='error'&&h('p',{role:'alert'},t('Não conseguimos confirmar o envio. Confira o histórico em Feedback e contato antes de reenviar.','We couldn’t confirm delivery. Check Feedback and contact before sending again.')),
  h('button',{className:'ea-primary',type:'submit',disabled:busy||body.trim().length<3},busy?t('Enviando…','Sending…'):artist?t('Enviar apresentação','Send introduction'):t('Enviar proposta','Send proposal')));
}
function EmaePartners({lang,user}){
 const h=React.createElement,t=(pt,en)=>lang==='en'?en:pt,[opened,show]=React.useState(''),[visited,keep]=React.useState({});
 const groups=[
  ['photo',t('Sou fotógrafo','I’m a photographer'),t('Apresente suas fotos de natureza e acompanhe os envios.','Share your wildlife photos and track submissions.'),
    'M3 7h4l2-3h6l2 3h4v13H3Z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'],
  ['artist',t('Sou artista','I’m an artist'),t('Mostre suas ilustrações, animações ou outras criações.','Show us your illustrations, animations or other work.'),
    'M10 14 18 3q3-2 3 1L13 16Z M10 14C3 13 7 19 3 20q9 2 10-4'],
  ['proposal',t('Proposta de parceria','Partnership proposal'),t('Vamos conversar sobre um projeto em conjunto.','Let’s talk about a project together.'),
    'M3 4h18v13H10l-5 4v-4H3Z M7 9h10 M7 13h6']];
 return h('section',{className:'ea-personal ea-partners'},
  h('h1',null,t('Quero ser parceiro','Partner with us')),
  groups.map(([id,title,note,path])=>h('section',{key:id,className:'part-choice'},
   h('h2',null,h('button',{type:'button','aria-expanded':opened===id,'aria-controls':'part-'+id,
    onClick:()=>{keep(prev=>({...prev,[id]:true}));show(opened===id?'':id)}},
    h('svg',{viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.65,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},h('path',{d:path})),
    h('span',null,title,h('small',null,note)),h('span',{'aria-hidden':true},opened===id?'−':'+'))),
   h('div',{id:'part-'+id,hidden:opened!==id},visited[id]&&(id==='photo'?h(EmaePhotography,{lang,user}):h(PartnerMessage,{artist:id==='artist',lang,user}))))));
}
