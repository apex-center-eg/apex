const V='apex-v234',FILES=['./','index.html','manifest.webmanifest','splash.jpg','icons/icon-192.png','icons/icon-512.png','fonts/cairo-arabic-var.woff2','fonts/cairo-latin-var.woff2','fonts/amiri-400-arabic.woff2','fonts/amiri-700-arabic.woff2','fonts/amiri-400-latin.woff2','fonts/amiri-700-latin.woff2','fonts/greatvibes-400.woff2','fonts/corm-latin-600.woff2','privacy.html','room.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='apex-sched').map(x=>caches.delete(x)))).then(()=>due().catch(()=>{})))});
/* v212: التنقل بيجيب من الشبكة ولو الشبكة اتأخرت بيرجع للكاش، والملفات الثابتة
   بتتحدث في الخلفية (stale-while-revalidate) بدل ما كل طلب يستنى الشبكة. */
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 const isNav=r.mode==='navigate';
 const isStatic=/\.(css|js|png|jpg|jpeg|webp|woff2?|txt|json|webmanifest)$/.test(new URL(r.url).pathname);
 if(isNav){
  e.respondWith((async()=>{
   try{
    const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),4000);
    const res=await fetch(r,{cache:'reload',signal:ctl.signal});clearTimeout(t);
    const c=res.clone();caches.open(V).then(x=>x.put(r,c)).catch(()=>{});return res;
   }catch(_){
    const m=await caches.match(r)||await caches.match('index.html');
    return m||Response.error();
   }
  })());
  return;
 }
 if(isStatic){
  e.respondWith((async()=>{
   const cached=await caches.match(r);
   const net=fetch(r).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c)).catch(()=>{})}return res}).catch(()=>null);
   return cached||(await net)||Response.error();
  })());
  return;
 }
 e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c)).catch(()=>{});return res}).catch(()=>caches.match(r).then(m=>m||Response.error())));
});
const SK='sched.json';
async function load(){try{const c=await caches.open('apex-sched'),r=await c.match(SK);return r?await r.json():{items:[],shown:{}}}catch(e){return{items:[],shown:{}}}}
async function save(o){const c=await caches.open('apex-sched');await c.put(SK,new Response(JSON.stringify(o)))}
/* v84: النافذة اتوسّعت. قبل كده كان لازم المتصفح يصحّى الـSW جوه نافذة ضيقة (من وقت التنبيه لـ10 دقايق من الحصة)
   وإلا التنبيه يضيع. دلوقتي أي تنبيه فات بيتقال بصيغة «فات/بدأت» لغاية exp، ومابيتكررش لنفس الحصة. */
async function due(){
 const o=await load(),now=Date.now();let ch=false;
 for(const it of o.items){
  if(o.shown[it.id])continue;
  const from=+it.from||0,at=+it.at||from,exp=+it.exp||(at+3*3600e3);
  if(now<from||now>=exp)continue;
  const late=now>=at;
  o.shown[it.id]=now;ch=true;
  const title=(late&&it.lateTitle)?it.lateTitle:it.title;
  const body=(late&&it.lateBody)?it.lateBody:it.body;
  try{await self.registration.showNotification(title,{body:body,tag:it.id,icon:'icons/icon-192.png',badge:'icons/icon-192.png',lang:'ar',dir:'rtl',data:{page:it.page||''}})}catch(e){}
 }
 for(const k in o.shown)if(now-o.shown[k]>3*864e5){delete o.shown[k];ch=true}
 if(ch)await save(o)}
self.addEventListener('message',e=>{if(e.data&&e.data.type==='sched'){e.waitUntil((async()=>{const o=await load();o.items=e.data.items||[];await save(o);await due().catch(()=>{})})())}});
self.addEventListener('sync',e=>{if(e.tag==='apex-check')e.waitUntil(due().catch(()=>{}))});
self.addEventListener('periodicsync',e=>{if(e.tag==='apex-check')e.waitUntil(due().catch(()=>{}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const pg=(e.notification.data||{}).page||'';e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c){if(pg)c.postMessage({type:'go',page:pg});return c.focus()}}return self.clients.openWindow(pg?'./?go='+pg:'./')}))});
