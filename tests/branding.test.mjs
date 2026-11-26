import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {welcomeMarkup} from '../app/src/welcome.js';
test('NUA public branding has no former wordmark or product name',()=>{
 const former=/afritrack|Afri\s*<span>\s*Track/i;
 assert.ok(welcomeMarkup(true).includes('<strong>NUA</strong>'));assert.equal(former.test(welcomeMarkup(true)),false);
 for(const path of ['index.html','manifest.webmanifest','package.json','sw.js','styles.css','assets/icon.svg'])assert.equal(former.test(readFileSync(new URL('../app/'+path,import.meta.url),'utf8')),false,path);
 const manifest=JSON.parse(readFileSync(new URL('../app/manifest.webmanifest',import.meta.url),'utf8'));assert.equal(manifest.short_name,'NUA');
 for(const path of readdirSync(new URL('../app/src/',import.meta.url)).filter(p=>p.endsWith('.js'))){
  // Private persisted identifiers remain compatible with existing diaries and pending saves.
  const text=readFileSync(new URL('../app/src/'+path,import.meta.url),'utf8').split('\n').filter(line=>!/^const (BASE_KEY|pendingKey|revKey|outboxKey)=?\s*/.test(line.trim())).join('\n');
  assert.equal(former.test(text),false,path);
 }
});
