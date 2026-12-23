// Opening another tool from partway down starts at its top (a phone landed on an empty page); the same tool's own redraw stays put
export default async function(page,ok,shot,errs){const w=ms=>page.waitForTimeout(ms);const y=()=>page.evaluate(()=>[GroveBoard.tool(),document.querySelector('main').scrollTop+scrollY,!!document.querySelector('.gk-prop')]);
 const down=()=>page.evaluate(()=>{const m=document.querySelector('main');m.scrollTop=1400;return m.scrollTop});
 await page.evaluate(()=>GroveShell.tool('people'));await w(1500);
 for(let k=1;k<=2;k++)for(const n of ['Clearances & Releases','Locations','Call Sheets','Budget & Books','Schedule','On-Set Paperwork','DPRs','Production & Set Needs','People']){const b=await down();await w(300);await page.getByText(n,{exact:true}).first().click();await w(2000);const a=await y();ok(`#${k} ${n} opens at its top (left at ${b})`,a[1]===0&&!a[2])}
 // staying on a page: a redraw keeps the place
 await page.evaluate(()=>GroveShell.tool('clear','Clearances'));await w(1500);const b=await down();await page.evaluate(()=>render());await w(800);ok('a redraw stays where it was ('+b+')',b>50&&Math.abs((await y())[1]-b)<3);
 await page.evaluate(()=>GroveShell.tool('clear','Clearances'));await w(800);ok('opening the page you are on does not jump',Math.abs((await y())[1]-b)<3);ok('no page errors',!errs.length)}
