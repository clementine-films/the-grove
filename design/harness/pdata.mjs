import fs from 'fs';
export default async function(page){await page.evaluate(()=>GroveShell.tool("people","Roster"));await page.waitForTimeout(2000);const d=await page.evaluate(()=>{const H=GroveBoard.handle?GroveBoard.handle():null;
 const crew=GrovePeople.crewRoles().map(x=>({id:x.p.id,dept:x.r.dept,title:x.r.title,name:x.p.name,union:x.p.union||'',cell:(GrovePeople.contact(x.p.id)||{}).cell||'',email:(GrovePeople.contact(x.p.id)||{}).email||'',start:x.p.start,drives:x.p.drives,book:x.p.book,pref:x.p.pref||'',pron:x.p.pronouns||'',memo:GroveClear.memoSt?GroveClear.memoSt(x.p.id):null,nyuAff:x.p.nyuAff||'',nyuTr:x.p.nyuTr||'',notes:x.p.notes||'',minor:!!x.p.minor}));
 const cast=Object.keys(CAST).map(k=>{const p=GrovePeople.castPP(k);const c=CAST[k];return {ck:k,id:p.id,ch:c.ch,name:GrovePeople.nameOf(p),union:p.union,sup:!!c.sup,cell:(GrovePeople.contact(p.id)||{}).cell||'',start:p.start,drives:p.drives,book:p.book,av:GrovePeople.avOf?GrovePeople.avOf(p):null,skills:p.skills||'',sizes:p.sizes||{},agent:p.agent||'',notes:p.notes||''}});
 const dp=GrovePeople.dpRoles().map(r=>{const p=GrovePeople.dpPP(r);return {role:r,id:p.id,name:p.name,union:p.union,cell:(GrovePeople.contact(p.id)||{}).cell||'',start:p.start,drives:p.drives,book:p.book}});
 const bg=GroveCast.bgConfirmed();
 const days=Object.keys(DAYS).map(d=>[d,DAYS[d].iso]);
 return {crew,cast,dp,bg,days,nyu:GroveShell.isNYU()}});
 fs.writeFileSync('pdata.json',JSON.stringify(d,null,1))}
