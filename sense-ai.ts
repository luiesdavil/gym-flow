import {senseAiConfig} from './sense-ai-config';
import {trainingPrompt,TRAINING_SYSTEM,type TrainingRequest} from './sense-ai-request';
import {requireAuth} from './firebase-auth';
import {Platform} from 'react-native';
export const aiPilotAvailable=Platform.OS==='web'&&senseAiConfig.enabled&&!!senseAiConfig.siteKey&&typeof window!=='undefined'&&['gymflow-d6737.web.app','gymflow-d6737.firebaseapp.com'].includes(window.location.hostname);
let prepared:Promise<import('firebase/ai').GenerativeModel>|undefined;
let checkInstance:import('firebase/app-check').AppCheck|undefined;
async function prepare(){
 if(!aiPilotAvailable)throw Error('AI_NOT_CONFIGURED');
 const auth=requireAuth();
 // No anonymous sign-in: the guest stays in its existing local-data namespace.
 if(auth.app.options.projectId!=='gymflow-d6737')throw Error('AI_PROJECT_MISMATCH');
 if(!prepared)prepared=(async()=>{
  const check=await import('firebase/app-check'),ai=await import('firebase/ai');
  // Production attestation only; no debug token or unprotected API key.
  checkInstance??=check.initializeAppCheck(auth.app,{provider:new check.ReCaptchaEnterpriseProvider(senseAiConfig.siteKey),isTokenAutoRefreshEnabled:false});
  await check.getToken(checkInstance,false);
  const service=ai.getAI(auth.app,{backend:new ai.GoogleAIBackend(),useLimitedUseAppCheckTokens:true});
  return ai.getGenerativeModel(service,{model:senseAiConfig.model,systemInstruction:TRAINING_SYSTEM,generationConfig:{maxOutputTokens:1200,thinkingConfig:{thinkingLevel:ai.ThinkingLevel.MINIMAL}}});
 })().catch(err=>{prepared=undefined;throw err});
 return prepared;
}
/** The caller supplies only enum/numeric public training attributes, never raw chat. */
export async function streamTraining(request:TrainingRequest,onText:(text:string)=>void,signal:AbortSignal){
 const safe=trainingPrompt(request),uid=requireAuth().currentUser?.uid,model=await prepare();
 if(signal.aborted||requireAuth().currentUser?.uid!==uid)throw Error('AI_CANCELLED');
 const result=await model.generateContentStream(safe,{signal,timeout:45000});
 const completion=result.response.then(response=>({response}),error=>({error}));
 // Observe both SDK promises: malformed/aborted streams can reject both.
 let text='';
 for await(const chunk of result.stream){if(signal.aborted||requireAuth().currentUser?.uid!==uid)throw Error('AI_CANCELLED');const segment=chunk.text();if(segment){text+=segment;onText(text)}}
 const outcome=await completion;if('error' in outcome)throw outcome.error;const final=outcome.response;
 if(signal.aborted||requireAuth().currentUser?.uid!==uid)throw Error('AI_CANCELLED');
 const finalText=final.text()||text;if(!finalText.trim())throw Error('AI_EMPTY');onText(finalText);return finalText;
}
