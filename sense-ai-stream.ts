/** Validates the Worker protocol. Only complete success is returned; caller falls back on errors. */
export async function readSenseStream(body:ReadableStream<Uint8Array>,onText:(text:string)=>void,active:()=>boolean){
 const reader=body.getReader(),decoder=new TextDecoder();let buffer='',text='',doneFrame=false,total=0;
 try{
  while(true){
   const {value,done}=await reader.read();if(done)break;if(!active())throw Error('AI_CANCELLED');
   total+=value.byteLength;if(total>16000)throw Error('AI_LIMIT');
   buffer+=decoder.decode(value,{stream:true});let n;
   while((n=buffer.indexOf('\n'))>=0){
    const line=buffer.slice(0,n);buffer=buffer.slice(n+1);if(!line.trim())continue;const event=JSON.parse(line);
    if(doneFrame||event.type==='error')throw Error('AI_UNAVAILABLE');
    if(event.type==='done'&&Object.keys(event).length===1)doneFrame=true;
    else if(event.type==='text'&&typeof event.text==='string'&&Object.keys(event).length===2){text+=event.text;onText(text)}
    else throw Error('AI_PROTOCOL');
   }
  }
  buffer+=decoder.decode();
  if(!doneFrame||!text.trim()||buffer.trim()||!active())throw Error('AI_INCOMPLETE');
  return text;
 }finally{await reader.cancel().catch(()=>{});reader.releaseLock()}
}
