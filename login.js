/* The Grove · log-in.
   Signing in is required. Until the account answers, a black screen holds the page so nothing flashes.
   Three modes on one panel: sign in, create an account, reset the password. Uses the shared Clementine Films account (cf-account.js). */
(function(){
  'use strict';
  const css=`
#gLogin{position:fixed;inset:0;z-index:1000;background:#000;color:#fff;font:13px/1.45 Lato,sans-serif;overflow:auto;display:flex;flex-wrap:wrap;align-items:center}
#gLogin[hidden]{display:none}
#gLogin .gl-art{flex:999 1 560px;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:24px 0 24px 32px;box-sizing:border-box}
#gLogin .gl-art img{width:100%;max-width:880px;height:auto;display:block}
#gLogin .gl-side{flex:1 1 380px;display:flex;justify-content:center;padding:48px 56px 48px 24px;box-sizing:border-box}
#gLogin .gl-form{width:100%;max-width:360px;display:flex;flex-direction:column;gap:18px}
#gLogin h1{margin:0 0 10px;font:600 56px/1 "EB Garamond",serif;color:#fff}
#gLogin h2{margin:-14px 0 0;font:600 italic 22px/1.2 "EB Garamond",serif;color:#f3e7d2}
#gLogin .gl-btn{display:flex;align-items:center;justify-content:center;gap:10px;height:46px;border:0;font:900 14px Lato,sans-serif;cursor:pointer;width:100%}
#gLogin .gl-g{background:#f3e7d2;color:#111}#gLogin .gl-g:hover{background:#fff}
#gLogin .gl-go{background:#bd5103;color:#fff}#gLogin .gl-go:hover{background:#d45c06}
#gLogin .gl-btn:disabled{opacity:.6;cursor:default}
#gLogin .gl-or{display:flex;align-items:center;gap:12px;color:#f3e7d2;font-size:12px}#gLogin .gl-or span{flex:1;height:1px;background:#4a4038}
#gLogin label{display:flex;flex-direction:column;gap:6px;color:#f3e7d2;font-weight:700;font-size:12.5px}
#gLogin input{height:42px;padding:0 12px;background:#0b0b0b;border:1.5px solid #f3e7d2;color:#fff!important;-webkit-text-fill-color:#fff;caret-color:#fff;font:14px Lato,sans-serif;border-radius:0;box-sizing:border-box;width:100%}
#gLogin input:focus{outline:0;border-color:#bd5103}
#gLogin .gl-links{display:flex;gap:16px;flex-wrap:wrap;font-size:12.5px;font-weight:700}
#gLogin .gl-links a{color:#f3e7d2;text-decoration:underline;cursor:pointer}#gLogin .gl-links a:hover{color:#fff}
#gLogin .gl-note{font-size:12px;color:#f3e7d2;line-height:1.5}
#gLogin .gl-intro{margin:0 0 6px;font-size:15px;line-height:1.45;color:#fff}#gLogin .gl-intro b{color:#fff}
#gLogin .gl-err{font-size:12.5px;font-weight:700;color:#ff8a5c;min-height:0}#gLogin .gl-err:empty{display:none}
#gLogin .gl-ok{font-size:12.5px;font-weight:700;color:#f3e7d2}#gLogin .gl-ok:empty{display:none}
#gLogin.gl-wait .gl-art,#gLogin.gl-wait .gl-side{visibility:hidden}
@media (max-width:900px){#gLogin .gl-art{min-height:0;padding:32px 32px 0}#gLogin .gl-art img{max-width:560px}#gLogin .gl-side{padding:24px 32px 48px}}`;
  const G='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>';
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let root=null,mode='in',busy=false,email='',intro='';
  function mount(){
    if(root)return root;
    const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    root=document.createElement('div');root.id='gLogin';root.className='gl-wait';root.setAttribute('role','dialog');root.setAttribute('aria-label','Sign in to The Grove');
    document.body.appendChild(root);return root;}
  function view(){
    const f=(id,lbl,type,ac,extra)=>`<label>${lbl}<input id="${id}" type="${type}" autocomplete="${ac}" ${extra||''}></label>`;
    let body='';
    if(mode==='in')body=`
      <button type="button" class="gl-btn gl-g" data-act="google">${G}Continue with Google</button>
      <div class="gl-or"><span></span>or<span></span></div>
      ${f('glE','Email','email','email',`value="${esc(email)}"`)}
      ${f('glP','Password','password','current-password')}
      <div class="gl-err" id="glErr"></div>
      <button type="button" class="gl-btn gl-go" data-act="signin">Sign in</button>
      <div class="gl-links"><a href="#" data-mode="new">Create an account</a><a href="#" data-mode="reset">Forgot password?</a></div>`;
    else if(mode==='new')body=`<h2>Create an account</h2>
      <button type="button" class="gl-btn gl-g" data-act="google">${G}Continue with Google</button>
      <div class="gl-or"><span></span>or<span></span></div>
      ${f('glN','Name','text','name')}
      ${f('glE','Email','email','email',`value="${esc(email)}"`)}
      ${f('glP','Password (at least 8 characters)','password','new-password')}
      <div class="gl-err" id="glErr"></div>
      <button type="button" class="gl-btn gl-go" data-act="create">Create account</button>
      <div class="gl-links"><a href="#" data-mode="in">I already have an account</a></div>`;
    else body=`<h2>Reset your password</h2>
      ${f('glE','Email','email','email',`value="${esc(email)}"`)}
      <div class="gl-err" id="glErr"></div><div class="gl-ok" id="glOk"></div>
      <button type="button" class="gl-btn gl-go" data-act="reset">Send reset link</button>
      <div class="gl-links"><a href="#" data-mode="in">Back to sign in</a></div>`;
    root.innerHTML=`<div class="gl-art"><img src="login-art.png" alt="Clementine Films"></div>
      <div class="gl-side"><form class="gl-form" onsubmit="return false" novalidate><h1>The Grove</h1>${intro?`<p class="gl-intro">${intro}</p>`:''}${body}
      <div class="gl-note">One account for The Grove, Script Desk and Shot Plot.</div></form></div>`;
    root.querySelectorAll('[data-mode]').forEach(a=>a.onclick=e=>{e.preventDefault();keep();mode=a.dataset.mode;view();focus();});
    root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act,b));
    root.querySelectorAll('input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter'){const b=root.querySelector('.gl-go');if(b)b.click();}});}
  const $=id=>root.querySelector('#'+id);
  function keep(){const e=$('glE');if(e)email=e.value.trim();}
  function focus(){const i=root.querySelector(mode==='new'?'#glN':(email&&mode==='in'?'#glP':'#glE'));if(i)setTimeout(()=>i.focus(),0);}
  function err(t){const e=$('glErr');if(e)e.textContent=t||'';}
  async function act(a,b){
    if(busy)return;keep();err('');
    const need=()=>{if(!email){err('Enter your email.');return false}return true};
    if(a==='signin'&&(!need()))return;
    if(a==='create'&&(!need()))return;
    if(a==='reset'&&(!need()))return;
    busy=true;const old=b.innerHTML;b.disabled=true;if(a!=='google')b.textContent=a==='reset'?'Sending…':a==='create'?'Creating…':'Signing in…';
    try{
      if(a==='google')await CFAccount.google(email||undefined);
      else if(a==='signin')await CFAccount.signIn(email,$('glP').value);
      else if(a==='create')await CFAccount.create(email,$('glP').value,$('glN').value);
      else if(a==='reset'){await CFAccount.reset(email);const ok=$('glOk');if(ok)ok.textContent='If there’s an account for '+email+', a reset link is on its way. Check your inbox.';}
    }catch(e){err(CFAccount.friendly(e));}
    finally{busy=false;if(b.isConnected){b.disabled=false;b.innerHTML=old;}}}
  window.GroveLogin={
    // black holding screen while the account answers
    // an invite: a line above the form and the invited email filled in (html is built by the caller, escaped)
    invite(html,mail){intro=html||'';if(mail&&!email)email=mail;if(root&&!root.hidden&&!root.classList.contains('gl-wait')){const e=$('glErr'),was=e?e.textContent:'';view();err(was);}},
    hold(){mount();root.hidden=false;root.classList.add('gl-wait');},
    show(){mount();if(root.classList.contains('gl-wait')||!root.innerHTML){mode='in';view();}root.classList.remove('gl-wait');root.hidden=false;document.title='Sign in · The Grove';focus();},
    hide(){if(root){root.hidden=true;root.classList.add('gl-wait');root.innerHTML='';}document.title='The Grove · Clementine Films';},
    unfinished(){err('Google Sign-In Didn’t Finish. Try Again.');},
    // when the sign-in tools can't load (offline before ever signing in)
    offline(){this.show();err('You’re offline, and this device hasn’t signed in before. Connect to the internet to sign in.');}
  };
})();
