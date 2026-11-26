import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateMeal} from '../app/src/meal-builder.js';
import {INGREDIENTS} from '../app/src/ingredients.js';
const rice=INGREDIENTS.find(f=>f.name==='Rice, white, long-grain, regular, raw, enriched');
const onion=INGREDIENTS.find(f=>f.name==='Onions, raw');
test('ingredient totals, servings and cooked yield preserve energy',()=>{
  const items=[{food:rice,grams:200},{food:onion,grams:100}];
  const r=calculateMeal(items,4,800);
  assert.equal(r.total.kcal,rice.kcal*2+onion.kcal);
  assert.equal(r.perServing.kcal,r.total.kcal/4);
  assert.equal(r.per100g.kcal,r.total.kcal/8);
  assert.equal(r.serving,200);
  assert.equal(calculateMeal(items,2,400).total.kcal,r.total.kcal);
});
test('quantity edits and ingredient removals change the total',()=>{
  assert.equal(calculateMeal([{food:rice,grams:50}]).total.kcal,rice.kcal/2);
  assert.equal(calculateMeal([{food:onion,grams:100}]).total.kcal,onion.kcal);
});
test('invalid and unmatched ingredients never silently add zero calories',()=>{
  for(const items of [[],[{grams:100}],[{food:rice,grams:0}],[{food:rice,grams:NaN}],[{food:rice,grams:5001}],[{food:{...rice,kcal:undefined},grams:100}]])assert.throws(()=>calculateMeal(items));
  for(const servings of [0,-1,1.5,101,NaN])assert.throws(()=>calculateMeal([{food:rice,grams:100}],servings));
  for(const weight of [0,-1,NaN,100001])assert.throws(()=>calculateMeal([{food:rice,grams:100}],1,weight));
});
test('reference ingredients have unique identifiers, provenance and complete nutrients',()=>{
  assert.equal(new Set(INGREDIENTS.map(f=>f.id)).size,INGREDIENTS.length);
  assert.ok(INGREDIENTS.length>=20);
  for(const food of INGREDIENTS){assert.match(food.source,/USDA SR Legacy/);assert.match(food.id,/^usda-\d{5}$/);calculateMeal([{food,grams:100}]);}
});
