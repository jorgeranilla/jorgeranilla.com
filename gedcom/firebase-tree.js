import {initializeApp} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {getAuth, GoogleAuthProvider, signInWithPopup, signOut} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {getFirestore, doc, collection, getDoc, getDocs, setDoc, updateDoc, runTransaction, serverTimestamp, query, orderBy, limit} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import {parseFile} from "./parse-gedcom.js?v=3";
export {parseFile};
const firebaseConfig = {
  apiKey: "AIzaSyBc0zrXLzr9Qhq9iuhXLAXOzbkQ13mEaU4",
  authDomain: "jorgeranilla-site.firebaseapp.com",
  projectId: "jorgeranilla-site",
  storageBucket: "jorgeranilla-site.firebasestorage.app",
  messagingSenderId: "125483521813",
  appId: "1:125483521813:web:f48b02d491cb4c698ffb1c"
};
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
const tree=doc(db,"GEDCOM","tree"), suggestions=collection(tree,"suggestions"),cacheKey="gedcom-tree-v2";
async function signIn(){await auth.authStateReady();if(auth.currentUser?.emailVerified&&(await auth.currentUser.getIdTokenResult()).signInProvider==="google.com")return auth.currentUser;return (await signInWithPopup(auth,new GoogleAuthProvider())).user}
async function ensureOwner(){const u=await signIn();if(!u.emailVerified||u.email!=="jorgeranilla@gmail.com")throw new Error("Access restricted");return u}
export const ownerSignIn=ensureOwner;
export const signOutOwner=()=>signOut(auth);
export async function loadTree(){try{const cache=JSON.parse(sessionStorage.getItem(cacheKey));if(cache&&Date.now()-cache.ts<300000)return cache.data}catch{}const snapshot=await getDoc(tree);if(!snapshot.exists()||snapshot.data().published!==true)throw Error("Not published");const docData=snapshot.data();const data=JSON.parse(docData.payload);data.publishedAt=docData.updatedAt?.toMillis?.()??null;try{sessionStorage.setItem(cacheKey,JSON.stringify({ts:Date.now(),data}))}catch{}return data}
export async function submitSuggestion(body){
 const u=await signIn();if(!u.emailVerified)throw Error("Verified email required");
 const ref=doc(suggestions),rate=doc(tree,"rates",u.uid);
 const kind=body.kind, person=String(body.person),name=String(body.name||"").trim(),relationship=String(body.relationship||"").trim(),details=String(body.details||"").trim(),category=kind==="correction"?String(body.category||""):"";
 if(!["correction","addition"].includes(kind)||!person||name.length>180||relationship.length>80||details.length>2000||(kind==="addition"?(!name||!relationship):(!details||!["name","birth_date","birth_place","baptism","marriage","death","relationship","other"].includes(category))))throw Error("Invalid suggestion");
 await runTransaction(db,async tx=>{const old=await tx.get(rate),prior=old.exists()?old.data():null,reset=!prior||Date.now()-prior.start.toMillis()>=86400000;if(!reset&&prior.count>=15)throw Error("Daily limit reached");tx.set(rate,{start:reset?serverTimestamp():prior.start,count:reset?1:prior.count+1,lastId:ref.id});tx.set(ref,{person,kind,full_name:name,relationship,details,category,uid:u.uid,status:"pending",createdAt:serverTimestamp()})});
 return {ok:true};
}
export async function listSuggestions(){await ensureOwner();const snap=await getDocs(query(suggestions,orderBy("createdAt","desc"),limit(50)));return snap.docs.map(d=>({id:d.id,...d.data()}))}
export async function updateSuggestion(body){await ensureOwner();if(!["approved","declined","pending"].includes(body.status))throw Error("Invalid state");await updateDoc(doc(suggestions,String(body.id)),{status:body.status,reviewedAt:serverTimestamp()});return {ok:true}}
export async function publishTree(data){await ensureOwner();const payload=JSON.stringify(data);if(payload.length>400000)throw Error("Tree exceeds size limit");await setDoc(tree,{payload,published:true,updatedAt:serverTimestamp()});try{sessionStorage.removeItem(cacheKey)}catch{}}
