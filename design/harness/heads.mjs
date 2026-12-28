// A heading typed in The Grove prints on the Final Script and in Sides (Dec 28). Scenes are found by what they are, so it runs on any sample
export default async(page,ok,shot,errs)=>{const w=ms=>page.waitForTimeout(ms),ev=(f,a)=>page.evaluate(f,a);
 const pdf=()=>ev(async()=>{const o=await GrovePB.made('script');await GroveForms.pdfjs();const p=await pdfjsLib.getDocument({data:o.data.slice()}).promise;const T=[];for(let i=1;i<=p.numPages;i++)T.push((await (await p.getPage(i)).getTextContent()).items.map(x=>x.str).filter(x=>x.trim()).join('|'));return T});
 const heads=()=>ev(()=>Object.fromEntries(Object.keys(SCRIPTS).filter(k=>S[k]&&!S[k].cut&&GroveLined.lines(k).length).map(k=>[k,[GroveLined.lines(k)[0].t,GroveLined.headText(k)]])));
 await ev(()=>GroveShell.tool('sched','Schedule'));await w(2500);await page.mouse.click(700,5);const h0=await heads();ok('nobody typed one: every heading is the script’s own line',Object.values(h0).every(x=>x[0]===x[1]));const p0=await pdf();
 const pick=await ev(()=>{const D=Object.keys(BOARD).map(Number);for(const d of D)for(const r of dayBoard()[d])if(r.t==='STRIP'&&S[r.sc]&&!S[r.sc].part&&(SCRIPTS[r.sc]||{}).text&&!(S[r.sc].tods||[]).length){const p=GroveSlug.parseHead(SCRIPTS[r.sc].text.split('\n')[0]);if(p.ie&&p.tod&&p.set)return {d,k:String(r.sc),tod:p.tod}}});
 await ev(()=>GroveShell.tool('sched','Schedule'));await w(1200);await page.mouse.click(700,5);
 const fp0=await ev(()=>GrovePB.scriptDate());
 // the day's Sides
 const sides=()=>ev(async d=>{const P=await Promise.resolve(GroveSides.build(d)).catch(()=>null);const L=Array.isArray(P)?P:P?[P]:[];return L.map(x=>typeof x==='string'?x.replace(/<[^>]+>/g,' '):x.textContent||'').join(' ').replace(/\s+/g,' ')},pick.d);
 const s0=await sides();
 // through the scene panel, as she does
 await ev(k=>{selSc=k;render()},pick.k);await w(700);
 const typed=await ev(k=>{const i=[...document.querySelectorAll('input,textarea')].find(x=>/setSet\(/.test(x.getAttribute('onchange')||''));if(!i)return 0;i.id='t_set';return 1},pick.k);
 if(typed){const i=page.locator('#t_set');if(await i.isVisible()){await i.fill('Test Hall');await i.press('Tab')}else await ev(k=>setSet(k,'Test Hall'),pick.k)}else await ev(k=>setSet(k,'Test Hall'),pick.k);await w(500);
 const nt=pick.tod==='NIGHT'?'DAWN':'NIGHT';await ev(([k,t])=>{setSet(k,null,'Corner');setS(k,'dn',t);setS(k,'ie',S[k].ie==='EXT'?'INT':'EXT')},[pick.k,nt]);await w(400);
 const h1=await heads();const want=`${h0[pick.k][0].trim().startsWith('EXT')?'INT':'EXT'}. TEST HALL ~ CORNER`;console.log(typed,want,nt.length);
 ok('I/E, set and time of day typed here make the printed heading',h1[pick.k][1].replace(/[–—-]/g,"~").startsWith(want)&&h1[pick.k][1].includes(nt));
 {const x=Object.keys(h1).filter(k=>!h0[k]);if(x.length)console.log('new scenes',x)}ok('no other scene’s heading changed',Object.keys(h1).every(k=>k===pick.k||h0[k]&&h1[k][1]===h0[k][1]));
 const p1=await pdf();const J=p1.join('|').replace(/\|/g,' ');ok('the PDF prints it, and not the old line for that scene',J.replace(/\s+/g,' ').includes(h1[pick.k][1])&&J.split(h0[pick.k][0]).length===p0.join('|').replace(/\|/g,' ').split(h0[pick.k][0]).length-1);
 ok('the same number of pages, or one more if it wraps',p1.length-p0.length<=1);
 const s1=await sides();ok('Sides print it too',/TEST HALL [–-] CORNER/.test(s1)&&!s0.includes('TEST HALL'));
 const td=await ev(()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`});ok('Last Revised is the day it was typed',await ev(()=>GrovePB.scriptDate())===td);
 // tags
 await ev(k=>GroveSD.modAdd?GroveSD.modAdd(k,'Dream'):setS(k,'mods',['DREAM']),pick.k);await w(300);ok('a heading tag added here prints',/\(DREAM\)/.test((await heads())[pick.k][1]));
 await ev(k=>setS(k,'mods',[]),pick.k);ok('and off again',!/DREAM/.test((await heads())[pick.k][1]));
 await ev(k=>setS(k,'story','7'),pick.k);const other=Object.keys(h0).find(k=>k!==pick.k);await ev(k=>setS(k,'story','7'),other);ok('a script day alone never changes the line',(await heads())[other][1]===h0[other][0]);
 // upload older / not
 const PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
 const up=at=>ev(([P,at])=>{GroveShell.handle().put('pbx~F1_script',{t:'pbx',ar:'clear',w:['clear'],d:{u:P,n:'Mine.png',at}})},[PNG,at]);const row=async()=>{await ev(()=>GroveShell.tool('clear','Production Book'));await w(1200);return ev(()=>{const el=[...document.querySelectorAll('[data-it]')].find(x=>x.dataset.it==='F1|script');return el?el.innerText:''})};
 await up(await ev(()=>Date.now()+60000));ok('an upload after the change isn’t called older',!/Older/.test(await row()));await up(await ev(()=>Date.now()-864e5));ok('one from before it is',/Older Than the Current Draft/.test(await row()));
 // back to what was written
 await ev(([k,h])=>{const p=GroveSlug.parseHead(h);setS(k,'ie',p.ie);setS(k,'dn',p.tod);setSet(k,p.set,'')},[pick.k,h0[pick.k][0]]);await w(300);ok('typed back to the original: the script’s own line again, letter for letter',(await heads())[pick.k][1]===h0[pick.k][0]);
 await ev(k=>setSet(k,'Test Hall',''),pick.k);await ev(()=>GroveShell.tool('sched','Schedule'));await w(700);await ev(()=>GroveShell.tool('onset'));await w(700);ok('still there after leaving and coming back',/TEST HALL/.test((await heads())[pick.k][1]));
 // a part whose heading was written for it stays off the page
 const q=await ev(k=>{const t=SCRIPTS[k].text;S.zz=JSON.parse(JSON.stringify(S[k]));S.zz.part='part';S.zz.gEd=1;S.zz.set='MADE UP ROOM';SCRIPTS.zz={text:'INT. SOMETHING - DAY\nShe waits.\n'};return 1},pick.k);const p3=await pdf();ok('a split part’s own heading isn’t added to the script',!/MADE UP ROOM/.test(p3.join('|'))&&/She waits/.test(p3.join('|').replace(/\|/g,' ')));await ev(()=>{delete S.zz;delete SCRIPTS.zz});
 ok('no page errors',!errs.length)}
