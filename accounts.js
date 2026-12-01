import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { cleanProfile, cleanRedeemed, redeemProfile } from './pass.js';
const derive=promisify(scrypt),DAY=86400000,TTL=30*DAY;
const hash=t=>createHash('sha256').update(t).digest('hex');
const cookieName='jj_session';
function json(res,status,body,headers={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});res.end(JSON.stringify(body));}
async function read(req){if(!String(req.headers['content-type']).startsWith('application/json'))throw Object.assign(new Error('JSON required.'),{status:415});let size=0;const chunks=[];for await(const c of req){size+=c.length;if(size>32768)throw Object.assign(new Error('Request too large.'),{status:413});chunks.push(c);}try{return JSON.parse(Buffer.concat(chunks).toString());}catch{throw Object.assign(new Error('Invalid request.'),{status:400});}}
export function createAccounts(){
 const file=resolve(process.env.JJ_ACCOUNT_DB||'data/accounts.sqlite');mkdirSync(dirname(file),{recursive:true,mode:0o700});const db=new DatabaseSync(file);db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS accounts (id INTEGER PRIMARY KEY, username TEXT NOT NULL, name_key TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, password_hash TEXT NOT NULL, profile TEXT NOT NULL, rev INTEGER NOT NULL DEFAULT 0); CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, expires INTEGER NOT NULL);');
 const rates=new Map();let inFlight=0;const dummySalt=randomBytes(16).toString('hex');
 const cookie=(token,req,clear=false)=>`${cookieName}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${clear?0:TTL/1000}${process.env.NODE_ENV==='production'||req.socket.encrypted?'; Secure':''}`;
 const getToken=req=>{const t=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='))?.slice(cookieName.length+1);return /^[a-f0-9]{64}$/.test(t||'')?t:null;};
 const getUser=req=>{const t=getToken(req);return t?db.prepare('SELECT a.* FROM accounts a JOIN sessions s ON a.id=s.account_id WHERE s.token_hash=? AND s.expires>?').get(hash(t),Date.now()):null;};
 const publicUser=u=>({username:u.username,profile:cleanProfile(JSON.parse(u.profile)),rev:u.rev});
 function session(u,req,res){const old=getToken(req);if(old)db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hash(old));db.prepare('DELETE FROM sessions WHERE expires<=?').run(Date.now());const t=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions VALUES (?,?,?)').run(hash(t),u.id,Date.now()+TTL);json(res,200,publicUser(u),{'Set-Cookie':cookie(t,req)});}
 function allowed(key,limit){const now=Date.now();if(rates.size>5000)for(const [k,v] of rates)if(v.until<=now)rates.delete(k);if(rates.size>10000&&!rates.has(key))return false;let r=rates.get(key);if(!r||r.until<=now)rates.set(key,r={count:0,until:now+10*60000});return ++r.count<=limit;}
 return async function(req,res,path){if(!path.startsWith('/api/account/'))return false;try{
 const action=path.slice('/api/account/'.length);if(req.headers['sec-fetch-site']==='cross-site'||(req.headers.origin&&!new Set([req.headers.host,process.env.RENDER_EXTERNAL_HOSTNAME,process.env.RENDER_EXTERNAL_URL?new URL(process.env.RENDER_EXTERNAL_URL).host:null].filter(Boolean)).has(new URL(req.headers.origin).host))){json(res,403,{error:'Cross-site request rejected.'});return true;}
 if(action==='session'&&req.method==='GET'){const u=getUser(req);json(res,200,u?publicUser(u):{username:null});return true;}
 if(req.method!=='POST'||req.headers['x-jj-request']!=='1'){json(res,405,{error:'Request not allowed.'});return true;}
 const body=await read(req);if(!body||typeof body!=='object'||Array.isArray(body)){json(res,400,{error:'Invalid request.'});return true;}
 if(action==='register'||action==='login'){
 const name=typeof body.username==='string'?body.username.trim():'';const key=name.toLowerCase(),password=body.password;
 if(!/^[a-zA-Z0-9_]{3,20}$/.test(name)||typeof password!=='string'||password.length<10||password.length>128){json(res,400,{error:'Use 3–20 letters, numbers or underscores and a password of 10–128 characters.'});return true;}
 const ip=req.socket.remoteAddress||'unknown';if(!allowed('ip:'+ip,60)||!allowed('name:'+key,12)||inFlight>=4){json(res,429,{error:'Too many attempts. Try again later.'});return true;}
 inFlight++;try{const u=db.prepare('SELECT * FROM accounts WHERE name_key=?').get(key);if(action==='register'){if(u){json(res,409,{error:'That username is unavailable.'});return true;}const salt=randomBytes(16).toString('hex'),pw=(await derive(password,salt,64)).toString('hex');let row;try{const result=db.prepare('INSERT INTO accounts(username,name_key,salt,password_hash,profile) VALUES (?,?,?,?,?)').run(name,key,salt,pw,JSON.stringify(cleanProfile(body.profile)));row=db.prepare('SELECT * FROM accounts WHERE id=?').get(result.lastInsertRowid);}catch(e){if(String(e.message).includes('UNIQUE')){json(res,409,{error:'That username is unavailable.'});return true;}throw e;}session(row,req,res);}else{const actual=await derive(password,u?.salt||dummySalt,64);if(!u||!timingSafeEqual(actual,Buffer.from(u.password_hash,'hex'))){json(res,401,{error:'Incorrect username or password.'});return true;}session(u,req,res);}}finally{inFlight--;}return true;
 }
 const u=getUser(req);if(!u){json(res,401,{error:'Please log in again.'});return true;}
 if(action==='save'){if(!Number.isInteger(body.rev)||!body.profile||typeof body.profile!=='object'){json(res,400,{error:'Invalid save.'});return true;}const old=cleanProfile(JSON.parse(u.profile));const p=cleanProfile({...body.profile,redeemedCodes:cleanRedeemed([...old.redeemedCodes,...cleanRedeemed(body.profile.redeemedCodes)])});const result=db.prepare('UPDATE accounts SET profile=?,rev=rev+1 WHERE id=? AND rev=?').run(JSON.stringify(p),u.id,body.rev);if(!result.changes){json(res,409,{error:'This account changed on another device. Reload before saving again.'});return true;}json(res,200,{rev:body.rev+1});return true;}
 if(action==='redeem'){if(body.rev!==u.rev){json(res,409,{error:'This account changed on another device. Reload before redeeming.'});return true;}let r;try{r=redeemProfile(JSON.parse(u.profile),body.code);}catch(e){json(res,400,{error:e.message});return true;}const changed=db.prepare('UPDATE accounts SET profile=?,rev=rev+1 WHERE id=? AND rev=?').run(JSON.stringify(r.profile),u.id,u.rev);if(!changed.changes){json(res,409,{error:'This account changed on another device. Reload before redeeming.'});return true;}json(res,200,{username:u.username,profile:r.profile,rev:u.rev+1,xp:r.xp});return true;}
 if(action==='logout'){db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hash(getToken(req)));json(res,200,{ok:true},{'Set-Cookie':cookie('',req,true)});return true;}
 json(res,404,{error:'Unknown account action.'});return true;
 }catch(e){if(!e.status)console.error('Account request failed:',e.code||e.name);if(!res.headersSent)json(res,e.status||500,{error:e.status?e.message:'Account service unavailable.'});return true;}};
}
