const V='apex-v75',FILES=['./','index.html','manifest.webmanifest','splash.jpg','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='apex-sched').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r,r.mode==='navigate'?{cache:'reload'}:undefined).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c)).catch(()=>{});return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
const SK='sched.json';
async function load(){try{const c=await caches.open('apex-sched'),r=await c.match(SK);return r?await r.json():{items:[],shown:{}}}catch(e){return{items:[],shown:{}}}}
async function save(o){const c=await caches.open('apex-sched');await c.put(SK,new Response(JSON.stringify(o)))}
async function due(){const o=await load(),now=Date.now();let ch=false;
 for(const it of o.items){if(now>=it.from&&now<it.at&&!o.shown[it.id]){o.shown[it.id]=now;ch=true;await self.registration.showNotification(it.title,{body:it.body,tag:it.id,icon:'icons/notif-icon-192.png',badge:'icons/badge-72.png',lang:'ar',dir:'rtl',data:{page:it.page||''}})}}
 for(const k in o.shown)if(now-o.shown[k]>3*864e5){delete o.shown[k];ch=true}
 if(ch)await save(o)}
self.addEventListener('message',e=>{if(e.data&&e.data.type==='sched'){e.waitUntil((async()=>{const o=await load();o.items=e.data.items||[];await save(o)})())}});
self.addEventListener('periodicsync',e=>{if(e.tag==='apex-check')e.waitUntil(due())});
self.addEventListener('notificationclick',e=>{e.notification.close();const pg=(e.notification.data||{}).page||'';e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{for(const c of l){if('focus' in c){if(pg)c.postMessage({type:'go',page:pg});return c.focus()}}return self.clients.openWindow(pg?'./?go='+pg:'./')}))});

/* v12: تنبيهات السيرفر (دفع فارغ، نص عام بدون أي بيانات) */
self.addEventListener('push',e=>{let tx='\u0639\u0646\u062F\u0643 \u062A\u0646\u0628\u064A\u0647 \u062C\u062F\u064A\u062F \u2014 \u0627\u0641\u062A\u062D \u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062C',tg='apex-push',tt='Ms.Samar';
try{const j=e.data&&e.data.json();if(j&&Array.isArray(j.m)&&j.m[0]){tx=String(j.m[0]).slice(0,160);tg='apex-ask'}}catch(x){}
var nm=/^([^:]{1,40}):\s*([\s\S]+)$/.exec(tx),body=nm?nm[2]:tx;if(nm)tt=nm[1];
var P='\u0627\u0644\u0637\u0627\u0644\u0628 ';
var g=/^\u{1F4DD}\s*\u062F\u0631\u062C\u0629\s*(.+):\s*([0-9.]+)\s*\/\s*([0-9.]+)$/u.exec(body);
if(g){tt=tt+' - '+g[1];body='\u062C\u0627\u0628 '+g[2]+' \u0645\u0646 '+g[3]}
else if(/^\u23F0/.test(body)&&body.indexOf('\u0627\u062A\u0623\u062E\u0631')>=0){body=P+'\u062D\u0636\u0631 \u2705'}
else if(/^\u2705/.test(body)){body=P+'\u062D\u0636\u0631 \u2705'}
else if(/^\u274C/.test(body)){body=P+'\u063A\u0627\u0628 \u274C'}
else if(/^\u{1F4D8}/u.test(body)){body=P+'\u0633\u0644\u0651\u0645 \u0627\u0644\u0648\u0627\u062C\u0628 \u2705'}
else if(/^\u{1F4DD}/u.test(body)){body=P+'\u0633\u0644\u0651\u0645 \u0627\u0644\u0648\u0627\u062C\u0628 \u0646\u0627\u0642\u0635 \u26A0\uFE0F'}
else if(/^\u26A0/.test(body)){body=P+'\u0645\u0627 \u0633\u0644\u0651\u0645\u0634 \u0627\u0644\u0648\u0627\u062C\u0628 \u274C'}
e.waitUntil(self.registration.showNotification(tt,{body:body,tag:tg,icon:'icons/notif-icon-192.png',badge:'icons/badge-72.png',lang:'ar',dir:'rtl',data:{page:''}}))});
