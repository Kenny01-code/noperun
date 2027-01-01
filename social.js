// Room chat, reactions, voice and spectating
(()=>{
const css=document.createElement('style');css.textContent=`#soc{position:fixed;z-index:6;left:10px;top:34vh;display:none;flex-direction:column;align-items:flex-start;gap:8px}
#soc button,#chat button{min-height:40px;padding:0 12px}#chat{position:fixed;z-index:7;right:10px;top:calc(70px + env(safe-area-inset-top,0px));width:min(290px,85vw);padding:12px;border-radius:22px;background:#0b1730e6;border:1px solid #6ee7ff88;box-shadow:0 0 30px #22d3ee55;animation:sl .3s ease-out;user-select:text;touch-action:auto}
#chat[hidden]{display:none}#log{height:150px;overflow:auto;font-size:13px;color:#e8fbff;touch-action:pan-y}#log p{margin:4px 0;animation:sl .25s}#msgin{width:100%;box-sizing:border-box;min-height:40px;border-radius:99px;border:0;padding:0 12px;font-size:16px}
.fly{position:fixed;z-index:7;bottom:130px;font-size:38px;pointer-events:none;animation:fly 2.4s ease-out forwards;text-align:center}.fly small{display:block;font-size:12px;color:#16304f;font-weight:800}
@keyframes fly{to{transform:translateY(-55vh) scale(1.5);opacity:0}}@keyframes sl{from{opacity:0;transform:translateX(-20px)}}@media (prefers-reduced-motion:reduce){.fly,#chat,#log p{animation-duration:.01s}.fly{animation:none}}`;document.head.append(css);
document.body.insertAdjacentHTML('beforeend',`<div id="soc"><button id="bc">💬 Chat</button><button id="bv">🎙️ Join voice</button><button id="bw">👀 Watch</button><button id="bt">💣 Trap leader</button><button id="br">🔁 Rematch</button></div>
<div id="chat" hidden><div id="log" aria-live="polite"></div><div>${['😂','🔥','👏','😭','💀'].map(e=>`<button class="re">${e}</button>`).join('')}</div><input id="msgin" maxlength="120" placeholder="Say something, press Enter" aria-label="Message"></div>`);
const q=i=>document.getElementById(i);
let ref,me_,stream,pcs={},who=0,timers=[];
const muted=new Set();let trapAt=0,round=0;
const myName=()=>String(me.name||'Runner').slice(0,12);
function fly(t,n){const e=document.createElement('div');e.className='fly';e.style.left=20+Math.random()*60+'%';e.textContent=t;const s=document.createElement('small');s.textContent=n;e.append(s);document.body.append(e);setTimeout(()=>e.remove(),2500)}
const send=t=>{if(ref&&t)ref.child('chat').push({uid:me_,name:myName(),text:t.slice(0,120),t:Date.now()}).catch(()=>fly('⚠️','Publish the new rules'))};
window.onRoom=(r,u)=>{ref=r;me_=u;q('soc').style.display='flex';q('log').textContent='';const since=Date.now()-2000;
  ref.child('round').on('value',s=>{const v=s.val();if(!v||v.t<since||v.t===round)return;round=v.t;MAP=(v.seed/10|0)%10;GOAL=v.seed%10?1000:0;start(v.seed);tease('REMATCH');fly('🔁','Press Jump')});
  ref.child('chat').limitToLast(30).on('child_added',s=>{const m=s.val();if(!m||!m.text||muted.has(m.uid))return;
if(m.to){if(m.to===me_&&m.t>since&&state==='play'){const x=p.x+330;if(plat.some(f=>!f.one&&f.x<x&&f.x+f.w>x+50))haz.push({k:'ambush',x,x0:x,w:44,up:0,d:130});tease(String(m.name).slice(0,12)+' SENT A TRAP')}return}const p=document.createElement('p'),b=document.createElement('b');b.textContent=(m.uid===me_?'you':m.name)+': ';p.append(b,String(m.text));if(m.uid!==me_){b.style.cursor='pointer';b.title='Mute or report';b.onclick=()=>{if(!confirm('Mute '+m.name+'?'))return;muted.add(m.uid);if(pcs[m.uid]&&pcs[m.uid].au)pcs[m.uid].au.muted=true;p.remove();
if(confirm('Also report this message?'))FB.ready().then(({db})=>db.collection('reports').add({by:me_,about:m.uid,text:String(m.text).slice(0,120),at:Date.now()})).catch(()=>{})}}q('log').append(p);q('log').scrollTop=1e6;if(m.t>since&&[...String(m.text)].length<3)fly(m.text,m.uid===me_?'you':m.name);else if(m.t>since&&q('chat').hidden&&m.uid!==me_)fly('💬',m.name+': '+m.text.slice(0,30))})};
function stopVoice(){if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;for(const k in pcs)drop(k);if(ref){ref.child('voice').off();ref.child('signal/'+me_).off();ref.child('voice/'+me_).remove().catch(()=>{})}q('bv').textContent='🎙️ Join voice'}
window.offRoom=()=>{stopVoice();if(ref){ref.child('chat').off();ref.child('round').off()}ref=null;q('soc').style.display='none';q('chat').hidden=true};
function drop(k){if(pcs[k]){pcs[k].close();if(pcs[k].au)pcs[k].au.remove();delete pcs[k]}}
function peer(k){drop(k);const c=pcs[k]=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});stream.getTracks().forEach(t=>c.addTrack(t,stream));c.ontrack=e=>{const a=c.au||(c.au=document.body.appendChild(document.createElement('audio')));a.autoplay=true;a.muted=muted.has(k);a.srcObject=e.streams[0]};return c}
const gathered=c=>new Promise(ok=>{if(c.iceGatheringState==='complete')return ok();c.onicegatheringstatechange=()=>c.iceGatheringState==='complete'&&ok();setTimeout(ok,2500)});
const signal=(to,c)=>ref.child('signal/'+to).push({from:me_,type:c.localDescription.type,sdp:c.localDescription.sdp});
q('bv').onclick=async()=>{if(stream)return stopVoice();try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch(e){return fly('🔇','Microphone blocked')}
  q('bv').textContent='🔴 Leave voice';await ref.child('signal/'+me_).remove().catch(()=>{});
  ref.child('signal/'+me_).on('child_added',async s=>{const m=s.val();s.ref.remove();if(!stream)return;try{if(m.type==='offer'){const c=peer(m.from);await c.setRemoteDescription(m);await c.setLocalDescription(await c.createAnswer());await gathered(c);signal(m.from,c)}else if(pcs[m.from])await pcs[m.from].setRemoteDescription(m)}catch(e){}});
  const mine=ref.child('voice/'+me_);mine.onDisconnect().remove();await mine.set(true);
  ref.child('voice').on('value',async s=>{const all=s.val()||{};for(const k in pcs)if(!all[k])drop(k);for(const k in all)if(k!==me_&&me_<k&&!pcs[k]&&stream){const c=peer(k);await c.setLocalDescription(await c.createOffer());await gathered(c);signal(k,c)}})};
