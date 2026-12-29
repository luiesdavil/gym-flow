import {getFirestore,connectFirestoreEmulator,doc,onSnapshot,runTransaction,type Firestore} from 'firebase/firestore';
import {requireAuth} from './firebase-auth';
import {authEmulatorUrl} from './firebase-config';
import {decodeCloud,type Profile} from './storage';
import {cloudEqual,encodedCloud,mergeCloud,comparisonBase,requiresConflictChoice,type CloudData,type CloudBase,type Preference} from './cloud-model';

let db:Firestore|undefined;
function database(uid:string){
 const auth=requireAuth();if(auth.currentUser?.uid!==uid)throw Error('gymflow/account-changed');
 if(!db){db=getFirestore(auth.app);if(authEmulatorUrl)connectFirestoreEmulator(db,'127.0.0.1',8080);}
 return db;
}
function readCloud(raw:unknown,defaults:Profile):CloudBase{
 const d=raw as {schema:unknown;revision:unknown;payload:unknown};
 if(!d||d.schema!==1||!Number.isSafeInteger(d.revision)||Number(d.revision)<1||typeof d.payload!=='string')throw Error('gymflow/invalid-cloud');
 return {revision:Number(d.revision),data:decodeCloud(JSON.parse(d.payload),defaults)};
}
export type SyncResult={kind:'synced';base:CloudBase;data:CloudData}|{kind:'conflict';conflicts:string[]};
export async function synchronize(uid:string,local:CloudData,base:CloudBase|null,defaults:Profile,preference?:Preference):Promise<SyncResult>{
 const firestore=database(uid),ref=doc(firestore,'gymflowUsers',uid);
 // A durable conflict hold cannot be cleared by an automatic retry.
 if(requiresConflictChoice(base)&&!preference)return {kind:'conflict',conflicts:[]};
 return runTransaction(firestore,async tx=>{
  if(requireAuth().currentUser?.uid!==uid)throw Error('gymflow/account-changed');
  const snapshot=await tx.get(ref);
  if(requireAuth().currentUser?.uid!==uid)throw Error('gymflow/account-changed');
  if(!snapshot.exists()){
   // A previously present remote document may have been deliberately deleted.
   // Never recreate it silently; a fresh account may import its UID-local data.
   if(base)throw Error('gymflow/cloud-deleted');
   tx.set(ref,{schema:1,revision:1,payload:encodedCloud(local)});
   return {kind:'synced',base:{revision:1,data:local},data:local};
  }
  const remote=readCloud(snapshot.data(),defaults);
  if(base&&remote.revision<base.revision)throw Error('gymflow/cloud-reset');
  const merged=mergeCloud(comparisonBase(base),local,remote.data,defaults,preference);
  if(merged.conflicts.length&&!preference)return {kind:'conflict',conflicts:merged.conflicts};
  if(cloudEqual(merged.data,remote.data))return {kind:'synced',base:remote,data:merged.data};
  const next={revision:remote.revision+1,data:merged.data};tx.set(ref,{schema:1,revision:next.revision,payload:encodedCloud(next.data)});
  return {kind:'synced',base:next,data:next.data};
 });
}
/** Server changes wake the merger; do not apply cache or pending-write snapshots. */
export function watchCloud(uid:string,onRevision:(revision:number|null)=>void,onError:(error:unknown)=>void){
 return onSnapshot(doc(database(uid),'gymflowUsers',uid),{includeMetadataChanges:true},s=>{
  if(s.metadata.fromCache||s.metadata.hasPendingWrites)return;
  onRevision(s.exists()?Number(s.data().revision):null);
 },onError);
}
