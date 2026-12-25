import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { shoppingChecklistHtml, recipeChecklistHtml } from '../src/checklist-export.js';
import { buildShoppingList } from '../src/shopping.js';

const recipe = {id:'r',title:'Raclette <familiale>',category:'Plat principal',servings:4,prep:'15 min',notes:'Note\n sur deux lignes',ingredients:[
  {id:'a',name:'jambon de poulet',quantity:'120',unit:'g',detail:'certifié\n halal'},
  {id:'b',name:'pomme de terre',quantity:'1',unit:'kg',detail:'à chair ferme'},
  {id:'c',name:'eau',quantity:'1',unit:'l'}
],steps:[{id:'s',title:'Préparer',text:'Laver les pommes de terre.\nLes cuire.'}]};

test('shopping HTML has real checked inputs, scaled grouped quantities and flowing details',()=>{
  const shopping={selections:[{id:'r',servings:8}],checked:[]};
  const items=buildShoppingList([recipe],shopping);
  shopping.checked=[items.find(i=>i.name.includes('jambon')).key];
  const original=structuredClone(shopping),html=shoppingChecklistHtml([recipe],shopping);
  assert.match(html,/<html lang="fr">/);
  assert.match(html,/<meta name="viewport"/);
  assert.match(html,/<span class="amount">240 g<\/span> jambon de poulet <span class="detail">— certifié halal<\/span>/);
  assert.match(html,/<input type="checkbox" checked>/);
  assert.match(html,/<span class="amount">2 kg<\/span> pomme de terre/);
  assert.doesNotMatch(html,/<pre\b|<br\b|<input[^>]*type="hidden"|src="https?:/i);
  assert.doesNotMatch(html,/1 l eau/);
  assert.match(html,/input:checked\+\.item-text\{color:#99a29c;text-decoration:line-through/);
  assert.deepEqual(shopping,original);
});

test('recipe HTML preserves all content, portions and current ingredient/step checks',()=>{
  const html=recipeChecklistHtml(recipe,8,{ingredients:['a'],steps:['s']});
  assert.equal((html.match(/<input type="checkbox" checked>/g)||[]).length,2);
  assert.match(html,/240 g jambon de poulet/);
  assert.match(html,/8 personne\(s\)/);
  assert.match(html,/Laver les pommes de terre\. Les cuire\./);
  assert.match(html,/Note sur deux lignes/);
  assert.match(html,/Raclette &lt;familiale&gt;/);
});

test('recipe and shopping data cannot inject markup or close the fixed script',()=>{
  const malicious={...recipe,title:'</title><script>attack()</script>',notes:'<img src=x onerror=attack()>',ingredients:[{id:'x',name:'<script>attack()</script>',quantity:'1',unit:'g',detail:'</span><iframe src="https://example.com">'}]};
  for(const html of [recipeChecklistHtml(malicious),shoppingChecklistHtml([malicious],{selections:[{id:'r',servings:4}],checked:[]})]){
    assert.equal((html.match(/<script>/g)||[]).length,1);
    assert.equal((html.match(/<\/script>/g)||[]).length,1);
    assert.doesNotMatch(html,/<img|<iframe|<script>attack/);
    assert.match(html,/default-src 'none'/);
  }
});

test('long lists are complete and empty lists remain usable',()=>{
  const many={...recipe,ingredients:Array.from({length:350},(_,i)=>({id:String(i),name:'produit '+String(i).padStart(3,'0'),quantity:'1',unit:'g'}))};
  const html=shoppingChecklistHtml([many],{selections:[{id:'r',servings:4}],checked:[]});
  assert.equal((html.match(/<input type="checkbox"/g)||[]).length,350);
  assert.match(html,/produit 349/);
  assert.match(shoppingChecklistHtml([],{}),/Aucun élément/);
});

test('standalone save serializes live check state instead of the original attributes',()=>{
  const html=shoppingChecklistHtml([recipe],{selections:[{id:'r',servings:4}],checked:[]});
  const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const handlers={},states=[false,true],attributes=[false,false],inputs=states.map((checked,index)=>({checked,addEventListener:(name,callback)=>{handlers['input'+index+name]=callback;}}));
  let downloaded,revoked,appended=false,clicked=false;
  const elements={
    'file-actions':{hidden:true},
    'check-status':{textContent:''},
    'save-copy':{addEventListener:(name,callback)=>{handlers.save=callback;}},
    'share-copy':{hidden:true,addEventListener:(name,callback)=>{handlers.share=callback;}}
  };
  const document={
    querySelectorAll:()=>inputs,
    getElementById:id=>elements[id],
    documentElement:{cloneNode:()=>({querySelectorAll:()=>attributes.map((_,i)=>({setAttribute:()=>{attributes[i]=true;},removeAttribute:()=>{attributes[i]=false;}})),get outerHTML(){return '<html>'+attributes.map(checked=>'<input type="checkbox"'+(checked?' checked':'')+'>').join('')+'</html>';}})},
    body:{dataset:{filename:'popote-courses-cochees.html'},append:()=>{appended=true;}},
    createElement:()=>({click(){clicked=true;},remove(){}})
  };
  const context={document,navigator:{},File,URL:{createObjectURL:file=>{downloaded=file;return 'blob:test';},revokeObjectURL:url=>{revoked=url;}},setTimeout:callback=>callback()};
  vm.runInNewContext(script,context);
  assert.equal(elements['file-actions'].hidden,false);
  assert.equal(elements['share-copy'].hidden,true);
  assert.equal(elements['check-status'].textContent,'1 / 2 éléments cochés');
  handlers.save();
  assert.equal(downloaded.name,'popote-courses-cochees.html');
  assert.equal(downloaded.type,'text/html');
  assert.deepEqual(attributes,[false,true]);
  assert.equal(appended&&clicked,true);
  assert.equal(revoked,'blob:test');
  inputs[0].checked=true;inputs[1].checked=false;
  handlers.input0change();handlers.save();
  assert.deepEqual(attributes,[true,false]);
  assert.equal(elements['check-status'].textContent.includes('Copie préparée'),true);
});
