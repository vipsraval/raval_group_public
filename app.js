'use strict';
(() => {
const $ = id=>document.getElementById(id);
const auth = new RavalAuth('vipsraval/raval_group_private','raval-group.v1.read-credential');
let data=null, pending=null, epoch=0;
const text=(tag,value,cls)=>{const n=document.createElement(tag);n.textContent=value??'';if(cls)n.className=cls;return n};
const a=(label,url,cls)=>{const n=text('a',label,cls);n.href=url;return n};
const item=(title,description,eyebrow)=>{const n=document.createElement('article');if(eyebrow)n.append(text('p',eyebrow,'eyebrow'));n.append(text('h3',title),text('p',description));return n};
const nav=(label,route)=>a(label,'#'+route);
const icons={book:'CH',code:'GH',wallet:'RF',mail:'M',briefcase:'UT',bank:'₹',news:'DB',social:'f'};
document.querySelectorAll('.year').forEach(n=>n.textContent=new Date().getFullYear());
function validate(d) {
 if(!d||d.schemaVersion!==1||!Array.isArray(d.links)||!Array.isArray(d.companies)||!Array.isArray(d.quotes)||!Array.isArray(d.announcements)||!Array.isArray(d.roadmap))throw Object.assign(new Error('Dashboard data has an unsupported format.'),{kind:'data'});
 if(d.companies.some(c=>typeof c.id!=='string'||!/^[-a-z0-9]+$/.test(c.id)||!Array.isArray(c.focus))) throw Object.assign(new Error('Company data is invalid.'),{kind:'data'});
 return d;
}
function safeLink(raw){try{const u=new URL(raw);if(u.username||u.password)return null;if(u.protocol==='https:'||(u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)))return u.href}catch{}return null}
function buildChrome(){
 $('company-nav').replaceChildren(nav('Home','home'),...data.companies.map(c=>nav(c.short,'company/'+c.id)),nav('About us','about'));
 $('quick-links').replaceChildren();
 for(const group of data.links){const section=text('section','','link-group');section.append(text('h3',group.group));for(const link of group.items||[]){const url=safeLink(link.url);if(!url)continue;const el=a('',url,'quick-link');el.target='_blank';el.rel='noopener noreferrer';el.append(text('span',icons[link.icon]||'↗','link-icon'),text('span',link.name),text('span','↗','out'));if(link.local)el.title='Available only where the local server is running';else if(link.description)el.title=link.description;section.append(el)}$('quick-links').append(section)}
 $('footer-links').replaceChildren(nav('About us','about'),nav('Home','home'),...data.companies.map(c=>nav(c.name,'company/'+c.id)));
}
function render(){
 if(!data)return;
 let route=location.hash.slice(1)||'home', c=null;
 if(route.startsWith('company/')) c=data.companies.find(x=>x.id===route.slice(8));if(!c&&route!=='about')route='home';
 [...$('company-nav').children].forEach(n=>{const selected=n.getAttribute('href')==='#'+route;n.classList.toggle('active',selected);if(selected)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')});
 const root=$('content');root.replaceChildren();
 if(c){const section=text('section','','company-detail');section.append(a('← Group dashboard','#home','back'),text('div',c.short,'monogram'),text('h1',c.name),text('p',c.sector,'intro'));const box=text('div','','surface');box.append(text('h3','About the company'),text('p',c.description));const focuses=text('div','','surface');focuses.append(text('h3','Areas of focus'));const list=document.createElement('ul');c.focus.forEach(x=>list.append(text('li',x)));focuses.append(list);section.append(box,focuses);root.append(section);document.title=c.name+' | Raval Group';return}
 if(route==='about'){root.append(text('h1','About Raval Group'),text('p',data.tagline,'intro'));const surface=text('div','','surface');surface.append(item('Our vision',data.vision),item('Our mission',data.mission));root.append(surface);document.title='About | Raval Group';return}
 document.title='Raval Group Limited';root.append(text('h1','Group headquarters'),text('p',new Intl.DateTimeFormat(undefined,{dateStyle:'full'}).format(new Date()),'intro'));
 const hero=text('section','','hero');const day=Math.floor(Date.now()/86400000);const quote=data.quotes[day%Math.max(data.quotes.length,1)];hero.append(text('small','THOUGHT OF THE DAY'),text('blockquote',quote?.text||data.tagline));root.append(hero,text('h2','Our companies'));
 const grid=text('div','','company-grid');for(const company of data.companies){const card=a('','#company/'+company.id,'company-card');card.append(text('div',company.short,'monogram'),text('strong',company.name),text('small',company.sector));grid.append(card)}root.append(grid);
 const columns=text('div','','dashboard-columns');for(const [heading,entries] of [['Group announcements',data.announcements],['Future initiatives',data.roadmap]]){const col=document.createElement('section');col.append(text('h2',heading));const surface=text('div','','surface');entries.forEach(x=>surface.append(item(x.title,x.description,x.type)));if(!entries.length)surface.append(text('p','No updates yet.'));col.append(surface);columns.append(col)}root.append(columns);
}
function hideDashboard(){data=null;$('portal').hidden=true;$('login').hidden=false;$('company-nav').replaceChildren();$('quick-links').replaceChildren();$('footer-links').replaceChildren();$('content').replaceChildren();$('reader-status').textContent='';document.title='Raval Group Limited'}
function logout(message='You have signed out.'){epoch++;pending?.abort();pending=null;auth.clear();hideDashboard();$('credential').value='';$('credential').type='password';$('toggle-credential').textContent='Show';$('toggle-credential').setAttribute('aria-pressed','false');$('remember').checked=false;$('forget').hidden=true;$('proceed').disabled=false;$('refresh').disabled=false;$('proceed').textContent='Proceed →';$('login-status').textContent=message;}
async function load(credential,remember,refresh=false){
 if(!credential){$('login-status').textContent='Enter your authentication credential.';return}
 const ticket=++epoch;pending?.abort();const controller=new AbortController();pending=controller;auth.credential=credential;
 const timeout=setTimeout(()=>controller.abort(),30000);
 $('proceed').disabled=true;$('refresh').disabled=true;$('proceed').textContent='Opening…';if(refresh)$('reader-status').textContent='Refreshing dashboard…';else $('login-status').textContent='Opening your private headquarters…';
 try{const next=validate(await auth.dashboard(controller.signal));if(ticket!==epoch)return;data=next;
 if(!refresh){if(remember){if(!auth.remember())$('reader-status').textContent='This browser could not save your credential. You may need to sign in next time.'}else auth.forget()}
 $('credential').value='';$('credential').type='password';$('toggle-credential').textContent='Show';$('toggle-credential').setAttribute('aria-pressed','false');$('login-status').textContent='';if(refresh)$('reader-status').textContent='';buildChrome();$('login').hidden=true;$('portal').hidden=false;render();
 }catch(e){if(ticket!==epoch)return;if(e.kind==='auth'){logout(e.message);return}if(refresh&&data&&e.kind!=='permission'){$('reader-status').textContent=e.message+' You are still signed in.'}else {hideDashboard();$('login-status').textContent=e.message;const saved=auth.saved();$('remember').checked=!!saved||remember;$('forget').hidden=!saved;if(!saved&&!refresh)$('credential').value='';}}
 finally{clearTimeout(timeout);if(ticket===epoch){pending=null;$('proceed').disabled=false;$('refresh').disabled=false;$('proceed').textContent='Proceed →'}}
}
$('login-form').addEventListener('submit',e=>{e.preventDefault();const entered=$('credential').value.trim()||auth.saved()||auth.credential;load(entered,$('remember').checked)});
$('toggle-credential').addEventListener('click',()=>{const show=$('credential').type==='password';$('credential').type=show?'text':'password';$('toggle-credential').textContent=show?'Hide':'Show';$('toggle-credential').setAttribute('aria-pressed',String(show))});
$('forget').addEventListener('click',()=>logout('Saved credential removed from this device.'));
$('remember').addEventListener('change',()=>{if(!$('remember').checked){auth.forget();$('forget').hidden=true}});
$('logout').addEventListener('click',()=>logout());
$('refresh').addEventListener('click',()=>load(auth.credential,!!auth.saved(),true));
$('menu').addEventListener('click',()=>{const open=$('sidebar').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open))});
window.addEventListener('hashchange',render);
window.addEventListener('storage',e=>{if(e.key===auth.storageKey&&e.newValue===null&&data)logout('You have signed out in another tab.')});
const saved=auth.saved();if(saved){$('remember').checked=true;$('forget').hidden=false;load(saved,true)}
})();
