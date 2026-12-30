import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
const root = path.resolve('dist');
// Only delete this fixed, verified build folder, never a user-supplied path.
if (root !== path.join(process.cwd(), 'dist')) throw new Error('Build directory mismatch');
await fs.rm(root, { recursive:true, force:true }); await fs.mkdir(root, { recursive:true });
await fs.cp('public', root, { recursive:true });
// Flatten the modules for a deployment that can be uploaded as a handful of files.
// Source modules stay separate in the development project.
const {version}=JSON.parse(await fs.readFile('package.json','utf8'));
await fs.writeFile('src/version.js',`export const APP_VERSION=${JSON.stringify(version)};\n`);
const moduleOrder=['version','core','wine','nutrition','db','images','zip','shopping-categories','ingredient-names','shopping','shopping-assistant','export-filenames','fridge','archive','catalog','updates','sharing','checklist-export','layout','app'];
let bundle='// Popote — bundle généré depuis les modules sources.\n';
for(const name of moduleOrder){
  let code=await fs.readFile(`src/${name}.js`,'utf8');
  code=code.replace(/^import[^;]+;\s*/gm,'').replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|class)\b)/gm,'');
  if(name==='app')code=code.replace("const base=new URL('../',import.meta.url);","const base=new URL('./',import.meta.url);");
  bundle+=`\n// ----- ${name}.js -----\n`+code+'\n';
}
bundle+='\nexport { readAll, exportArchive, importArchive, parseXML };\n';
await fs.writeFile(path.join(root,'app.js'),bundle);
await fs.copyFile('src/styles.css',path.join(root,'styles.css'));
await fs.writeFile(path.join(root,'index.html'),(await fs.readFile('index.html','utf8')).replace('./src/app.js','./app.js'));
await fs.writeFile(path.join(root,'.nojekyll'),'');
async function walk(dir, prefix='') { let files=[]; for (const f of await fs.readdir(dir, {withFileTypes:true})) { const rel=prefix+f.name; if (f.isDirectory()) files.push(...await walk(path.join(dir,f.name),rel+'/')); else files.push(rel); } return files; }
const files = (await walk(root)).sort();
const template=await fs.readFile('src/sw-template.js','utf8');
const hash=createHash('sha256').update(template),assets=[];
for(const file of files){
  const bytes=await fs.readFile(path.join(root,file));hash.update(file).update(bytes);
  assets.push({url:'./'+file,hash:createHash('sha256').update(bytes).digest('hex')});
}
const cacheVersion=hash.digest('hex').slice(0,12);
const sw=template.replace('__CACHE_VERSION__',cacheVersion).replace('__ASSETS__',JSON.stringify(assets));
await fs.writeFile(path.join(root,'sw.js'),sw);
console.log(`Compilation ${version} (${cacheVersion}) : ${files.length+1} fichiers, cache différentiel hors connexion.`);


