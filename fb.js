// Small Firebase wrapper used by the landing page and the game
window.FB=(()=>{let p;
const js=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const ready=()=>p=p||(async()=>{if(!window.CONFIG)await js('config.js');if(!window.CONFIG.apiKey)throw new Error('off');
for(const n of ['app','auth','firestore'])await js(`https://cdn.jsdelivr.net/npm/firebase@10.14.1/firebase-${n}-compat.js`);
if(!firebase.apps.length)firebase.initializeApp(window.CONFIG);return{auth:firebase.auth(),db:firebase.firestore()}})().catch(e=>{p=null;throw e});
// waits for the saved login before reading who is signed in
const who=async()=>{const{auth}=await ready();return new Promise(ok=>{const off=auth.onAuthStateChanged(u=>{setTimeout(()=>off());ok(u)})})};
async function save(hero,best){const u=await who();if(!u)return;const{db}=await ready(),ref=db.collection('scores').doc(u.uid);
await db.runTransaction(async t=>{const d=await t.get(ref);t.set(ref,{name:(u.displayName||'Runner').slice(0,12),hero,best:Math.max(best,d.exists?d.data().best:0)})})}
return{ready,save}})();
