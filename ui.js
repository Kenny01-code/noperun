// Closable game menu, winner spectating and polish
(()=>{
const q=i=>document.getElementById(i),J=()=>{try{return JSON.parse(localStorage.getItem('nope-ui'))||{}}catch(e){return{}}},cfg=Object.assign({vib:true,count:true},J());
const css=document.createElement('style');css.textContent=`#gm,#sheet button,#spec button,.x{min-height:44px}
#gm{position:fixed;z-index:8;left:10px;top:calc(10px + env(safe-area-inset-top,0px));min-width:48px;font-size:20px}#gm.live::after{content:'';position:absolute;right:2px;top:2px;width:12px;height:12px;border-radius:50%;background:#ff2d55;animation:bl 1s infinite}
#sheet,#chat{backdrop-filter:blur(16px)}#sheet{position:fixed;z-index:9;left:50%;bottom:0;width:min(520px,100%);box-sizing:border-box;max-height:70vh;overflow:auto;padding:16px 16px calc(16px + env(safe-area-inset-bottom,0px));border-radius:28px 28px 0 0;background:#0b1730f2;color:#fff;border-top:2px solid #6ee7ff;transform:translate(-50%,110%);visibility:hidden;transition:.3s cubic-bezier(.2,.9,.3,1.1)}
#sheet.open{transform:translate(-50%,0);visibility:visible}#sheet h3{margin:12px 0 8px;font-size:13px;color:#6ee7ff}#sheet .row{display:flex;flex-wrap:wrap;gap:8px}
#sheet #soc{position:static;flex-direction:row;flex-wrap:wrap}.x{float:right;min-width:44px}
#chat{z-index:10}@media (max-width:700px),(max-height:500px){#chat{left:8px;right:8px;width:auto;top:auto;bottom:calc(8px + env(safe-area-inset-bottom,0px))}#log{height:min(150px,28vh)}}
#spec{position:fixed;z-index:8;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:none;gap:8px;white-space:nowrap}
body.watch .pad,body.watch .bar{display:none!important}body.watch #spec{display:flex}
.conf{position:fixed;z-index:11;top:-20px;width:9px;height:15px;pointer-events:none;animation:cf 3s linear forwards}@keyframes cf{to{transform:translateY(110vh) rotate(700deg)}}@keyframes bl{50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){#sheet{transition:none}.conf{display:none}}`;document.head.append(css);
document.body.insertAdjacentHTML('beforeend',`<button id="gm" aria-label="Game menu">🎮</button><div id="sheet" role="dialog" aria-label="Game menu"><button class="x" id="sx" aria-label="Close menu">✕</button><h3>PARTY</h3><div id="party"><p id="solo">Join a friends room to chat, talk and watch.</p><div class="row"><button id="mic" hidden>🎤 Mute mic</button></div></div><h3>SETTINGS</h3><div class="row"><button id="vb"></button><button id="cd"></button></div></div>
<div id="spec"><button id="pv">◀</button><button id="nx">Next runner ▶</button><button id="st">✕ Stop</button></div>`);
q('party').prepend(q('soc'));
const x=document.createElement('button');x.className='x';x.textContent='✕';x.setAttribute('aria-label','Close chat');x.onclick=()=>q('chat').hidden=true;q('chat').prepend(x);
const sheet=v=>q('sheet').classList.toggle('open',v);
q('gm').onclick=e=>{sheet(!q('sheet').classList.contains('open'));e.target.blur()};q('sx').onclick=()=>sheet(false);
for(const id of['bc','bw','bt','br'])q(id).addEventListener('click',()=>sheet(false));
const label=()=>{q('vb').textContent='Vibration: '+(cfg.vib?'on':'off');q('cd').textContent='Countdown: '+(cfg.count?'on':'off')};
for(const [id,k] of [['vb','vib'],['cd','count']])q(id).onclick=()=>{cfg[k]=!cfg[k];try{localStorage.setItem('nope-ui',JSON.stringify(cfg))}catch(e){}label()};label();
q('mic').onclick=()=>{const on=SOC.mic();q('mic').textContent=on?'🎤 Mute mic':'🔇 Unmute mic'};
q('pv').onclick=()=>SOC.watch(-1);q('nx').onclick=()=>SOC.watch(1);
q('st').onclick=()=>{reset();state='title'};
const party=()=>{const a=Object.values(pals).filter(v=>v.name!=='best run'&&Date.now()-v.seen<5000);return a};
function confetti(){for(let i=0;i<60;i++){const c=document.createElement('i');c.className='conf';c.style.cssText=`left:${Math.random()*100}%;background:hsl(${i*41} 90% 60%);animation-delay:${Math.random()}s`;document.body.append(c);setTimeout(()=>c.remove(),4500)}}
let was=state,count=0,shown=3,hp=lives,mile=0;
const base=step;step=dt=>{
  if(state==='play'&&was==='title'&&cfg.count&&!links.length&&!paused){count=3;shown=4;mile=0}
  was=state;if(state==='play'||state==='over')window.MYD=dist;
  if(count>0&&state==='play'&&!paused){count-=dt;const n=Math.ceil(count);if(n<shown){shown=n;tease(n>0?String(n):'GO');beep(n>0?440:880,.15,'square',.5)}ttl=Math.max(ttl-dt,0.2);return}
  base(dt);
  if(lives<hp&&cfg.vib&&navigator.vibrate)navigator.vibrate(120);hp=lives;
  if(state==='play'&&(dist/250|0)>mile){mile=dist/250|0;tease(mile*250+' M. STILL ALIVE?')}
  if(was==='play'&&state==='watch'){confetti();SOC.send('🏆 I reached the summit!');tease('WINNER');setTimeout(()=>state==='watch'&&SOC.watch(1),1600)}
};
setInterval(()=>{const inRoom=q('soc').style.display==='flex';q('solo').hidden=inRoom;q('mic').hidden=!SOC.live();q('gm').classList.toggle('live',SOC.live());document.body.classList.toggle('watch',state==='watch');if(!inRoom)q('chat').hidden=true},300);
})();
