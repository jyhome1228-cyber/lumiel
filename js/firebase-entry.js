import {firebaseConfig} from './firebase-config.js';
import {initializeApp} from 'firebase/app';
import {
 getFirestore, setDoc, doc, serverTimestamp, addDoc, collection, getDocs, getDoc,
 updateDoc, deleteDoc, getDocFromServer, query, where, Timestamp, onSnapshot
} from 'firebase/firestore';

export const configured=!!firebaseConfig?.projectId;
export const kst=t=>new Date(t+32400000).toISOString().slice(0,10);
const f={setDoc,doc,serverTimestamp,addDoc,collection,getDocs,getDoc,updateDoc,
 deleteDoc,getDocFromServer,query,where,Timestamp,onSnapshot};
let app;
export async function connect(admin=false) {
 if (!configured) throw new Error('Missing Firebase configuration');
 app ??= initializeApp(firebaseConfig);
 const db=getFirestore(app);
 if (!admin) return {db,f};
 const {getAuth,signInWithEmailAndPassword,signOut,onAuthStateChanged}=await import('firebase/auth');
 return {db,f,auth:getAuth(app),a:{signInWithEmailAndPassword,signOut,onAuthStateChanged}};
}
