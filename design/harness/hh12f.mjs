// Stage B (12): HB34, an uploaded form of nine pages: fields found and shown on every page, and printed there
import {execSync} from 'child_process';
export default async function(page,ok,shot,errs){const W=t=>page.waitForTimeout(t),E=(f,a)=>page.evaluate(f,a);
 execSync(`python3 -c "
from reportlab.pdfgen import canvas
c=canvas.Canvas('/tmp/nine.pdf',pagesize=(612,792))
for i in range(9):
    c.setFont('Helvetica',12);c.drawString(60,740,'Page %d of the agreement'%(i+1))
    if i in (0,8):
        c.drawString(60,300,'Name');c.line(110,298,400,298);c.drawString(60,250,'Date');c.line(110,248,300,248)
    c.showPage()
c.save()"`);
 await E(()=>GroveShell.tool('clear'));await W(2000);await E(()=>GroveClear.open('Forms'));await W(1200);await page.evaluate(()=>GroveClear.fnew());await W(700);
 await page.setInputFiles('#clFile','/tmp/nine.pdf');await page.fill('#clName','Nine Pages');await page.click('#clGo');await W(6000);
 const f=await E(()=>{const f=GroveBoard.handle().all('clf').map(r=>r.d).find(x=>x.n==='Nine Pages');return f&&{n:f.file.pages,p:[...new Set((f.flds||[]).map(x=>x.p))]}});
 ok('HB34 every page is read',!!f&&f.n===9&&f.p.includes(0)&&f.p.includes(8));if(!f||!f.p.includes(8))console.log(JSON.stringify(f));
 const n=await E(()=>document.querySelectorAll('.cl-pg').length);ok('HB34 every page shows',n===9);ok('page nine is drawn',await E(()=>{const c=document.querySelectorAll('.cl-pg canvas')[8];return !!c&&c.width>50}));
 for(let i=0;i<2;i++){await E(()=>GroveShell.hub());await W(700);await E(()=>GroveShell.tool('clear'));await W(1200);await E(()=>GroveClear.open('Forms'));await W(1000)}ok('no errors',!errs.length);await shot('nine')}
