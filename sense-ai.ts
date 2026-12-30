import {senseAiConfig} from './sense-ai-config';
import type {Plan} from './sense-local-plan';
import {requireAuth} from './firebase-auth';
import {Platform} from 'react-native';
import {adultAdmitted} from './age-access';
import {GEMINI_PLAN_SYSTEM,prepareGeminiPlan} from './sense-gemini-plan';
export const aiPilotAvailable=Platform.OS==='web'&&senseAiConfig.enabled&&!!senseAiConfig.siteKey&&typeof window!=='undefined'&&['gymflow-d6737.web.app','gymflow-d6737.firebaseapp.com'].includes(window.location.hostname);
let prepared:Promise<import('firebase/ai').GenerativeModel>|undefined;
let checkInstance:import('firebase/app-check').AppCheck|undefined;
async function prepare(){
 if(!aiPilotAvailable||!adultAdmitted())throw Error('AI_NOT_CONFIGURED');
 const auth=requireAuth();
 if(auth.app.options.projectId!=='gymflow-d6737')throw Error('AI_PROJECT_MISMATCH');
 if(!prepared)prepared=(async()=>{
  const check=await import('firebase/app-check'),ai=await import('firebase/ai');
  checkInstance??=check.initializeAppCheck(auth.app,{provider:new check.ReCaptchaEnterpriseProvider(senseAiConfig.siteKey),isTokenAutoRefreshEnabled:false});
  await check.getToken(checkInstance,false);
  const service=ai.getAI(auth.app,{backend:new ai.GoogleAIBackend(),useLimitedUseAppCheckTokens:true});
  return ai.getGenerativeModel(service,{model:senseAiConfig.model,systemInstruction:GEMINI_PLAN_SYSTEM,generationConfig:{maxOutputTokens:700,temperature:.2,thinkingConfig:{thinkingLevel:ai.ThinkingLevel.MINIMAL}}});
 })().catch(err=>{prepared=undefined;throw err});
 return prepared;
}
/** Display approved selections only; never display raw model output. No raw chat or private data sent. */
export async function streamTraining(plan:Plan,onText:(text:string)=>void,signal:AbortSignal){
 const decoder=prepareGeminiPlan(plan),uid=requireAuth().currentUser?.uid,model=await prepare();
 const valid=()=>!signal.aborted&&adultAdmitted()&&requireAuth().currentUser?.uid===uid;
 if(!valid())throw Error('AI_CANCELLED');
 const result=await model.generateContentStream(decoder.prompt,{signal,timeout:45000});
 const completion=result.response.then(response=>({response}),error=>({error}));
 let last='';
 for await(const chunk of result.stream){
  if(!valid())throw Error('AI_CANCELLED');
  const rendered=decoder.append(chunk.text());if(rendered&&rendered!==last){last=rendered;onText(rendered)}
 }
 const outcome=await completion;if('error' in outcome)throw outcome.error;
 if(!valid())throw Error('AI_CANCELLED');
 const final=decoder.finish();
 const check=prepareGeminiPlan(plan);check.append(outcome.response.text());
 if(check.finish()!==final)throw Error('Inconsistent Gemini output');
 onText(final);return final;
}
