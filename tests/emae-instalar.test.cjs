const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file));
const html=read('index.html').toString();
const base='https://wildlens.test/';

test('Aplicativo abre na raiz sem reaproveitar códigos, consulta ou fragmento da visita',()=>{
 const manifest=JSON.parse(read(html.match(/rel="manifest" href="([^"]+)"/)[1]));
 assert.equal(manifest.short_name,"Ema'ẽ");
 for(const key of ['id','start_url','scope'])assert.equal(new URL(manifest[key],base).href,base);
 assert.equal(manifest.display,'standalone');
 assert.match(html,/name="apple-mobile-web-app-capable" content="yes"/);
 assert.ok(html.includes('name="theme-color" content="'+manifest.theme_color+'"'));
 assert.equal(manifest.prefer_related_applications??false,false);
});

test('Ícones para Android, recorte adaptativo e tela inicial do iOS têm o tamanho declarado',()=>{
 const {icons}=JSON.parse(read('manifest.webmanifest'));
 function png(file,size){
  const data=read(file);
  assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a');
  assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20)],[size,size]);
 }
 for(const [size,purpose] of [[192,'any'],[512,'any'],[512,'maskable']]){
  const icon=icons.find(i=>i.sizes===size+'x'+size&&i.purpose===purpose);
  assert.equal(icon.type,'image/png');
  png(icon.src,size);
 }
 png(html.match(/rel="apple-touch-icon" sizes="180x180" href="([^"]+)"/)[1],180);
});

function worker(language='pt-BR'){
 let handler;
 const self={registration:{scope:base},navigator:{language},addEventListener(type,fn){if(type==='fetch')handler=fn}};
 vm.runInNewContext(read('sw.js').toString(),{URL,Response,self,fetch:req=>req.online?Promise.resolve(req.online):Promise.reject(Error('offline'))});
 return (suffix,options={})=>{
  let result;
  handler({request:{url:new URL(suffix,base).href,method:'GET',mode:'navigate',destination:'document',...options},
    respondWith:response=>{result=response}});
  return result;
 };
}

test('Abertura preserva a resposta da rede e permite tentar novamente sem conexão',async()=>{
 const open=worker(), online=new Response('site');
 assert.equal(await open('',{online}),online);
 const fallback=await open('index.html');
 assert.equal(fallback.headers.get('cache-control'),'no-store');
 const text=await fallback.text();
 assert.match(text,/Sem conexão/);
 assert.match(text,/href="\.\/">Tentar novamente/);
 assert.doesNotMatch(text,/<script|https?:/);
 assert.match(await (await worker('en-US')('')).text(),/Try again/);
});

test('A tela de reconexão não intercepta login com código, API, arquivos, jogos incorporados ou envios',()=>{
 const open=worker();
 for(const url of ['?code=test','index.html?modo=caderno','app.min.js','equilibrio/index.html','https://example.test/'])assert.equal(open(url),undefined);
 for(const options of [{method:'POST'},{mode:'cors'},{destination:'iframe'}])assert.equal(open('',options),undefined);
});
