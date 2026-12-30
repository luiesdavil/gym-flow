import {APP_ID,PROJECT_NUMBER} from './contract.ts';
const JWKS='https://firebaseappcheck.googleapis.com/v1/jwks';
type Key=JsonWebKey&{kid?:string};
let cache:{keys:Key[];expires:number}|undefined;
const decode=(part:string)=>{
 if(!/^[A-Za-z0-9_-]+$/.test(part))throw Error('Invalid token segment');
 const padded=part.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-part.length%4)%4);
 return Uint8Array.from(atob(padded),c=>c.charCodeAt(0));
};
const json=(part:string):Record<string,unknown>=>JSON.parse(new TextDecoder().decode(decode(part)));
async function keys(fetcher:typeof fetch,force=false){
 if(!force&&cache&&cache.expires>Date.now())return cache.keys;
 const response=await fetcher(JWKS,{headers:{Accept:'application/json'}});
 if(!response.ok)throw Error('Unable to verify app');
 const body=await response.json() as {keys?:Key[]};
 if(!Array.isArray(body.keys)||body.keys.length>20)throw Error('Unable to verify app');
 cache={keys:body.keys,expires:Date.now()+60*60*1000};return cache.keys;
}
/** Custom backend validation per Firebase docs; does not receive a Firebase user token.
 * Standard app attestation, not a guarantee against replay. Rate limiter protects repeated calls. */
export async function verifyAppCheck(token:string,fetcher:typeof fetch=fetch,now=Math.floor(Date.now()/1000)):Promise<boolean>{
 try{
  if(!token||token.length>8192)return false;
  const parts=token.split('.');if(parts.length!==3)return false;
  const [h,p,s]=parts,header=json(h),payload=json(p);
  if(header.alg!=='RS256'||header.typ!=='JWT'||typeof header.kid!=='string'||header.kid.length>128)return false;
  if(payload.iss!=='https://firebaseappcheck.googleapis.com/'+PROJECT_NUMBER||payload.sub!==APP_ID)return false;
  const aud=typeof payload.aud==='string'?[payload.aud]:payload.aud;
  if(!Array.isArray(aud)||!aud.includes('projects/'+PROJECT_NUMBER))return false;
  if(typeof payload.exp!=='number'||!Number.isFinite(payload.exp)||payload.exp<=now||typeof payload.iat!=='number'||!Number.isFinite(payload.iat)||payload.iat>now+60||payload.exp<=payload.iat)return false;
  let key=(await keys(fetcher)).find(k=>k.kid===header.kid);
  if(!key)key=(await keys(fetcher,true)).find(k=>k.kid===header.kid);
  if(!key||key.kty!=='RSA'||(key.alg&&key.alg!=='RS256'))return false;
  const cryptoKey=await crypto.subtle.importKey('jwk',key,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',cryptoKey,decode(s),new TextEncoder().encode(h+'.'+p));
 }catch{return false}
}
