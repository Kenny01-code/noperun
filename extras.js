// Daily challenge, ghost racing and skins
(()=>{
const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},S=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const st=J('nope-stats',{});if(st.skin){PICK=st.skin;window.SKIN=st.skin}
const day=new Date().toISOString().slice(0,10),daily=Q.get('daily'),ghost=Q.get('ghost')?J('nope-ghost',null):null;
if(daily){seed=+day.replaceAll('-','');MAP=+day.slice(-2)%8;GOAL=0;reset()}
if(ghost){seed=ghost.seed;MAP=ghost.map;GOAL=0;reset()}
let rec=[],clockG=0,tick=0,was='title';
const base=step;step=dt=>{base(dt);if(paused)return;
 if(state==='play'){if(was!=='play'&&was!=='paused'){rec=[];clockG=0;tick=0}clockG+=dt;tick+=dt;if(tick>=.1&&rec.length<6000){tick-=.1;rec.push([Math.round(p.x),Math.round(p.y),dist|0])}
  if(ghost){const f=ghost.pts[Math.min(ghost.pts.length-1,clockG*10|0)];if(f)pals.ghost={name:'best run',h:+J('nope-hero',0),col:'#ffffff',x:f[0],y:f[1],d:f[2],hue:0,seen:Date.now()}}}
 else if(was==='play')end();was=state};
async function end(){const d=dist|0,old=J('nope-ghost',null);if(!links.length&&rec.length>20&&(!old||d>old.d||old.seed!==seed))S('nope-ghost',{seed,map:MAP,d,pts:rec});
 if(!daily)return;try{const{auth,db}=await FB.ready(),u=auth.currentUser;if(!u)return;const r=db.collection('daily').doc(day+'_'+u.uid),o=await r.get();if(!o.exists||o.data().best<d)await r.set({date:day,uid:u.uid,name:(u.displayName||'Runner').slice(0,12),best:d})}catch(e){}}
})();
