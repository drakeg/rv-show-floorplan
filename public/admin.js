const $=id=>document.getElementById(id);
async function api(p,method='GET',data){const r=await fetch('/api/v1/'+p,{method,headers:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d}
function status(message){$('status').textContent=message}
function run(f){return async e=>{e?.preventDefault();try{await f(e)}catch(err){status(err.message)}}}
let dirty=false,loadedId='';
function markDirty(){dirty=true;$('draft-status').textContent='Unpublished changes';}
function setDraft(data){$('data').value=JSON.stringify(data,null,2);FloorplanBuilder.load(data,markDirty);}
async function load(){const id=$('events').value;if(!id)return;const data=await api('events/'+id);$('id').value=id;loadedId=id;setDraft(data);dirty=false;$('draft-status').textContent='Published version';}
FloorplanBuilder.init();
function discard(){return !dirty||confirm('Discard unpublished changes?');}
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
$('data').addEventListener('input',markDirty);
$('id').addEventListener('input',markDirty);
$('apply-json').onclick=run(()=>{const d=JSON.parse($('data').value);if(!d.event||!['halls','booths','exhibitors'].every(k=>Array.isArray(d[k])))throw Error('Invalid event dataset');setDraft(d);markDirty();});
$('new-event').onclick=run(()=>{if(!discard())return;$('events').selectedIndex=-1;loadedId='';$('id').value='';setDraft({event:{name:'New event',label:'',updated:new Date().toISOString().slice(0,10),color:'#155b53'},halls:[],booths:[],exhibitors:[]});markDirty();});
async function show(){const session=await api('session');$('login').hidden=true;$('register').hidden=true;$('login-tab').hidden=true;$('register-tab').hidden=true;$('editor').hidden=session.role!=='admin';$('user-home').hidden=session.role==='admin';status('Signed in as '+session.username+' ('+session.role+')');if(session.role==='admin'){$('events').replaceChildren(...(await api('events')).map(e=>new Option(e.name,e.id)));await load()}}
async function registrationStatus(){const s=await api('registration-status');$('register-description').textContent=s.firstAccountAvailable?'Create the first account to administer this installation.':'Create a standard account. Administrators manage event data.'}
function tab(which){$('login').hidden=which!=='login';$('register').hidden=which!=='register';$('login-tab').setAttribute('aria-pressed',String(which==='login'));$('register-tab').setAttribute('aria-pressed',String(which==='register'));status('')}
$('login-tab').onclick=()=>tab('login');$('register-tab').onclick=run(async()=>{await registrationStatus();tab('register')});
$('login').onsubmit=run(async()=>{await api('login','POST',Object.fromEntries(new FormData($('login'))));$('login').reset();await show()});
$('register').onsubmit=run(async()=>{const fields=Object.fromEntries(new FormData($('register')));if(fields.password!==fields.confirmPassword)throw Error('Passwords do not match');delete fields.confirmPassword;await api('register','POST',fields);$('register').reset();await show()});
$('events').onchange=run(async()=>{if(!discard()){$('events').value=loadedId;return;}await load();});
$('save').onclick=run(async()=>{const id=$('id').value.trim();if(!/^[a-z0-9-]+$/.test(id))throw Error('Use a valid event ID (lowercase letters, numbers and hyphens)');const data=JSON.parse($('data').value);if(!data.halls?.length)throw Error('Create at least one area before publishing');if(id!==loadedId&&Array.from($('events').options).some(o=>o.value===id)&&!confirm('Replace the existing event '+id+'?'))return;await api('events/'+id,'PUT',data);dirty=false;$('events').replaceChildren(...(await api('events')).map(e=>new Option(e.name,e.id)));$('events').value=id;await load();status('Event published');});
async function logout(){if(!discard())return;await api('logout','POST');location.reload()}
$('logout').onclick=run(logout);$('user-logout').onclick=run(logout);
show().catch(()=>{});
