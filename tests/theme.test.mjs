import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const script=readFileSync(new URL('../app/src/theme-init.js',import.meta.url),'utf8');
function theme(preference,systemDark,blocked=false){
  const root={dataset:{},style:{}};
  vm.runInNewContext(script,{document:{documentElement:root},localStorage:{getItem(){if(blocked)throw Error('Blocked');return preference;}},matchMedia:()=>({matches:systemDark})});
  return root;
}
test('saved theme overrides system preference after reload',()=>{
  assert.equal(theme('dark',false).dataset.theme,'dark');
  assert.equal(theme('light',true).dataset.theme,'light');
  assert.equal(theme('dark',false).style.colorScheme,'dark');
});
test('first visit follows device theme and survives unavailable storage',()=>{
  assert.equal(theme(null,true).dataset.theme,'dark');
  assert.equal(theme(null,false).dataset.theme,'light');
  assert.equal(theme(null,true,true).dataset.theme,'dark');
});
