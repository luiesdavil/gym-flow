import assert from 'node:assert/strict';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, sendPasswordResetEmail, inMemoryPersistence, setPersistence } from 'firebase/auth';
// Refuse to run unless Firebase's local demo emulator is present.
const endpoint=process.env.FIREBASE_AUTH_EMULATOR_HOST;
if(!endpoint||!/^127\.0\.0\.1:9099$|^localhost:9099$/.test(endpoint))throw Error('Use the local GymFlow Auth Emulator only');
const app=initializeApp({projectId:'demo-gymflow',apiKey:'demo-gymflow',appId:'demo-gymflow'},'auth-test');
const auth=getAuth(app);
connectAuthEmulator(auth,'http://'+endpoint,{disableWarnings:true});
await setPersistence(auth,inMemoryPersistence);
const email='gymflow-'+Date.now()+'@example.invalid',password='Synthetic-123!';
try{
 const registered=await createUserWithEmailAndPassword(auth,email,password);
 assert.ok(registered.user.uid);const uid=registered.user.uid;
 await updateProfile(registered.user,{displayName:'Gym Test'});
 await signOut(auth);assert.equal(auth.currentUser,null);
 await assert.rejects(signInWithEmailAndPassword(auth,email,'Wrong-password-123!'));
 const signedIn=await signInWithEmailAndPassword(auth,email,password);
 assert.equal(signedIn.user.uid,uid);assert.equal(signedIn.user.displayName,'Gym Test');
 await sendPasswordResetEmail(auth,email);
 await signOut(auth);assert.equal(auth.currentUser,null);
 console.log('PASS local Firebase Auth emulator: registration, sign out, wrong password, sign in, reset request.');
}finally{await deleteApp(app)}
