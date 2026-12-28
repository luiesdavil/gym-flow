import {getApps,initializeApp} from 'firebase/app';
import {getAuth,initializeAuth,connectAuthEmulator,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,sendPasswordResetEmail,updateProfile,sendEmailVerification,signOut,type Auth,type User} from 'firebase/auth';
import {firebaseConfig,authEmulatorUrl} from './firebase-config';
import {authPersistence} from './firebase-persistence';
export type FirebaseUser=User;
export const firebaseEnabled=firebaseConfig!==null;
export const firebaseProject=firebaseConfig?.projectId??'';
let auth:Auth|null=null;
let initError:unknown=null;
if(firebaseConfig){
 try{
  const existing=getApps().find(app=>app.name==='gymflow');
  if(existing)auth=getAuth(existing);
  else {
   const app=initializeApp(firebaseConfig,'gymflow');
   auth=initializeAuth(app,authPersistence);
   if(authEmulatorUrl)connectAuthEmulator(auth,authEmulatorUrl,{disableWarnings:true});
  }
  auth.languageCode='vi';
 }catch(error){initError=error;auth=null;}
}
export function requireAuth(){if(!auth)throw initError??new Error('Firebase chưa được cấu hình');return auth;}
export function subscribeAuth(next:(user:User|null)=>void,error:(error:unknown)=>void){
 if(!firebaseEnabled){next(null);return ()=>{};}
 if(!auth){error(initError);return ()=>{};}
 return onAuthStateChanged(auth,next,error);
}
export async function register(name:string,email:string,password:string){
 const current=requireAuth();
 const result=await createUserWithEmailAndPassword(current,email.trim(),password);
 // Creating the account is already successful; an optional profile update must not turn it into a false failed signup.
 try{await updateProfile(result.user,{displayName:name.trim()})}catch{}
 return result.user;
}
export async function login(email:string,password:string){return (await signInWithEmailAndPassword(requireAuth(),email.trim(),password)).user;}
export async function logout(){await signOut(requireAuth());}
export async function resetPassword(email:string){await sendPasswordResetEmail(requireAuth(),email.trim());}
export async function verifyEmail(){const current=requireAuth().currentUser;if(!current)throw new Error('Chưa đăng nhập');await sendEmailVerification(current);}
export async function reloadFirebaseUser(){const current=requireAuth().currentUser;if(!current)return null;await current.reload();return current;}
