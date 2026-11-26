# Ingredient meals and appearance

Create food and Build recipe now open the ingredient meal builder. Type or select a reference ingredient, enter grams, and add it. Ingredient weights, removals, servings and optional finished weight update the total immediately. Save the meal and find it under Explore → My foods to log a portion.

The starter catalog contains 20 pantry references extracted from USDA National Nutrient Database for Standard Reference, Legacy Release (April 2018). Values are per 100 g and retain the USDA NDB identifier and original preparation description. The source is public domain (CC0): https://catalog.data.gov/dataset/usda-national-nutrient-database-for-standard-reference-legacy-release . Reproduce it with `scripts/import-ingredients.py` and the ASCII archive linked there. No API key or runtime network lookup is required.

Reference values are estimates, not a validation of a specific recipe or regional ingredient. Users must match raw/cooked preparation and ingredient weights. Missing ingredients can be entered from a food label; this preserves the current meal draft. The existing prepared-dish demo catalog remains illustrative.

Nutrition totals are summed without intermediate rounding. Finished cooked weight changes nutrient density without changing total energy. The saved serving weight is cooked weight divided by servings, or summed ingredient weight divided by servings when no finished weight is entered. Saved meals contain independent ingredient snapshots. Micronutrients are unknown for these new meals unless separately supplied; no micronutrient values are fabricated.

The appearance button switches light/dark mode and stores `nua.theme` on this device, separately from account and health records. The initial appearance follows the device setting when no explicit preference has been saved.
