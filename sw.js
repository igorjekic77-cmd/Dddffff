const CACHE='pt-viber-v6-netlify-assets-v1';
const DB='prodan-share-inbox-v1';
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{const names=await caches.keys();await Promise.all(names.filter(n=>n.startsWith('pt-viber-')&&n!==CACHE).map(n=>caches.delete(n)));await self.clients.claim();})())});
function dbOpen(){return new Promise((resolve,reject)=>{const request=indexedDB.open(DB,1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('shares'))request.result.createObjectStore('shares',{keyPath:'id'})};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
async function saveShare(pack){const db=await dbOpen();await new Promise((resolve,reject)=>{const tx=db.transaction('shares','readwrite');tx.objectStore('shares').put(pack);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close()}
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(url.pathname.includes('/api/')||url.pathname.startsWith('/.netlify/'))return; // never cache AI requests or their responses
 if(request.method==='POST'&&url.pathname.replace(/\/$/,'').endsWith('/share')){
  event.respondWith((async()=>{try{
    const form=await request.formData(),files=form.getAll('files').filter(f=>f&&typeof f.arrayBuffer==='function');
    const text=String(form.get('text')||'').trim(),title=String(form.get('title')||'').trim(),link=String(form.get('url')||'').trim();
    await saveShare({id:Date.now()+'-'+Math.random().toString(36).slice(2),text:text||link||title,files});
    return Response.redirect(self.registration.scope+'?share_received=1',303);
  }catch(err){return new Response('Dijeljenje nije uspjelo: '+err.message,{status:500,headers:{'Content-Type':'text/plain;charset=utf-8'}})}})());return;
 }
 if(request.method==='GET'&&url.origin===location.origin){event.respondWith(fetch(request).catch(()=>caches.match(request).then(r=>r||caches.match('./index.html'))))}
});