import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';
const root=path.resolve('dist');
const server=createServer(async(req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  const bytes=await readFile(file);
  const ext=path.extname(file);
  res.writeHead(200,{'Content-Type':({'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'})[ext]||'application/octet-stream','Cache-Control':'no-store'});res.end(bytes);
 }catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch();
const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
const page=await context.newPage(),errors=[];
page.on('pageerror',error=>errors.push(error.message));
try{
 await page.goto(url+'#recipe/famille-gigot-sept-heures');
 await page.getByRole('heading',{name:'Accord mets et vin',exact:true}).waitFor();
 assert.match(await page.locator('.wine-pairing .prose').innerText(),/Rhône/);
 await page.getByRole('button',{name:'Modifier',exact:true}).click();
 const custom='Mon accord : Chinon léger & fruité.';
 await page.locator('textarea[data-field="winePairing"]').fill(custom);
 await page.locator('#recipe-form').getByRole('button',{name:'Enregistrer',exact:true}).click();
 await page.locator('.wine-pairing .prose').waitFor();
 assert.equal(await page.locator('.wine-pairing .prose').innerText(),custom);
 await page.reload();
 await page.locator('.wine-pairing .prose').waitFor();
 assert.equal(await page.locator('.wine-pairing .prose').innerText(),custom);
 const roundtrip=await page.evaluate(async()=>{
  const api=await import('./app.js'),saved=await api.readAll();
  const recipe=saved.state.recipes.find(r=>r.id==='famille-gigot-sept-heures');
  const zip=await api.exportArchive([recipe],saved.images);
  const restored=await api.importArchive(zip);
  const old=api.parseXML('<popote version="1"><recipe id="old" servings="4"><title>Ancienne recette</title><ingredients></ingredients><steps></steps></recipe></popote>');
  return {wine:restored.recipes[0].winePairing,oldWine:old[0].winePairing,count:saved.state.recipes.length};
 });
 assert.equal(roundtrip.wine,custom);assert.equal(roundtrip.oldWine,'');assert.equal(roundtrip.count,166);
 await page.getByRole('button',{name:'Partager la recette',exact:true}).click();
 const link=page.locator('#download-recipe-html');await link.waitFor();
 const pending=page.waitForEvent('download');await link.click();
 const download=await pending,html=await readFile(await download.path(),'utf8');
 assert.match(download.suggestedFilename(),/^recette-gigot/);
 assert.ok(html.includes('Accord mets et vin'));assert.ok(html.includes('Chinon léger &amp; fruité.'));
 await page.keyboard.press('Escape');
 await page.waitForFunction(()=>navigator.serviceWorker.controller);
 await context.setOffline(true);await page.reload();
 await page.locator('.wine-pairing .prose').waitFor();
 assert.equal(await page.locator('.wine-pairing .prose').innerText(),custom);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);
 console.log('PASS navigateur : accord éditable et persistant, export HTML complet, ZIP/XML aller-retour, ancien XML compatible, fonctionnement hors connexion et affichage mobile.');
}finally{await browser.close();server.close();}
