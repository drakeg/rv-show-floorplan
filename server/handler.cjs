const validate=require('./validate.cjs');
const {Pool}=require('pg');
const {randomBytes,scryptSync,timingSafeEqual,createHash}=require('node:crypto');
const fs=require('node:fs'),path=require('node:path');
let pool,ready;
const hash=s=>createHash('sha256').update(s).digest('hex');
function db(){if(!process.env.DATABASE_URL)throw Error('Database not configured');return pool??=new Pool({connectionString:process.env.DATABASE_URL,max:3})}
async function init(){if(!ready)ready=(async()=>{const p=db();await p.query(`CREATE TABLE IF NOT EXISTS app_users(id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, username text UNIQUE NOT NULL, password_hash text NOT NULL);
CREATE TABLE IF NOT EXISTS app_sessions(token_hash text PRIMARY KEY,user_id bigint REFERENCES app_users(id) ON DELETE CASCADE,expires timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS event_data(id text PRIMARY KEY, payload jsonb NOT NULL);`);
const user=process.env.ADMIN_USERNAME,password=process.env.ADMIN_PASSWORD;if(user&&password&&password.length>=12){const salt=randomBytes(16).toString('hex');await p.query('INSERT INTO app_users(username,password_hash) VALUES($1,$2) ON CONFLICT DO NOTHING',[user,salt+':'+scryptSync(password,salt,64).toString('hex')])}
const root=path.join(process.cwd(),'public','data');for(const e of JSON.parse(fs.readFileSync(path.join(root,'events.json')))){const data=JSON.parse(fs.readFileSync(path.join(root,path.basename(e.dataset))));await p.query('INSERT INTO event_data VALUES($1,$2) ON CONFLICT DO NOTHING',[e.id,JSON.stringify(data)])}
})().catch(e=>{ready=null;throw e});return ready}
async function body(req){if(req.body&&typeof req.body==='object')return req.body;let s='';for await(const c of req){s+=c;if(s.length>2000000)throw Error('Payload too large')}return JSON.parse(s||'{}')}
function send(res,status,data){res.statusCode=status;res.setHeader('Content-Type','application/json');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))}
async function handler(req,res){try{await init();const p=db(),u=new URL(req.url,'http://localhost'),route=u.pathname.replace(/^\/api\/v1\/?/,'').replace(/\/$/,'');const method=req.method;
if(route==='login'&&method==='POST'){const b=await body(req);const r=await p.query('SELECT * FROM app_users WHERE username=$1',[String(b.username||'')]);const user=r.rows[0];const [salt,key]=(user?.password_hash||'0000000000000000:'+ '0'.repeat(128)).split(':');const valid=timingSafeEqual(Buffer.from(key,'hex'),scryptSync(String(b.password||'').slice(0,1024),salt,64));if(!user||!valid)return send(res,401,{error:'Invalid credentials'});const token=randomBytes(32).toString('hex');await p.query("INSERT INTO app_sessions VALUES($1,$2,now()+interval '8 hours')",[hash(token),user.id]);res.setHeader('Set-Cookie','rv_session='+token+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800'+(process.env.VERCEL?'; Secure':''));return send(res,200,{username:user.username})}
const token=(req.headers.cookie||'').match(/(?:^|; )rv_session=([a-f0-9]{64})/)?.[1];const auth=token&&(await p.query('SELECT user_id FROM app_sessions WHERE token_hash=$1 AND expires>now()',[hash(token)])).rows[0];
if(route==='logout'&&method==='POST'){if(token)await p.query('DELETE FROM app_sessions WHERE token_hash=$1',[hash(token)]);res.setHeader('Set-Cookie','rv_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');return send(res,200,{ok:true})}
if(route==='session')return send(res,auth?200:401,{authenticated:!!auth});
if(route==='events'&&method==='GET'){const r=await p.query("SELECT id,payload FROM event_data ORDER BY CASE WHEN id='demo' THEN 0 ELSE 1 END,id");return send(res,200,r.rows.map(e=>({id:e.id,name:e.payload.event.name,dataset:'/api/v1/events/'+e.id})))}
const m=route.match(/^events\/([a-z0-9-]+)(?:\/(exhibitors|areas|booths))?$/);
if(m&&method==='GET'){const r=await p.query('SELECT payload FROM event_data WHERE id=$1',[m[1]]);if(!r.rows.length)return send(res,404,{error:'Event not found'});const d=r.rows[0].payload;return send(res,200,m[2]?d[m[2]==='areas'?'halls':m[2]]:d)}
if(m&&!m[2]&&method==='PUT'){if(!auth)return send(res,401,{error:'Login required'});if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return send(res,403,{error:'Origin rejected'});const d=await body(req);const error=validate(d);if(error)return send(res,400,{error});await p.query('INSERT INTO event_data VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload',[m[1],JSON.stringify(d)]);return send(res,200,{ok:true})}
return send(res,404,{error:'Not found'})}catch(e){if(e instanceof SyntaxError)return send(res,400,{error:'Invalid JSON'});if(e.message==='Payload too large')return send(res,413,{error:e.message});console.error(e.message);return send(res,503,{error:'Service unavailable; check database configuration'})}}
module.exports=handler;
