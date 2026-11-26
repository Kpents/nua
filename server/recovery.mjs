import {randomBytes,createHash} from 'node:crypto';
import {normalizeEmail,passwordHash} from './db.mjs';
const hash=value=>createHash('sha256').update(value).digest('hex');
const invalid=()=>Object.assign(Error('This link is invalid or expired. Request a new one.'),{status:400});
export function issueAccountToken(db,email,purpose,now=Date.now()){
 if(!['reset','verify'].includes(purpose))throw Error('Unsupported token purpose');
 const user=db.prepare('SELECT id,email FROM users WHERE email=?').get(normalizeEmail(email));
 if(!user)return null;
 const token=randomBytes(32).toString('base64url');
 db.exec('BEGIN IMMEDIATE');
 try{db.prepare('DELETE FROM account_tokens WHERE (user_id=? AND purpose=?) OR expires_at<=?').run(user.id,purpose,now);
 db.prepare('INSERT INTO account_tokens VALUES(?,?,?,?)').run(hash(token),user.id,purpose,now+30*60*1000);db.exec('COMMIT');}
 catch(e){db.exec('ROLLBACK');throw e;}
 return {token,email:user.email};
}
export function revokeAccountToken(db,token){db.prepare('DELETE FROM account_tokens WHERE token_hash=?').run(hash(token));}
export async function consumeAccountToken(db,token,purpose,password,now=()=>Date.now()){
 if(typeof token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(token))throw invalid();
 if(purpose==='reset'&&(typeof password!=='string'||password.length<12||password.length>128))throw Object.assign(Error('Use a password between 12 and 128 characters.'),{status:400});
 // Compute the expensive hash before opening the transaction; recheck the token inside it.
 const next=purpose==='reset'?await passwordHash(password):null;
 db.exec('BEGIN IMMEDIATE');
 try{
  const stamp=typeof now==='function'?now():now;
  const entry=db.prepare('SELECT user_id FROM account_tokens WHERE token_hash=? AND purpose=? AND expires_at>?').get(hash(token),purpose,stamp);
  if(!entry)throw invalid();
  if(purpose==='reset'){
   db.prepare('UPDATE users SET password_hash=?,password_salt=? WHERE id=?').run(next.hash,next.salt,entry.user_id);
   db.prepare('DELETE FROM sessions WHERE user_id=?').run(entry.user_id);
  }else if(purpose==='verify')db.prepare('INSERT INTO verified_emails VALUES(?,?) ON CONFLICT(user_id) DO NOTHING').run(entry.user_id,stamp);
  else throw invalid();
  db.prepare('DELETE FROM account_tokens WHERE user_id=? AND purpose=?').run(entry.user_id,purpose);
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
}
