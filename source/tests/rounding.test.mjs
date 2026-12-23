import test from 'node:test';
import assert from 'node:assert/strict';
import {cookingQuantity,ingredientLine,quantity} from '../src/core.js';
const i=(quantity,unit,name)=>({quantity:String(quantity),unit,name});
test('les cuillères deviennent des mesures de cuisine lisibles',()=>{
  assert.equal(cookingQuantity(i(1.6,'c. à soupe','huile'),4,5),'2');
  assert.equal(cookingQuantity(i(1.6,'c. à soupe','huile'),1,1.001),'1½');
  assert.equal(cookingQuantity(i(1,'c. à soupe','ras el-hanout'),4,5),'1½');
  assert.equal(cookingQuantity(i(.5,'c. à café','cumin'),4,5),'½');
  assert.equal(cookingQuantity(i(2,'c. à soupe','huile'),4,5),'2½');
  assert.equal(cookingQuantity(i(.5,'c. à café','cumin'),4,4),'½');
});
test('les légumes et les pièces prennent des nombres pratiques',()=>{
  for(const [quantity,name,expected] of [[3,'carottes','4'],[2,'courgettes','3'],[1,'aubergine','1'],[2,'navets','3'],[1,'oignon','1'],[.5,'bouquet de coriandre','½']])assert.equal(cookingQuantity(i(quantity,'',name),4,5),expected);
});

test('les quantités de référence en pièces sont arrondies aussi, les poids restent des poids',()=>{
  assert.equal(cookingQuantity(i(1.65,'','carottes'),4,4),'2');
  assert.equal(cookingQuantity(i(0.33,'pièce','courgette'),4,4),'1');
  assert.equal(cookingQuantity(i(165,'g','carottes'),4,4),'165');
});
test('poids et volumes de la capture : 310 g, 440 g, 44 cl et 1,9 l',()=>{
  assert.equal(cookingQuantity(i(250,'g','pois chiches'),4,5),'310');
  assert.equal(cookingQuantity(i(350,'g','semoule'),4,5),'440');
  assert.equal(cookingQuantity(i(35,'cl','eau chaude'),4,5),'44');
  assert.equal(cookingQuantity(i(1.5,'l','eau'),4,5),'1,9');
  assert.equal(cookingQuantity(i(350,'g','bœuf'),4,5),'440');
});
test('la pâtisserie conserve les demi-œufs et la précision des petites masses',()=>{
  assert.equal(cookingQuantity(i(2,'','œufs'),4,5,'Dessert'),'2½');
  assert.equal(cookingQuantity(i(2,'g','gélatine'),4,5,'Dessert'),'2,5');
  assert.equal(cookingQuantity(i(75,'g','œufs battus'),4,5,'Dessert'),'94');
  assert.equal(cookingQuantity(i(.01,'g','gélatine'),4,1,'Dessert'),'0,0025');
});
test('les références originales et les quantités textuelles restent intactes',()=>{
  const ingredient=i(250,'g','pois chiches');assert.equal(ingredientLine(ingredient,4,5),'310 g pois chiches');assert.equal(ingredient.quantity,'250');assert.equal(quantity('250',4,5),'312,5');assert.equal(cookingQuantity(i(95,'g','riz'),4,4),'95');assert.equal(cookingQuantity(i('selon le goût','','sel'),4,5),'selon le goût');assert.equal(cookingQuantity(i('1 à 2','c. à soupe','huile'),4,5),'1½ à 2½');
});
