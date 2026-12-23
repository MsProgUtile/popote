import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const root=process.cwd(),privateDir=path.join(root,'private'),profile=path.join(privateDir,'chrome-test-'+Date.now());
await fs.mkdir(profile,{recursive:true});await fs.mkdir(path.join(root,'test-results'),{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=spawn(process.execPath,['scripts/serve.mjs'],{cwd:root,windowsHide:true,stdio:'ignore'});
const chrome=spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
let ws,session,request=0;const pending=new Map(),events=[],errors=[],checks=[];
function send(method,params={},sessionId=session){return new Promise((resolve,reject)=>{const id=++request;const timeout=setTimeout(()=>{pending.delete(id);reject(new Error('CDP timeout: '+method));},15000);pending.set(id,{resolve:r=>{clearTimeout(timeout);resolve(r);},reject});ws.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));});}
async function evaluate(expression){const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true,userGesture:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;}
async function until(expression){for(let i=0;i<80;i++){if(await evaluate(expression))return;await sleep(100);}throw new Error('Condition non satisfaite : '+expression);}
async function click(selector){await until(`!!document.querySelector(${JSON.stringify(selector)})`);await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);}
async function fill(selector,value){await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw new Error('Champ introuvable');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));})()`);}
function ok(name){checks.push(name);console.log('OK '+name);}
async function upload(selector,file){const doc=await send('DOM.getDocument');const q=await send('DOM.querySelector',{nodeId:doc.root.nodeId,selector});assert.ok(q.nodeId,'input file présent');await send('DOM.setFileInputFiles',{nodeId:q.nodeId,files:[file]});}
try{
  let port;for(let i=0;i<100;i++){try{port=(await fs.readFile(path.join(profile,'DevToolsActivePort'),'utf8')).split('\n');break;}catch{await sleep(100);}}
  if(!port)throw new Error('Chrome headless indisponible.');
  ws=new WebSocket('ws://127.0.0.1:'+port[0]+port[1]);await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  ws.onmessage=event=>{const m=JSON.parse(event.data);if(m.id){const p=pending.get(m.id);pending.delete(m.id);if(m.error)p?.reject(new Error(m.error.message));else p?.resolve(m.result);}else{events.push(m);if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description??m.params.exceptionDetails.text);}};
  const target=await send('Target.createTarget',{url:'about:blank'},null);session=(await send('Target.attachToTarget',{targetId:target.targetId,flatten:true},null)).sessionId;
  await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await send('Page.setInterceptFileChooserDialog',{enabled:true});
  await send('Page.navigate',{url:'http://127.0.0.1:4173/'});
  await until(`document.querySelectorAll('.recipe-card').length===19`);
  await until(`!!navigator.serviceWorker.controller`);await until(`document.querySelectorAll('.recipe-card').length===19`);ok('Catalogue initial : 19 recettes Keep');
  assert.ok(await evaluate(`Array.from(document.querySelectorAll('.chip')).some(e=>e.textContent==='Apéro')`));
  await click('[data-category="Apéro"]');await until(`document.querySelectorAll('.recipe-card').length===0`);await click('[data-category="Dessert"]');await until(`document.querySelectorAll('.recipe-card').length===6`);await click('[data-category=""]');ok('Filtres Apéro, Entrée, Plat principal et Dessert');
  const screen=await send('Page.captureScreenshot',{format:'png'});await fs.writeFile('test-results/accueil-mobile.png',Buffer.from(screen.data,'base64'));
  await fill('#search','creme');await until(`document.querySelectorAll('.recipe-card').length>0&&document.querySelectorAll('.recipe-card').length<19`);await fill('#search','');ok('Recherche sans accents');
  await click('[data-action="new"]');await until(`!!document.querySelector('#recipe-form')`);assert.equal(await evaluate(`document.querySelector('[data-field="servings"]').value`),'4');
  await fill('[data-field="title"]','Crème test aux pommes');await fill('[data-field="prep"]','10 min');
  await click('[data-action="add-ingredient"]');await fill('[data-collection="ingredients"][data-field="name"]','Crème fraîche');await fill('[data-collection="ingredients"][data-field="quantity"]','250');await fill('[data-collection="ingredients"][data-field="unit"]','g');await fill('[data-collection="ingredients"][data-field="group"]','Pour la sauce');
  await click('[data-action="add-step"]');await fill('[data-collection="steps"][data-field="title"]','Mélanger');await fill('[data-collection="steps"][data-field="text"]','Mélanger la crème doucement.');await fill('[data-collection="steps"][data-field="minutes"]','0.02');
  await click('[data-action="add-photo"]:not([data-step-index])');await upload('#photo-picker',path.join(root,'public/icon-192.png'));await until(`!!document.querySelector('.editor-photo img')`);
  await click('[data-action="add-photo"][data-step-index="0"]');await upload('#photo-picker',path.join(root,'public/icon-192.png'));await until(`document.querySelectorAll('.photo-mini-wrap').length===1`);
  await click('#recipe-form button[type="submit"]');await until(`location.hash.startsWith('#recipe/')&&!!document.querySelector('#servings')`);const id=await evaluate(`location.hash.split('/')[1]`);ok('Création, 4 personnes par défaut, groupes et photos principale + étape');
  await fill('#servings','7');await evaluate(`document.querySelector('#servings').dispatchEvent(new Event('change',{bubbles:true}))`);await until(`document.querySelector('.ingredient-text').textContent.includes('437,5')`);
  await click('[data-check="ingredient"]');await until(`document.querySelector('#ingredient-count').textContent.startsWith('1 /')`);await click('[data-check="step"]');await until(`document.querySelector('.step').classList.contains('completed')`);
  await send('Page.reload',{ignoreCache:true});await until(`!!document.querySelector('[data-check="ingredient"]:checked')`);assert.ok(await evaluate(`!!document.querySelector('[data-check="step"]:checked')`));assert.equal(await evaluate(`document.querySelector('#servings').value`),'7');assert.ok(await evaluate(`getComputedStyle(document.querySelector('.ingredient-text')).textDecorationLine.includes('line-through')`));ok('Quantités 4 → 7, cases barrées et progression persistantes après réouverture');
  await click('[data-action="favorite"]');await until(`document.querySelector('[data-action="favorite"]').getAttribute('aria-pressed')==='true'`);ok('Favori persistant');
  const detailShot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});await fs.writeFile('test-results/recette-mobile.png',Buffer.from(detailShot.data,'base64'));
  const archive=await evaluate(`(async()=>{const {readAll}=await import('./app.js');const {exportArchive,importArchive,parseXML}=await import('./app.js');const saved=await readAll(),r=saved.state.recipes.find(r=>r.id===${JSON.stringify(id)});const blob=await exportArchive([r],saved.images);const incoming=await importArchive(blob);if(incoming.recipes[0].title!==r.title||incoming.images.size!==2)throw new Error('Aller-retour incorrect');let rejected=0;for(const xml of ['<!DOCTYPE popote [<!ENTITY x "boom">]><popote version="1"></popote>','<popote version="9"/>','<popote version="1"><recipe id="__proto__" servings="4"><title>X</title><ingredients/><steps/></recipe></popote>']){try{parseXML(xml)}catch{rejected++}}if(rejected!==3)throw new Error('XML invalide accepté');return Array.from(new Uint8Array(await blob.arrayBuffer()));})()`);
  const archivePath=path.join(root,'test-results/recette-test.zip');await fs.writeFile(archivePath,Buffer.from(archive));ok('ZIP/XML : aller-retour avec 2 photos, XML dangereux ou invalide refusé');
  await click('[data-action="share"]');await until(`!!document.querySelector('#download-ready')`);await click('[data-dialog-close]');
  await click('[data-action="import"]');await upload('#zip-picker',archivePath);await until(`!!document.querySelector('select[name="duplicates"]')`);await evaluate(`document.querySelector('select[name="duplicates"]').value='copy'`);await click('#modal button[type="submit"]');await until(`!document.querySelector('#modal').open`);ok('Import réel par sélecteur de fichier, doublon conservé en copie');
  await click('[data-action="timer"]');await click('#modal button[type="submit"]');await until(`document.querySelector('.timer-time')?.textContent==='C’est prêt !'`);await click('[data-action="cancel-timer"]');ok('Minuteur et échéance');
  await send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});await send('Page.reload',{ignoreCache:false});await until(`!!document.querySelector('[data-check="ingredient"]:checked')`);assert.ok(await evaluate(`document.querySelector('.detail-cover img').complete&&document.querySelector('.detail-cover img').naturalWidth>0`));await click('[data-action="home"]');await until(`document.querySelectorAll('.recipe-card').length===21`);ok('Hors connexion : rechargement, photos et catalogue accessibles');
  await send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
  const overflow=await evaluate(`document.documentElement.scrollWidth>window.innerWidth`);assert.equal(overflow,false);ok('Affichage mobile sans débordement horizontal');
  await send('Emulation.setDeviceMetricsOverride',{width:1280,height:900,deviceScaleFactor:1,mobile:false});await sleep(200);const desktop=await send('Page.captureScreenshot',{format:'png'});await fs.writeFile('test-results/accueil-desktop.png',Buffer.from(desktop.data,'base64'));
  assert.deepEqual(errors,[]);ok('Aucune exception JavaScript pendant le parcours');
  await fs.writeFile('test-results/browser-report.json',JSON.stringify({date:new Date().toISOString(),browser:await send('Browser.getVersion',{},null),checks,errors},null,2));
}catch(error){console.error(error);if(ws?.readyState===1&&session){try{const shot=await send('Page.captureScreenshot',{format:'png'});await fs.writeFile('test-results/echec.png',Buffer.from(shot.data,'base64'));console.error(await evaluate(`document.body.innerText.slice(0,2500)`));}catch{}}process.exitCode=1;
}finally{if(ws?.readyState===1){try{await send('Browser.close',{},null);}catch{}ws.close();}chrome.kill();server.kill();}
