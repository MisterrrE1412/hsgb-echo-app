// Cache kulit app sahaja (ikon & halaman ini). Data website sentiasa terus dari Google (tiada data pesakit disimpan).
const C='staff-v3', SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;   // jangan sentuh permintaan ke Google
  e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});

// ---- Notifikasi push (tanpa kandungan) → ambil tajuk ringkas dari website ----
const EXEC='https://script.google.com/macros/s/AKfycbxcafHu_W4ndepf52GX7sCzhf2whm8-TcLkmHjkm7h7TmABLud51s5mc5GGdwRW3bmV/exec';
async function subId(ep){const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ep));let b='';new Uint8Array(h).forEach(x=>b+=String.fromCharCode(x));return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'').slice(0,16);}
self.addEventListener('push',e=>{e.waitUntil((async()=>{
  let t={title:'HSgB Cardiac',body:'Ada mesej baru di Ward Board.'};
  try{const s=await self.registration.pushManager.getSubscription();if(s){const r=await fetch(EXEC+'?push=peek&id='+await subId(s.endpoint),{cache:'no-store'});const j=await r.json();if(j&&j.title)t=j;}}catch(_){}
  await self.registration.showNotification(t.title,{body:t.body,icon:'icon-192.png',badge:'icon-192.png',tag:'hsgb-chat',renotify:true,data:{view:t.view||''}});
})());});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{
  const cs=await clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of cs){if(c.url.indexOf(self.registration.scope)===0&&'focus' in c)return c.focus();}
  return clients.openWindow('./?src=pwa');
})());});
