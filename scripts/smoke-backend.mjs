import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
const base=new URL(process.argv[2]||'http://127.0.0.1:4173');
if(base.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(base.hostname))throw Error('Use HTTPS for a remote smoke test.');
let cookie='';
async function request(path,{method='GET',body,authenticated=false}={}){
 const response=await fetch(new URL(path,base),{method,signal:AbortSignal.timeout(15000),headers:{Origin:base.origin,...(body?{'Content-Type':'application/json'}:{}),...(authenticated?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});
 const token=response.headers.get('set-cookie');if(token)cookie=token.split(';')[0];
 const data=await response.json();assert.ok(response.ok,`${path}: HTTP ${response.status}`);return data;
}
assert.equal((await request('/api/health')).ok,true);
const html=await fetch(new URL('/',base));assert.equal(html.status,200);assert.ok((await html.text()).includes('AfriTrack'));
const config=await fetch(new URL('/src/deployment.js',base));assert.equal(config.status,200);assert.ok((await config.text()).includes('STATIC_PREVIEW = false'));
if(process.argv.includes('--account')){
 const email=`afritrack-smoke-${randomBytes(8).toString('hex')}@example.invalid`,password=randomBytes(24).toString('base64url');let created=false;
 try{
  await request('/api/auth/register',{method:'POST',body:{email,password}});created=true;
  assert.equal((await request('/api/session',{authenticated:true})).user.email,email);
  const state={version:1,goals:{kcal:2000},diary:[],customFoods:[]};
  assert.equal((await request('/api/state',{method:'PUT',authenticated:true,body:{revision:0,state}})).revision,1);
  assert.deepEqual((await request('/api/state',{authenticated:true})).state,state);
  await request('/api/auth/logout',{method:'POST',authenticated:true});
  await request('/api/auth/login',{method:'POST',body:{email,password}});
  assert.equal((await request('/api/state',{authenticated:true})).revision,1);
 }finally{if(created)await request('/api/account',{method:'DELETE',authenticated:true,body:{password}});}
}
console.log('Backend smoke checks passed'+(process.argv.includes('--account')?' (disposable test account removed).':'.'));
