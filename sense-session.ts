/** Request-token lifecycle inspired by XiaoZhi's explicit device-state transitions.
 * Original GymFlow implementation. A late chunk can't revive a cancelled session. */
export type SensePhase='idle'|'connecting'|'streaming'|'ready'|'fallback'|'stopped';
export type SenseSignal={phase:SensePhase;request:number|null};
export type SenseEvent={type:'reset'}|{type:'begin'|'chunk'|'complete'|'local'|'fallback'|'stop';request:number};
export const INITIAL_SIGNAL:SenseSignal={phase:'idle',request:null};
export function transitionSignal(current:SenseSignal,event:SenseEvent):SenseSignal{
 if(event.type==='reset')return INITIAL_SIGNAL;
 if(event.type==='begin'||event.type==='local'){
  if(current.phase==='connecting'||current.phase==='streaming')return current;
  return {phase:event.type==='begin'?'connecting':'ready',request:event.request};
 }
 if(current.request!==event.request||!['connecting','streaming'].includes(current.phase))return current;
 if(event.type==='chunk')return {phase:'streaming',request:event.request};
 if(event.type==='complete')return {phase:'ready',request:event.request};
 if(event.type==='fallback')return {phase:'fallback',request:event.request};
 if(event.type==='stop')return {phase:'stopped',request:event.request};
 return current;
}
export const SIGNAL_LABEL:Record<SensePhase,string>={
 idle:'SẴN SÀNG',connecting:'ĐANG KẾT NỐI',streaming:'ĐANG TRẢ LỜI',ready:'ĐÃ PHẢN HỒI',fallback:'CHẾ ĐỘ CỤC BỘ',stopped:'ĐÃ DỪNG'
};
