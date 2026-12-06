const $=id=>document.getElementById(id);
async function api(p,method='GET',data){const r=await fetch('/api/v1/'+p,{method,headers:{'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});const d=await r.json();if(!r.ok)throw Error(d.error||'Request failed');return d}
function status(message){$('status').textContent=message}
function run(f){return async e=>{e?.preventDefault();try{await f(e)}catch(err){status(err.message)}}}
async function load(){const id=$('events').value;if(!id)return;$('id').value=id;$('data').value=JSON.stringify(await api('events/'+id),null,2)}
async function show(){const session=await api('session');$('login').hidden=true;$('register').hidden=true;$('login-tab').hidden=true;$('register-tab').hidden=true;$('editor').hidden=session.role!=='admin';$('user-home').hidden=session.role==='admin';status('Signed in as '+session.username+' ('+session.role+')');if(session.role==='admin'){$('events').replaceChildren(...(await api('events')).map(e=>new Option(e.name,e.id)));await load()}}
async function registrationStatus(){const s=await api('registration-status');$('setup-token-field').hidden=!s.firstAccountAvailable;$('setup-token-field').querySelector('input').required=s.firstAccountAvailable;$('register-description').textContent=s.firstAccountAvailable?'First account setup: provide the deployment setup token to become administrator.':'Create a standard account. Administrators manage event data.'}
function tab(which){$('login').hidden=which!=='login';$('register').hidden=which!=='register';$('login-tab').setAttribute('aria-pressed',String(which==='login'));$('register-tab').setAttribute('aria-pressed',String(which==='register'));status('')}
$('login-tab').onclick=()=>tab('login');$('register-tab').onclick=run(async()=>{await registrationStatus();tab('register')});
$('login').onsubmit=run(async()=>{await api('login','POST',Object.fromEntries(new FormData($('login'))));$('login').reset();await show()});
$('register').onsubmit=run(async()=>{const fields=Object.fromEntries(new FormData($('register')));if(fields.password!==fields.confirmPassword)throw Error('Passwords do not match');delete fields.confirmPassword;await api('register','POST',fields);$('register').reset();await show()});
$('events').onchange=run(load);
$('save').onclick=run(async()=>{await api('events/'+$('id').value,'PUT',JSON.parse($('data').value));await show();status('Event saved')});
async function logout(){await api('logout','POST');location.reload()}
$('logout').onclick=run(logout);$('user-logout').onclick=run(logout);
show().catch(()=>{});
