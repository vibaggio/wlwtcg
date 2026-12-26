// O disparo lê pixels da cena sem a mira. Prefira superfícies de leitura
// para evitar a troca de modo de renderização no meio da fotografia.
function telaFoto(w,h){
 const c=canvas(w,h);
 c.getContext('2d',{willReadFrequently:true});
 return c
}
function fundoFoto(zone,largura,margem,semente){
 const bk=telaFoto(largura,132),ctx=bk.getContext('2d');
 panorama(ctx,bio,zone,period,weather,semente);
 if(!margem)paisagensCampo.fundoVisor(ctx,trail,wet,weather,period,zone,semente);
 return bk
}
function fotoIntegra(ctx){
 const pixels=ctx.getImageData(0,0,180,126).data;
 // Todas as paisagens têm fundo opaco. Vento e chuva sozinhos deixam
 // transparência, mesmo quando o navegador produz um PNG válido.
 let opacos=0,variou=false;
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i+3]!==255)continue;
  opacos++;
  if(pixels[i]!==pixels[0]||pixels[i+1]!==pixels[1]||pixels[i+2]!==pixels[2])variou=true
 }
 return variou&&opacos>=180*126*.95
}
function fotografarCena(q,t){
 const sp=q.sp,principal=q.animal.band||q.animal.margem||q.animal.casual||WLCenasFauna.has(sp.id);
 const leitura=WLFotografo.observar(q.frame,sp.id);
 const original=drawAnimal;
 if(weather)q.medirCamadas=leitura.medirCamadas;
 try{
  if(principal)q.medirBando=leitura.medirPrincipal;
  else drawAnimal=leitura.decorar(original);
  renderFocus(t,0)
 }finally{
  drawAnimal=original;delete q.medirBando;delete q.medirCamadas
 }
 if(!q.quality)return null;
 const still=telaFoto(180,126),ctx=still.getContext('2d');
 q.controles.recortar(ctx);
 if(!fotoIntegra(ctx))return null;
 const sinal=leitura.ler(q.recorte,q.seguimentoR20.alvo);
 // Nas cenas em camadas, o contraste do fundo não comprova a presença do animal.
 if(principal&&(sinal.metodo!=='pixels'||!sinal.visibilidade))return null;
 const url=still.toDataURL();
 return url.startsWith('data:image/png;base64,')?{still,url,leitura,sinal}:null
}
function shutter(){
 if(mode!=='cam'||modal.open||document.hidden||!running()||focus.shot||focus.pausado33||!focus.controles||focus.controles.ativo())return;
 const leituraCampo=campo.observar();
 const q=focus,sp=q.sp,t=now();
 let foto;
 for(let tentativa=0;tentativa<2&&running();tentativa++){
  try{
   if(tentativa){
    // Mesmo encontro, pose e instante. Não consumir um novo sorteio ou disparo.
    WLCenasFauna.limparTelas();
    q.frame=telaFoto(240,132);
    q.bk=fundoFoto(q.zone,q.bk.width,q.animal.margem,q.sementeFoto)
   }
   foto=fotografarCena(q,t);
   if(foto)break;
   if(!q.quality){q.errorUntil=now()+.9;beep(240,.16,120);return}
  }catch(erro){if(tentativa)console.warn('Falha ao capturar a cena',erro?.name)}
 }
 if(!foto){
  q.falhaFotoAte=now()+2;
  $('signal').textContent='Foto não salva. Tente fotografar de novo.';
  return
 }
 const {still,url,leitura:leituraR20,sinal}=foto;
