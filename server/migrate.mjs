import {readFileSync} from 'node:fs';
const migrations=['001_initial.sql','002_account_email.sql','003_sync_receipts.sql'];
export function migrate(db){
 db.exec('BEGIN IMMEDIATE');
 try{
  const version=db.prepare('PRAGMA user_version').get().user_version;
  if(version>migrations.length)throw Error('Database schema is newer than this application. Restore a compatible release.');
  for(let i=version;i<migrations.length;i++){
   db.exec(readFileSync(new URL(`./migrations/${migrations[i]}`,import.meta.url),'utf8'));
   db.exec(`PRAGMA user_version=${i+1}`);
  }
  db.exec('COMMIT');
 }catch(error){db.exec('ROLLBACK');throw error;}
}
