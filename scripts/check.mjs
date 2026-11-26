import {readdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
let checked=0;
async function check(directory){
 for(const entry of await readdir(directory,{withFileTypes:true})){
  const path=new URL(entry.name+(entry.isDirectory()?'/':''),directory);
  if(entry.isDirectory())await check(path);
  else if(/\.(mjs|js)$/.test(entry.name)){
   const result=spawnSync(process.execPath,['--check',fileURLToPath(path)],{encoding:'utf8'});
   if(result.error)throw result.error;
   if(result.status!==0)throw Error(result.stderr||`Syntax check failed: ${fileURLToPath(path)}`);
   checked++;
  }
 }
}
for(const path of ['../app/src/','../server/','../scripts/','../tests/'])await check(new URL(path,import.meta.url));
console.log(`Syntax checks passed for ${checked} JavaScript files.`);
