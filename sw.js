const RELEASE="2.1.150-50dda8a496a128d3", ASSETS={"HTML2CANVAS-LICENSE.txt": "86200ce4e92d9a22c41c8647a55f7a5fddff304ff89b4d36ecc699ed8c123d2c", "JSPDF-LICENSE.txt": "2d26bfab8a36d2250602c7a7597237e180c5cd3517acc108126e3cb399f483c8", "fonts/dancingscript-OFL.txt": "6f090277c00af96651ce6dbcc38ff1591047a3bffef486e80b6a32e8276a8201", "fonts/fonts.css": "f07cb8a7879e606dfa9517a44daa82edeb334108182db7c51e92ed563072d0db", "fonts/ibmplexmono-OFL.txt": "7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da", "fonts/ibmplexsans-OFL.txt": "7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da", "fonts/ibmplexserif-OFL.txt": "7e6b2818edbd8f6a01ae80641cc8f16a51080d08fb4e532be3a0b6f74adb07da", "fonts/sourceserif4-OFL.txt": "5f94c3fd3a23131a417ab5a0c8452de57e70c3cfb9f604d88241f7065ebf9fd9", "html2canvas.min.js": "e87e550794322e574a1fda0c1549a3c70dae5a93d9113417a429016838eab8cb", "icon-192.png": "a9bea29998f98eb122d6595980f9245a95616991ae029d3fe31310c5929ced6f", "icon-512.png": "2b8a8b3e65f2dc4247e9121858656bf22c10119d793f95e7fedc16233b486335", "index.html": "289693464937677164e87c7d04657f034a51063f5394dab1ed09163663edd0a6", "jspdf.umd.min.js": "98ccf17aa10c20bb1301762618fcc9b6ab3a4e7f26b6071d64d0b41154df3875", "manifest.webmanifest": "97a018dcc3811310de738891726772b191c827f4a82c37626a4956f901d8d86a", "pwa-update.js": "394fa04a78738e1dc5d8c15d6bfd21eed2506256d6d48d7fba3237764313db09", "version.json": "dfbcbf12a43a538cd0566ea788c46d6f9a498f3da4f639049ac45c076e26ddf5"};
const BASE=new URL('./',self.location.href), PREFIX='emeklilik:'+BASE.href+':', CACHE=PREFIX+RELEASE;
const url=p=>new URL(p,BASE).href;
const format=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try {for(const [p,hash] of Object.entries(ASSETS)){
  const r=await fetch(url(p),{cache:'reload',credentials:'same-origin',referrerPolicy:'no-referrer'});
  if(!r.ok||format(await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer()))!==hash)throw Error('Release integrity: '+p);
  await cache.put(url(p),r);
 }} catch(err){await caches.delete(CACHE);throw err;}
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('message',e=>{
 if(e.data?.type==='EMK_RELEASE'&&e.ports?.[0])e.ports[0].postMessage({release:RELEASE});
});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(!u.href.startsWith(BASE.href))return;
 const p=u.pathname.slice(BASE.pathname.length);
 if(r.method!=='GET'){e.respondWith(new Response('Blocked',{status:403}));return;}
 if(r.mode==='navigate'&&(p===''||p==='index.html')){
  e.respondWith(caches.open(CACHE).then(c=>c.match(url('index.html'))).then(r=>r||Response.error()));return;
 }
 if(Object.hasOwn(ASSETS,p)){
  e.respondWith(caches.open(CACHE).then(c=>c.match(url(p))).then(r=>r||Response.error()));return;
 }
 e.respondWith(new Response('Not found',{status:404}));
});