q('bt').onclick=e=>{e.target.blur();const a=Object.entries(pals).filter(([k,v])=>k!=='ghost'&&Date.now()-v.seen<5000&&!muted.has(k)).sort((x,y)=>y[1].d-x[1].d);if(!a.length)return fly('💣','No target');
const st=JSON.parse(localStorage.getItem('nope-stats')||'{}');if((st.coins||0)-(st.spent||0)<5)return fly('💸','Need 5 coins');if(Date.now()-trapAt<10000)return fly('⏳','Wait a bit');trapAt=Date.now();st.spent=(st.spent||0)+5;localStorage.setItem('nope-stats',JSON.stringify(st));
ref.child('chat').push({uid:me_,name:myName(),text:'💣',t:Date.now(),to:a[0][0]});fly('💣','Sent to '+a[0][1].name)};
q('br').onclick=e=>{e.target.blur();ref.child('round').set({seed:(1+(Math.random()*1e6|0))*100+MAP*10+(GOAL?1:0),t:Date.now()}).catch(()=>fly('⚠️','Publish the new rules'))};
q('bc').onclick=()=>{q('chat').hidden=!q('chat').hidden};
document.querySelectorAll('.re').forEach(b=>b.onclick=()=>send(b.textContent));
q('msgin').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){send(e.target.value.trim());e.target.value=''}};
q('msgin').onkeyup=e=>e.stopPropagation();
// spectating: rebuild the same track around a friend and follow them
const live=()=>Object.values(pals).filter(x=>Date.now()-x.seen<5000);
function watch(dir=1){const a=live().filter(x=>x.name!=='best run');if(!a.length)return fly('👀','No one else is running');who=(who+dir+a.length*100)%a.length;const t=a[who];reset();state='watch';cam=t.x-CX;dist=t.d;grow();window.watching=t;fly('👀','Watching '+t.name)}
window.SOC={watch,send,live:()=>!!stream,mic:()=>{const t=stream&&stream.getAudioTracks()[0];if(t)t.enabled=!t.enabled;return!t||t.enabled}};
q('bw').onclick=e=>{watch();e.target.blur()};
const base=step;step=dt=>{base(dt);if(state==='watch'&&!paused){const a=live(),t=a.includes(window.watching)?window.watching:a[0];if(!t)return;window.watching=t;clock+=dt;const nx=cam+(t.x-CX-cam)*Math.min(1,dt*8);if(nx<cam-900){cam=nx;reset();state='watch';cam=nx}else cam=nx;dist=t.d;grow()}};
})();
