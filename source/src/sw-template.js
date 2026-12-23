const CACHE='popote-__CACHE_VERSION__';
const ASSETS=__ASSETS__;
const FILES=ASSETS.map(asset=>asset.url);
async function sameAsset(response,hash){
  if(!response?.ok)return false;
  const digest=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer());
  return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('')===hash;
}
async function progress(completed){
  try{
    const clients=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of clients)client.postMessage({type:'POPOTE_UPDATE_PROGRESS',completed,total:ASSETS.length});
  }catch{/* Updating must not depend on an open page. */}
}
async function prepareCache(){
  const cache=await caches.open(CACHE);
  const oldNames=(await caches.keys()).filter(name=>name.startsWith('popote-')&&name!==CACHE);
  const sources=[cache,...await Promise.all(oldNames.reverse().map(name=>caches.open(name)))];
  let cursor=0,completed=0;await progress(0);
  async function copy(asset){
    const request=new Request(new URL(asset.url,self.location).href);
    let response;
    for(const source of sources){
      const candidate=await source.match(request);
      if(await sameAsset(candidate,asset.hash)){response=candidate;break;}
    }
    if(!response){
      const url=new URL(request.url);url.searchParams.set('v',asset.hash.slice(0,12));
      response=await fetch(new Request(url,{cache:'no-store'}));
      if(!await sameAsset(response,asset.hash))throw new Error('Ressource de mise à jour indisponible : '+asset.url);
    }
    await cache.put(request,response);completed++;
    if(completed%10===0||completed===ASSETS.length)await progress(completed);
  }
  // Limit simultaneous downloads and memory use on phones.
  await Promise.all(Array.from({length:Math.min(6,ASSETS.length)},async()=>{
    while(cursor<ASSETS.length)await copy(ASSETS[cursor++]);
  }));
}
self.addEventListener('install',event=>event.waitUntil(prepareCache()));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('popote-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data==='SKIP_WAITING')self.skipWaiting();});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request).then(cached=>cached||fetch(event.request).catch(()=>event.request.mode==='navigate'?cache.match(new URL('./index.html',self.location).href):Response.error()))));
});
