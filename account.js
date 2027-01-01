// Keeps each account's records separate and shows only what the database holds
(()=>{if(!window.FB)return;
const get=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
FB.ready().then(({auth,db})=>auth.onAuthStateChanged(async u=>{
  const id=u?u.uid:'guest',prev=get('nope-owner','guest');
  let server=null;
  if(u)try{const d=await db.collection('scores').doc(id).get({source:'server'});server=d.exists?d.data().best:0}catch(e){}
  const before=get('nope-endless','0');
  if(id!==prev){
    put('acct:'+prev,JSON.stringify({b:before,s:get('nope-stats','{}')}));
    let a={b:'0',s:'{}'};try{a=JSON.parse(get('acct:'+id))||a}catch(e){}
    put('nope-endless',a.b);put('nope-stats',a.s);put('nope-owner',id);
  }
  if(server!==null)put('nope-endless',String(server));
  if(id!==prev||get('nope-endless','0')!==before)location.reload();
})).catch(()=>{});
})();
