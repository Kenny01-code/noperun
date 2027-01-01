// Online rooms through Firebase Realtime Database (works on mobile data and across countries)
(()=>{
let room,mine,uid,last=0;
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function leave(){if(window.offRoom)offRoom();if(room)room.child('players').off();if(mine)mine.remove().catch(()=>{});room=mine=null;links=[];for(const k in pals)delete pals[k]}
go=async function(friend){
  try{
    say('Connecting...');
    const {auth}=await FB.ready();
    const user=await new Promise(ok=>{const off=auth.onAuthStateChanged(u=>{setTimeout(()=>off());ok(u)})});
    if(!user)return say('Log in on the Home page first, then come back.');
    if(!window.CONFIG.databaseURL)return say('Add databaseURL to config.js first.');
    if(!firebase.database)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/firebase@10.14.1/firebase-database-compat.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
    leave();uid=user.uid;
    const code=friend||Array.from({length:6},()=>ABC[Math.random()*32|0]).join('');
    const ref=firebase.database().ref('rooms/'+code);
    let track;
    if(friend){
      track=(await ref.child('seed').get()).val();
      if(!track)return say('No room with that code. Check it and try again.');
      const inside=(await ref.child('players').get()).val()||{};
      if(!inside[uid]&&Object.keys(inside).length>=8)return say('That room is full (8 players).');
    }else{
      track=(1+(Math.random()*1e6|0))*100+MAP*10+(GOAL?1:0);
      await ref.child('seed').set(track);
    }
    room=ref;mine=ref.child('players/'+uid);
    mine.onDisconnect().remove();
    MAP=Math.min(7,(track/10|0)%10);GOAL=track%10?1000:0;start(track);
    links=[{open:true,send(m){const now=Date.now();if(now-last<100||!mine||state==='watch')return;last=now;
      mine.set({name:String(me.name||user.displayName||'Runner').slice(0,12),h:m.h,col:window.SKIN||'',x:Math.round(m.x),y:Math.round(m.y),d:Math.round(m.d),t:now}).catch(()=>{})}}];
    ref.child('players').on('value',snap=>{
      const all=snap.val()||{};
      for(const k in pals)if(!all[k])delete pals[k];
      for(const k in all){const q=all[k];if(k===uid||!isFinite(q.x)||!isFinite(q.y)||!isFinite(q.d))continue;
        pals[k]=Object.assign(pals[k]||{},{name:String(q.name).slice(0,12),h:[0,1,2,3,4].includes(q.h)?q.h:0,col:/^#[0-9a-f]{6}$/i.test(q.col)?q.col:'',hue:(q.h||0)*70,x:q.x,y:q.y,d:q.d,seen:Date.now()})}
    },()=>say('Database blocked. Publish the rules in Firebase.'));
    if(!friend)$('uid').textContent=code;if(window.onRoom)onRoom(ref,uid);
    say(friend?'Joined. Press Close, then Jump.':'Room open. Send this code to friends.');
  }catch(e){say(/permission/i.test(e.message)?'Database blocked. Publish the rules in Firebase.':'Could not connect. Check your internet and databaseURL.')}
};
})();
