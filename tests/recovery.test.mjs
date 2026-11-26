import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openDatabase,register,signIn,createSession,findSession,putBackup,getBackup} from '../server/db.mjs';
import {issueAccountToken,consumeAccountToken} from '../server/recovery.mjs';
import {makeServer} from '../server/server.mjs';
import {createMailer} from '../server/mail.mjs';
function fixture(){const dir=mkdtempSync(join(tmpdir(),'afritrack-recovery-'));return {path:join(dir,'test.sqlite'),cleanup:()=>rmSync(dir,{recursive:true,force:true})};}
test('single-use expiring reset tokens revoke sessions while preserving records; verification is purpose-bound',async t=>{
 const files=fixture();const db=openDatabase(files.path);t.after(()=>{db.close();files.cleanup();});
 const user=await register(db,'recovery@example.com','Original-password-123');
 const session=createSession(db,user.id);putBackup(db,user.id,{diary:[{name:'saved meal'}]},0);
 const first=issueAccountToken(db,user.email,'reset',1000);
 assert.notEqual(db.prepare('SELECT token_hash FROM account_tokens').get().token_hash,first.token);
 const reset=issueAccountToken(db,user.email,'reset',1001);
 await assert.rejects(consumeAccountToken(db,first.token,'reset','Replacement-password-123',1002),/invalid or expired/);
 await assert.rejects(consumeAccountToken(db,reset.token,'verify',null,1002),/invalid or expired/);
 await assert.rejects(consumeAccountToken(db,reset.token,'reset','short',1002),/between 12/);
 await consumeAccountToken(db,reset.token,'reset','Replacement-password-123',1002);
 assert.equal(findSession(db,session.token),null);
 assert.equal(getBackup(db,user.id).revision,1);
 assert.equal((await signIn(db,user.email,'Replacement-password-123')).id,user.id);
 await assert.rejects(signIn(db,user.email,'Original-password-123'),/Incorrect/);
 await assert.rejects(consumeAccountToken(db,reset.token,'reset','Another-password-123',1002),/invalid or expired/);
 const verify=issueAccountToken(db,user.email,'verify',1003);await consumeAccountToken(db,verify.token,'verify',null,1004);
 assert.equal(findSession(db,createSession(db,user.id).token).emailVerified,true);
 assert.equal((await signIn(db,user.email,'Replacement-password-123')).emailVerified,true);
 const expired=issueAccountToken(db,user.email,'reset',0);
 await assert.rejects(consumeAccountToken(db,expired.token,'reset','Another-password-123',1800000),/invalid or expired/);
 assert.equal(issueAccountToken(db,'missing@example.com','reset'),null);
});
test('account email API delivers configured links, hides account existence and rejects unconfigured service',async t=>{
 const files=fixture();const sent=[];const instance=makeServer({databasePath:files.path,publicOrigin:'https://afritrack.example',mailer:{enabled:true,send:async message=>sent.push(message)}});
 await new Promise(ok=>instance.server.listen(0,'127.0.0.1',ok));t.after(async()=>{await instance.close();files.cleanup();});const base=`http://127.0.0.1:${instance.server.address().port}`;
 async function request(path,body,cookie){const r=await fetch(base+path,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});return {status:r.status,body:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};}
 const account=await request('/api/auth/register',{email:'api@example.com',password:'Original-password-123'});
 const missing=await request('/api/auth/reset/request',{email:'missing@example.com'});
 const known=await request('/api/auth/reset/request',{email:'api@example.com'});assert.equal(known.status,202);assert.deepEqual(known.body,missing.body);assert.equal(sent.length,1);
 const token=new URL(sent[0].url).hash.split('=')[1];assert.equal(sent[0].purpose,'reset');assert.ok(!JSON.stringify(known.body).includes(token));
 assert.equal((await request('/api/auth/reset/confirm',{token,password:'Replacement-password-123'})).status,200);
 assert.equal((await request('/api/session',null,account.cookie)).body.user,null);
 const login=await request('/api/auth/login',{email:'api@example.com',password:'Replacement-password-123'});
 assert.equal((await request('/api/auth/email/request',{},login.cookie)).status,202);
 const verification=new URL(sent[1].url).hash.split('=')[1];
 assert.equal((await request('/api/auth/email/confirm',{token:verification})).status,200);
 assert.equal((await request('/api/session',null,login.cookie)).body.user.emailVerified,true);
 assert.equal((await request('/api/auth/email/confirm',{token:verification})).status,400);
});
test('mail adapter refuses absent configuration and uses real provider request with a timeout',async()=>{
 const disabled=createMailer({apiKey:'',from:''});assert.equal(disabled.enabled,false);await assert.rejects(disabled.send({}),/not configured/);
 let captured;const mailer=createMailer({apiKey:'test-key',from:'AfriTrack <test@example.com>',fetchImpl:async(url,options)=>{captured={url,options};return {ok:true};}});
 await mailer.send({email:'person@example.com',url:'https://app.example/#reset=token',purpose:'reset'});
 assert.equal(captured.url,'https://api.resend.com/emails');assert.equal(captured.options.headers.Authorization,'Bearer test-key');assert.ok(captured.options.signal);assert.ok(JSON.parse(captured.options.body).text.includes('#reset=token'));
 const failure=createMailer({apiKey:'test',from:'test@example.com',fetchImpl:async()=>({ok:false})});await assert.rejects(failure.send({}),/temporarily unavailable/);
});
test('recovery capability is honestly unavailable without mail configuration',async t=>{
 const files=fixture();const instance=makeServer({databasePath:files.path,mailer:{enabled:false}});await new Promise(ok=>instance.server.listen(0,'127.0.0.1',ok));t.after(async()=>{await instance.close();files.cleanup();});
 const base=`http://127.0.0.1:${instance.server.address().port}`;assert.equal((await fetch(base+'/api/session').then(r=>r.json())).accountEmailEnabled,false);
 assert.equal((await fetch(base+'/api/auth/reset/request',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).status,503);
});
