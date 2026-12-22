// Offline, independent pins. Changing either a file or its HTML attribute alone must fail.
const {createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const root=join(__dirname,'..');
const expected=[
 ['react','assets/runtime/react-18.3.1/react.production.min.js','DGyLxAyjq0f9SPpVevD6IgztCFlnMF6oW/XQGmfe+IsZ8TqEiDrcHkMLKI6fiB/Z'],
 ['dom','assets/runtime/react-dom-18.3.1/react-dom.production.min.js','gTGxhz21lVGYNMcdJOyq01Edg0jhn/c22nsx0kyqP0TxaV5WVdsSH1fSDUf5YJj1'],
 ['supabase','assets/runtime/supabase-js-2.120.0/supabase.js','52qrr4g2otI6DO3GY9aVkrMvpcIQmZsUFXzMF3SqV/x7cWDxfdXmNBaNj1lio1MV']
];
function verify(html=readFileSync(join(root,'index.html'),'utf8'),read=p=>readFileSync(join(root,p))){
 const scripts=[...html.matchAll(/<script\b[^>]*?\ssrc\s*=\s*["']?([^"'\s>]+)[^>]*>/ig)];
 if(scripts.some(([,src])=>!/^[\w.-][\w.\/-]*(?:\?[^#]*)?$/.test(src)))throw Error('External script in index.html');
 const tagged=scripts.filter(([tag])=>tag.includes('data-dependency'));
 if(tagged.length!==expected.length)throw Error('Unexpected dependency count');
 for(const [i,[id,path,hash]] of expected.entries()){
  const [tag,src]=tagged[i];
  if(src!==path||!tag.includes('data-dependency="'+id+'"')||!tag.includes('data-startup')||
     !tag.includes('crossorigin="anonymous"')||!tag.includes('integrity="sha384-'+hash+'"')||
     /\s(?:async|defer)\b/.test(tag)||scripts.filter(([,v])=>v.split('?')[0]===path).length!==1)
   throw Error('Unexpected startup tag for '+id);
  if(createHash('sha384').update(read(path)).digest('base64')!==hash)throw Error('Integrity mismatch for '+id);
 }
 return expected.map(([,name])=>name);
}
if(require.main===module)console.log('Verified local SHA-384:',verify().join(', '));
module.exports={verify,expected};
