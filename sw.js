// 还款页离线：页面先问网上有没有新版，4 秒没回应就用上次存的。存的是加密后的页面
const C='repay-app',F=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),b=new URL('./',self.location).pathname;if(r.method!=='GET'||u.origin!==self.location.origin)return;
const page=r.mode==='navigate'&&(u.pathname===b||u.pathname===b+'index.html'),k=page?'./':F.slice(1).find(f=>u.pathname===b+f);if(!k)return;
e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(k);
const net=fetch(page?new Request('./',{cache:'no-cache'}):r).then(async x=>{if(x.ok){await c.put(k,x.clone());return x}if(old)return old;return x});
if(!old)return net;e.waitUntil(net.catch(()=>{}));
return Promise.race([net.catch(()=>old),new Promise(f=>setTimeout(()=>f(old),4000))])})())});
