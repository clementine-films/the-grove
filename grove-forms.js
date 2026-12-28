/* The Grove · form files (built Dec 8 for Clearances & Releases and People's Info Forms).
   Blanks are the person's own PDFs: The Grove never writes or changes their wording. It only lays fillable fields over
   the page (fields are kept as fractions of the page: p page, x / y from the top-left, w / h) and fills them.
     GroveForms.fill(form, vals)        her PDF with fillable fields over it, filled with what The Grove knows
     GroveForms.blank(list)             blank copies for set, one file ([{form, n}])
     GroveForms.detect(bytes)           finds the blank lines on a page (works on scanned pages too) and guesses each field
     GroveForms.infoPdf(questions, o)   a fillable information form built from a question list
     GroveForms.read(bytes)             the answers typed into a returned information form
   pdf-lib (vendor/pdf-lib.min.js, MIT) is fetched the first time a PDF is made. */
(function(){
  'use strict';
  let libP=null;
  function lib(){if(window.PDFLib)return Promise.resolve(window.PDFLib);if(libP)return libP;
    libP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/pdf-lib.min.js';s.onload=()=>res(window.PDFLib);s.onerror=()=>{libP=null;rej(new Error('pdflib'))};document.head.appendChild(s)});return libP}
  let pdfP=null;
  function pdfjs(){if(window.pdfjsLib)return Promise.resolve();if(pdfP)return pdfP;
    pdfP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/pdf.min.js';s.onload=()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc='vendor/pdf.worker.min.js'}catch(e){}res()};s.onerror=()=>{pdfP=null;rej(new Error('pdf'))};document.head.appendChild(s)});return pdfP}
  // her documents are set in Lato with EB Garamond titles (both SIL Open Font License, vendor/fonts). If they can't be
  // fetched the PDF falls back to the built-in Helvetica / Times so a form is still made.
  // ligatures off: joined fi / fl / ff glyphs came out with a wrong width ("Confi dentiality")
  const NOLIG={liga:false,clig:false,dlig:false};
  let fontP=null,fkP=null;
  function fk(){if(window.fontkit)return Promise.resolve();if(fkP)return fkP;fkP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='vendor/fontkit.umd.min.js';s.onload=()=>res();s.onerror=()=>{fkP=null;rej(new Error('fontkit'))};document.head.appendChild(s)});return fkP}
  /* CR3: Lato and EB Garamond here hold Western European letters only (they are small, and every form carries them). A word with any
     other letter is set in the full Lato or EB Garamond (Ł, Č, ễ, Greek, Cyrillic: the …-Full.ttf files, fetched only when a word needs
     them), and one in a script neither has (Korean, Chinese, Arabic) goes on the page as a picture of the word, from this computer's own
     fonts, so no name is ever dropped. It works on the document itself, so every PDF made here has it: drawText, widthOfTextAtSize, save. */
  const FULL={'Lato-Regular':'400','Lato-Bold':'700','EBGaramond-SemiBold':'600','EBGaramond-SemiBoldItalic':'italic 600'};const fullP={};
  const fullB=n=>fullP[n]||(fullP[n]=fetch('vendor/fonts/'+n+'-Full.ttf').then(r=>{if(!r.ok)throw new Error(n);return r.arrayBuffer()}).catch(e=>{delete fullP[n];throw e}));
  let mc=null;const cssF=(m,px)=>`${m.css} ${px}px ${/^EB/.test(m.n)?'"EB Garamond",Georgia,serif':'Lato,"Helvetica Neue",Arial,sans-serif'}`;
  const measure=(t,m,sz)=>{mc=mc||document.createElement('canvas').getContext('2d');mc.font=cssF(m,100);return mc.measureText(t).width*sz/100};
  const inFont=(t,cov)=>{for(const c of t){const k=c.codePointAt(0);if(k>32&&k!==160&&!cov.has(k))return false}return true};
  // the words of a line, joined into runs the font has and runs it hasn't
  const runsOf=(t,cov)=>{const out=[];for(const w of String(t).split(/(\s+)/)){if(!w)continue;const ok=inFont(w,cov);const l=out[out.length-1];if(l&&(l.ok===ok||!w.trim()))l.t+=w;else out.push({t:w,ok})}return out};
  function wordPic(t,m,sz,color){const S=4,W=Math.max(1,measure(t,m,sz)),H=sz*1.5,B=sz*1.12;const c=document.createElement('canvas');c.width=Math.ceil(W*S);c.height=Math.ceil(H*S);const x=c.getContext('2d');x.font=cssF(m,sz*S);x.textBaseline='alphabetic';
    x.fillStyle=color&&color.red!=null?`rgb(${[color.red,color.green,color.blue].map(v=>Math.round(v*255)).join(',')})`:'#111';x.fillText(t,0,B*S);return {u:fromB64(c.toDataURL('image/png')),W,H,below:H-B}}
  function wide(doc,L){const M=doc._wf||(doc._wf=new Map());
    for(const [f,n] of L){if(M.has(f))continue;const cov=new Set(f.embedder.font.characterSet);const m={n,cov,css:FULL[n]||(/Italic/.test(n)?'italic ':'')+(/Bold/.test(n)?'700':'400'),full:FULL[n]?n:''};M.set(f,m);
      const w0=f.widthOfTextAtSize.bind(f);f.widthOfTextAtSize=(t,sz)=>{t=String(t);return inFont(t,cov)?w0(t,sz):runsOf(t,cov).reduce((a,r)=>a+(r.ok?w0(r.t,sz):measure(r.t,m,sz)),0)}}
    if(!doc._wm)doc._wm=M.get(L[0][0]);
    if(doc._wd)return;doc._wd=1;const late=doc._wl=[];
    const dress=p=>{if(p&&!p._wd){p._wd=1;const d0=p.drawText.bind(p);p.drawText=(t,o)=>{const m=o&&M.get(o.font);t=String(t);if(!m||inFont(t,m.cov))return d0(t,o);let x=o.x||0;for(const r of runsOf(t,m.cov)){if(r.ok)d0(r.t,Object.assign({},o,{x}));else late.push({p,d0,t:r.t,o:Object.assign({},o,{x}),m});x+=o.font.widthOfTextAtSize(r.t,o.size)}}}return p};
    for(const k of ['addPage','insertPage','getPage']){const f0=doc[k].bind(doc);doc[k]=(...a)=>dress(f0(...a))}{const g0=doc.getPages.bind(doc);doc.getPages=()=>g0().map(dress)}
    const s0=doc.save.bind(doc);doc.save=async o=>{await wideDone(doc);return s0(o)}}
  const fullCov={};
  async function fullOf(doc,m,whole){if(!m.full)return null;const F=doc._ff||(doc._ff={});if(/^EB/.test(m.full))whole=1;/* cutting EB Garamond down drops letters */const k=m.full+(whole?'!':'');if(!F[k])try{F[k]=await doc.embedFont(await fullB(m.full),{subset:!whole,features:NOLIG});fullCov[m.full]=fullCov[m.full]||new Set(F[k].embedder.font.characterSet)}catch(e){return null}return F[k]}
  // the words and answers left for the end: set in the full font, or placed as pictures. Called before a form is flattened, and by save
  async function wideDone(doc){if(!doc._wf)return;
    for(const l of doc._wl.splice(0)){const f=await fullOf(doc,l.m);for(const r of f?runsOf(l.t,fullCov[l.m.full]):[{t:l.t}]){if(r.ok){l.d0(r.t,Object.assign({},l.o,{font:f}));l.o.x+=f.widthOfTextAtSize(r.t,l.o.size);continue}
        const g=wordPic(r.t,l.m,l.o.size,l.o.color);l.p.drawImage(await doc.embedPng(g.u),{x:l.o.x,y:l.o.y-g.below,width:g.W,height:g.H});l.o.x+=g.W}}
    if(!doc.catalog.getAcroForm())return;const L=window.PDFLib,m=doc._wm;
    for(const tf of doc.getForm().getFields()){if(!(tf instanceof L.PDFTextField)||tf._wd)continue;const v=tf.getText()||'';if(!v||inFont(v,m.cov))continue;tf._wd=1;const f=await fullOf(doc,m,1);
      if(f&&inFont(v,fullCov[m.full])){tf.updateAppearances(f);continue}
      for(const f0 of [...doc._wf.keys()].slice(0,1))try{tf.updateAppearances(f0)}catch(e){}
      const sz0=+((tf.acroField.getDefaultAppearance()||'').match(/([\d.]+)\s+Tf/)||[])[1]||0;
      for(const w of tf.acroField.getWidgets()){const R=w.getRectangle(),many=tf.isMultiline();let sz=sz0||Math.min(11,R.height*.72);if(!many){const tw=measure(v,m,sz);if(tw>R.width-5)sz=sz*(R.width-5)/tw}
        const rows=[];for(const para of (many?v.split('\n'):[v.replace(/\n/g,' ')])){let line='';for(const wd of para.split(/ +/)){const t=line?line+' '+wd:wd;if(many&&line&&measure(t,m,sz)>R.width-5){rows.push(line);line=wd}else line=t}rows.push(line)}
        const MK=w.getAppearanceCharacteristics&&w.getAppearanceCharacteristics(),rgb=a=>a&&a.length===3?a.map(x=>x.toFixed(3)).join(' '):'';const bg=rgb(MK&&MK.getBackgroundColor()),bd=rgb(MK&&MK.getBorderColor()),W=R.width.toFixed(2),H=R.height.toFixed(2);
        let ops=(bg?`${bg} rg 0 0 ${W} ${H} re f\n`:'')+(bd?`${bd} RG .75 w .375 .375 ${(R.width-.75).toFixed(2)} ${(R.height-.75).toFixed(2)} re S\n`:'');const X={};let y=many?R.height-2-sz*1.12:(R.height-sz*.72)/2;
        for(const [i,t] of rows.entries()){if(t.trim()){const g=wordPic(t,m,sz,null);const im=await doc.embedPng(g.u);await im.embed();X['Im'+i]=im.ref;ops+=`q ${g.W.toFixed(2)} 0 0 ${g.H.toFixed(2)} 2 ${(y-g.below).toFixed(2)} cm /Im${i} Do Q\n`}y-=sz*1.25}
        const st=doc.context.stream(`/Tx BMC\n${ops}EMC`,{Type:'XObject',Subtype:'Form',BBox:doc.context.obj([0,0,R.width,R.height]),Resources:doc.context.obj({XObject:X})});w.setNormalAppearance(doc.context.register(st))}}}
  async function fonts(doc,only){try{await fk();if(!fontP)fontP=Promise.all(['Lato-Regular','Lato-Bold','EBGaramond-SemiBold','EBGaramond-SemiBoldItalic'].map(n=>fetch('vendor/fonts/'+n+'.ttf').then(r=>{if(!r.ok)throw new Error(n);return r.arrayBuffer()})));
      const [a,b,c,d]=await fontP;doc.registerFontkit(window.fontkit);const font=await doc.embedFont(a,{subset:false,features:NOLIG});if(only){wide(doc,[[font,'Lato-Regular']]);return {font,custom:true}}
      const F={font,bold:await doc.embedFont(b,{subset:true,features:NOLIG}),serif:await doc.embedFont(c,{subset:false,features:NOLIG}),ital:await doc.embedFont(d,{subset:false,features:NOLIG}),custom:true};
      wide(doc,[[F.font,'Lato-Regular'],[F.bold,'Lato-Bold'],[F.serif,'EBGaramond-SemiBold'],[F.ital,'EBGaramond-SemiBoldItalic']]);return F}
    catch(e){fontP=null;return null}}
  function toB64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
  function fromB64(b){b=String(b||'');const i=b.indexOf(',');if(b.startsWith('data:')&&i>0)b=b.slice(i+1);const bin=atob(b);const a=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)a[k]=bin.charCodeAt(k);return a}
  // a form written here with formatting (doc.rich): Lato and EB Garamond in regular / bold / italic / bold italic.
  //   R.l[n], R.g[n] with n = bold + 2 × italic. Garamond's bold is its SemiBold.
  let rfP=null;
  async function richFonts(doc){try{await fk();if(!rfP)rfP=Promise.all(['Lato-Regular','Lato-Bold','Lato-Italic','Lato-BoldItalic','EBGaramond-Regular','EBGaramond-SemiBold','EBGaramond-Italic','EBGaramond-SemiBoldItalic'].map(n=>fetch('vendor/fonts/'+n+'.ttf').then(r=>{if(!r.ok)throw new Error(n);return r.arrayBuffer()})));
      const B=await rfP;doc.registerFontkit(window.fontkit);const F=await Promise.all(B.map((b,i)=>doc.embedFont(b,{subset:!(i===4||i===6),features:NOLIG})));wide(doc,['Lato-Regular','Lato-Bold','Lato-Italic','Lato-BoldItalic','EBGaramond-Regular','EBGaramond-SemiBold','EBGaramond-Italic','EBGaramond-SemiBoldItalic'].map((n,i)=>[F[i],n]));return {l:F.slice(0,4),g:F.slice(4,8)}}
    catch(e){rfP=null;return null}}
  // the built-in font only knows Western European letters: anything else is dropped so a PDF is still made
  const MAP={'‘':"'",'’':"'",'“':'"','”':'"','–':'-','—':'-','…':'...','•':'*',' ':' ','→':'->'};
  const safe0=t=>String(t==null?'':t).replace(/[‘’“”–—…• →]/g,c=>MAP[c]).replace(/[^\x09\x0A\x20-\x7E\xA1-\xFF]/g,'');

  const safe=safe0;
  // ---------- fields a blank can carry
  const FIELDS=[['Person',[['name','Name'],['role','Role'],['email','Email'],['phone','Phone'],['addr','Address'],['guardian','Guardian'],['union','Union'],['credit','Credit']]],
    ['Production',[['title','Production'],['company','Company'],['producer','Producer'],['director','Director'],['dates','Shoot dates'],['today','Today’s date']]],
    ['Location',[['loc','Location'],['locAddr','Location address'],['owner','Owner'],['locDates','Location dates'],['fee','Fee'],['signer','Signer'],['signerT','Signer’s Title'],['reshoot','Reshoot Rights'],['power','Power']]],
    ['Signing',[['sig','Signature'],['init','Initials'],['sigP','Producer Signature'],['sigD','Director Signature']]]];
  // rec 91: a place to sign on an uploaded PDF is the same field as on a form written here. The production's own line (Producer or
  // Director) takes a stored signature; the other party's stays blank to sign.
  const SIGN={sig:1,init:1,sigP:'Producer',sigD:'Director'};
  const LABEL=Object.fromEntries(FIELDS.flatMap(g=>g[1]));
  // a form written here: [Director], [Production], [Name]… in the wording are replaced with what The Grove knows.
  // Matching ignores case and punctuation; a bracket that names nothing known is left as typed.
  const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const TOK=(()=>{const m={};FIELDS.forEach(g=>{if(g[0]!=='Signing')g[1].forEach(([k,l])=>{m[norm(l)]=k})});
    return Object.assign(m,{'production title':'title','production name':'title','title':'title','title of project':'title','film':'title','project':'title','production company':'company','production company name':'company','company name':'company',
      'date':'today','today':'today','dates':'dates','date s':'dates','shoot date':'dates','position':'role','full name':'name','printed name':'name','parent guardian':'guardian','location name':'loc','location owner':'owner','signer title':'signerT','reshoot':'reshoot','site fee':'fee','blank':'blank','blank line':'blank'})})();
  const tokKey=l=>TOK[norm(l)]||null;
  // whose line a signature line is: the production's own (its Producer or Director signs it here) or the other
  // party's, which always stays blank to sign by hand
  const prodRole=lab=>{const t=norm(lab);if(!t||/\b(owner|talent|performer|actor|crew member|parent|guardian|participant|releasor|licensor|witness|vendor)\b/.test(t))return null;if(/\bdirector\b/.test(t)&&!/\bdirector of\b/.test(t))return 'Director';if(/\b(co )?producers?\b|\bproduction\b|\bcompany\b/.test(t))return 'Producer';return null};
  const sigDay=at=>at?new Date(at).toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'}):'';
  // rec 91: one list of signature lines. A line placed in the wording and the same line listed for the end are one line, and it prints
  // where it was placed. [{k, lab, by}]: by = which placed line it is, so a signature already put on it moves there.
  function endSigns(D){const free=((D&&D.rich)||[]).filter(b=>b.ln==='sig').map((b,i)=>({i,l:norm(b.lab||'Signature')}));
    return ((D&&D.signs)||[]).map(x=>String(x).trim()).filter(Boolean).map((lab,i)=>{const j=free.findIndex(x=>x.l===norm(lab));const o={k:'s'+i,lab};if(j>=0)o.by=free.splice(j,1)[0].i;return o})}
  // the production's lines on a form: [{k, lab, role, alt}]
  function prodLines(form){const D=(form&&form.doc)||{};const out=[];
    if(D.t==='text'){const E=endSigns(D);E.forEach(x=>{if(x.by!=null)return;const role=prodRole(x.lab);if(role)out.push({k:x.k,lab:x.lab,role})});
      if(D.rich)D.rich.filter(b=>b.ln==='sig').forEach((b,i)=>{const lab=String(b.lab||'Signature').trim();const role=prodRole(lab);const al=E.find(x=>x.by===i);if(role)out.push(Object.assign({k:'b'+i,lab,role},al?{alt:al.k}:{}))})}
    else if(D.t==='memo')(D.secs||[]).forEach((S,i)=>{const lab=String(S.sign||'').trim();const role=lab&&prodRole(lab);if(role)out.push({k:'m'+i,lab,role})});
    if(!D.t){const n={};for(const x of (form&&form.flds)||[]){if(x.k!=='sigP'&&x.k!=='sigD')continue;const i=n[x.k]=(n[x.k]||0)+1;out.push({k:x.k+(i>1?i:''),lab:LABEL[x.k],role:SIGN[x.k]})}}
    return out}
  const TOKRE=()=>/\[([^\[\]\n]{1,40})\]/g;
  const TOKENS=FIELDS.filter(g=>g[0]!=='Signing').map(g=>[g[0],g[1].map(x=>x[1])]);
  function docKeys(form){const D=(form&&form.doc)||{};if(D.t!=='text')return DOCKEYS[D.t]||[];const out=[];let m;const re=TOKRE();while((m=re.exec(String(D.text||'')))){const k=tokKey(m[1]);if(k&&k!=='blank'&&!out.includes(k))out.push(k)}return out}
  // what a blank's printed label most likely asks for
  function guess(label){const t=String(label||'').toLowerCase().replace(/[_:]+/g,' ').trim();if(!t)return '';
    if(/signature|accepted by|sign here/.test(t))return '-';
    if(/describe|city|state|zip/.test(t))return '';
    if(/^of film|name of film|\bfilm\]?$/.test(t))return 'title';
    if(/sum of|\$\s*$/.test(t))return 'fee';
    if(/date of birth|dob/.test(t))return '';
    if(/relationship/.test(t))return '';
    if(/parent|guardian/.test(t))return 'guardian';
    if(/director/.test(t))return 'director';
    if(/producer/.test(t))return 'producer';
    if(/(film|project|production|picture)\b.*(name|title)|title of|name of (film|project)/.test(t))return 'title';
    if(/company/.test(t))return 'company';
    if(/e-?mail/.test(t))return 'email';
    if(/phone|tel\b|cell|mobile/.test(t))return 'phone';
    if(/address/.test(t))return /location|premises|property/.test(t)?'locAddr':'addr';
    if(/owner/.test(t))return 'owner';
    if(/location|premises|property/.test(t))return 'loc';
    if(/position|role|character|title/.test(t))return 'role';
    if(/credit/.test(t))return 'credit';
    if(/crew member|releasor|performer|talent|printed/.test(t))return 'name';
    if(/fee|amount|\$/.test(t))return 'fee';
    if(/name/.test(t))return 'name';
    if(/\bdate/.test(t))return '';
    return ''}

  const forLoc=k=>k==='name'?'owner':k==='phone'?'x:Tel':k==='role'?'x:Title':k==='addr'?'x:Address':k;
  // her two NYU releases arrive as a picture of the page inside a wider sheet (1313 × 714 pt): where the blanks are, and the
  // part of the sheet that is the page itself. x / y / w in points from the top-left; turned into fractions below.
  const PRE={release:{crop:[345,11,613,703],f:[['director',453,111.5,45],['title',729,152,50],['title',525,484,287],['name',497,502.5,358],['email',495,521,149],['phone',725,521,116],['x:NYU affiliation',520,540,127],['x:NYU ID',701.5,540,138],['x:Date',684,558.5,160]]},
    minor:{crop:[345,11,613,703],f:[['director',804.5,111,95],['title',443,186.5,205],['title',514,642.5,121],['name',475.5,658.5,179],['x:Date of birth',767.5,658.5,85],['guardian',537,674.5,116],['x:Relationship',770.5,674.5,84],['x:Date',681,690,174]]}};
  function preset(kind,W,H){const P=PRE[kind];if(!P||Math.abs(W-1313)>3||Math.abs(H-714)>3)return null;
    return {crop:P.crop.slice(),flds:P.f.map(([k,x,y,w])=>({k,p:0,x:x/W,y:(y-13)/H,w:w/W,h:14/H}))}}

  // ---------- finding the blank lines on a page
  // a PDF is opened once for all its pages; the same file asked for again gives the same bytes
  const OPEN=new WeakMap();async function docOf(bytes){await pdfjs();let p=OPEN.get(bytes);if(!p){p=pdfjsLib.getDocument({data:bytes.slice()}).promise;OPEN.set(bytes,p);p.catch(()=>OPEN.delete(bytes))}return p}
  let LAST=null;function bytesOf(u){if(!LAST||LAST.u!==u)LAST={u,b:fromB64(u)};return LAST.b}
  async function render(bytes,pn,scale){const pdf=await docOf(bytes);const pg=await pdf.getPage(pn+1);const v=pg.getViewport({scale});
    const c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);await pg.render({canvasContext:x,viewport:v}).promise;
    let text=[];try{const tc=await pg.getTextContent();text=tc.items.map(i=>{const [a,b,cc,d,e,f]=pdfjsLib.Util.transform(v.transform,i.transform);return {s:i.str,x:e,y:f,w:i.width*scale}})}catch(e){}
    return {c,n:pdf.numPages,W:v.width/scale,H:v.height/scale,text}}
  async function pages(bytes){const pdf=await docOf(bytes);const pg=await pdf.getPage(1);const v=pg.getViewport({scale:1});return {n:pdf.numPages,W:v.width,H:v.height}}
  async function detect(bytes){const out=[];const first=await pages(bytes);
    for(let pn=0;pn<first.n;pn++){const sc=2;const {c,text}=await render(bytes,pn,sc);const w=c.width,h=c.height;const d=c.getContext('2d').getImageData(0,0,w,h).data;const runs=[];
      for(let y=0;y<h;y++){let x0=-1;for(let x=0;x<=w;x++){const i=(y*w+x)*4;const dark=x<w&&d[i]<125&&d[i+1]<125&&d[i+2]<125;if(dark){if(x0<0)x0=x}else if(x0>=0){if(x-x0>=56)runs.push([y,x0,x]);x0=-1}}}
      const L=[];for(const [y,x0,x1] of runs){const m=L.find(m=>Math.abs(m[0]-y)<=3&&!(x1<m[1]-6||x0>m[2]+6));if(m){m[3]=Math.min(m[3],y);m[0]=y;m[1]=Math.min(m[1],x0);m[2]=Math.max(m[2],x1)}else L.push([y,x0,x1,y])}
      for(const [y1,x0,x1,y0] of L){if(y1-y0>5||x1-x0>w*0.9)continue;                       // a rule or a box edge, not a blank
        const row=L.filter(m=>Math.abs(m[0]-y1)<=5&&m[2]<=x0+2);let lab='';
        // the label: the words just before this blank, on its own line of text
        const it=text.find(t=>Math.abs(t.y-y1)<14&&t.x<=x0+4&&t.x+t.w>=x0-4&&/_{2,}/.test(t.s));
        if(it){const segs=it.s.split(/_{2,}/);const k=row.filter(m=>m[1]>=it.x-4).length;lab=(segs[k]||'').trim();if(/^[("\u201C]/.test(lab))lab='';if(!lab){const m=(segs[k+1]||'').match(/^\s*\(["\u201C]([^"\u201D]+)["\u201D]\)/);if(m)lab=m[1]}}
        if(!lab){const from=row.length?Math.max(...row.map(m=>m[2])):0;const same=text.filter(t=>Math.abs(t.y-y1)<14&&t.x<x0+4&&t.x>=from-4&&t.s.replace(/_/g,'').trim()).sort((a,b)=>a.x-b.x);if(same.length)lab=same.map(t=>t.s.split(/_{2,}/)[0]).join(' ').trim()}
        if(!lab){const under=text.filter(t=>t.y>y1+2&&t.y-y1<36&&t.x>=x0-8&&t.x<x1&&t.s.trim()).sort((a,b)=>a.x-b.x);if(under.length)lab=under.map(t=>t.s).join(' ').trim()}
        if(!lab&&x1-x0>w*0.72)continue;                                                       // a wide line with no label: a rule, or the rest of the blank above
        {const br=lab.lastIndexOf('[');if(br>=0&&lab.slice(br+1).trim())lab=lab.slice(br+1)}
        lab=lab.replace(/^[\s.,;)\]]+/,'').replace(/[\s:\[\](]+$/,'').slice(-48);
        const k=guess(lab);if(k==='-')continue;
        out.push({k:k||('x:'+(lab||'Blank')),p:pn,x:x0/w,y:(y1-26)/h,w:(x1-x0)/w,h:26/h})}}
    return out}

  // ---------- filling
  async function open(form){const L=await lib();const doc=await L.PDFDocument.load(fromB64(form.file.u));const pg=doc.getPage(0);const S0=pg.getSize();
    if(form.crop){const [x,y,w,h]=form.crop;pg.setMediaBox(x,S0.height-y-h,w,h);pg.setCropBox(x,S0.height-y-h,w,h)}return {L,doc,S0}}
  // optional watermark on a form (form.wm): 'seal' = the light can seal across each page, 'name' = Clementine Films in the bottom corner
  let wmP=null;
  //   'stamp' / 'open' = the small closed / open can stamp in a corner (corner tl · tr · bl · br, default top right)
  const stP={};
  async function stamp(doc,L,wm,pages,corner){if(!wm||wm==='none')return;pages=pages||doc.getPages();
    try{if(wm==='stamp'||wm==='open'){const src=wm==='open'?'wm_open.png':'wm_closed_r11.png';if(!stP[src])stP[src]=fetch(src).then(r=>{if(!r.ok)throw new Error('wm');return r.arrayBuffer()});let img;try{img=await doc.embedPng(await stP[src])}catch(x){delete stP[src];throw x}
        const c=/^(tl|tr|bl|br)$/.test(corner||'')?corner:'tr';for(const p of pages){const b=p.getCropBox();const w=36,h=w*img.height/img.width,m=22;p.drawImage(img,{x:c[1]==='l'?b.x+m:b.x+b.width-m-w,y:c[0]==='t'?b.y+b.height-m-h:b.y+m,width:w,height:h,opacity:0.85})}}
      else if(wm==='seal'){if(!wmP)wmP=fetch('wm_closed_r14.png').then(r=>{if(!r.ok)throw new Error('wm');return r.arrayBuffer()});const img=await doc.embedPng(await wmP);
        for(const p of pages){const b=p.getCropBox();const w=Math.min(b.width*0.6,360),h=w*img.height/img.width;p.drawImage(img,{x:b.x+(b.width-w)/2,y:b.y+(b.height-h)/2,width:w,height:h,opacity:0.12})}}
      else if(wm==='name'){let f=null;try{await fk();if(!fontP)fontP=Promise.all(['Lato-Regular','Lato-Bold','EBGaramond-SemiBold','EBGaramond-SemiBoldItalic'].map(n=>fetch('vendor/fonts/'+n+'.ttf').then(r=>{if(!r.ok)throw new Error(n);return r.arrayBuffer()})));doc.registerFontkit(window.fontkit);f=await doc.embedFont((await fontP)[3],{subset:true,features:NOLIG})}catch(e){f=await doc.embedFont(L.StandardFonts.TimesRomanItalic)}
        for(const p of pages){const b=p.getCropBox();p.drawText('Clementine Films',{x:b.x+26,y:b.y+18,size:11,font:f,color:L.rgb(0.741,0.318,0.012)})}}}
    catch(e){wmP=null;console.warn('watermark',e)}}
  async function fill(form,vals,o){o=o||{};const {L,doc,S0}=await open(form);await stamp(doc,L,form.wm,null,form.wmc);const FF=await fonts(doc,true);const font=FF?FF.font:await doc.embedFont(L.StandardFonts.Helvetica);const sf=FF?(t=>String(t==null?'':t)):safe;const F=doc.getForm();const pg=doc.getPages();vals=vals||{};const nth={},inks={};
    for(const l of prodLines(form)){const s=(o.sig||{})[l.k];if(s&&s.img)try{inks[l.k]=await doc.embedPng(fromB64(s.img))}catch(x){}}
    (form.flds||[]).forEach((f,i)=>{const p=pg[f.p];if(!p)return;const s=f.p===0?S0:p.getSize();const W=s.width,H=s.height;
      const w=f.w*W,h=Math.max(10,f.h*H),x=f.x*W,y=H-f.y*H-h;
      // a place to sign or initial: a fillable signature or initials field; the production's line takes its stored signature
      if(SIGN[f.k]){const n=nth[f.k]=(nth[f.k]||0)+1;const sg=inks[f.k+(n>1?n:'')];if(sg){const k=Math.min(Math.max(h,24)/sg.height,(w-4)/sg.width);p.drawImage(sg,{x:x+2,y,width:sg.width*k,height:sg.height*k});return}
        const tf=F.createTextField('g'+i+(f.k==='init'?'_initials':'_signature'));tf.addToPage(p,{x,y,width:w,height:h,font,borderWidth:0,backgroundColor:undefined,borderColor:undefined,textColor:L.rgb(0,0,0)});tf.setFontSize(f.k==='init'?Math.min(12,h*.72):Math.min(14,h*.72));return}
      const v=sf(f.k.startsWith('x:')?(vals[f.k]??f.v??''):(vals[f.k]??''));
      const tf=F.createTextField('g'+i+'_'+f.k.replace(/[^a-zA-Z0-9]+/g,'_'));tf.setText(v);tf.addToPage(p,{x,y,width:w,height:h,font,borderWidth:0,backgroundColor:o.cover?L.rgb(1,1,1):undefined,borderColor:undefined,textColor:L.rgb(0,0,0)});let sz=Math.min(11,h*0.72);if(v){const tw=font.widthOfTextAtSize(v,sz);if(tw>w-5)sz=sz*(w-5)/tw}tf.setFontSize(Math.max(5.5,sz))});
    F.updateFieldAppearances(font);if(o.flat){await wideDone(doc);F.flatten()};doc.setTitle(safe(o.title||form.n||''));return doc.save({updateFieldAppearances:false})}
  async function blank(list,vals){const L=await lib();const out=await L.PDFDocument.create();
    for(const {form,n} of list){if(!form||(!form.file&&!form.doc))continue;const src=await L.PDFDocument.load(form.doc?await docPdf(form,form.doc.t==='text'?(vals||{}):{},{flat:true}):fromB64(form.file.u));const P=src.getPages();
      const boxes=P.map((p,i)=>{const s=p.getSize();if(form.crop&&!form.doc&&i===0){const [x,y,w,h]=form.crop;return {left:x,bottom:s.height-y-h,right:x+w,top:s.height-y}}return {left:0,bottom:0,right:s.width,top:s.height}});
      const emb=await out.embedPages(P,boxes);for(let k=0;k<Math.max(1,n||1);k++){const made=[];emb.forEach((e,i)=>{const w=boxes[i].right-boxes[i].left,h=boxes[i].top-boxes[i].bottom;const np=out.addPage([w,h]);np.drawPage(e,{x:0,y:0,width:w,height:h});made.push(np)});if(form.wm&&!form.doc)await stamp(out,L,form.wm,made,form.wmc)}}
    return out.save()}

  // ---------- forms made here (no uploaded file): a deal memo, a notice poster
  //   doc {t:'memo', title, secs:[{h, items:[text], sign}]}      doc {t:'notice', text}
  const DOCKEYS={memo:['title','director','name','role','phone','email','credit'],notice:['locDates','company']};
  async function docPdf(form,vals,o){o=o||{};vals=vals||{};const D=form.doc||{};const L=await lib();const doc=await L.PDFDocument.create();const FF=await fonts(doc);const sf=FF?(t=>String(t==null?'':t)):safe0;
    const font=FF?FF.font:await doc.embedFont(L.StandardFonts.Helvetica),bold=FF?FF.bold:await doc.embedFont(L.StandardFonts.HelveticaBold),serif=FF?FF.serif:await doc.embedFont(L.StandardFonts.TimesRomanBold);const F=doc.getForm();
    const W=612,H=792,K=L.rgb(0.07,0.07,0.07);let pg,y,fi=0;
    const field=(k,x,yy,w,h,v)=>{const tf=F.createTextField('g'+(fi++)+'_'+k);tf.setText(sf(v||''));tf.addToPage(pg,{x,y:yy,width:w,height:h,font,borderWidth:0,backgroundColor:undefined,borderColor:undefined,textColor:K});tf.setFontSize(10)};
    // a fillable signature box sitting on each signature line (typed, or signed over in Acrobat / Preview); none where stored ink is placed
    const sigField=(x,yy,w)=>{const tf=F.createTextField('g'+(fi++)+'_signature');tf.addToPage(pg,{x,y:yy+1,width:w,height:24,font,borderWidth:0,backgroundColor:undefined,borderColor:undefined,textColor:K});tf.setFontSize(14)};
    // the production's own signature, where its owner clicked Sign on this person's copy (o.sig {line:{img,at,lab}}).
    // Only on the line it was placed on: if the line's wording has changed since, it stays blank.
    const SG=o.sig||{};
    const sigAt=async(k,lab)=>{const s=SG[k];if(!s||!s.img||!prodRole(lab)||(s.lab&&norm(s.lab)!==norm(lab)))return null;try{return {s,im:await doc.embedPng(fromB64(s.img))}}catch(x){return null}};
    const inkAt=(sg,x,yy,w,mh)=>{mh=mh||30;const mw=Math.min(w-8,190);const k=Math.min(mh/sg.im.height,mw/sg.im.width);pg.drawImage(sg.im,{x:x+4,y:yy+2,width:sg.im.width*k,height:sg.im.height*k})};
    if(D.t==='notice'){const M=54,CW=W-M*2;pg=doc.addPage([W,H]);const fillT=t=>sf(t).replace(/\[\s*DATE(\(S\)|S)?\s*\]/gi,vals.locDates||vals.dates||'[DATE(S)]').replace(/\[\s*(PRODUCTION )?COMPANY( NAME)?\s*\]/gi,vals.company||vals.title||'[PRODUCTION COMPANY NAME]');
      const paras=fillT(D.text||'').split(/\n\s*\n|\n/).map(x=>x.trim()).filter(Boolean);if(!paras.length){return doc.save()}
      const wrap=(t,f,sz,w)=>{const out=[];let line='';for(const word of t.split(/\s+/)){const tt=line?line+' '+word:word;if(f.widthOfTextAtSize(tt,sz)>w&&line){out.push(line);line=word}else line=tt}out.push(line);return out};
      // the first line is the headline; the rest is set as large as the page allows
      let sz=30,lay=null;for(;sz>=9;sz-=1){const hs=Math.min(54,sz*1.9);const hl=wrap(paras[0],bold,hs,CW);let h=hl.length*hs*1.15+sz*1.2;const body=paras.slice(1).map(p=>wrap(p,bold,sz,CW));for(const b of body)h+=b.length*sz*1.32+sz*0.9;if(h<=H-M*2){lay={hs,hl,body,h};break}}
      if(!lay)lay={hs:16,hl:wrap(paras[0],bold,16,CW),body:paras.slice(1).map(p=>wrap(p,bold,9,CW)),h:H-M*2};
      y=H-M-Math.max(0,(H-M*2-lay.h)/2);const center=(t,f,s)=>{pg.drawText(t,{x:(W-f.widthOfTextAtSize(t,s))/2,y:y-s,size:s,font:f,color:K})};
      for(const l of lay.hl){center(l,bold,lay.hs);y-=lay.hs*1.15}y-=sz*0.5;pg.drawRectangle({x:M,y,width:CW,height:2,color:K});y-=sz*0.7;
      for(const b of lay.body){for(const l of b){center(l,bold,sz);y-=sz*1.32}y-=sz*0.9}
      doc.setTitle(sf(form.n||'Notice'));return doc.save()}
    const M=54,CW=W-M*2;const page=()=>{pg=doc.addPage([W,H]);y=H-M};page();
    if(D.t==='text'&&D.rich&&D.rich.length){const R=await richFonts(doc);const BW={today:110,dates:130,locDates:130,fee:80,phone:110,blank:170};
      // block sizes: Title, Heading, Body. Titles and headings default to Garamond, body to Lato (her typography rule)
      const SZ={t:22,h:14,b:10.5},FAM={t:'g',h:'g',b:'l'};
      const fontOf=(fam,b,i)=>R?R[fam][(b?1:0)+(i?2:0)]:(b?bold:i&&fam==='g'?serif:fam==='g'?serif:font);
      const words=(blk)=>{const out=[];let sp=true;const st=blk.s||'b';
        for(const r of blk.r||[]){const fam=r.f||FAM[st],b=!!r.b||st!=='b',it=!!r.i;const f=fontOf(fam,b,it);const re=/\[([^\[\]\n]{1,40})\]|\s+|[^\s\[]+|\[/g;let m;const t=sf(r.t||'');
          while((m=re.exec(t))){const x=m[0];if(/^\s+$/.test(x)){sp=true;continue}const g=!sp&&out.length>0;sp=false;const key=m[1]!=null?tokKey(m[1]):null;
            if(!key){out.push({t:x,f,g,u:r.u,s:r.s});continue}
            const v=key==='blank'?'':String(vals[key]==null?'':vals[key]).trim();
            if(v)sf(v).split(/\s+/).filter(Boolean).forEach((w,i)=>out.push({t:w,f,g:i===0&&g,u:r.u,s:r.s}));else out.push({b:key,w:BW[key]||150,g})}}
        return out};
      const layout=(A,sz)=>{const lines=[];let line=[],x=0;const sw=(f)=>f.widthOfTextAtSize(' ',sz);
        for(const a of A){const w=a.b?a.w:a.f.widthOfTextAtSize(a.t,sz);const gap=line.length&&!a.g?sw(a.f||font):0;if(x+gap+w>CW&&line.length&&!a.g){lines.push(line);line=[{a,x:0,w}];x=w}else{line.push({a,x:x+gap,w,gap});x+=gap+w}}
        if(line.length)lines.push(line);return lines};
      let pi=0,si=0;const marks=[],EN=endSigns(D);
      for(const blk of D.rich){
        if(blk.ln){const lab=sf(blk.lab||(blk.ln==='sig'?'Signature':blk.ln==='ini'?'Initials':'Date')).trim();
          if(blk.ln==='sig'){if(y-58<M)page();y-=34;const w1=CW*0.6,w2=CW-w1-24;const at=si++,al=EN.find(x=>x.by===at);const sg=await sigAt('b'+at,lab)||(al?await sigAt(al.k,lab):null);pg.drawRectangle({x:M,y,width:w1,height:0.9,color:K});pg.drawText(lab,{x:M,y:y-13,size:9,font:bold,color:K});pg.drawRectangle({x:M+w1+24,y,width:w2,height:0.9,color:K});pg.drawText('Date',{x:M+w1+24,y:y-13,size:9,font:bold,color:K});if(sg)inkAt(sg,M,y,w1);else sigField(M+2,y,w1-4);field('date',M+w1+26,y+1,w2-2,14,sg?sigDay(sg.s.at):'');y-=22}
          else{const w=blk.ln==='ini'?110:170;if(y-48<M)page();y-=30;pg.drawRectangle({x:M,y,width:w,height:0.9,color:K});pg.drawText(lab,{x:M,y:y-13,size:9,font:bold,color:K});if(blk.ln==='ini'){const tf=F.createTextField('g'+(fi++)+'_initials');tf.addToPage(pg,{x:M+2,y:y+1,width:w-4,height:20,font,borderWidth:0,backgroundColor:undefined,borderColor:undefined,textColor:K});tf.setFontSize(12)}else field('date',M+2,y+1,w-4,14,'');y-=20}
          continue}
        const st=blk.s||'b',sz=SZ[st]||10.5,LH=sz*(st==='b'?1.48:1.25);const A=words(blk);
        if(!A.length){y-=st==='b'?7:sz*0.6;continue}
        const lines=layout(A,sz);if(st!=='b'&&y-LH*2<M)page();if(st!=='b'&&y<H-M-2)y-=st==='t'?4:8;
        for(const ln of lines){if(y-LH<M)page();for(const it of ln){const a=it.a;if(a.b){pg.drawRectangle({x:M+it.x,y:y-sz-2.5,width:it.w,height:0.8,color:K});field(a.b,M+it.x+1,y-sz-1.5,it.w-2,13.5,'');continue}
            pg.drawText(a.t,{x:M+it.x,y:y-sz,size:sz,font:a.f,color:K});
            // underline / strike run across the space before a word that shares the style
            const prev=ln[ln.indexOf(it)-1];const x0=M+it.x-(prev&&prev.a.u===a.u&&a.u&&it.gap?it.gap:0),x1=M+it.x+it.w;const th=Math.max(0.6,sz*0.06);
            if(a.u){const xs=prev&&prev.a.u&&it.gap?x0:M+it.x;pg.drawRectangle({x:xs,y:y-sz-sz*0.16,width:x1-xs,height:th,color:K})}
            if(a.s){const xs=prev&&prev.a.s&&it.gap?M+it.x-it.gap:M+it.x;pg.drawRectangle({x:xs,y:y-sz+sz*0.3,width:x1-xs,height:th,color:K})}}
          y-=LH}
        if(st==='t'){y-=6;pg.drawRectangle({x:M,y,width:CW,height:1.5,color:K});y-=18}else y-=st==='h'?4:5}
      {for(const EL1 of EN){if(EL1.by!=null)continue;const lab=sf(EL1.lab).trim();if(!lab)continue;if(y-62<M)page();y-=34;const w1=CW*0.6,w2=CW-w1-24;const sg=await sigAt(EL1.k,lab);pg.drawRectangle({x:M,y,width:w1,height:0.9,color:K});pg.drawText(lab,{x:M,y:y-13,size:9,font:bold,color:K});pg.drawRectangle({x:M+w1+24,y,width:w2,height:0.9,color:K});pg.drawText('Date',{x:M+w1+24,y:y-13,size:9,font:bold,color:K});if(sg)inkAt(sg,M,y,w1);else sigField(M+2,y,w1-4);field('date',M+w1+26,y+1,w2-2,14,sg?sigDay(sg.s.at):'');y-=22}}
      // initials at the foot of every page
      if(D.initAll){const P=doc.getPages();const left=(form.wm==='stamp'||form.wm==='open')&&form.wmc==='br';P.forEach((p,i)=>{const w=90,x=left?M+bold.widthOfTextAtSize('Initials',8)+6:W-M-w,yy=30;p.drawRectangle({x,y:yy,width:w,height:0.9,color:K});p.drawText('Initials',{x:x-bold.widthOfTextAtSize('Initials',8)-6,y:yy+2,size:8,font:bold,color:K});const tf=F.createTextField('g'+(fi++)+'_initials_p'+(i+1));tf.addToPage(p,{x:x+2,y:yy+1,width:w-4,height:18,font,borderWidth:0,backgroundColor:undefined,borderColor:undefined,textColor:K});tf.setFontSize(11)})}
      await stamp(doc,L,form.wm,null,form.wmc);F.updateFieldAppearances(font);if(o.flat){await wideDone(doc);F.flatten()};doc.setTitle(sf(form.n||'Form'));return doc.save({updateFieldAppearances:false})}
    if(D.t==='text'){const SZ=10.5,LH=15.5,BW={today:110,dates:130,locDates:130,fee:80,phone:110,blank:170};
      const ttl=sf(form.n||'Form');let ts=26;while(ts>14&&serif.widthOfTextAtSize(ttl,ts)>CW)ts--;pg.drawText(ttl,{x:M,y:y-ts,size:ts,font:serif,color:K});y-=ts+12;pg.drawRectangle({x:M,y,width:CW,height:1.5,color:K});y-=20;
      // a paragraph as words and blanks. g = no space before it (punctuation right after a blank stays attached)
      const atoms=t=>{const out=[];const k=t.indexOf(':');const hd=t.slice(0,Math.max(0,k));const lead=k>0&&k<60&&!/\[/.test(hd)&&/[A-Z]/.test(hd)&&hd===hd.toUpperCase()?k+1:0;const caps=t.length<90&&/[A-Z]/.test(t)&&t===t.toUpperCase()&&!/\[/.test(t);
        const re=/\[([^\[\]\n]{1,40})\]|\s+|[^\s\[]+|\[/g;let m,sp=true;
        while((m=re.exec(t))){const s=m[0];if(/^\s+$/.test(s)){sp=true;continue}const g=!sp&&out.length>0;sp=false;const f=caps||m.index<lead?bold:font;
          const key=m[1]!=null?tokKey(m[1]):null;
          if(!key){out.push({t:s,f,g});continue}
          const v=key==='blank'?'':String(vals[key]==null?'':vals[key]).trim();
          if(v){sf(v).split(/\s+/).filter(Boolean).forEach((w,i)=>out.push({t:w,f,g:i===0&&g}))}else out.push({b:key,w:BW[key]||150,g})}
        return {out,caps}};
      const lay=A=>{const lines=[];let line=[],x=0;const sw=font.widthOfTextAtSize(' ',SZ);
        for(const a of A){const w=a.b?a.w:a.f.widthOfTextAtSize(a.t,SZ);const gap=line.length&&!a.g?sw:0;if(x+gap+w>CW&&line.length&&!a.g){lines.push(line);line=[{a,x:0,w}];x=w}else{line.push({a,x:x+gap,w});x+=gap+w}}
        if(line.length)lines.push(line);return lines};
      for(const para of sf(D.text||'').split('\n')){const t=para.trim();if(!t){y-=7;continue}const A=atoms(t);const lines=lay(A.out);if(A.caps&&y-LH*2<M)page();
        for(const ln of lines){if(y-LH<M)page();for(const it of ln){if(it.a.b){pg.drawRectangle({x:M+it.x,y:y-SZ-2.5,width:it.w,height:0.8,color:K});field(it.a.b,M+it.x+1,y-SZ-1.5,it.w-2,13.5,'')}else pg.drawText(it.a.t,{x:M+it.x,y:y-SZ,size:SZ,font:it.a.f,color:K})}y-=LH}
        y-=5}
      {let si=0;for(const lab of (D.signs||[]).map(x=>sf(x).trim()).filter(Boolean)){if(y-62<M)page();y-=34;const w1=CW*0.6,w2=CW-w1-24;const sg=await sigAt('s'+(si++),lab);pg.drawRectangle({x:M,y,width:w1,height:0.9,color:K});pg.drawText(lab,{x:M,y:y-13,size:9,font:bold,color:K});pg.drawRectangle({x:M+w1+24,y,width:w2,height:0.9,color:K});pg.drawText('Date',{x:M+w1+24,y:y-13,size:9,font:bold,color:K});if(sg)inkAt(sg,M,y,w1);else sigField(M+2,y,w1-4);field('date',M+w1+26,y+1,w2-2,14,sg?sigDay(sg.s.at):'');y-=22}}
      await stamp(doc,L,form.wm,null,form.wmc);F.updateFieldAppearances(font);if(o.flat){await wideDone(doc);F.flatten()};doc.setTitle(sf(form.n||'Form'));return doc.save({updateFieldAppearances:false})}
    const blank=(lab,k,x,w)=>{pg.drawText(lab,{x,y:y-9,size:10,font:bold,color:K});const lw=bold.widthOfTextAtSize(lab,10)+8;pg.drawRectangle({x:x+lw,y:y-11,width:w-lw,height:0.9,color:K});field(k,x+lw+2,y-10,w-lw-2,14,vals[k])};
    const ttl=sf(D.title||'Crew Deal Memo');let ts=28;while(ts>16&&serif.widthOfTextAtSize(ttl,ts)>CW*0.5)ts--;pg.drawText(ttl,{x:M,y:y-27,size:ts,font:serif,color:K});
    {const tw=serif.widthOfTextAtSize(ttl,ts)+30;const yy=y;blank('Title of Project:','title',M+tw,CW-tw);y=yy-22;blank('Director:','director',M+tw,CW-tw);y=yy}
    y-=44;pg.drawRectangle({x:M,y,width:CW,height:1.5,color:K});y-=26;
    const colW=(CW-24)/2;for(const [a,ka,b,kb] of [['Crew Member Name:','name','Crew Position:','role'],['Phone:','phone','Email:','email'],['On Screen Credit:','credit','','']]){blank(a,ka,M,colW);if(b)blank(b,kb,M+colW+24,colW);y-=26}
    y-=10;
    const rich=(t,w)=>{const k=t.indexOf(':');const lead=k>0&&k<60&&t.slice(0,k)===t.slice(0,k).toUpperCase()?t.slice(0,k+1):'';const words=[];lead.split(/\s+/).filter(Boolean).forEach(x=>words.push([x,bold]));t.slice(lead.length).trim().split(/\s+/).filter(Boolean).forEach(x=>words.push([x,font]));const lines=[];let line=[],lw=0;
      for(const [x,f] of words){const ww=f.widthOfTextAtSize(x+' ',10);if(lw+ww>w&&line.length){lines.push(line);line=[];lw=0}line.push([x,f]);lw+=ww}if(line.length)lines.push(line);return lines};
    let mi=-1;for(const S of D.secs||[]){mi++;const items=(S.items||[]).map(sf).filter(x=>x.trim());if(y-60<M)page();if(S.h){pg.drawText(sf(S.h),{x:M,y:y-14,size:16,font:serif,color:K});y-=28}
      items.forEach((t,i)=>{const lines=rich(t,CW-26);if(y-lines.length*14-4<M)page();pg.drawText((i+1)+'.',{x:M,y:y-10,size:10,font:bold,color:K});for(const ln of lines){let x=M+26;for(const [w,f] of ln){pg.drawText(w,{x,y:y-10,size:10,font:f,color:K});x+=f.widthOfTextAtSize(w+' ',10)}y-=14}y-=5});
      if(S.sign){if(y-52<M-14)page();y-=22;const w1=CW*0.62,w2=CW-w1-24;const sg=await sigAt('m'+mi,S.sign);pg.drawRectangle({x:M,y,width:w1,height:0.9,color:K});pg.drawText(sf(S.sign),{x:M,y:y-13,size:9,font:bold,color:K});pg.drawRectangle({x:M+w1+24,y,width:w2,height:0.9,color:K});pg.drawText('Date:',{x:M+w1+24,y:y-13,size:9,font:bold,color:K});if(sg)inkAt(sg,M,y,w1,19);else sigField(M+2,y,w1-4);field('date',M+w1+26,y+1,w2-2,14,sg?sigDay(sg.s.at):'');y-=34}}
    await stamp(doc,L,form.wm,null,form.wmc);F.updateFieldAppearances(font);if(o.flat){await wideDone(doc);F.flatten()};doc.setTitle(sf(form.n||ttl));return doc.save({updateFieldAppearances:false})}
  // an older form's plain wording as formatted blocks: the title on top, leading caps in bold as before
  function richFrom(form){const D=(form&&form.doc)||{};const out=[{s:'t',r:[{t:String(form.n||'Form')}]}];
    for(const para of String(D.text||'').split('\n')){const t=para.trim();if(!t){out.push({s:'b',r:[]});continue}
      const k=t.indexOf(':');const hd=t.slice(0,Math.max(0,k));const caps=t.length<90&&/[A-Z]/.test(t)&&t===t.toUpperCase()&&!/\[/.test(t);
      if(caps)out.push({s:'b',r:[{t,b:1}]});else if(k>0&&k<60&&!/\[/.test(hd)&&/[A-Z]/.test(hd)&&hd===hd.toUpperCase())out.push({s:'b',r:[{t:t.slice(0,k+1),b:1},{t:t.slice(k+1)}]});else out.push({s:'b',r:[{t}]})}
    while(out.length>1&&!out[out.length-1].ln&&!(out[out.length-1].r||[]).length)out.pop();return out}
  // the plain words of formatted blocks (kept as doc.text so fill-ins are still found)
  const richText=B=>(B||[]).map(b=>b.ln?'':(b.r||[]).map(r=>r.t||'').join('')).join('\n');
  const make=(form,vals,o)=>form.doc?docPdf(form,vals,o):fill(form,vals,o);

  // ---------- an information form from a question list
  const ONE=['Short text','Phone','Email','Date'];
  const hex=(L,h)=>{const m=String(h||'').match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);return m?L.rgb(parseInt(m[1],16)/255,parseInt(m[2],16)/255,parseInt(m[3],16)/255):L.rgb(0.07,0.07,0.07)};
  // laid out like her own Cast & Crew Info Form: a serif title in the production's color, section bars, two answers to a
  // row with the question above each box, long answers and choices across the page
  async function infoPdf(qs,o){o=o||{};const L=await lib();const doc=await L.PDFDocument.create();const FF=await fonts(doc);const font=FF?FF.font:await doc.embedFont(L.StandardFonts.Helvetica),bold=FF?FF.bold:await doc.embedFont(L.StandardFonts.HelveticaBold),serif=FF?FF.serif:await doc.embedFont(L.StandardFonts.TimesRomanBold),ital=FF?FF.ital:await doc.embedFont(L.StandardFonts.TimesRomanBoldItalic);const F=doc.getForm();const safe=FF?(t=>String(t==null?'':t)):safe0;
    const W=612,H=792,M=43,CW=W-M*2,G=10,HALF=(CW-G)/2;let pg=null,y=0,sec='',n=0;const K=L.rgb(0.07,0.07,0.07),T=hex(L,o.theme),O=L.rgb(0.741,0.318,0.012),LINE=L.rgb(0.79,0.75,0.69),BOX=L.rgb(0.98,0.965,0.945),RED=L.rgb(0.69,0,0.07);
    const wrap=(t,f,sz,w)=>{const out=[];for(const para of safe(t).split('\n')){let line='';for(const word of para.split(/\s+/)){const tt=line?line+' '+word:word;if(f.widthOfTextAtSize(tt,sz)>w&&line){out.push(line);line=word}else line=tt}out.push(line)}return out};
    const page=()=>{pg=doc.addPage([W,H]);y=H-M};
    const need=h=>{if(y-h<M+16)page()};
    const bar=s=>{pg.drawRectangle({x:M,y:y-19,width:CW,height:19,color:T});pg.drawText(safe(s).toUpperCase(),{x:M+6,y:y-13,size:8.5,font:bold,color:L.rgb(1,1,1)});y-=30};
    const label=(q,x,w)=>{const ls=wrap(q.f,bold,8.5,w-(q.req?8:0));ls.forEach((l,i)=>{pg.drawText(l,{x,y:y-8-i*11,size:8.5,font:bold,color:K});if(q.req&&i===ls.length-1)pg.drawText('*',{x:x+bold.widthOfTextAtSize(l,8.5)+3,y:y-8-i*11,size:8.5,font:bold,color:RED})});return ls.length*11+4};
    const box=(nm,x,yy,w,h,v,multi)=>{const tf=F.createTextField(nm);if(multi)tf.enableMultiline();tf.setText(safe(v||''));tf.addToPage(pg,{x,y:yy,width:w,height:h,font,borderWidth:0.75,borderColor:LINE,backgroundColor:BOX,textColor:K});tf.setFontSize(10)};
    page();pg.drawText(safe(o.head||'Information Form'),{x:M,y:y-22,size:FF?26:24,font:serif,color:T});y-=34;
    if(o.sub){pg.drawText(safe(o.sub),{x:M,y:y-8,size:8,font:bold,color:K});y-=15}
    pg.drawText((qs.some(q=>q.inc!==false&&q.req)?'* required   \xB7   ':'')+'Kept confidential to the producing team.',{x:M,y:y-8,size:8,font,color:K});y-=24;
    const Q=qs.filter(q=>q.inc!==false&&q.t!=='Signature'||q.inc!==false&&q.t==='Signature');
    for(let i=0;i<Q.length;i++){const q=Q[i];const nm='q_'+q.id;const val=o.vals&&o.vals[q.id];
      if(q.t==='Page break'){page();continue}
      if((q.sec||'')!==sec){sec=q.sec||'';if(sec){const lead=q.t==='Long text'?96:ONE.includes(q.t)?84:q.t==='Signature'?90:76;if(y-lead<M+16)page();else if(n)y-=6;bar(sec)}}n++;
      if(q.t==='Section note'||q.t==='Agreement terms'){for(const l of wrap(q.f,font,9,CW)){need(12);pg.drawText(l,{x:M,y:y-9,size:9,font:/^[A-Z ,&']+:?$/.test(l)?bold:font,color:K});y-=12}y-=8;continue}
      if(q.t==='Signature'){need(46);pg.drawRectangle({x:M,y:y-30,width:HALF,height:0.9,color:K});pg.drawText(safe(q.f)+(q.req?' *':''),{x:M,y:y-41,size:8.5,font:bold,color:K});
        const nx=Q[i+1];if(nx&&nx.t==='Date'&&(nx.sec||'')===sec){box('q_'+nx.id,M+HALF+G,y-31,HALF*0.6,20,'');pg.drawText(safe(nx.f)+(nx.req?' *':''),{x:M+HALF+G,y:y-41,size:8.5,font:bold,color:K});i++}y-=52;continue}
      if(ONE.includes(q.t)){const nx=Q[i+1];const pair=nx&&ONE.includes(nx.t)&&(nx.sec||'')===sec;const lh=Math.max(wrap(q.f,bold,8.5,HALF-8).length,pair?wrap(nx.f,bold,8.5,HALF-8).length:1)*11+4;need(lh+30);
        label(q,M,HALF);if(pair)label(nx,M+HALF+G,HALF);y-=lh;box(nm,M,y-21,pair?HALF:HALF,21,val);if(pair){box('q_'+nx.id,M+HALF+G,y-21,HALF,21,o.vals&&o.vals[nx.id]);i++}y-=31;continue}
      if(q.t==='Long text'){const lh=wrap(q.f,bold,8.5,CW-8).length*11+4;need(lh+46);label(q,M,CW);y-=lh;box(nm,M,y-34,CW,34,val,true);y-=44;continue}
      const opts=q.t==='Yes/No'?['Yes','No']:String(q.opt||'').split(';').map(x=>x.trim()).filter(Boolean);const hint=q.t==='Choose any'?'(tick any)':'(tick one)';const ls=wrap(q.f,bold,8.5,CW-60);need(ls.length*11+28);
      ls.forEach((l,k)=>{pg.drawText(l,{x:M,y:y-8-k*11,size:8.5,font:bold,color:K});if(k===ls.length-1){let x=M+bold.widthOfTextAtSize(l,8.5)+3;if(q.req){pg.drawText('*',{x,y:y-8-k*11,size:8.5,font:bold,color:RED});x+=8}pg.drawText(hint,{x:x+3,y:y-8-k*11,size:8,font,color:K})}});y-=ls.length*11+5;
      let x=M;const rg=q.t==='Choose any'?null:F.createRadioGroup(nm);
      opts.forEach((op,k)=>{const tw=font.widthOfTextAtSize(safe(op),9)+34;if(x+tw>W-M&&x>M){x=M;y-=16;need(18)}
        if(rg)rg.addOptionToPage(safe(op)||('o'+k),pg,{x,y:y-11,width:10,height:10,borderWidth:0.75,borderColor:K,backgroundColor:L.rgb(1,1,1)});
        else{const cb=F.createCheckBox(nm+'_'+k);cb.addToPage(pg,{x,y:y-11,width:10,height:10,borderWidth:0.75,borderColor:K,backgroundColor:L.rgb(1,1,1)})}
        pg.drawText(safe(op),{x:x+15,y:y-9.5,size:9,font,color:K});x+=tw});
      if(rg&&val){try{const v=safe(val);if(opts.map(op=>safe(op)).includes(v))rg.select(v)}catch(e){}}
      y-=22}
    doc.getPages().forEach((p,i,a)=>{if(o.mark!==false){const t='Clementine Films';p.drawText(t,{x:W-M-ital.widthOfTextAtSize(t,9.5),y:26,size:9.5,font:ital,color:O})}if(a.length>1)p.drawText(`${i+1} of ${a.length}`,{x:M,y:26,size:7.5,font,color:K})});
    doc.setTitle(safe((o.head||'')+' '+(o.title||'')));doc.setSubject('grove-info|'+(o.kind||'')+'|'+(o.pid||''));F.updateFieldAppearances(font);return doc.save({updateFieldAppearances:false})}
  // answers typed into a returned form: {question id: answer}. A "Choose any" comes back as the ticked option numbers.
  async function read(bytes){const L=await lib();const doc=await L.PDFDocument.load(bytes,{ignoreEncryption:true});const sub=String(doc.getSubject()||'');const m=sub.match(/^grove-info\|([^|]*)\|(.*)$/);const vals={};let F;try{F=doc.getForm()}catch(e){return {ok:false,vals}}
    for(const f of F.getFields()){const n=f.getName();if(!n.startsWith('q_'))continue;const id=n.slice(2);
      try{if(f instanceof L.PDFTextField)vals[id]=f.getText()||'';else if(f instanceof L.PDFRadioGroup)vals[id]=f.getSelected()||'';else if(f instanceof L.PDFCheckBox){const mm=id.match(/^(.*)_(\d+)$/);if(mm&&f.isChecked())(vals[mm[1]]=vals[mm[1]]||[]).push(+mm[2])}}catch(e){}}
    return {ok:!!m,kind:m?m[1]:'',pid:m?m[2]:'',vals}}

  function save(bytes,name){const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download=String(name||'form').replace(/[\\/:*?"<>|]+/g,' ')+'.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000)}
  /* CR56: a file opens under its own name, so the tab and Save say which form or draft it is. The offline copy (sw.js) hands it over from file/<name>;
     without it (a first visit, a browser that keeps none) it opens as before. Kept 10 minutes, on this device only */
  const FC='grove-file';try{if(window.caches)caches.delete(FC)}catch(x){}
  const nameFor=(n,t)=>{const x={'application/pdf':'.pdf','image/png':'.png','image/webp':'.webp','image/jpeg':'.jpg'}[t]||'';n=String(n||'').replace(/[\\/:*?"<>|#%\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,120);return !n?'':x&&!/\.[a-z0-9]{2,5}$/i.test(n)?n+x:n};
  function show(bytes,type,name){type=type||'application/pdf';const n=nameFor(name,type);const sw=navigator.serviceWorker&&navigator.serviceWorker.controller;if(!n||!sw||!window.caches)return showB(bytes,type);
    const w=window.open('','_blank');if(!w)return showB(bytes,type);const u=new URL('file/'+encodeURIComponent(n),location.href.split(/[?#]/)[0]).href;
    caches.open(FC).then(c=>c.put(u,new Response(new Blob([bytes],{type}),{headers:{'content-type':type,'content-disposition':"inline; filename*=UTF-8''"+encodeURIComponent(n)}}))).then(()=>{w.location=u;setTimeout(()=>caches.open(FC).then(c=>c.delete(u)).catch(()=>{}),6e5)}).catch(()=>{w.location=URL.createObjectURL(new Blob([bytes],{type}))})}
  // a kept file's pages as pictures (the Closed Set Memo behind a call sheet): [{src,w,h}]
  async function pics(u){if(!/^data:application\/pdf/.test(u)){const im=new Image();await new Promise((r,j)=>{im.onload=r;im.onerror=j;im.src=u});return [{src:u,w:im.naturalWidth,h:im.naturalHeight}]}
    await pdfjs();const pdf=await pdfjsLib.getDocument({data:fromB64(u)}).promise;const out=[],c=document.createElement('canvas');
    for(let i=1;i<=pdf.numPages;i++){const pg=await pdf.getPage(i),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:1600/Math.max(v0.width,v0.height)});c.width=Math.round(v.width);c.height=Math.round(v.height);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
      await pg.render({canvasContext:x,viewport:v}).promise;out.push({src:c.toDataURL('image/jpeg',.88),w:c.width,h:c.height})}
    c.width=c.height=0;try{pdf.destroy()}catch(x){}return out}
  function showB(bytes,type){const url=URL.createObjectURL(new Blob([bytes],{type:type||'application/pdf'}));window.open(url,'_blank');setTimeout(()=>URL.revokeObjectURL(url),60000)}
  // P34 (Dec 21): one size for every PDF kept in a production. A record bigger than one Firestore document is kept in pieces by the
  // data layer (grove-data.js PART), so 10 MB fits; past that it belongs in Drive.
  // P34 + her answer (Dec 21, 3:50 AM): a PDF over 10 MB is re-saved with its pages as images at a lower resolution (scans stay readable);
  // if it is still over, the caller offers Link. Returns a data: URL, or '' when it can't be kept here.
  async function shrinkPdf(buf,dpi,q){await pdfjs();const L=await lib();const src=await pdfjsLib.getDocument({data:buf.slice(0)}).promise;const out=await L.PDFDocument.create();
    for(let i=1;i<=src.numPages;i++){const pg=await src.getPage(i);const v1=pg.getViewport({scale:1});const v=pg.getViewport({scale:dpi/72});const cv=document.createElement('canvas');cv.width=Math.ceil(v.width);cv.height=Math.ceil(v.height);
      const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);await pg.render({canvasContext:x,viewport:v}).promise;
      const jpg=await new Promise(r=>cv.toBlob(b=>r(b),'image/jpeg',q));const im=await out.embedJpg(new Uint8Array(await jpg.arrayBuffer()));const P=out.addPage([v1.width,v1.height]);P.drawImage(im,{x:0,y:0,width:v1.width,height:v1.height});cv.width=cv.height=0}
    return new Uint8Array(await out.save())}
  async function keepPdf(file,onWork){const buf=await file.arrayBuffer();if(buf.byteLength<=MAXPDF)return 'data:application/pdf;base64,'+toB64(new Uint8Array(buf));
    if(onWork)onWork();for(const [dpi,q] of [[150,0.72],[110,0.6],[85,0.5]]){let u8=null;try{u8=await shrinkPdf(buf,dpi,q)}catch(x){return ''}if(u8&&u8.length<=MAXPDF)return 'data:application/pdf;base64,'+toB64(u8)}return ''}
  // a pasted link to a paper kept elsewhere (Drive, email): one ask, the same everywhere
  async function askLink(title){const v=await GroveAsk.text(title||'Link to the File','','Paste a Drive or other link');const u=String(v||'').trim();if(!u)return '';if(!/^https?:\/\//i.test(u)){if(typeof toast==='function')toast('Paste a full link that starts with https://');return ''}return u}
  const MAXPDF=10e6;
  window.GroveForms={bytesOf,MAXPDF,keepPdf,askLink,tooBig:'This PDF is still over 10 MB after shrinking it. Use Link instead.',richFrom,richText,fonts,docPdf,make,prodLines,prodRole,DOCKEYS,docKeys,tokKey,TOKENS,forLoc,lib,pdfjs,toB64,fromB64,safe,FIELDS,LABEL,guess,preset,render,pages,detect,fill,blank,infoPdf,read,save,show,pics};
})();
