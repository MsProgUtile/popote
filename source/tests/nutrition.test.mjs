import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {ingredientEnergy,recipeEnergy,energyBadge,energySection} from '../src/nutrition.js';
import {validateRecipe} from '../src/core.js';
import {recipesXML} from '../src/archive.js';
const ingredient=(name,quantity,unit='g')=>({name,quantity:String(quantity),unit});
test('energy uses compatible mass, volume, fractions, spoons and edible egg portions',()=>{
  assert.equal(ingredientEnergy(ingredient('sucre',100)),400);
  assert.equal(ingredientEnergy(ingredient('sucre',.1,'kg')),400);
  assert.equal(ingredientEnergy(ingredient('huile d’olive',1,'c. à soupe')),124.2);
  assert.equal(ingredientEnergy(ingredient('œufs','1/2','')),36.25);
  assert.equal(ingredientEnergy(ingredient('fond de bœuf',10,'cl')),7);
  assert.equal(ingredientEnergy(ingredient('lait de coco',10,'cl')),190);
  assert.equal(ingredientEnergy(ingredient('gros pains au chocolat',1,'')),387);
  assert.equal(ingredientEnergy(ingredient('farine','selon besoin')),null);
  assert.equal(ingredientEnergy(ingredient('gâteau maison',100)),null);
});
test('changing portions scales total without changing calories per person or recipe data',()=>{
  const r={servings:4,ingredients:[ingredient('sucre',100),ingredient('farine',100)]},snapshot=structuredClone(r);
  assert.equal(recipeEnergy(r).perPerson,190);assert.equal(recipeEnergy(r).total,760);
  assert.equal(recipeEnergy(r,8).perPerson,190);assert.equal(recipeEnergy(r,8).total,1520);
  assert.deepEqual(r,snapshot);
});
test('unknown foods and unspecified quantities never silently become a complete total',()=>{
  const r={servings:2,ingredients:[ingredient('sucre',100),ingredient('<produit inconnu>',25)]};
  assert.deepEqual(recipeEnergy(r).missing,['<produit inconnu>']);
  assert.ok(energyBadge(r).includes('(partiel)'));assert.ok(energySection(r,2).includes('&lt;produit inconnu&gt;'));
  assert.equal(recipeEnergy({servings:2,ingredients:[ingredient('inconnu',25)]}).perPerson,null);
  assert.equal(recipeEnergy({servings:null,ingredients:[ingredient('sucre',25)]}).perPerson,null);
});
test('a provided per-person value overrides estimates and is preserved by XML exports',()=>{
  const r={id:'perso',title:'Test',servings:4,ingredients:[],steps:[],caloriesPerPerson:'425'};
  assert.equal(recipeEnergy(r,6).perPerson,425);assert.equal(recipeEnergy(r,6).total,2550);
  assert.ok(recipesXML([r]).includes('<caloriesPerPerson>425</caloriesPerPerson>'));
  for(const value of ['abc',-1,Infinity,100001])assert.throws(()=>validateRecipe({...r,caloriesPerPerson:value}));
  assert.equal(recipeEnergy({...r,caloriesPerPerson:'0'},2).total,0);
});
test('the 163 builtin recipes get finite estimates with omissions clearly identified',async()=>{
  const recipes=JSON.parse(await fs.readFile(new URL('../public/seeds.json',import.meta.url)));
  for(const r of recipes){const e=recipeEnergy(r);assert.ok(Number.isFinite(e.perPerson)&&e.perPerson>0,r.title);assert.ok(e.total>0);if(e.missing.length)assert.ok(energySection(r,r.servings).includes('Estimation partielle'));}
});

