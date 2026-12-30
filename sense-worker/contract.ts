import {trainingPrompt} from '../sense-ai-request.ts';
import type {Plan} from '../sense-local-plan.ts';
export const MODEL='@cf/mistralai/mistral-small-3.1-24b-instruct';
export const ORIGINS=['https://gymflow-d6737.web.app','https://gymflow-d6737.firebaseapp.com'] as const;
export const APP_ID='1:17685756029:web:68e9eb5e60886ac78bd914';
export const PROJECT_NUMBER='17685756029';
export const MAX_BODY=1024;
export function validatePlan(value:unknown):Plan{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid plan');
 const p=value as Record<string,unknown>;
 const keys=['kind','split','days','minutes','goal','level','equipment'];
 if(Object.keys(p).length!==keys.length||keys.some(k=>!Object.hasOwn(p,k))||p.kind!=='plan')throw Error('Invalid plan');
 // Reuses independently checked enum and number allowlist (no free text).
 trainingPrompt(p as unknown as Plan);
 return {kind:'plan',split:p.split,days:p.days,minutes:p.minutes,goal:p.goal,level:p.level,equipment:p.equipment} as Plan;
}
export function requestPlan(value:unknown):Plan{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Invalid request');
 const v=value as Record<string,unknown>;
 if(Object.keys(v).length!==2||v.version!==1||!Object.hasOwn(v,'plan'))throw Error('Invalid request');
 return validatePlan(v.plan);
}
