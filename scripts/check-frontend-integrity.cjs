/* Explicit online release check. Not part of the offline unit tests. */
const {createHash}=require("node:crypto");
const {readFileSync}=require("node:fs");
const {join}=require("node:path");
const html=readFileSync(join(__dirname,"..","index.html"),"utf8");
const expected=[
 "https://unpkg.com/react@18.3.1/umd/react.production.min.js",
 "https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js",
 "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js"
];
async function main(){
 const tags=[...html.matchAll(/<script\b[^>]*\bsrc="(https:\/\/[^"]+)"[^>]*>/g)];
 if(tags.length!==expected.length||tags.some((m,i)=>m[1]!==expected[i]))throw Error("Unexpected external script list; review versions explicitly");
 for(const [tag,url] of tags){
  const integrity=tag.match(/\bintegrity="(sha384-[A-Za-z0-9+/]{64})"/)?.[1];
  if(!integrity||!tag.includes('crossorigin="anonymous"'))throw Error("Missing SRI or CORS: "+url);
  const res=await fetch(url,{redirect:"error",headers:{Origin:"https://wildlens.com.br"},signal:AbortSignal.timeout(30000)});
  if(!res.ok)throw Error("HTTP "+res.status+" "+url);
  const cors=res.headers.get("access-control-allow-origin");
  if(cors!=="*"&&cors!=="https://wildlens.com.br")throw Error("Unexpected CORS: "+url);
  const bytes=Buffer.from(await res.arrayBuffer());
  const actual="sha384-"+createHash("sha384").update(bytes).digest("base64");
  if(actual!==integrity)throw Error("Integrity mismatch for "+url+"; actual "+actual);
  console.log("PASS",url,"bytes="+bytes.length,actual,"CORS="+cors);
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
