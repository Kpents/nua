import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {openDatabase,register,putBackup,getBackup} from '../server/db.mjs';
import {migrate} from '../server/migrate.mjs';
test('sync receipts replay identical saves, reject changed payloads and stay account-isolated across restart',async t=>{
 const dir=mkdtempSync(join(tmpdir(),'afritrack-receipt-')),path=join(dir,'test.sqlite');let db=openDatabase(path);t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
 const a=await register(db,'a@example.com','Password-for-test-A'),b=await register(db,'b@example.com','Password-for-test-B');const state={version:1,goals:{kcal:2000},diary:[],customFoods:[]},id='request-1234567890';
 assert.deepEqual(putBackup(db,a.id,state,0,id),{revision:1});assert.deepEqual(putBackup(db,a.id,state,0,id),{revision:1});assert.equal(getBackup(db,a.id).revision,1);
 assert.throws(()=>putBackup(db,a.id,{...state,diary:[{name:'different'}]},0,id),/reused/);assert.deepEqual(putBackup(db,b.id,state,0,id),{revision:1});
 db.close();db=openDatabase(path);assert.deepEqual(putBackup(db,a.id,state,0,id),{revision:1});
 putBackup(db,a.id,{...state,goals:{kcal:2100}},1,'another-request-123');assert.deepEqual(putBackup(db,a.id,state,0,id),{revision:1});assert.equal(getBackup(db,a.id).revision,2);
 assert.equal(putBackup(db,a.id,state,0,'stale-request-1234').conflict,true);
 for(let revision=2;revision<104;revision++)putBackup(db,a.id,state,revision,'request-'+String(revision).padStart(16,'0'));
 assert.equal(db.prepare('SELECT count(*) AS n FROM sync_receipts WHERE user_id=?').get(a.id).n,100);assert.equal(putBackup(db,a.id,state,0,id).conflict,true);
 db.prepare('DELETE FROM users WHERE id=?').run(a.id);assert.equal(db.prepare('SELECT count(*) AS n FROM sync_receipts WHERE user_id=?').get(a.id).n,0);
});
test('actual version-1 database upgrades without losing saved users or diary snapshots',t=>{
 const dir=mkdtempSync(join(tmpdir(),'afritrack-migrate-')),path=join(dir,'legacy.sqlite');let db=new DatabaseSync(path);t.after(()=>{db.close();rmSync(dir,{recursive:true,force:true});});
 db.exec(readFileSync(new URL('../server/migrations/001_initial.sql',import.meta.url),'utf8'));db.exec('PRAGMA user_version=1');
 db.prepare('INSERT INTO users VALUES(?,?,?,?,?)').run('legacy','legacy@example.com','hash','salt',1);db.prepare('INSERT INTO backups VALUES(?,?,?,?)').run('legacy',4,'{"diary":[]}',1);db.close();
 db=openDatabase(path);assert.equal(db.prepare('PRAGMA user_version').get().user_version,3);assert.equal(getBackup(db,'legacy').revision,4);assert.equal(db.prepare('SELECT count(*) AS n FROM account_tokens').get().n,0);db.close();
 db=openDatabase(path);assert.equal(getBackup(db,'legacy').revision,4);
});
test('migration failure rolls back every pending schema change',()=>{
 const db=new DatabaseSync(':memory:');try{const exec=db.exec.bind(db);const wrapper={prepare:db.prepare.bind(db),exec(sql){if(sql.includes('CREATE TABLE IF NOT EXISTS sync_receipts'))throw Error('injected migration failure');return exec(sql);}};
 assert.throws(()=>migrate(wrapper),/injected/);assert.equal(db.prepare('PRAGMA user_version').get().user_version,0);assert.equal(db.prepare("SELECT count(*) AS n FROM sqlite_master WHERE type='table'").get().n,0);
 }finally{db.close();}
});
