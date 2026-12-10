window.DT_ICON=(()=>{let s='';
// film strip
s+='<rect x="3" y="63" width="94" height="27" fill="var(--ink)"/>';
for(let i=0;i<12;i++){const x=6+i*7.8;s+=`<rect x="${x.toFixed(1)}" y="65" width="3.6" height="3" rx=".6" fill="var(--pap)"/><rect x="${x.toFixed(1)}" y="85" width="3.6" height="3" rx=".6" fill="var(--pap)"/>`}
[8,31,54,77].forEach((x,i)=>{s+=`<rect x="${x}" y="70.5" width="16" height="12.5" fill="var(--pap)"/>`;if(i<3)s+=`<path d="M${x+3.5} ${77} l3.6 3.4 6-6.8" fill="none" stroke="var(--acc)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`});
// stopwatch
s+='<rect x="44" y="3" width="12" height="6" rx="1.5" fill="var(--ink)"/><rect x="47.5" y="8" width="5" height="6" fill="var(--ink)"/>';
s+='<rect x="68" y="12" width="7" height="5" rx="1" fill="var(--ink)" transform="rotate(42 71.5 14.5)"/>';
s+='<circle cx="50" cy="37" r="24" fill="var(--ink)"/><circle cx="50" cy="37" r="19" fill="var(--pap)"/>';
s+='<path d="M50 37 L50 18 A19 19 0 0 1 66.5 46.5 Z" fill="var(--acc)"/>';
for(let i=0;i<12;i++){const a=i*Math.PI/6,r1=i%3?16:14.2,r2=18.2;s+=`<path d="M${(50+Math.sin(a)*r1).toFixed(2)} ${(37-Math.cos(a)*r1).toFixed(2)}L${(50+Math.sin(a)*r2).toFixed(2)} ${(37-Math.cos(a)*r2).toFixed(2)}" stroke="var(--ink)" stroke-width="${i%3?1.1:2}"/>`}
s+='<path d="M50 37 L66.5 46.5" stroke="var(--ink)" stroke-width="2.4" stroke-linecap="round"/><circle cx="50" cy="37" r="2.6" fill="var(--ink)"/>';
return s})();
