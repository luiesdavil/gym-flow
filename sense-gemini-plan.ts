import {trainingPrompt} from './sense-ai-request.ts';
import {createPlanBlueprint,renderPlanRow,type Plan} from './sense-local-plan.ts';
/** Send only fixed allowlisted fields and exercise labels, not raw chats or profile. */
export const GEMINI_PLAN_SYSTEM='You select exercise IDs from the supplied approved options. Output strictly one compact JSON object per line, with exactly two keys: {"day":1,"choices":[0,1,2]}. Ascending day order; exactly the requested count, distinct integer IDs, no other keys, code fences or text. Never invent movements or provide medical advice.';
export function prepareGeminiPlan(plan:Plan){
 trainingPrompt(plan); // enum and numeric validation
 const blueprint=createPlanBlueprint(plan);
 const prompt=JSON.stringify({goal:plan.goal,experience:plan.level,time:plan.minutes,equipment:plan.equipment,rows:blueprint.rows.map((r,i)=>({day:i+1,group:r.group,choose:r.count,options:r.options.map((label,id)=>({id,label}))}))});
 let pending='',index=0,output='',closed=false;
 const row=(line:string)=>{
  const x=JSON.parse(line) as Record<string,unknown>;
  if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).length!==2||x.day!==index+1||!Array.isArray(x.choices)||!blueprint.rows[index])throw Error('Invalid Gemini row');
  const text=renderPlanRow(blueprint.rows[index],x.choices as number[]);
  output+=(index===0?blueprint.title:'\n')+text;index++;
 };
 function append(chunk:string){
  if(closed||typeof chunk!=='string')throw Error('Invalid Gemini stream');
  pending+=chunk;if(pending.length>4096)throw Error('Invalid Gemini output');
  let n;while((n=pending.indexOf('\n'))>=0){const line=pending.slice(0,n).trim();pending=pending.slice(n+1);if(line)row(line)}
  return output;
 }
 function finish(){
  if(closed)throw Error('Already complete');
  if(pending.trim())row(pending.trim());pending='';
  if(index!==blueprint.rows.length)throw Error('Incomplete Gemini response');
  closed=true;output+=blueprint.footer;return output;
 }
 return {prompt,append,finish};
}
