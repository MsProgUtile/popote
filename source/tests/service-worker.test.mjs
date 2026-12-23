import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {createHash,webcrypto} from 'node:crypto';
const template=await fs.readFile(new URL('../src/sw-template.js',import.meta.url),'utf8');
const base='https://example.test/popote/';
const hash=body=>createHash('sha256').update(body).digest('hex');
function fixture({old={},network={},assets={...network},cacheName='next'}={}){
  const stores=new Map(),events=new Map(),requests=[],messages=[];let claimed=0;
  const key=request=>new URL(typeof request==='string'?request:request.url,base).href;
  function cache(name){
    if(!stores.has(name))stores.set(name,new Map());const rows=stores.get(name);
    return {match:async request=>rows.get(key(request))?.clone(),put:async(request,response)=>{rows.set(key(request),response.clone());}};
  }
  cache('popote-old');for(const [path,body]of Object.entries(old))stores.get('popote-old').set(key(path),new Response(body));
  cache('unrelated-app');
  const caches={open:async name=>cache(name),keys:async()=>[...stores.keys()],delete:async name=>stores.delete(name)};
  const source=template.replace('__CACHE_VERSION__',cacheName).replace('__ASSETS__',JSON.stringify(Object.entries(assets).map(([url,body])=>({url,hash:hash(body)}))));
  const context={caches,crypto:webcrypto,Request,Response,URL,Uint8Array,
    fetch:async request=>{const url=new URL(request.url);requests.push(url.pathname.slice('/popote/'.length));const body=network[url.pathname.slice('/popote/'.length)];if(body===undefined)throw Error('offline');return new Response(body);},
    self:{location:new URL(base+'sw.js'),clients:{matchAll:async()=>[{postMessage:message=>messages.push(message)}],claim:async()=>{claimed++;}},addEventListener:(name,handler)=>events.set(name,handler),skipWaiting:()=>{}}};
  vm.runInNewContext(source,context);
  async function event(name){let pending;events.get(name)({waitUntil:value=>{pending=value;}});return pending;}
  return {stores,requests,messages,event,cache,claimed:()=>claimed};
}
test('la mise à jour réutilise les photos identiques du cache 0.16.1 et ne télécharge que les changements',async()=>{
  const f=fixture({old:{'dish.jpg':'photo','app.js':'old'},network:{'app.js':'new','styles.css':'css'},assets:{'dish.jpg':'photo','app.js':'new','styles.css':'css'}});
  await f.event('install');assert.deepEqual(f.requests.sort(),['app.js','styles.css']);
  assert.equal(await (await f.cache('popote-next').match(base+'dish.jpg')).text(),'photo');
  assert.ok(f.stores.has('popote-old'));assert.equal(f.claimed(),0);
  assert.equal(f.messages.at(-1).completed,3);assert.equal(f.messages.at(-1).total,3);
  await f.event('activate');assert.ok(!f.stores.has('popote-old'));assert.ok(f.stores.has('unrelated-app'));assert.equal(f.claimed(),1);
});
test('une coupure réseau conserve la version hors connexion déjà installée',async()=>{
  const f=fixture({old:{'app.js':'old'},assets:{'app.js':'new'}});
  await assert.rejects(f.event('install'));
  assert.equal(await (await f.cache('popote-old').match(base+'app.js')).text(),'old');assert.equal(f.claimed(),0);
});
test('une réponse CDN périmée ou corrompue ne remplace jamais la version fonctionnelle',async()=>{
  const f=fixture({old:{'app.js':'old'},assets:{'app.js':'new'},network:{'app.js':'old'}});
  await assert.rejects(f.event('install'),/indisponible/);assert.equal(f.claimed(),0);
  assert.ok(f.stores.has('popote-old'));assert.equal(await f.cache('popote-next').match(base+'app.js'),undefined);
});
test('un téléchargement interrompu peut reprendre sans réseau pour les fichiers déjà vérifiés',async()=>{
  const f=fixture({assets:{'app.js':'new','dish.jpg':'photo'},network:{'app.js':'new'}});
  await assert.rejects(f.event('install'));await new Promise(resolve=>setImmediate(resolve));
  const resumed=fixture({old:{'app.js':'new'},assets:{'app.js':'new','dish.jpg':'photo'},network:{'dish.jpg':'photo'}});
  await resumed.event('install');assert.deepEqual(resumed.requests,['dish.jpg']);
});
