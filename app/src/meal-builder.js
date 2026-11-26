export const NUTRIENT_KEYS=['kcal','protein','carbs','fat','fiber'];
export function calculateMeal(items,servings=1,yieldGrams){
  if(!Number.isInteger(Number(servings))||servings<1||servings>100)throw new Error('Choose 1–100 servings.');
  if(!items.length)throw new Error('Add at least one ingredient.');
  const total=Object.fromEntries(NUTRIENT_KEYS.map(k=>[k,0]));
  let weight=0;
  for(const {food,grams} of items){
    if(!food||!Number.isFinite(Number(grams))||grams<=0||grams>5000)throw new Error('Each ingredient needs a weight between 0 and 5,000 g.');
    weight+=Number(grams);
    for(const key of NUTRIENT_KEYS){if(!Number.isFinite(food[key])||food[key]<0)throw new Error('This ingredient needs complete nutrition values.');total[key]+=food[key]*grams/100;}
  }
  const cooked=yieldGrams===''||yieldGrams===undefined?weight:Number(yieldGrams);
  if(!Number.isFinite(cooked)||cooked<=0||cooked>100000)throw new Error('Enter a valid finished meal weight.');
  if(cooked/servings>5000||cooked/servings<0.1)throw new Error('Adjust servings so each portion weighs between 0.1 and 5,000 g.');
  return {total,perServing:Object.fromEntries(NUTRIENT_KEYS.map(k=>[k,total[k]/servings])),per100g:Object.fromEntries(NUTRIENT_KEYS.map(k=>[k,total[k]*100/cooked])),serving:cooked/servings,weight:cooked};
}
