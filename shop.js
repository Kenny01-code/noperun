// Daily board, ghost button and skin shop for the Map Room
(()=>{
const day=new Date().toISOString().slice(0,10),$=i=>document.getElementById(i);
$('extra').innerHTML=`<div class="card"><h2>Daily challenge</h2><p>One track for everyone, new each day (resets at midnight UTC).</p><p><a class="btn blue" href="play.html?daily=1">Play today’s track</a> <a class="btn" href="play.html?ghost=1">Race my best run</a></p><ol id="daily"><li>Log in and go online to see today’s runners.</li></ol></div><div class="card"><h2>Skin shop</h2><p id="coins"></p><div class="heroes" id="skins"></div></div>`;
const K=[['Classic','',0],['Ruby','#ff4d6d',30],['Emerald','#10d98a',60],['Violet','#a855f7',100],['Gold','#ffb000',200],['Shadow','#33415c',350]];
const read=()=>{try{return JSON.parse(localStorage.getItem('nope-stats'))||{}}catch(e){return{}}};
function draw(){const s=read(),own=s.skins||[''],left=(s.coins||0)-(s.spent||0);$('coins').textContent=left+' coins to spend';
$('skins').replaceChildren(...K.map(([n,c,price])=>{const b=document.createElement('button'),has=own.includes(c);b.style.fontSize='15px';b.textContent=(c?'● ':'○ ')+n+(has?'':' · '+price);if(c)b.style.color=c;b.setAttribute('aria-pressed',(s.skin||'')===c);b.disabled=!has&&left<price;
b.onclick=()=>{const t=read();t.skins=t.skins||[''];if(!t.skins.includes(c)){t.skins.push(c);t.spent=(t.spent||0)+price}t.skin=c;try{localStorage.setItem('nope-stats',JSON.stringify(t))}catch(e){}draw()};return b}))}
draw();
FB.ready().then(({db})=>db.collection('daily').where('date','==',day).limit(200).onSnapshot(q=>{const r=q.docs.map(d=>d.data()).sort((a,b)=>b.best-a.best).slice(0,10);if(!r.length){$('daily').textContent='Nobody has run today. Go first.';return}$('daily').replaceChildren(...r.map(x=>{const l=document.createElement('li');l.textContent=x.name+' · '+x.best+' m';return l}))})).catch(()=>{});
})();
