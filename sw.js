// Garde le jeu sur le téléphone. Page et code : réseau d'abord ; voitures, images et sons : copie locale d'abord.
const F='horizon-fichiers',C='horizon-code';
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||q.headers.has('range')||!/^https?:$/.test(u.protocol))return;const own=u.origin===location.origin;if(own&&/(fichiers|version)\.json$/.test(u.pathname))return;
 if(own&&!/\/(cars|img|maps|snd|musique)\//.test(u.pathname))return e.respondWith((async()=>{const c=await caches.open(C);try{const r=await Promise.race([fetch(q,{cache:'no-cache'}),new Promise((_,n)=>setTimeout(n,6000))]);if(r.ok)c.put(q,r.clone());return r}catch{return await c.match(q,{ignoreSearch:true})||(q.mode==='navigate'&&await c.match('./'))||fetch(q)}})());
 if(own||/jsdelivr|fonts\.(googleapis|gstatic)/.test(u.host))e.respondWith((async()=>{const c=await caches.open(own?F:C),m=await c.match(own?u.href:q);if(m)return m;const r=await fetch(q);if(r.ok||r.type==='opaque')e.waitUntil(c.put(own?u.href:q,r.clone()).catch(()=>{}));return r})())});
