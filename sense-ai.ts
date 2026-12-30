import {senseAiConfig} from './sense-ai-config';
import type {Plan} from './sense-local-plan';
import {requireAuth} from './firebase-auth';
import {Platform} from 'react-native';
import {readSenseStream} from './sense-ai-stream';
export const aiPilotAvailable=Platform.OS==='web'&&senseAiConfig.enabled&&!!senseAiConfig.siteKey&&!!senseAiConfig.endpoint&&typeof window!=='undefined'&&['gymflow-d6737.web.app','gymflow-d6737.firebaseapp.com'].includes(window.location.hostname);
let checkInstance:import('firebase/app-check').AppCheck|undefined;
/** Only public enum/numeric plan fields. No Firebase user token, uid, personal data, history, or raw chat. */
export async function streamTraining(plan:Plan,onText:(text:string)=>void,signal:AbortSignal){
 if(!aiPilotAvailable)throw Error('AI_NOT_CONFIGURED');
 const auth=requireAuth(),uid=auth.currentUser?.uid;if(auth.app.options.projectId!=='gymflow-d6737')throw Error('PROJECT_MISMATCH');
 const check=await import('firebase/app-check');
 checkInstance??=check.initializeAppCheck(auth.app,{provider:new check.ReCaptchaEnterpriseProvider(senseAiConfig.siteKey),isTokenAutoRefreshEnabled:false});
 const {token}=await check.getToken(checkInstance,false);
 if(signal.aborted||auth.currentUser?.uid!==uid)throw Error('AI_CANCELLED');
 const controller=new AbortController(),abort=()=>controller.abort();signal.addEventListener('abort',abort,{once:true});if(signal.aborted)abort();
 const timer=setTimeout(abort,45000);
 try{
  const response=await fetch(senseAiConfig.endpoint,{method:'POST',credentials:'omit',cache:'no-store',signal:controller.signal,headers:{'Content-Type':'application/json','X-Firebase-AppCheck':token},body:JSON.stringify({version:1,plan})});
  if(!response.ok||!response.body||!response.headers.get('content-type')?.includes('application/x-ndjson'))throw Error('AI_UNAVAILABLE');
  return await readSenseStream(response.body,onText,()=>!controller.signal.aborted&&auth.currentUser?.uid===uid);
 }finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
}
