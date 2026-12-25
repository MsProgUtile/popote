import fs from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const origin='https://msprogutile.github.io',base=origin+'/popote/';
const events=new Map(),storage=new Map();let offline=false;
const key=value=>new URL(typeof value==='string'?value:value.url,base).href;
async function network(request){
  if(offline)throw Error('Offline');
  const url=new URL(key(request));assert.equal(url.origin,origin);assert.ok(url.pathname.startsWith('/popote/'));
  return new Response(await fs.readFile(new URL('../dist/'+url.pathname.slice(8),import.meta.url)));
}
const caches={keys:async()=>[...storage.keys()],delete:async name=>storage.delete(name),open:async name=>{
  if(!storage.has(name))storage.set(name,new Map());const entries=storage.get(name);
  return {match:async request=>entries.get(key(request))?.clone(),put:async(request,response)=>{entries.set(key(request),response.clone());},addAll:async requests=>{
    const responses=await Promise.all(requests.map(network));
    requests.forEach((request,i)=>entries.set(key(request),responses[i]));
  }};
}};
const context={caches,fetch:network,crypto:globalThis.crypto,Request:class extends Request{constructor(url,options){super(new URL(url,base),options)}},Response,URL,
  self:{location:new URL(base+'sw.js'),clients:{claim:async()=>{}},addEventListener:(name,handler)=>events.set(name,handler),skipWaiting:()=>{}}};
vm.runInNewContext(await fs.readFile(new URL('../dist/sw.js',import.meta.url),'utf8'),context);
await caches.open('popote-old');await caches.open('unrelated-app');
let pending;events.get('install')({waitUntil:p=>{pending=p}});await pending;
events.get('activate')({waitUntil:p=>{pending=p}});await pending;
assert.ok(!storage.has('popote-old'));assert.ok(storage.has('unrelated-app'));
offline=true;
const recipes=JSON.parse(await fs.readFile(new URL('../dist/seeds.json',import.meta.url),'utf8'));
for(const name of ['index.html','app.js','styles.css','seeds.json',...recipes.map(r=>r.photo)]){
  let response;events.get('fetch')({request:new Request(base+name),respondWith:p=>{response=p}});
  const result=await response;assert.ok(result.ok,name);assert.ok((await result.arrayBuffer()).byteLength>0,name);
}
console.log(`Offline verified: app shell, catalogue and all ${recipes.length} covers; unrelated caches preserved.`);

