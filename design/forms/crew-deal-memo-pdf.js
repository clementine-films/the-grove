const fs=require('fs');const R='/home/claude/the-grove/';const L=require(R+'vendor/pdf-lib.min.js');const fontkit=require(R+'vendor/fontkit.umd.min.js');
const P=JSON.parse(fs.readFileSync('memo.json','utf8'));const fb=n=>fs.readFileSync(R+'vendor/fonts/'+n+'.ttf');
(async()=>{const doc=await L.PDFDocument.create();doc.registerFontkit(fontkit);const font=await doc.embedFont(fb('Lato-Regular'),{subset:true}),bold=await doc.embedFont(fb('Lato-Bold'),{subset:true}),serif=await doc.embedFont(fb('EBGaramond-SemiBold'),{subset:false});
 const W=612,H=792,M=54,CW=W-M*2,K=L.rgb(0.07,0.07,0.07);let pg,y;const page=()=>{pg=doc.addPage([W,H]);y=H-M};page();
 const blank=(lab,x,w)=>{pg.drawText(lab,{x,y:y-9,size:10,font:bold,color:K});const lw=bold.widthOfTextAtSize(lab,10)+8;pg.drawRectangle({x:x+lw,y:y-11,width:w-lw,height:0.9,color:K})};
 // the document's title with the project's title beside it
 // the document's title, with the project and its director beside it
 pg.drawText('Crew Deal Memo',{x:M,y:y-27,size:28,font:serif,color:K});{const tw=serif.widthOfTextAtSize('Crew Deal Memo',28)+30;const yy=y;y=yy;blank('Title of Project:',M+tw,CW-tw);y=yy-22;blank('Director:',M+tw,CW-tw);y=yy}
 y-=44;pg.drawRectangle({x:M,y,width:CW,height:1.5,color:K});y-=26;
 // the crew member
 const colW=(CW-24)/2;for(const [a,b] of [['Crew Member Name:','Crew Position:'],['Phone:','Email:'],['On Screen Credit:','']]){blank(a,M,colW);if(b)blank(b,M+colW+24,colW);y-=26}
 y-=10;
 const wrapRich=(lead,rest,w)=>{const words=[];lead.split(/\s+/).filter(Boolean).forEach(x=>words.push([x,bold]));rest.split(/\s+/).filter(Boolean).forEach(x=>words.push([x,font]));const lines=[];let line=[],lw=0;
   for(const [t,f] of words){const ww=f.widthOfTextAtSize(t+' ',10);if(lw+ww>w&&line.length){lines.push(line);line=[];lw=0}line.push([t,f]);lw+=ww}if(line.length)lines.push(line);return lines};
 const section=(title,items)=>{if(y-60<M)page();pg.drawText(title,{x:M,y:y-14,size:16,font:serif,color:K});y-=28;
   items.forEach((t,i)=>{const k=t.indexOf(':');const lead=t.slice(0,k+1),rest=t.slice(k+1).trim();const lines=wrapRich(lead,rest,CW-26);if(y-lines.length*14-4<M)page();
     pg.drawText((i+1)+'.',{x:M,y:y-10,size:10,font:bold,color:K});for(const ln of lines){let x=M+26;for(const [w,f] of ln){pg.drawText(w,{x,y:y-10,size:10,font:f,color:K});x+=f.widthOfTextAtSize(w+' ',10)}y-=14}y-=5})};
 const sign=a=>{if(y-52<M-14)page();y-=22;const w1=CW*0.62,w2=CW-w1-24;pg.drawRectangle({x:M,y,width:w1,height:0.9,color:K});pg.drawText(a,{x:M,y:y-13,size:9,font:bold,color:K});pg.drawRectangle({x:M+w1+24,y,width:w2,height:0.9,color:K});pg.drawText('Date:',{x:M+w1+24,y:y-13,size:9,font:bold,color:K});y-=34};
 const iC=P.indexOf('EXPECTATIONS FOR CREW MEMBERS:'),iD=P.indexOf('EXPECTATIONS FOR DIRECTOR:'),iS=P.findIndex(t=>t.startsWith('Accepted by'));
 const join=a=>{const out=[];for(const t of a){if(/^[A-Z &]+:/.test(t))out.push(t);else out[out.length-1]+=' '+t}return out};
 section('Expectations for Crew Members',join(P.slice(iC+1,iD)));sign('Accepted by Crew Member (signature):');
 section('Expectations for Director',join(P.slice(iD+1,iS)));sign('Accepted by Director (signature):');
 doc.setTitle('Crew Deal Memo');fs.writeFileSync('Crew Deal Memo.pdf',await doc.save());console.log(doc.getPageCount())})();
