/* Raval Auth: static-site read-only repository credential management. */
'use strict';
class RavalAuth {
  constructor(repository, storageKey) {
    if (!/^[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+$/.test(repository)) throw new Error('Invalid repository configuration');
    this.base = 'https://api.github.com/repos/' + repository;
    this.storageKey = storageKey;
    this.credential = '';
  }
  saved() { try { return localStorage.getItem(this.storageKey) || ''; } catch { return ''; } }
  remember() { try { localStorage.setItem(this.storageKey,this.credential); return true; } catch { return false; } }
  forget() { try { localStorage.removeItem(this.storageKey); } catch {} }
  clear() { this.credential=''; this.forget(); }
  async request(path, signal) {
    if(!this.credential) throw Object.assign(new Error('Enter your authentication credential.'),{kind:'auth'});
    let response;
    try { response = await fetch(this.base+path,{headers:{Authorization:'Bearer '+this.credential,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal}); }
    catch(e) { throw Object.assign(new Error(e.name==='AbortError'?'Connection timed out. Please try again.':'Cannot connect. Check your network and retry.'),{kind:'network'}); }
    if(response.status===401) throw Object.assign(new Error('Authentication credential is invalid or expired.'),{kind:'auth'});
    if(response.status===429 || (response.status===403 && (response.headers.get('x-ratelimit-remaining')==='0'||response.headers.get('retry-after')))) throw Object.assign(new Error('Service request limit reached. Please try again later.'),{kind:'rate'});
    if(response.status===403 || response.status===404) throw Object.assign(new Error('Access is not available. Verify the credential has read access to the private dashboard.'),{kind:'permission'});
    if(!response.ok) throw Object.assign(new Error('Service temporarily unavailable. Please try again.'),{kind:'network'});
    try { return await response.json(); } catch { throw Object.assign(new Error('The service returned invalid data.'),{kind:'data'}); }
  }
  async dashboard(signal) {
    const repo=await this.request('',signal);
    if(repo.private!==true) throw Object.assign(new Error('Dashboard privacy check failed.'),{kind:'permission'});
    const result=await this.request('/contents/dashboard.json?ref='+encodeURIComponent(repo.default_branch),signal);
    if(result.encoding!=='base64'||typeof result.content!=='string'||result.content.length>1000000) throw Object.assign(new Error('Dashboard content is unavailable.'),{kind:'data'});
    try { const bytes=Uint8Array.from(atob(result.content.replace(/\s/g,'')),c=>c.charCodeAt(0)); return JSON.parse(new TextDecoder().decode(bytes)); }
    catch { throw Object.assign(new Error('Dashboard content is invalid.'),{kind:'data'}); }
  }
}
window.RavalAuth=RavalAuth;