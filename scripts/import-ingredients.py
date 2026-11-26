"""Extract a small, attributed pantry catalog from USDA SR Legacy ASCII archive."""
import csv, io, json, sys, zipfile
from pathlib import Path

z = zipfile.ZipFile(sys.argv[1])
def rows(name):
    return csv.reader(io.StringIO(z.read(name).decode('latin1')), delimiter='^', quotechar='~')
foods = {r[0]: r[2] for r in rows('FOOD_DES.txt')}
names = ['Rice, white, long-grain, regular, raw, enriched', 'Rice, white, long-grain, regular, enriched, cooked', 'Onions, raw', 'Tomatoes, red, ripe, raw, year round average', 'Oil, palm', 'Oil, sunflower, linoleic (less than 60%)', 'Plantains, yellow, raw', 'Cassava, raw', 'Spinach, raw', 'Egg, whole, raw, fresh', 'Egg, whole, cooked, hard-boiled', 'Peanuts, all types, raw', 'Garlic, raw', 'Ginger root, raw', 'Peppers, sweet, red, raw', "Tomato products, canned, paste, without salt added (Includes foods for USDA's Food Distribution Program)", 'Fish, tilapia, raw', 'Chicken, broilers or fryers, breast, skinless, boneless, meat only, with added solution, raw', 'Cowpeas, common (blackeyes, crowder, southern), mature seeds, cooked, boiled, without salt', 'Plantains, green, raw']
selected = {k: v for k, v in foods.items() if v in names}
missing = set(names) - set(selected.values())
if missing:
    print('Missing:', missing)
    for k,v in foods.items():
        if any(s in v.lower() for s in ['plantain','sunflower','chicken, broilers or fryers, breast, skinless']): print(k,v)
nutrients = {k: {} for k in selected}
keys = {'203':'protein','204':'fat','205':'carbs','208':'kcal','291':'fiber'}
for r in rows('NUT_DATA.txt'):
    if r[0] in nutrients and r[1] in keys: nutrients[r[0]][keys[r[1]]] = float(r[2])
out=[]
for k,name in selected.items():
    assert len(nutrients[k]) == 5, (name,nutrients[k])
    out.append(dict(id='usda-'+k,name=name,serving=100,region='My kitchen',country='Reference ingredient',source='USDA SR Legacy (2018), NDB '+k,sourceUrl='https://fdc.nal.usda.gov/',description='Reference ingredient. Match the preparation shown and weigh in grams. Values per 100 g.',tags=['ingredient'],image='',**nutrients[k]))
Path('app/src/ingredients.js').write_text('// USDA SR Legacy, April 2018. Public domain (CC0).\n// Source: https://catalog.data.gov/dataset/usda-national-nutrient-database-for-standard-reference-legacy-release\n// Reproduce: python scripts/import-ingredients.py SR-Leg_ASC.zip\nexport const INGREDIENTS = '+json.dumps(out,indent=2)+';\n',encoding='utf8')
print('Imported',len(out),'ingredients')
