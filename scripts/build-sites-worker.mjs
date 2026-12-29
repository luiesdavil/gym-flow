import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createHash} from 'node:crypto';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.ico':'image/x-icon','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.ttf':'font/ttf'};
const files={};
async function collect(path,prefix=''){for(const item of await readdir(path,{withFileTypes:true})){if(item.name==='server'||item.name==='.openai')continue;const src=join(path,item.name),url=prefix+'/'+item.name;if(item.isDirectory())await collect(src,url);else {const bytes=await readFile(src);files[url]={type:types[extname(item.name)]??'application/octet-stream',data:bytes.toString('base64'),etag:createHash('sha256').update(bytes).digest('hex')};}}}
await import('./prepare-web.mjs');
await collect('dist');
if(!files['/index.html'])throw Error('Expo web output missing');
const body=`const assets=${JSON.stringify(files)};
const json=(payload,status=200)=>new Response(JSON.stringify(payload),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
export default {async fetch(request){
 const url=new URL(request.url); const p=url.pathname;
 if(p==='/api/profile'){
  if(request.method!=='GET')return json({error:'Method not allowed'},405);
  const id=request.headers.get('oai-authenticated-user-id');
  if(!id)return json({user:null},401);
  const email=request.headers.get('oai-authenticated-user-email')||'';
  let name=request.headers.get('oai-authenticated-user-full-name')||'';
  if(request.headers.get('oai-authenticated-user-full-name-encoding')==='percent-encoded-utf-8'){try{name=decodeURIComponent(name)}catch{name=''}}
  return json({user:{id,email,name:name||email.split('@')[0]||'Gymer'}});
 }
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response('Method not allowed',{status:405});
 const entry=assets[p==='/'?'/index.html':p]; if(!entry)return new Response('Not found',{status:404});
 const headers={'Content-Type':entry.type,'Cache-Control':(p.startsWith('/_expo/')||(p.startsWith('/assets/')&&/^[a-f0-9]{16,}$/i.test(p.split('.').at(-2)||'')))?'private, max-age=31536000, immutable':'no-store','X-Content-Type-Options':'nosniff','ETag':'"'+entry.etag+'"'};
 if(request.headers.get('If-None-Match')===headers.ETag)return new Response(null,{status:304,headers});
 return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(entry.data),c=>c.charCodeAt(0)),{status:200,headers});
}};
`;
await mkdir('dist/server',{recursive:true});await writeFile('dist/server/index.js',body);
try {const manifest=await readFile('.openai/hosting.json');await mkdir('dist/.openai',{recursive:true});await writeFile('dist/.openai/hosting.json',manifest)} catch(error){if(error.code!=='ENOENT')throw error;}
