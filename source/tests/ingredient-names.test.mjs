import test from 'node:test';
import assert from 'node:assert/strict';
import {ingredientName,ingredientKey} from '../src/ingredient-names.js';
import {buildShoppingList,reconcileShopping} from '../src/shopping.js';
import {fridgeKey,cleanFridge,fridgeCatalog} from '../src/fridge.js';
const ingredient=(name,quantity=100,unit='g')=>({id:name,name,quantity:String(quantity),unit,detail:''});
const recipe=(id,ingredients)=>({id,title:id,servings:4,ingredients,steps:[]});
const selection=(...rs)=>({selections:rs.map(r=>({id:r.id,servings:4})),checked:[]});
const oldKey=(name,total,family='mass')=>JSON.stringify([JSON.stringify([name,family,'numeric']),total]);
test('regroupe les noms et adjectifs usuels au singulier sans abîmer les mots invariables',()=>{
 for(const [a,b] of [['Aubergines','aubergine'],['cre\u0300mes','crème'],['crèmes fraîches épaisses','crème fraîche épaisse'],['bouillons de légumes','bouillon de légume'],['échalotes','échalote'],['brocolis','brocoli'],['choux-fleurs','chou-fleur'],['crevettes crues décortiquées','crevette crue décortiquée'],['haricots rouges cuits','haricot rouge cuit'],['olives vertes dénoyautées','olive verte dénoyautée'],['tomates cerises','tomate cerise'],['pamplemousses roses','pamplemousse rose'],['œufs battus','œuf battu'],['Saucisses fumées','saucisse fumée']]){
  assert.equal(ingredientName(a),b);assert.equal(ingredientKey(a),ingredientKey(b));assert.equal(fridgeKey(a),fridgeKey(b));
 }
 for(const word of ['riz','maïs','radis','pois','noix','jus','anis','cassis'])assert.equal(ingredientName(word),word);
 assert.equal(ingredientName('champignons de Paris'),'champignon de paris');
 for(const [a,b] of [['crevettes crues','crevettes cuites'],['oignons rouges','oignon'],['tomates cerises','tomates'],['lait de coco','lait'],['crème épaisse','crème liquide']])assert.notEqual(ingredientKey(a),ingredientKey(b));
});
test('regroupement effectif des courses, des unités et des cases de frigo déjà enregistrées',()=>{
 const a=recipe('a',[ingredient('aubergines',200),ingredient('crevettes cuites décortiquées',200)]),b=recipe('b',[ingredient('aubergine',.3,'kg'),ingredient('crevette cuite décortiquée',300)]);
 const rs=[a,b],list=buildShoppingList(rs,selection(...rs));assert.equal(list.length,2);assert.ok(list.every(i=>i.quantity==='500'&&i.unit==='g'));
 assert.equal(list.find(i=>i.name==='aubergine').sources.length,2);
 const pantry=cleanFridge({checked:['aubergines','aubergine','crevettes cuites décortiquées']});
 assert.deepEqual(pantry.checked,['aubergine','crevette cuite decortiquee']);assert.equal(fridgeCatalog(rs).length,2);
});
test('conserve les achats cochés après changement de nom si le besoin total reste identique',()=>{
 const rs=[recipe('a',[ingredient('aubergine',200)]),recipe('b',[ingredient('aubergines',300)])];
 const value=selection(...rs);value.checked=[oldKey('aubergine',200),oldKey('aubergines',300)];
 const snapshot=structuredClone(value),next=reconcileShopping(value,rs);
 assert.equal(next.checked.length,1);assert.deepEqual(value,snapshot);assert.deepEqual(reconcileShopping(next,rs),next);
 value.checked=[oldKey('aubergine',200)];assert.equal(reconcileShopping(value,rs).checked.length,0);
 value.checked=[oldKey('aubergine',200),oldKey('aubergine',200)];assert.equal(reconcileShopping(value,rs).checked.length,0);
 value.checked=[oldKey('aubergines',500)];assert.equal(reconcileShopping(value,rs).checked.length,1);
 const garlic=[recipe('ail',[ingredient('ail',2,'gousses')])],units=selection(...garlic);units.checked=[oldKey('ail',2,'unit:gousses')];assert.equal(reconcileShopping(units,garlic).checked.length,1);
 value.checked=['JSON invalide','[null,null]',oldKey('aubergine',999)];assert.equal(reconcileShopping(value,rs).checked.length,0);
});
