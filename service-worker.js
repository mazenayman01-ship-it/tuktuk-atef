const CACHE='tuktuk-e6f0915d88';
const FILES=["index.html", "manifest.webmanifest", "vendor/three.min.js", "assets/song.mp3", "assets/voice1.mp3", "assets/voice2.mp3", "assets/voice3.mp3", "assets/voice4.mp3", "assets/voice5.mp3", "assets/voice6.mp3", "assets/voice7.mp3", "assets/voice8.mp3", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['./',...FILES].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('tuktuk-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;e.respondWith(serve(r))});
async function serve(r){
  const c=await caches.open(CACHE);
  let res=await c.match(r.url,{ignoreSearch:true,ignoreVary:true});
  if(!res&&r.mode==='navigate')res=await c.match('index.html',{ignoreVary:true});
  if(!res)return fetch(r);
  // Safari and Chrome ask for audio in byte ranges
  const m=/bytes=(\d*)-(\d*)/.exec(r.headers.get('range')||'');
  if(!m)return res;
  const b=await res.arrayBuffer(),n=b.byteLength;
  let start=m[1]?+m[1]:Math.max(0,n-+m[2]),end=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;
  if(start>=n||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
  return new Response(b.slice(start,end+1),{status:206,headers:{'Content-Type':res.headers.get('Content-Type')||'audio/mpeg','Content-Range':`bytes ${start}-${end}/${n}`,'Content-Length':end-start+1,'Accept-Ranges':'bytes'}});
}
