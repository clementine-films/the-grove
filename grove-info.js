/* The Grove · People · Info Forms (mocked Dec 8, canvas 52 / 52a; modeled on her "Cast & Crew Info Form" sheet and form).
   One question list each for cast and crew. A list makes a fillable PDF (GroveForms.infoPdf): the person fills it in on a
   computer and sends it back, the filled PDF is uploaded here, and the answers wait to be accepted into their record.
   A printed, handwritten form is typed into the person's record by hand. The crew deal memo is its own blank (Forms).
   A third list, Audition (agreed Dec 8, 6:38 PM), is filled by Casting candidates: their names never appear here. The form is
   sent, returned and reviewed on the candidate in Casting (the subject id is cand~<id>; GroveCast.fget / fset / fkeep / fmark
   read and write the candidate, raw answers stay in the candidate's contact part). Sizes are a toggle (ifq.audSz, questions
   marked sz).
     ifq        (area people) {cast:[q], crew:[q], aud:[q], audSz, st:{person id:{st 1–3, on, got}}}
                q = {id, inc, sec, f question, t answer type, opt options (;), req, map: the record field it fills}
     sens ifa~<person> (k contact)  every answer from the returned form, as typed */
(function(){
  'use strict';
  const H=()=>window.GroveBoard&&GroveBoard.handle();
  const TYPES=['Short text','Long text','Phone','Email','Date','Yes/No','Choose one','Choose any','Signature','Section note','Agreement terms','Page break'];
  const IST=['Not sent','Sent','Returned'];
  // the choices the person's record has (PL5, PL6). OLD = what a form saved before Dec 27 still offers
  const UNI='SAG-AFTRA Member; SAG-AFTRA Eligible; EQUITY; Non-Union',NYU='NYU Student; NYU Alumnus; Non-NYU',OLD={union:'SAG-AFTRA; SAG-AFTRA eligible; Non-union; Other',nyuAff:'Tisch Grad Film; NYU Alum; Not NYU'};
  const Q=(inc,sec,f,t,req,map,opt)=>({inc:!!inc,sec,f,t,req:!!req,map:map||'',opt:opt||''});
  const DEF={cast:[
    Q(1,'Contact','Full legal name','Short text',1,'name'),Q(1,'Contact','Preferred name','Short text',0,'pref'),Q(1,'Contact','Pronouns','Short text',0,'pronouns'),Q(1,'Contact','Character','Short text',1,''),
    Q(1,'Contact','Phone','Phone',1,'cell'),Q(1,'Contact','Email','Email',1,'email'),Q(1,'Contact','Address (For Transportation Planning)','Long text',1,'addr'),
    Q(1,'Emergency contact','Name','Short text',1,'emName'),Q(1,'Emergency contact','Relationship','Short text',1,'emRel'),Q(1,'Emergency contact','Phone','Phone',1,'emCell'),
    Q(1,'Representation and union','Agent or manager (name, phone, email)','Long text',0,'agent'),Q(1,'Representation and union','Union status','Choose one',1,'union',UNI),
    Q(1,'Minors','Will you be under 18 on any shoot date?','Yes/No',1,'minor'),Q(1,'Minors','Date of birth','Date',0,'dob'),Q(1,'Minors','Parent or guardian name','Short text',0,'gName'),Q(1,'Minors','Relationship to you','Short text',0,'gRel'),Q(1,'Minors','Parent or guardian phone','Phone',0,'gCell'),Q(1,'Minors','Parent or guardian email','Email',0,'gEmail'),
    Q(1,'Wardrobe','Height','Short text',0,'size.height'),Q(1,'Wardrobe','Shirt or top size','Short text',0,'size.shirt'),Q(1,'Wardrobe','Pants (waist and inseam)','Short text',0,'size.pants'),Q(1,'Wardrobe','Dress size','Short text',0,'size.dress'),Q(1,'Wardrobe','Shoe size','Short text',0,'size.shoe'),
    Q(1,'Hair and makeup','Current hair length and color','Short text',0,''),Q(1,'Hair and makeup','Tattoos or piercings (and where)','Long text',0,''),Q(1,'Hair and makeup','Skin, product, latex or adhesive sensitivities','Long text',0,''),
    Q(1,'Hair and makeup','Comfort with SFX makeup (blood, wounds, bruising, aging)','Choose one',1,'','Comfortable; Comfortable with limits; Not comfortable'),Q(1,'Hair and makeup','Comfort with prosthetics and adhesives','Choose one',1,'','Comfortable; Comfortable with limits; Not comfortable'),Q(1,'Hair and makeup','Limits or notes on SFX makeup and prosthetics','Long text',0,''),
    Q(1,'Skills','Special skills relevant to the role','Long text',0,''),Q(1,'Skills','Headshot or reel link','Short text',0,''),
    Q(1,'Logistics','Dietary restrictions and food allergies','Long text',1,'notes'),Q(1,'Logistics','Availability and conflicts during the shoot window','Long text',1,''),Q(1,'Logistics','Transportation','Choose one',0,'','Have a car and can drive; Can drive, no car; Public transit'),
    Q(1,'Credits and promo','Name as it should appear in the credits','Short text',1,'credit'),Q(0,'Credits and promo','Social handles or website','Short text',0,''),
    Q(1,'Signature','Signature','Signature',1,''),Q(1,'Signature','Date','Date',1,'')],
   crew:[
    Q(1,'Contact','Full Name','Short text',1,'name'),Q(1,'Contact','Name as it should appear in the credits (if different)','Short text',0,'credit'),Q(1,'Contact','Pronouns','Short text',0,'pronouns'),Q(1,'Contact','Crew Position','Short text',1,'role'),Q(0,'Contact','Department','Short text',0,'dept'),
    Q(1,'Contact','Phone','Phone',1,'cell'),Q(1,'Contact','Email','Email',1,'email'),Q(1,'Contact','Address (For Transportation Planning)','Long text',1,'addr'),
    Q(1,'Emergency contact','Name','Short text',1,'emName'),Q(1,'Emergency contact','Relationship','Short text',1,'emRel'),Q(1,'Emergency contact','Phone','Phone',1,'emCell'),
    Q(0,'Background','NYU affiliation','Choose one',1,'nyuAff',NYU),Q(0,'Background','Program and year','Short text',0,''),Q(0,'Background','Prior credits, reel or resume link','Long text',0,''),
    Q(0,'Gear and certifications','Gear you can bring','Long text',0,''),Q(1,'Gear and certifications','Certifications or training (first aid, grip and electric, lifts, etc.)','Long text',0,''),
    Q(1,'Gear and certifications','Valid driver\'s license?','Yes/No',0,'license'),Q(1,'Gear and certifications','If you have a valid Driver\'s license, are you comfortable driving a car / van with gear and / or crew?','Yes/No',0,'drive'),
    Q(1,'Logistics','Dietary restrictions, preferences, and food allergies','Long text',1,'notes'),Q(1,'Logistics','Availability and conflicts during the shoot window (N/A if available all days)','Long text',1,''),Q(0,'Logistics','Transportation','Choose one',0,'','Have a car and can drive; Can drive, no car; Public transit')]};
  DEF.aud=[Q(1,'Contact','Full name','Short text',1,'name'),Q(1,'Contact','Phone','Phone',1,'cell'),Q(1,'Contact','Email','Email',1,'email'),
    Q(1,'Representation and union','Union status','Choose one',1,'union',UNI),Q(1,'Representation and union','Agent or manager (name, phone, email)','Long text',0,'agent'),
    Q(1,'Availability and skills','Conflicts during the shoot window','Long text',1,'conf'),Q(1,'Availability and skills','Special skills','Long text',0,'skills'),Q(1,'Availability and skills','Willing to do background?','Yes/No',0,'bg'),
    Q(1,'Minors','Will you be under 18 on any shoot date?','Yes/No',1,'minor'),Q(1,'Minors','Date of birth','Date',0,'dob'),Q(1,'Minors','Parent or guardian name','Short text',0,'gName'),Q(1,'Minors','Relationship to you','Short text',0,'gRel'),Q(1,'Minors','Parent or guardian phone','Phone',0,'gCell'),Q(1,'Minors','Parent or guardian email','Email',0,'gEmail')]
    .concat([['Height','height'],['Shirt or top size','shirt'],['Pants (waist and inseam)','pants'],['Dress size','dress'],['Shoe size','shoe']].map(([f,k])=>Object.assign(Q(1,'Wardrobe',f,'Short text',0,'size.'+k),{sz:1})));
  const MAPL={conf:'Conflicts',skills:'Special skills',bg:'Willing to do background',name:'Name',pref:'Preferred name',pronouns:'Pronouns',cell:'Cell',email:'Email',addr:'Home address',emName:'Emergency contact',emRel:'Emergency relation',emCell:'Emergency cell',agent:'Agent or manager',union:'Union',minor:'Minor',gName:'Guardian',gCell:'Guardian cell',gEmail:'Guardian email',gRel:'Guardian relationship',dob:'Date of birth',
    'size.height':'Height','size.shirt':'Shirt','size.pants':'Pants','size.dress':'Dress','size.shoe':'Shoe',notes:'Notes (dietary, allergies)',credit:'Credit Name',role:'Crew Position',dept:'Department',nyuAff:'NYU Affiliation',license:'Driver’s license',drive:'Comfortable driving'};
  const CONTACT=['cell','email','addr','emName','emRel','emCell','gName','gCell','gEmail','gRel','dob','agent'];
  let kind='cast',view='Questions';const open=new Map();const busy={};

  const e=t=>esc(t);
  const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const pad=n=>String(n).padStart(2,'0');
  const today=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
  const md=s=>{if(!s)return '';const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('en-US',{month:'short',day:'numeric'})};
  const canEdit=()=>{const h=H();return !!h&&['e','o'].includes(h.level('people'))};
  const canContact=()=>{const h=H();return !!h&&h.sensCan('contact','e')};
  function cfg(){const h=H();const r=h&&h.get('ifq');const c=r&&r.d?JSON.parse(JSON.stringify(r.d)):{};for(const k of ['cast','crew','aud'])if(!c[k])c[k]=DEF[k].map((q,i)=>Object.assign({id:(k==='aud'?'d':k[1])+(i+1)},q));
    // PL5, PL6: a form saved before offers People's own choices, and files Crew Position, Department and NYU affiliation
    const plain=x=>String(x||'').replace(/\s+/g,' ').trim().toLowerCase();
    for(const q of c.crew)if(!q.map){const m=/^crew position$/i.test(q.f||'')?'role':/^department$/i.test(q.f||'')?'dept':/^nyu affiliation$/i.test(q.f||'')?'nyuAff':'';if(m)q.map=m}
    for(const k of ['cast','crew','aud'])for(const q of c[k])if(OLD[q.map]&&plain(q.opt)===plain(OLD[q.map]))q.opt=q.map==='union'?UNI:NYU;
    // P39 (Dec 21): a saved form from before asks "phone and email" in one box: it becomes phone, and email, relationship and date of birth join it
    for(const k of ['cast','aud']){const L=c[k];if(!Array.isArray(L))continue;const i=L.findIndex(q=>q.map==='gCell'&&/phone and email/i.test(q.f||''));if(i<0)continue;
      L[i]=Object.assign({},L[i],{f:'Parent or guardian phone',t:'Phone'});const has=m=>L.some(q=>q.map===m);const sec=L[i].sec;
      if(!has('gEmail'))L.splice(i+1,0,{id:k[0]+'ge',inc:true,sec,f:'Parent or guardian email',t:'Email',req:false,map:'gEmail',opt:''});
      if(!has('gRel')){const g=L.findIndex(q=>q.map==='gName');L.splice(g<0?i:g+1,0,{id:k[0]+'gr',inc:true,sec,f:'Relationship to you',t:'Short text',req:false,map:'gRel',opt:''})}
      if(!has('dob')){const m=L.findIndex(q=>q.map==='minor');L.splice(m<0?i:m+1,0,{id:k[0]+'db',inc:true,sec,f:'Date of birth',t:'Date',req:false,map:'dob',opt:''})}}c.st=c.st||{};return c}
  // a Casting candidate as the subject of the audition form
  const isC=id=>String(id||'').startsWith('cand~');
  const kOf=id=>isC(id)?'aud':kind;
  const GC=()=>window.GroveCast;
  const qsOf=(c,k)=>k==='aud'?c.aud.filter(q=>!q.sz||c.audSz):c[k];
  const mapOf=(q,k)=>q.map||(k==='cast'?(/special skills/i.test(q.f)?'skills':/conflicts/i.test(q.f)?'conf':''):'');
  const putCfg=c=>{const h=H();if(h&&canEdit())h.put('ifq',{t:'ifq',ar:'people',w:['people'],d:c})};
  const title=()=>{const h=H();return (h&&h.doc&&h.doc.title)||''};
  const css=`.if-in{width:100%;box-sizing:border-box;font:inherit;border:1.5px solid transparent;background:transparent;padding:5px 7px;color:#111}.if-in:hover,.if-in:focus{border-color:#c9c0b0;background:#fff;outline:0}.if-in.b{font-weight:700}
  .if-x{background:none;border:0;font:900 15px Lato,sans-serif;cursor:pointer;color:#111;padding:0 4px;visibility:hidden}.cl-t tr:hover .if-x{visibility:visible}
  .if-sw{display:inline-flex;gap:8px;align-items:center;cursor:pointer;font-size:13.5px}.if-sw input{position:absolute;opacity:0;width:0;height:0}.if-sw i{width:34px;height:18px;border:1.5px solid #111;background:#fff;position:relative;display:inline-block;box-sizing:border-box}
  .if-sw i::after{content:"";position:absolute;top:2px;left:2px;width:11px;height:11px;background:#111;transition:left .12s}.if-sw input:checked+i{background:#bd5103}.if-sw input:checked+i::after{left:18px;background:#fff}.if-sw input:focus-visible+i{outline:2px solid #bd5103;outline-offset:2px}
  .if-rv td{vertical-align:top}.if-rv .was{text-decoration:line-through}`;
  function addCss(){try{GroveClear.addCss()}catch(x){}if(document.getElementById('ifCss'))return;const s=document.createElement('style');s.id='ifCss';s.textContent=css;document.head.appendChild(s)}
  const tbl=(w,heads,rows)=>`<div class="cl-ox"><table class="cl-t" style="min-width:${w.reduce((a,x)=>a+(x||260),0)}px"><colgroup>${w.map(x=>x?`<col style="width:${x}px">`:'<col>').join('')}</colgroup><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  const grp=(key,t,cnt,body,dflt)=>{const op=open.has(key)?open.get(key):!!dflt;return `<details class="cl-g" ${op?'open':''} ontoggle="GroveInfo.tog('${e(key)}',this.open)"><summary><span class="car">▸</span><b>${e(t)}</b><span class="cnt">${cnt}</span></summary>${body}</details>`};
  const seg=(opts,cur,fn)=>`<div class="cl-seg" role="group">${opts.map(([k,l])=>`<button type="button" class="${k===cur?'on':''}" onclick="GroveInfo.${fn}('${k}')">${l}</button>`).join('')}</div>`;

  // who gets which form
  function people(k){const out=[];try{
    if(k==='cast'){Object.keys(CAST).sort((a,b)=>(+a||0)-(+b||0)).forEach(ck=>{const p=GrovePeople.castPP(ck);const n=GrovePeople.nameOf(p);if(n&&!(p.of&&GrovePeople.mainId(p.id)!==p.id))out.push({g:'Cast',id:p.id,n,as:[ck,...GrovePeople.alsoOf(p.id).map(i=>Object.keys(CAST).find(x=>GroveGone.cid(x)===i)).filter(x=>x!=null)].map(x=>(CAST[x]||{}).ch||'').filter(Boolean).join(' / ')})});
      GrovePeople.dpRoles().forEach(r=>{const p=GrovePeople.dpPP(r);if(p.name)out.push({g:'Featured Extras',id:p.id,n:p.name,as:r})})}
    else for(const p of GrovePeople.all().filter(p=>p.kind==='crew'&&p.name)){const r=(p.roles||[])[0]||{};out.push({g:r.dept||'CREW',id:p.id,n:p.name,as:r.title||''})}}catch(x){}return out}
  const themeOf=c=>{if(/^#[0-9a-f]{6}$/i.test(c.theme||''))return c.theme;try{const t=GroveBB.theme();if(/^#[0-9a-f]{6}$/i.test(t))return t}catch(x){}return '#111111'};
  const stOf=(c,id)=>Math.max(1,Math.min(3,+((c.st[id]||{}).st)||1));

  function top(){const ed=canEdit();return `<div class="cl-top"><h1>Info Forms</h1>${seg([['cast','Cast'],['crew','Crew'],['aud','Audition']],kind,'kind')}${kind==='aud'?`<label class="if-sw"><input type="checkbox" ${cfg().audSz?'checked':''} ${ed?'':'disabled'} onchange="GroveInfo.look('audSz',this.checked)"><i></i><b>Sizes</b></label>`:seg([['Questions','Questions'],['Sent & Returned','Sent &amp; Returned']],view,'view')}<div class="sp"><button class="cl-btn" onclick="GroveInfo.pdf('',0)">Preview</button><button class="cl-btn o" onclick="GroveInfo.pdf('',1)">Download PDF</button></div></div>`}
  function questionsHTML(){const c=cfg(),L=qsOf(c,kind),ed=canEdit(),dis=ed?'':'disabled';const secs=[];for(const q of L)if(!secs.includes(q.sec||''))secs.push(q.sec||'');
    let h=top();
    secs.forEach((s,si)=>{const R=L.filter(q=>(q.sec||'')===s);const on=R.filter(q=>q.inc!==false).length;
      h+=grp('q:'+kind+':'+s,s||'No section',on===R.length?String(R.length):`${on} of ${R.length}`,tbl([44,0,140,300,90,36],['','Question','Answer','Options','Required',''],R.map(q=>{const ch=['Choose one','Choose any'].includes(q.t);
        return `<tr><td><input type="checkbox" class="cl-ck" aria-label="Include" ${q.inc!==false?'checked':''} ${dis} onchange="GroveInfo.q('${q.id}','inc',this.checked)"></td>
          <td><input class="if-in b" aria-label="Question" value="${e(q.f)}" ${dis} onchange="GroveInfo.q('${q.id}','f',this.value)"></td>
          <td><select class="if-in" aria-label="Answer type" ${dis} onchange="GroveInfo.q('${q.id}','t',this.value)">${TYPES.map(t=>`<option ${q.t===t?'selected':''}>${t}</option>`).join('')}</select></td>
          <td>${ch?`<input class="if-in" aria-label="Options" placeholder="Separate with ;" value="${e(q.opt||'')}" ${dis} onchange="GroveInfo.q('${q.id}','opt',this.value)">`:''}</td>
          <td><input type="checkbox" class="cl-ck" aria-label="Required" ${q.req?'checked':''} ${dis} onchange="GroveInfo.q('${q.id}','req',this.checked)"></td>
          <td>${ed?`<button class="if-x" aria-label="Remove question" onclick="GroveInfo.qdel('${q.id}')">×</button>`:''}</td></tr>`}).join('')
        +(ed?`<tr><td colspan="6" style="padding:5px 10px"><input class="cl-add" aria-label="Add a question to ${e(s)}" placeholder="Add a question…" data-sec="${e(s)}" onkeydown="if(event.key==='Enter'&&this.value.trim()){GroveInfo.qadd(this.dataset.sec,this.value)}"></td></tr>`:'')),si===0)});
    h+=grp('q:look','Look','',`<div style="padding:4px 16px 16px;display:flex;gap:26px;align-items:center;flex-wrap:wrap"><label style="display:flex;gap:10px;align-items:center"><b>Theme color</b><input type="color" aria-label="Theme color" value="${e(themeOf(c))}" ${dis} style="width:44px;height:30px;padding:0;border:1.5px solid #111;background:#fff;cursor:pointer" onchange="GroveInfo.look('theme',this.value)"><input class="cl-fld" aria-label="Theme color code" style="width:96px" value="${e(themeOf(c))}" ${dis} onchange="GroveInfo.look('theme',this.value)"></label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" class="cl-ck" ${markOf(c)?'checked':''} ${dis} onchange="GroveInfo.look('mark',this.checked)"><b>Clementine Films in the corner</b></label></div>`,false);
    if(ed)h+=`<div><input class="cl-fld" aria-label="New section" placeholder="+ Section" style="width:220px" onkeydown="if(event.key==='Enter'&&this.value.trim()){GroveInfo.sadd(this.value)}"></div>`;
    return h}
  function sentHTML(){const c=cfg(),P=people(kind),ed=canEdit();let h=top();
    if(!P.length)return h+`<div class="cl-empty">${kind==='cast'?'Cast appear here once they are named.':'Crew appear here once they are added to the Roster.'}</div>`;
    const cnt=x=>P.filter(p=>stOf(c,p.id)===x).length;h+=`<div class="cl-sum"><span><b>${P.length}</b>${kind}</span><span><b>${cnt(3)}</b>returned</span><span><b>${cnt(2)}</b>sent</span><span><b>${cnt(1)}</b>not sent</span></div>`;
    const gs=[];for(const p of P)if(!gs.includes(p.g))gs.push(p.g);const h0=H();
    gs.forEach((g,gi)=>{const R=P.filter(p=>p.g===g);h+=grp('s:'+kind+':'+g,g.toLowerCase().replace(/\b\w/g,m=>m.toUpperCase()).replace(/^Ad /,'AD '),String(R.length),tbl([0,190,90,130,330],['Name','As','Sent','Status',''],R.map(p=>{const s=c.st[p.id]||{};const st=stOf(c,p.id);const wait=s.wait;const has=!!(h0.sens&&h0.sens('ifa~'+p.id));
      return `<tr><td><b>${e(p.n)}</b></td><td>${e(p.as)}</td><td>${e(md(s.on||''))}</td><td><select class="cl-scs s${st}" aria-label="Status" ${ed?'':'disabled'} onchange="GroveInfo.st('${p.id}',+this.value)">${IST.map((w,i)=>`<option value="${i+1}" ${st===i+1?'selected':''}>${w}</option>`).join('')}</select></td>
        <td class="act">${!canContact()?'':wait?`<button class="cl-btn s o" onclick="GroveInfo.review('${p.id}')">Review ${wait} answer${wait===1?'':'s'}</button> `:has?`<button class="cl-btn s" onclick="GroveInfo.review('${p.id}')">Answers</button> `:''}<button class="cl-btn s" onclick="GroveInfo.pdf('${p.id}',1)">PDF</button>${canForm()?` <button class="cl-btn s" onclick="GroveInfo.upload('${p.id}')">${busy[p.id]?'Reading…':'Upload filled PDF'}</button>`:''}</td></tr>`}).join('')),true)});
    return h}

  // the PDF: blank, or with what is already known about one person
  // HB37 (hers, Dec 27): the mark is on by itself only when the production's company is Clementine Films, until it's switched by hand
  const markOf=c=>c.mark!=null?!!c.mark:/\bclementine films\b/i.test((((H()||{}).doc||{}).settings||{}).company||'');
  // what is already known goes in so nobody is asked twice (a Yes/No is only ever pre-ticked Yes; "tick any" is left alone)
  function pre(q,m,v){v=String(v||'');if(!v)return '';if(q.t==='Yes/No')return v==='Yes'?'Yes':'';if(q.t==='Choose any')return '';
    if(q.t==='Choose one')return String(q.opt||'').split(';').map(x=>x.trim()).filter(Boolean).find(x=>x===v||norm(m,x)===v)||'';return v}
  function known(pid){const out={};if(!pid)return out;const c=cfg(),k=kOf(pid);
    for(const q of qsOf(c,k)){const m=mapOf(q,k);if(!m)continue;const v=pre(q,m,cur(pid,m));if(v)out[q.id]=v}
    if(!isC(pid)){const P=people(k).find(x=>x.id===pid);if(P){const q=c[k].find(q=>/^(character|crew position)$/i.test(q.f));if(q)out[q.id]=P.as}}return out}
  const whoOf=(pid,k)=>isC(pid)?{id:pid,n:(()=>{try{return GC().fget(pid,'name')}catch(x){return ''}})()}:people(k).find(x=>x.id===pid);
  async function pdf(pid,dl){const c=cfg();const kind=pid?kOf(pid):kOf('');const P=pid&&whoOf(pid,kind);let dir='',dates='',theme='#111111';
    try{dir=GrovePeople.all().filter(p=>p.kind==='crew'&&(p.roles||[]).some(r=>/^director$/i.test(r.title||''))).map(p=>p.name).join(', ')}catch(x){}
    try{const ks=Object.keys(DAYS).map(Number).sort((a,b)=>a-b).map(d=>DAYS[d].iso).filter(Boolean);if(ks.length)dates=ks.length>1?`${md(ks[0])} – ${md(ks[ks.length-1])}`:md(ks[0])}catch(x){}
    try{const t=GroveBB.theme();if(/^#[0-9a-f]{6}$/i.test(t))theme=t}catch(x){}
    if(/^#[0-9a-f]{6}$/i.test(c.theme||''))theme=c.theme;
    const head=kind==='aud'?'Audition Form':(kind==='cast'?'Cast':'Crew')+' Information Form';const sub=[title(),dir?'Director: '+dir:'',dates].filter(Boolean).join('  ·  ');
    try{const b=await GroveForms.infoPdf(qsOf(c,kind),{head,title:title(),sub,theme,kind,pid:pid||'',vals:known(pid),mark:markOf(c)});
      const nm=(title()?title()+'_':'')+head+(P?'_'+P.n:'');if(dl){GroveForms.save(b,nm);if(isC(pid)){if(canEdit()&&!GC().fmark(pid).on){GC().fmark(pid,{on:today()});render()}}else if(P&&canEdit()&&stOf(c,pid)===1){c.st[pid]=Object.assign({},c.st[pid]||{},{st:2,on:today()});putCfg(c);render()}}else GroveForms.show(b,'',nm)}
    catch(x){console.error(x);toast('The PDF could not be made. Check your connection and try again.')}}

  // a returned PDF: read the answers, keep them, and let her accept the ones that go into the person's record
  // PL4: a returned form holds contact info, so only someone allowed to change contact info uploads, reads and accepts one
  const canForm=()=>canEdit()&&canContact();
  function upload(pid){if(!canForm())return;const kind=kOf(pid);const i=document.createElement('input');i.type='file';i.accept='application/pdf,.pdf';i.onchange=async()=>{const f=i.files&&i.files[0];if(!f)return;busy[pid]=true;render();let r=null;
      try{r=await GroveForms.read(new Uint8Array(await f.arrayBuffer()))}catch(x){console.error(x)}busy[pid]=false;
      const n=r?Object.values(r.vals).filter(v=>Array.isArray(v)?v.length:String(v).trim()).length:0;
      if(!r||!n){render();toast('No typed answers were found in this PDF. A handwritten form is typed into the person’s record.');return}
      if(r.ok&&r.kind&&r.kind!==kind){render();toast(`This PDF is not the ${kind==='aud'?'audition form':kind+' information form'}.`);return}
      if(r.pid&&r.pid!==pid){const o=whoOf(r.pid,kind);if(o&&o.n&&!(await GroveAsk.yes('Use This Form?',`This form was made for ${o.n}. Use it for this person anyway?`,'Use it'))){render();return}}
      if(isC(pid)){GC().fkeep(pid,{at:Date.now(),vals:r.vals,n:String(f.name||'').slice(0,120)},changes(pid,r.vals).length);render();review(pid,r.vals);return}
      const h=H();const c=cfg();if(canContact())h.sensPut('ifa~'+pid,'contact',{at:Date.now(),kind,vals:r.vals,n:String(f.name||'').slice(0,120)});
      c.st[pid]=Object.assign({},c.st[pid]||{},{st:3,got:today(),wait:changes(pid,r.vals,c).length});if(!c.st[pid].on)c.st[pid].on=today();putCfg(c);render();review(pid,r.vals)};i.click()}
  const yes=v=>/^y/i.test(String(v||''));
  function ansText(q,v){if(Array.isArray(v)){const o=String(q.opt||'').split(';').map(x=>x.trim());return v.map(i=>o[i]||'').filter(Boolean).join(', ')}return String(v||'')}
  function cur(pid,m){if(isC(pid)){try{return GC().fget(pid,m)}catch(x){return ''}}let p={},ct={};try{p=GrovePeople.get(pid)||{};ct=GrovePeople.contact(pid)||{}}catch(x){}if(m==='name')return GrovePeople.nameOf(p)||p.name||'';if(CONTACT.includes(m))return ct[m]||'';if(m.startsWith('size.'))return (p.sizes||{})[m.slice(5)]||'';
    if(m==='minor')return p.minor?'Yes':'No';if(m==='license')return p.drives?(p.drives==='no'?'No':'Yes'):'';if(m==='drive')return p.drives==='yes'?'Yes':p.drives==='nc'?'No':'';if(m==='union')return p.union||'';if(m==='role'||m==='dept')return ((p.roles||[])[0]||{})[m==='role'?'title':'dept']||'';return p[m]||''}
  function norm(m,v){if(m==='union'){const t=String(v).toLowerCase();return /equity|\baea\b/.test(t)?'EQUITY':/eligible/.test(t)?'SAG-AFTRA Eligible':/non/.test(t)?'Non-Union':/sag/.test(t)?'SAG-AFTRA Member':''}if(m==='nyuAff'){const t=String(v).toLowerCase();return /^\s*(non|not)\b/.test(t)?'Non-NYU':/alum/.test(t)?'NYU Alumnus':/student|tisch|grad/.test(t)?'NYU Student':''}if(m==='dept')return String(v||'').trim().toUpperCase();if(m==='minor'||m==='license'||m==='drive'||m==='bg')return v?(yes(v)?'Yes':'No'):'';return String(v||'').trim()}
  function changes(pid,vals,c){const out=[],k=kOf(pid);for(const q of qsOf(c||cfg(),k)){const m=mapOf(q,k);if(!m||vals[q.id]==null)continue;const nv=norm(m,ansText(q,vals[q.id]));if(!nv)continue;const was=cur(pid,m);if((m==='role'?String(was).trim().toLowerCase()!==nv.toLowerCase():String(was).trim()!==nv))out.push({q,m,nv,was})}return out}
  // a candidate's answers, for the Info Form tab of their panel (Casting): what would change their record, and the rest
  function ans(pid){if(!canContact()||!isC(pid))return null;const kept=GC().fkept(pid),vals=kept&&kept.vals;if(!vals)return null;const c=cfg(),Ch=changes(pid,vals,c);
    return {ch:Ch.map(x=>({m:x.m,l:MAPL[x.m]||x.m,nv:x.nv,was:x.was||''})),rest:qsOf(c,kOf(pid)).filter(q=>vals[q.id]!=null&&ansText(q,vals[q.id]).trim()&&!Ch.some(x=>x.q.id===q.id)&&q.t!=='Signature').map(q=>({f:q.f,a:ansText(q,vals[q.id])}))}}
  function take(pid,ms){if(!canForm()||!isC(pid))return;const A=ans(pid);if(!A)return;const P={};for(const x of A.ch)if(ms.includes(x.m))P[x.m]=x.nv;if(Object.keys(P).length)GC().fset(pid,P);GC().fmark(pid,{wait:0});render()}
  function review(pid,vals){if(!canContact())return;if(isC(pid)&&window.GroveCastWall){GroveCastWall.review(pid);return}const h=H();const c=cfg();const kind=kOf(pid);const kept=isC(pid)?GC().fkept(pid):h.sens&&h.sens('ifa~'+pid);vals=vals||(kept&&kept.vals)||{};const P=whoOf(pid,kind)||{n:''};const Ch=changes(pid,vals,c);const ed=canEdit();
    const rest=qsOf(c,kind).filter(q=>vals[q.id]!=null&&ansText(q,vals[q.id]).trim()&&!Ch.some(x=>x.q.id===q.id)&&!['Signature'].includes(q.t));
    const b=modal(`<div class="clp if-rv" style="padding:0;gap:14px"><div class="hd"><h2>${e(P.n)}</h2><button class="cl-btn" aria-label="Close" onclick="closeModal()">✕</button></div>
      ${Ch.length?`<table class="cl-t"><colgroup><col style="width:36px"><col style="width:170px"><col><col></colgroup><thead><tr><th></th><th>Goes to</th><th>Answer</th><th>Now</th></tr></thead><tbody>${Ch.map((x,i)=>`<tr><td><input type="checkbox" class="cl-ck ifc" data-i="${i}" checked ${ed?'':'disabled'} aria-label="Accept"></td><td><b>${e(MAPL[x.m]||x.m)}</b></td><td style="white-space:pre-wrap">${e(x.nv)}</td><td class="${x.was?'was':''}" style="white-space:pre-wrap">${e(x.was||'')}</td></tr>`).join('')}</tbody></table>
        ${ed?`<div style="display:flex;gap:8px;justify-content:flex-end"><button class="cl-btn" onclick="GroveInfo.skip('${pid}')">Leave as is</button><button class="cl-btn o" onclick="GroveInfo.accept('${pid}')">Accept ticked</button></div>`:''}`:''}
      ${rest.length?`<details ${Ch.length?'':'open'}><summary>${Ch.length?'Other answers':'Answers'}</summary><table class="cl-t" style="margin-top:8px"><colgroup><col style="width:44%"><col></colgroup><tbody>${rest.map(q=>`<tr><td><b>${e(q.f)}</b></td><td style="white-space:pre-wrap">${e(ansText(q,vals[q.id]))}</td></tr>`).join('')}</tbody></table></details>`:''}
      ${!Ch.length&&!rest.length?'<div>No answers kept.</div>':''}</div>`);
    review._=Ch;const bx=document.querySelector('#mdl .mbox');if(bx){bx.style.maxWidth='760px';bx.style.width='92vw'}}
  function accept(pid){if(!canForm())return;const Ch=review._||[];const on=[...document.querySelectorAll('#mdl .ifc')].filter(x=>x.checked).map(x=>+x.dataset.i);let lic=null,drv=null;
    if(isC(pid)){const P={};for(const i of on)P[Ch[i].m]=Ch[i].nv;GC().fset(pid,P);GC().fmark(pid,{wait:0});closeModal();render();return}
    for(const i of on){const {m,nv}=Ch[i];
      if(CONTACT.includes(m))GrovePeople.setC(pid,m,nv);else if(m==='role'||m==='dept')GrovePeople.role(pid,0,m==='role'?'title':'dept',nv);else if(m==='minor')GrovePeople.set(pid,'minor',nv==='Yes');else if(m==='license')lic=nv;else if(m==='drive')drv=nv;else GrovePeople.set(pid,m,nv)}
    if(lic!=null||drv!=null){const p=GrovePeople.get(pid)||{};const hasL=lic!=null?lic==='Yes':(p.drives&&p.drives!=='no');const ok=drv!=null?drv==='Yes':p.drives==='yes';GrovePeople.set(pid,'drives',!hasL?'no':ok?'yes':'nc')}
    const c=cfg();if(c.st[pid]){delete c.st[pid].wait;putCfg(c)}closeModal();render()}

  {const _r=render;render=function(){_r();if(typeof PROD==='undefined'||!PROD||GroveBoard.tool()!=='people'||page!=='Info Forms')return;addCss();const h0=H();
    if(h0&&h0.sensCan('contact','v')&&!h0._sensOn.contact)h0.sensLoad('contact').then(()=>render());
    main.innerHTML=`<div class="cl">${view==='Questions'||kind==='aud'?questionsHTML():sentHTML()}</div>`;panel.classList.remove('open');document.getElementById('pp').innerHTML=''}}

  if(window.GroveGo&&GroveGo.view)GroveGo.view('people','info',()=>({kind,view}),o=>{({kind=kind,view=view}=o)});
  window.GroveInfo={tog(k,on){open.set(k,!!on)},kind(k){kind=k;render()},view(v){view=v;render()},pdf,upload,review,accept,ans,take,
    busy(id){return !!busy[id]},audQs(){return qsOf(cfg(),'aud').filter(q=>q.inc!==false)},
    async audAll(ids){for(const id of ids){await pdf(id,1);await new Promise(r=>setTimeout(r,400))}},
    skip(pid){if(isC(pid)){GC().fmark(pid,{wait:0});closeModal();render();return}const c=cfg();if(c.st[pid]){delete c.st[pid].wait;putCfg(c)}closeModal();render()},
    q(id,k,v){const c=cfg();const x=c[kind].find(q=>q.id===id);if(!x||!canEdit())return;x[k]=v;putCfg(c);render()},
    qdel(id){const c=cfg();if(!canEdit())return;c[kind]=c[kind].filter(q=>q.id!==id);putCfg(c);render()},
    qadd(sec,f){const c=cfg();if(!canEdit())return;const L=c[kind];let at=-1;L.forEach((q,i)=>{if((q.sec||'')===sec)at=i});const q={id:'u'+nid(),inc:true,sec,f:String(f).trim(),t:'Short text',req:false,map:'',opt:''};L.splice(at+1,0,q);open.set('q:'+kind+':'+sec,true);putCfg(c);render();
      setTimeout(()=>{const i=document.querySelector(`.cl-add[aria-label="Add a question to ${CSS.escape(sec)}"]`);if(i)i.focus()},30)},
    sadd(name){const c=cfg();if(!canEdit())return;const s=String(name).trim();c[kind].push({id:'u'+nid(),inc:true,sec:s,f:'New question',t:'Short text',req:false,map:'',opt:''});open.set('q:'+kind+':'+s,true);putCfg(c);render()},
    look(k,v){const c=cfg();if(!canEdit())return;if(k==='theme'){v=String(v).trim();if(!/^#/.test(v))v='#'+v;if(!/^#[0-9a-f]{6}$/i.test(v)){render();return}}c[k]=v;putCfg(c);render()},
    st(pid,v){const c=cfg();if(!canEdit())return;c.st[pid]=Object.assign({},c.st[pid]||{},{st:v});if(v>=2&&!c.st[pid].on)c.st[pid].on=today();if(v===1)delete c.st[pid].on;putCfg(c);render()},
    seed(h,o){h.put('ifq',{t:'ifq',ar:'people',w:['people'],d:{st:o.st||{}}})}};
})();
