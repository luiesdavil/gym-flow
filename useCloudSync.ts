import {useEffect,useRef,useState} from 'react';
import {AppState,Platform} from 'react-native';
import {cloudEqual,rebaseAfterSync,requiresConflictChoice,type CloudData,type CloudBase,type Preference} from './cloud-model';
import type {Profile} from './storage';

export type SyncState='local'|'syncing'|'synced'|'pending'|'conflict'|'error';
type Inputs={uid:string|null;accountKey:string|null;ready:boolean;data:CloudData;base:CloudBase|null;defaults:Profile;onApplied:(data:CloudData,base:CloudBase)=>void};
const conflictMessage='Một số mục giống nhau đã được sửa khác nhau trên hai thiết bị. Chọn bản ưu tiên cho các mục xung đột; các mục còn lại vẫn được hợp nhất.';
const message=(error:unknown)=>{
 const e=error as {code?:string;message?:string};
 if(e?.message==='gymflow/cloud-too-large')return 'Nhật ký quá lớn để đồng bộ. Bản trên thiết bị vẫn được giữ.';
 if(e?.message==='gymflow/cloud-deleted'||e?.message==='gymflow/cloud-reset')return 'Dữ liệu đám mây đã bị thay đổi hoặc xóa. Bản trên thiết bị vẫn được giữ.';
 if(e?.code==='permission-denied')return 'Chưa có quyền đồng bộ Firebase. Bản trên thiết bị vẫn được giữ.';
 if(e?.code==='unavailable'||e?.code==='deadline-exceeded')return 'Chưa kết nối được Firebase. Thay đổi vẫn lưu trên thiết bị.';
 return 'Chưa đồng bộ được. Thay đổi vẫn lưu trên thiết bị.';
};
export function useCloudSync(input:Inputs){
 const latest=useRef(input);latest.current=input;
 const [state,setState]=useState<SyncState>('local'),[detail,setDetail]=useState('');
 const controller=useRef<{schedule:(preference?:Preference,force?:boolean)=>void}|null>(null);
 useEffect(()=>{
  if(!input.uid||!input.accountKey||!input.ready){setState('local');setDetail('');return}
  const uid=input.uid,key=input.accountKey;
  let live=true,running=false,again=false,conflicted=requiresConflictChoice(input.base),requested:Preference|undefined,timer:ReturnType<typeof setTimeout>|undefined;
  if(conflicted){setState('conflict');setDetail(conflictMessage)}
  let knownRevision:number|null=input.base?.revision??null;
  // Load Firestore only for signed-in accounts. The login/guest path keeps the lighter bundle.
  const backend=import('./firebase-sync');
  const active=()=>live&&latest.current.uid===uid&&latest.current.accountKey===key&&latest.current.ready;
  const schedule=(preference?:Preference,force=false)=>{
   if(!active())return;
   if(preference){requested=preference;conflicted=false;}
   else if(conflicted)return;
   if(force||preference)again=true;
   if(timer)clearTimeout(timer);
   timer=setTimeout(()=>{void run()},220);
  };
  const run=async()=>{
   timer=undefined;if(!active())return;
   if(running){again=true;return}
   if(conflicted&&!requested)return;
   running=true;again=false;
   const captured=latest.current,preference=requested;requested=undefined;
   setState('syncing');setDetail('');
   try{
    const {synchronize}=await backend;if(!active())return;
    const result=await synchronize(uid,captured.data,captured.base,captured.defaults,preference);
    if(!active())return;
    if(result.kind==='conflict'){
     conflicted=true;setState('conflict');setDetail(conflictMessage);return;
    }
    knownRevision=result.base.revision;
    // Changes made while the server transaction was running are kept and
    // synchronized on the next pass; the acknowledged base is the server copy.
    const now=latest.current;
    const pending=rebaseAfterSync(captured.data,now.data,result.base,now.defaults);
    // Persist the acknowledged server revision and conflict comparison together
    // with local edits, then stop all automatic writes until an explicit choice.
    if(pending.conflicts.length){
     conflicted=true;again=false;now.onApplied(pending.data,pending.base);
     setState('conflict');setDetail(conflictMessage);return;
    }
    now.onApplied(pending.data,pending.base);
    if(cloudEqual(pending.data,pending.base.data)){setState('synced');setDetail('')}
    else{setState('pending');again=true}
   }catch(error){
    if(active()){if(requiresConflictChoice(latest.current.base)){conflicted=true;setState('conflict');setDetail(conflictMessage+' '+message(error))}else{setState('error');setDetail(message(error))}}
   }finally{
    running=false;if(again&&!conflicted&&active())schedule();
   }
  };
  controller.current={schedule};
  let unsubscribe=()=>{};
  void backend.then(({watchCloud})=>{if(!active())return;unsubscribe=watchCloud(uid,revision=>{
   if(!active())return;
   const current=latest.current;
   if(revision===knownRevision&&(running||current.base&&cloudEqual(current.data,current.base.data)))return;
   knownRevision=revision;schedule(undefined,true)
  },error=>{if(active()&&!running&&!conflicted){setState('error');setDetail(message(error))}})}).catch(error=>{if(active()&&!conflicted){setState('error');setDetail(message(error))}})
  const resume=()=>{if(Platform.OS!=='web'||!document.hidden)schedule(undefined,true)};
  const appState=AppState.addEventListener('change',s=>{if(s==='active')resume()});
  if(Platform.OS==='web'){window.addEventListener('online',resume);document.addEventListener('visibilitychange',resume)}
  schedule(undefined,true);
  return()=>{live=false;controller.current=null;if(timer)clearTimeout(timer);unsubscribe();appState.remove();if(Platform.OS==='web'){window.removeEventListener('online',resume);document.removeEventListener('visibilitychange',resume)}};
 },[input.uid,input.accountKey,input.ready]);
 useEffect(()=>{
  if(!input.ready||!input.uid)return;
  if(!requiresConflictChoice(input.base)&&(!input.base||!cloudEqual(input.data,input.base.data)))controller.current?.schedule();
 },[input.ready,input.uid,input.data,input.base]);
 return {state,detail,retry:()=>controller.current?.schedule(undefined,true),resolve:(preference:Preference)=>controller.current?.schedule(preference,true)};
}
