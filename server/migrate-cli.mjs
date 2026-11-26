import {resolve} from 'node:path';
import {openDatabase} from './db.mjs';
const path=process.argv[2]||process.env.AFRITRACK_DB;
if(!path)throw Error('Usage: node server/migrate-cli.mjs PATH.sqlite (or set AFRITRACK_DB)');
const db=openDatabase(resolve(path));
try{console.log(`Database schema version ${db.prepare('PRAGMA user_version').get().user_version}`);}finally{db.close();}
