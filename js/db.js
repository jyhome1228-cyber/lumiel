import {firebaseConfig} from './firebase-config.js';
export const configured=!!firebaseConfig?.projectId;
export async function connect(admin=false){
 const base='https://www.gstatic.com/firebasejs/11.10.0/firebase-';
 const [app,f,a]=await Promise.all([import(base+'app.js'),import(base+'firestore.js'),admin?import(base+'auth.js'):null]);
 const client=app.initializeApp(firebaseConfig);
 return {db:f.getFirestore(client),f,a,auth:a?.getAuth(client)};
}
export const kst=t=>new Date(t+32400000).toISOString().slice(0,10);
