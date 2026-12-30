import {createPlanBlueprint,renderPlanRow,type Plan,type Blueprint} from '../sense-local-plan.ts';
/** The model selects from server-approved exercise indices. Raw generated text is never shown. */
export function modelMessages(plan:Plan,b:Blueprint){
 const rows=b.rows.map((r,i)=>({day:i+1,group:r.group,choose:r.count,options:r.options.map((label,id)=>({id,label}))}));
 return [
  {role:'system',content:'You are a schedule selection engine. Choose distinct allowed movement IDs for each supplied row. Output ONLY one compact JSON object on each new line: {"day":1,"choices":[0,1,2]}. Use ascending day order, no markdown, no commentary, no additional properties. Exactly the requested count per row. The options are already safe sample movements; do not invent exercises or medical advice.'},
  {role:'user',content:JSON.stringify({goal:plan.goal,experience:plan.level,time:plan.minutes,equipment:plan.equipment,rows})}
 ];
}
export function parseChoice(line:string,b:Blueprint,index:number):number[]{
 const x=JSON.parse(line) as Record<string,unknown>;
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).length!==2||x.day!==index+1||!Array.isArray(x.choices)||!b.rows[index])throw Error('Invalid model row');
 const choices=x.choices as number[];renderPlanRow(b.rows[index],choices);return choices;
}
/** Parse SSE incrementally, accepting the documented response field or compatible delta.
 * Never return unknown provider data to the browser. Bounded buffers reject malformed streams. */
export async function* modelChunks(stream:ReadableStream<Uint8Array>):AsyncGenerator<string>{
 const reader=stream.getReader(),decoder=new TextDecoder();let buf='',total=0;
 try{
  while(true){
   const {value,done}=await reader.read();if(done)break;
   total+=value.byteLength;if(total>65536)throw Error('Model stream limit');
   buf+=decoder.decode(value,{stream:true});let n;
   while((n=buf.indexOf('\n'))>=0){const line=buf.slice(0,n).trim();buf=buf.slice(n+1);
    if(!line.startsWith('data:'))continue;const data=line.slice(5).trim();if(data==='[DONE]')return;
    const event=JSON.parse(data);if(event.error)throw Error('Provider rejected request');
    const text=typeof event.response==='string'?event.response:event.choices?.[0]?.delta?.content;
    if(typeof text==='string')yield text;
   }
  }
  if(buf.trim().startsWith('data:')){const data=buf.trim().slice(5).trim();if(data&&data!=='[DONE]'){const e=JSON.parse(data);if(typeof e.response==='string')yield e.response;else if(typeof e.choices?.[0]?.delta?.content==='string')yield e.choices[0].delta.content}}
 }finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
}
export async function* safeRows(stream:ReadableStream<Uint8Array>,b:Blueprint):AsyncGenerator<string>{
 let line='',index=0;
 const accept=(s:string)=>{if(index>=b.rows.length)throw Error('Extra model row');const ids=parseChoice(s,b,index);return renderPlanRow(b.rows[index++],ids);}
 for await(const chunk of modelChunks(stream)){
  line+=chunk;if(line.length>4096)throw Error('Invalid model output');let i;
  while((i=line.indexOf('\n'))>=0){const value=line.slice(0,i).trim();line=line.slice(i+1);if(value)yield accept(value)}
 }
 if(line.trim())yield accept(line.trim());
 if(index!==b.rows.length)throw Error('Incomplete model output');
}
export function responseStream(stream:ReadableStream<Uint8Array>,b:Blueprint):ReadableStream<Uint8Array>{
 const enc=new TextEncoder(),rows=safeRows(stream,b);let first=true,finished=false;
 const frame=(v:unknown)=>enc.encode(JSON.stringify(v)+'\n');
 return new ReadableStream({
  async pull(controller){
   try{
    const n=await rows.next();
    if(n.done){if(first)throw Error('Empty model output');controller.enqueue(frame({type:'text',text:b.footer}));controller.enqueue(frame({type:'done'}));finished=true;controller.close();return}
    controller.enqueue(frame({type:'text',text:(first?b.title:'\n')+n.value}));first=false;
   }catch{if(!finished){controller.enqueue(frame({type:'error'}));controller.close()}await rows.return?.(undefined)}
  },
  async cancel(){await rows.return?.(undefined)}
 });
}
