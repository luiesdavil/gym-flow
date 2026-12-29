import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {createHash} from 'node:crypto';
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.ico':'image/x-icon','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.ttf':'font/ttf'};
const files={};
async function collect(path,prefix=''){for(const item of await readdir(path,{withFileTypes:true})){if(item.name==='server'||item.name==='.openai')continue;const src=join(path,item.name),url=prefix+'/'+item.name;if(item.isDirectory())await collect(src,url);else {const bytes=await readFile(src);files[url]={type:types[extname(item.name)]??'application/octet-stream',data:bytes.toString('base64'),etag:createHash('sha256').update(bytes).digest('hex')};}}}
// Render the exact project emblem immediately, before Metro's deferred script mounts React.
// React's first paint replaces this node inside root with StartupSplash.
const logoSource=await readFile('LogoGeometry.ts','utf8');
const logoPath=logoSource.match(/export const LOGO_PATH = "([^"]+)"/)?.[1];
const logoViewBox=logoSource.match(/export const LOGO_VIEWBOX = "([^"]+)"/)?.[1];
if(!logoPath||!logoViewBox||!/^[-+0-9. MLZ]+$/.test(logoPath)||!/^[-+0-9. ]+$/.test(logoViewBox))throw Error('GymFlow launch vector invalid');
const splashStyle='<style id="gf-launch-style">html,body{margin:0;background:#000}#gf-boot-splash{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#000;color:#FAFAFC;font:900 28px/1.2 system-ui,sans-serif;letter-spacing:-1.2px}#gf-boot-splash span{color:#EF2347}</style>';
const splashMarkup=`<div id="gf-boot-splash" role="status" aria-label="Đang mở GymFlow"><svg aria-hidden="true" width="79" height="110" viewBox="${logoViewBox}"><path fill="#EF2347" fill-rule="evenodd" d="${logoPath}"/></svg><div>GYM<span>FLOW</span></div></div>`;
const indexPath='dist/index.html';
let indexHtml=await readFile(indexPath,'utf8');
if(!indexHtml.includes('id="gf-boot-splash"')){
 if(!indexHtml.includes('<div id="root"></div>'))throw Error('Expo root markup unavailable');
 indexHtml=indexHtml.replace('</head>',splashStyle+'</head>').replace('<div id="root"></div>','<div id="root">'+splashMarkup+'</div>');
 await writeFile(indexPath,indexHtml);
}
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
