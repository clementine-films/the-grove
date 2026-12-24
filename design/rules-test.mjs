import {initializeTestEnvironment, assertSucceeds as ok, assertFails as no} from '@firebase/rules-unit-testing';
import {doc,getDoc,setDoc,updateDoc,deleteDoc,collection,query,where,getDocs,addDoc} from 'firebase/firestore';
import fs from 'fs';
const env=await initializeTestEnvironment({projectId:'grove-test',firestore:{rules:fs.readFileSync('firestore.rules','utf8'),host:'127.0.0.1',port:8085}});
const FUT=Date.now()+7*864e5;
const mem=(n,r,a,s,b,ed,inv)=>({n,e:n+'@x.com',r,a,s,b,ed,...(inv?{inv}:{})});
const ALL={sched:'e',seq:'e',budget:'e',loc:'e',call:'e'};
const base=()=>({title:'Orchard Hours',creator:'A',owners:['A','D'],memberIds:['A','D','L','G','S','C'],
  members:{A:mem('a','Producer',ALL,{pay:'e',contact:'e',money:'e'},true,Object.keys(ALL)),
           D:mem('d','Co-producer',ALL,{pay:'e',contact:'e',money:'e'},true,Object.keys(ALL)),
           L:Object.assign(mem('l','1st AD',{sched:'o',seq:'e',loc:'v'},{contact:'v'},true,['sched','seq']),{ow:['sched']}),
           S:mem('s','2nd AD',{},{},false,[]),
           C:mem('c','Script Supervisor',{sched:'c',seq:'v'},{},true,[]),
           G:mem('g','Gaffer',{},{},false,[],'tG')}});
async function seed(){await env.clearFirestore();await env.withSecurityRulesDisabled(async c=>{const d=c.firestore();
 await setDoc(doc(d,'productions/P'),base());
 await setDoc(doc(d,'productions/P/rec/s1'),{ar:'base',w:['sched','seq'],t:'scene',up:1});
 await setDoc(doc(d,'productions/P/rec/b1'),{ar:'budget',w:['budget'],t:'line',up:1});
 await setDoc(doc(d,'productions/P/rec/s1/parts/0'),{j:'x'});
 await setDoc(doc(d,'productions/P/sens/c1'),{k:'contact',of:'person1'});
 await setDoc(doc(d,'productions/P/sens/p1'),{k:'pay',of:'person1'});
 await setDoc(doc(d,'productions/P/docs/cs3'),{ar:'call',cl:false,see:[],ed:[],own:[],st:'draft'});
 await setDoc(doc(d,'productions/P/docs/la1'),{ar:'loc',cl:true,see:['G'],cm:['G'],ed:[],own:[],st:'signed'});
 await setDoc(doc(d,'productions/P/com/k1'),{ar:'sched',by:'L',text:'hi',res:false});
 await setDoc(doc(d,'productions/P/com/k2'),{ar:'loc',doc:'la1',by:'A',text:'hi',res:false});
 await setDoc(doc(d,'productions/P/docs/cs3/sent/1'),{j:'snap'});
 await setDoc(doc(d,'productions/P/invites/tN'),{by:'A',email:'new@x.com',r:'Gaffer',a:{},s:{},b:false,ed:[],own:false,status:'open',exp:FUT,dv:['cs3'],de:[]});
 await setDoc(doc(d,'productions/P/invites/tG'),{by:'A',email:'g@x.com',r:'Gaffer',a:{},s:{},b:false,ed:[],own:false,status:'claimed',exp:FUT,dv:['la1'],de:[]});
 await setDoc(doc(d,'projects/old'),{owners:['A'],memberIds:['A'],members:{A:{sd:'o'}}});
});}
const as=(u,email,ver=true)=>env.authenticatedContext(u,{email:email||u.toLowerCase()+'@x.com',email_verified:ver}).firestore();
let pass=0,fail=0;const T=async(name,fn)=>{await seed();try{await fn();pass++;console.log('PASS',name)}catch(e){fail++;console.log('FAIL',name,'—',e.message.split('\n')[0])}};
const P='productions/P';
await T('creator can create a production',()=>ok(setDoc(doc(as('A'),'productions/P2'),{title:'x',creator:'A',owners:['A'],memberIds:['A'],members:{A:mem('a','Producer',{},{},true,[])}})));
await T('cannot create a production in someone else\'s name',()=>no(setDoc(doc(as('X'),'productions/P3'),{title:'x',creator:'A',owners:['A'],memberIds:['A'],members:{}})));
await T('member lists own productions',()=>ok(getDocs(query(collection(as('L'),'productions'),where('memberIds','array-contains','L')))));
await T('outsider cannot open a production',()=>no(getDoc(doc(as('X'),P))));
await T('AD reads base records',()=>ok(getDocs(query(collection(as('L'),P+'/rec'),where('ar','==','base')))));
await T('AD reads Sequencer records',()=>ok(getDocs(query(collection(as('L'),P+'/rec'),where('ar','==','seq')))));
await T('AD cannot read budget records',()=>no(getDocs(query(collection(as('L'),P+'/rec'),where('ar','==','budget')))));
await T('AD cannot read all records unfiltered',()=>no(getDocs(collection(as('L'),P+'/rec'))));
await T('owner reads all records',()=>ok(getDocs(collection(as('D'),P+'/rec'))));
await T('document-only gaffer cannot read base records',()=>no(getDocs(query(collection(as('G'),P+'/rec'),where('ar','==','base')))));
await T('AD edits a scene',()=>ok(updateDoc(doc(as('L'),P+'/rec/s1'),{up:2})));
await T('AD cannot change who may edit a scene',()=>no(updateDoc(doc(as('L'),P+'/rec/s1'),{w:['sched','seq','budget']})));
await T('AD cannot create a budget record',()=>no(setDoc(doc(as('L'),P+'/rec/b2'),{ar:'budget',w:['budget'],up:1})));
await T('AD creates a Schedule record',()=>ok(setDoc(doc(as('L'),P+'/rec/x1'),{ar:'sched',w:['sched'],up:1})));
await T('AD cannot hard-delete a record',()=>no(deleteDoc(doc(as('L'),P+'/rec/s1'))));
await T('owner hard-deletes a record',()=>ok(deleteDoc(doc(as('D'),P+'/rec/s1'))));
await T('AD writes a big record\'s pieces',()=>ok(setDoc(doc(as('L'),P+'/rec/s1/parts/1'),{j:'y'})));
await T('gaffer cannot read a big record\'s pieces',()=>no(getDoc(doc(as('G'),P+'/rec/s1/parts/0'))));
await T('AD reads contact info (View)',()=>ok(getDocs(query(collection(as('L'),P+'/sens'),where('k','==','contact')))));
await T('AD cannot read pay & deal terms',()=>no(getDoc(doc(as('L'),P+'/sens/p1'))));
await T('AD cannot edit contact info (View only)',()=>no(updateDoc(doc(as('L'),P+'/sens/c1'),{x:1})));
await T('co-producer owner reads pay',()=>ok(getDoc(doc(as('D'),P+'/sens/p1'))));
await T('gaffer lists documents shared with him',()=>ok(getDocs(query(collection(as('G'),P+'/docs'),where('see','array-contains','G')))));
await T('gaffer opens his one document',()=>ok(getDoc(doc(as('G'),P+'/docs/la1'))));
await T('gaffer cannot open another document',()=>no(getDoc(doc(as('G'),P+'/docs/cs3'))));
await T('AD (no Call Sheets access) cannot list call sheets',()=>no(getDocs(query(collection(as('L'),P+'/docs'),where('ar','==','call'),where('cl','==',false)))));
await T('AD lists open Locations documents',()=>ok(getDocs(query(collection(as('L'),P+'/docs'),where('ar','==','loc'),where('cl','==',false)))));
await T('AD cannot open a Locations document closed to him',()=>no(getDoc(doc(as('L'),P+'/docs/la1'))));
await T('gaffer reads what was sent for his document? (no: not his)',()=>no(getDoc(doc(as('G'),P+'/docs/cs3/sent/1'))));
await T('co-owner cannot take the Creator role',()=>no(updateDoc(doc(as('D'),P),{creator:'D'})));
await T('co-owner cannot remove the creator',()=>no(updateDoc(doc(as('D'),P),{memberIds:['D','L','G'],owners:['D']})));
await T('co-owner cannot archive for everyone',()=>no(updateDoc(doc(as('D'),P),{arch:true})));
await T('creator passes the Creator role',()=>ok(updateDoc(doc(as('A'),P),{creator:'D'})));
await T('creator archives for everyone',()=>ok(updateDoc(doc(as('A'),P),{arch:true})));
await T('co-owner changes someone\'s access',()=>ok(updateDoc(doc(as('D'),P),{'members.L.a.loc':'e'})));
await T('AD cannot change his own access',()=>no(updateDoc(doc(as('L'),P),{'members.L.a.budget':'e'})));
await T('AD leaves',async()=>{const b=base();delete b.members.L;b.memberIds=['A','D','G','S','C'];await ok(setDoc(doc(as('L'),P),b));});
await T('creator cannot leave',async()=>{const b=base();delete b.members.A;b.memberIds=['D','L','G','S','C'];b.owners=['D'];await no(setDoc(doc(as('A'),P),b));});
await T('co-owner cannot delete for everyone',()=>no(deleteDoc(doc(as('D'),P))));
await T('creator deletes for everyone',()=>ok(deleteDoc(doc(as('A'),P))));
const join=(u,email,ver,tweak)=>{const b=base();b.memberIds=[...b.memberIds,u];b.members[u]=Object.assign({n:'n',e:email,r:'Gaffer',a:{},s:{},b:false,ed:[],inv:'tN'},tweak||{});return setDoc(doc(as(u,email,ver),P),b);};
await T('invitee reads the invite',()=>ok(getDoc(doc(as('N','new@x.com'),P+'/invites/tN'))));
await T('invitee joins with the invite',()=>ok(join('N','new@x.com',true)));
await T('invitee cannot give himself more access',()=>no(join('N','new@x.com',true,{a:{budget:'e'}})));
await T('wrong email cannot use the invite',()=>no(join('M','m@x.com',true,{e:'m@x.com'})));
await T('unconfirmed email cannot join',()=>no(join('N','new@x.com',false)));
await T('new member adds himself to his invited document',async()=>{await ok(join('N','new@x.com',true));await ok(updateDoc(doc(as('N','new@x.com'),P+'/docs/cs3'),{see:['N']}));});
await T('new member cannot add himself to another document',async()=>{await ok(join('N','new@x.com',true));await no(updateDoc(doc(as('N','new@x.com'),P+'/docs/la1'),{see:['G','N']}));});
await T('AD logs a Schedule change',()=>ok(setDoc(doc(as('L'),P+'/act/a1'),{ar:'sched',by:'L',at:1})));
await T('AD cannot log as someone else',()=>no(setDoc(doc(as('L'),P+'/act/a2'),{ar:'sched',by:'A',at:1})));
await T('AD reads Schedule changes',()=>ok(getDocs(query(collection(as('L'),P+'/act'),where('ar','==','sched')))));
await T('AD cannot read Budget changes',()=>no(getDocs(query(collection(as('L'),P+'/act'),where('ar','==','budget')))));
await T('wrong-email person asks to join',()=>ok(setDoc(doc(as('M','m@x.com'),P+'/requests/M'),{email:'m@x.com',inv:'tN'})));
await T('Script Desk team rules still work',()=>ok(getDoc(doc(as('A'),'projects/old'))));
await T('own account folder still works',()=>ok(setDoc(doc(as('A'),'users/A/grove/x'),{v:1})));

const tw=(u,t,patch,extraTop)=>updateDoc(doc(as(u),P),Object.assign({touch:t},patch,extraTop||{}));
await T('Schedule owner gives the 2nd AD the Schedule',()=>ok(tw('L','S',{'members.S.a':{sched:'e'},'members.S.ed':['sched'],'members.S.b':true})));
await T('Schedule owner cannot give the Budget',()=>no(tw('L','S',{'members.S.a':{budget:'e'},'members.S.ed':['budget'],'members.S.b':true})));
await T('Schedule owner cannot give the Sequencer (only Edit there)',()=>no(tw('L','S',{'members.S.a':{seq:'e'}})));
await T('Schedule owner cannot give pay & deal terms',()=>no(tw('L','S',{'members.S.s':{pay:'v'}})));
await T('Schedule owner cannot change an owner',()=>no(tw('L','D',{'members.D.a.sched':'n'})));
await T('Schedule owner cannot change two people at once',()=>no(tw('L','S',{'members.S.a':{sched:'v'},'members.G.a':{sched:'v'}})));
await T('Schedule owner cannot rename the production',()=>no(tw('L','S',{'members.S.a':{sched:'v'}},{title:'x'})));
await T('Schedule owner cannot give himself the Budget',()=>no(tw('L','L',{'members.L.a.budget':'e'})));
await T('Schedule owner invites with Schedule access',()=>ok(setDoc(doc(as('L'),P+'/invites/tL'),{by:'L',email:'z@x.com',r:'2nd AD',a:{sched:'v'},s:{},b:true,ed:[],own:false,status:'open',exp:FUT})));
await T('Schedule owner cannot invite with Budget access',()=>no(setDoc(doc(as('L'),P+'/invites/tL'),{by:'L',email:'z@x.com',r:'2nd AD',a:{budget:'v'},s:{},b:true,ed:[],own:false,status:'open',exp:FUT})));
await T('Schedule owner cannot invite an owner',()=>no(setDoc(doc(as('L'),P+'/invites/tL'),{by:'L',email:'z@x.com',r:'x',a:{},s:{},b:false,ed:[],own:true,status:'open',exp:FUT})));
await T('AD with Edit only cannot invite with Sequencer access',()=>no(setDoc(doc(as('L'),P+'/invites/tL'),{by:'L',email:'z@x.com',r:'x',a:{seq:'v'},s:{},b:true,ed:[],own:false,status:'open',exp:FUT})));
await T('Schedule owner shares a Schedule document with the gaffer',async()=>{await env.withSecurityRulesDisabled(c=>setDoc(doc(c.firestore(),P+'/docs/ds3'),{ar:'sched',cl:false,see:[],ed:[],own:[]}));await ok(updateDoc(doc(as('L'),P+'/docs/ds3'),{cl:true,see:['G']}));});
await T('Schedule owner cannot share a Budget document',async()=>{await env.withSecurityRulesDisabled(c=>setDoc(doc(c.firestore(),P+'/docs/bd1'),{ar:'budget',cl:false,see:[],ed:[],own:[]}));await no(updateDoc(doc(as('L'),P+'/docs/bd1'),{cl:true,see:['G']}));});
await T('an invite from a Schedule owner cannot open a Budget document',async()=>{
  await env.withSecurityRulesDisabled(async c=>{const d=c.firestore();await setDoc(doc(d,P+'/docs/bd1'),{ar:'budget',cl:false,see:[],ed:[],own:[]});await setDoc(doc(d,P+'/invites/tN'),{by:'L',email:'new@x.com',r:'Gaffer',a:{},s:{},b:false,ed:[],own:false,status:'open',exp:FUT,dv:['bd1'],de:[]});});
  await ok(join('N','new@x.com',true));await no(updateDoc(doc(as('N','new@x.com'),P+'/docs/bd1'),{see:['N']}));});

const cm=(u,id,data)=>setDoc(doc(as(u),P+'/com/'+id),data);
await T('Commenter adds a note on the Schedule',()=>ok(cm('C','n1',{ar:'sched',by:'C',text:'Sc 12 runs long',res:false})));
await T('Viewer cannot add a note on the Sequencer',()=>no(cm('C','n2',{ar:'seq',by:'C',text:'x',res:false})));
await T('Commenter replies to someone else\'s note',()=>ok(cm('C','n3',{ar:'sched',by:'C',text:'agreed',res:false,parent:'k1'})));
await T('Commenter cannot rewrite someone else\'s note',()=>no(updateDoc(doc(as('C'),P+'/com/k1'),{text:'changed'})));
await T('Commenter resolves a note',()=>ok(updateDoc(doc(as('C'),P+'/com/k1'),{res:true,resBy:'C',resAt:1})));
await T('Commenter cannot delete someone else\'s note',()=>no(deleteDoc(doc(as('C'),P+'/com/k1'))));
await T('Schedule owner deletes a Schedule note',()=>ok(deleteDoc(doc(as('L'),P+'/com/k1'))));
await T('Commenter reads Schedule notes',()=>ok(getDocs(query(collection(as('C'),P+'/com'),where('ar','==','sched')))));
await T('Commenter cannot read Budget notes',()=>no(getDocs(query(collection(as('C'),P+'/com'),where('ar','==','budget')))));
await T('gaffer reads notes on his one document',()=>ok(getDocs(query(collection(as('G'),P+'/com'),where('doc','==','la1')))));
await T('gaffer comments on his one document',()=>ok(cm('G','n4',{ar:'loc',doc:'la1',by:'G',text:'gate code?',res:false})));
await T('gaffer cannot comment on Locations in general',()=>no(cm('G','n5',{ar:'loc',by:'G',text:'x',res:false})));
await T('AD (Locations View) cannot comment on Locations',()=>no(cm('L','n6',{ar:'loc',by:'L',text:'x',res:false})));

// ---- G1 (Dec 23): linked Shot Plot plans, activity, proposals, links to a team plan. One of every kind of person.
//   production P: A, D Owners · E Sequencer Edit · K Comment · C View · N on the production, no Sequencer · G one document only · X nobody
//   plan mine (A's own) and team plan t_T (owner A; m: O Owner, SE Shot Plot Editor, SC Commenter, SV Viewer, SX Script Desk Editor without Shot Plot)
const U='users/A/shotplot/mine',PT='projects/T';
async function g1(o={}){await env.withSecurityRulesDisabled(async c=>{const d=c.firestore();const b=base();
 b.memberIds.push('E','K','N');b.members.E=mem('e','Gaffer',{seq:'e'},{},true,['seq']);b.members.K=mem('k','DP',{seq:'c'},{},true,[]);b.members.N=mem('n','UPM',{budget:'e'},{},true,['budget']);
 b.settings={sp:o.sp||[{id:'x1',title:'Other'},{id:'mine',title:'Mine'},{id:'t_T',title:'Team',team:true}]};
 if(!o.noprod)await setDoc(doc(d,P),b);else await deleteDoc(doc(d,P));
 await setDoc(doc(d,'users/A/shotplot-link/mine'),{grove:o.grove||['P']});
 await setDoc(doc(d,U),{title:'Mine',updated:1,json:'{}'});for(const x of ['plot/meta','img/i1'])await setDoc(doc(d,U+'/'+x),{j:'{}'});await setDoc(doc(d,U+'/pc/c1'),{by:'A',j:'{}'});
 await setDoc(doc(d,'users/A/shotplot/other'),{title:'Not linked',json:'{}'});
 const m=(sd,sp)=>({sd,sp,sens:{}});
 await setDoc(doc(d,PT),{title:'Team',owners:['A','O'],memberIds:['A','O','SE','SC','SV','SX'],members:{A:m('o','o'),O:m('o','o'),SE:m('v','e'),SC:m('v','c'),SV:m('c','v'),SX:m('e','n')},grove:o.tg||o.grove||['P'],drafts:[],cur:''});
 for(const x of ['plot/meta','img/i1'])await setDoc(doc(d,PT+'/'+x),{j:'{}'});await setDoc(doc(d,PT+'/pc/c1'),{by:'O',j:'{}'});
 await setDoc(doc(d,PT+'/props/p1'),{by:'SE',status:'open',j:'{}'});await setDoc(doc(d,PT+'/layers/l1'),{members:['SV','SC','SE'],team:true});
 const sh=(owner,project,x)=>Object.assign({owner,project,tool:'shotplot',title:'t',expiresMs:0,off:false,n:1},x||{});
 await setDoc(doc(d,'shares/own'),sh('O','team_T'));await setDoc(doc(d,'shares/old'),sh('SE','team_T'));await setDoc(doc(d,'shares/pers'),sh('A','mine'));await setDoc(doc(d,'shares/lost'),sh('SE','team_GONE'));
 for(const k of ['own','old','pers','lost'])await setDoc(doc(d,`shares/${k}/parts/0`),{j:'x'});
});}
const rd=async(u,at,yes)=>{const f=as(u);const w=yes?ok:no;await w(getDocs(collection(f,at+'/plot')));await w(getDocs(collection(f,at+'/img')));await w(getDocs(collection(f,at+'/pc')));if(at===U)await w(getDoc(doc(f,U)))};
const wr=async(u,at,yes)=>{const f=as(u);const w=yes?ok:no;await w(setDoc(doc(f,at+'/plot/su_1'),{j:'{}',up:1}));await w(updateDoc(doc(f,at+'/plot/meta'),{j:'{"a":1}'}));await w(setDoc(doc(f,at+'/img/i2'),{j:'x'}));await w(deleteDoc(doc(f,at+'/plot/meta')));if(at===U)await w(updateDoc(doc(f,U),{json:'{"b":1}',updated:2}))};
const pcs=async(u,at,yes)=>{const w=yes?ok:no;await w(setDoc(doc(as(u),at+'/pc/n'+u),{by:u,j:'{}'}))};
const WHO=[['A','Owner',1,1,1],['D','Co-producer (Owner)',1,1,1],['E','Sequencer Edit',1,1,1],['K','Sequencer Comment',1,1,0],['C','Sequencer View',1,0,0],['N','no Sequencer access',0,0,0],['G','one document only',0,0,0],['X','not on the production',0,0,0]];
for(const [at,nm] of [[U,'personal plan'],[PT,'team plan']])for(const [u,r,see,talk,edit] of WHO)await T(`linked ${nm}: ${r} · see ${see?'yes':'no'}, comment ${talk?'yes':'no'}, edit ${edit?'yes':'no'}`,async()=>{await g1();await rd(u,at,see);await pcs(u,at,talk);await g1();await wr(u,at,edit)});
for(const [at,nm] of [[U,'personal plan'],[PT,'team plan']]){
 await T(`${nm}: the production alone can't open it (the plan's side doesn't list it)`,async()=>{await g1({grove:['Other']});await rd('E',at,false);await wr('E',at,false)});
 await T(`${nm}: the plan's side alone can't open it (unlinked in The Grove)`,async()=>{await g1({sp:[{id:'x1'}]});await rd('E',at,false);await wr('E',at,false)});
 await T(`${nm}: linked to a deleted production and this one, it still opens`,async()=>{await g1({grove:['Gone','Gone2','P']});await rd('E',at,true);await wr('E',at,true)});
 await T(`${nm}: its only production was deleted, closed`,async()=>{await g1({noprod:1});await rd('E',at,false);await wr('E',at,false)});
 await T(`${nm}: sixth in the production's list, still opens`,async()=>{await g1({sp:['a','b','c','d',at===U?'t_T':'mine',at===U?'mine':'t_T'].map(id=>({id}))});await rd('E',at,true)});
}
await T('linked editor cannot rename, delete or list someone\'s own plans',async()=>{await g1();const f=as('E');await no(updateDoc(doc(f,U),{title:'x'}));await no(deleteDoc(doc(f,U)));await no(getDocs(collection(f,'users/A/shotplot')));await no(getDoc(doc(f,'users/A/shotplot/other')));await no(getDoc(doc(f,'users/A/scriptdesk/s')));await no(setDoc(doc(f,'users/A/shotplot-link/mine'),{grove:['P2']}))});
await T('the plan\'s owner keeps everything on it',async()=>{await g1();const f=as('A');await ok(setDoc(doc(f,U),{title:'y',json:'{}'}));await ok(getDocs(collection(f,'users/A/shotplot')));await ok(setDoc(doc(f,'users/A/shotplot-link/mine'),{grove:[]}));await ok(deleteDoc(doc(f,U)))});
await T('linked editor changes his own comment, not another\'s; may resolve',async()=>{await g1();const f=as('E');await ok(updateDoc(doc(f,U+'/pc/c1'),{res:true}));await no(updateDoc(doc(f,U+'/pc/c1'),{j:'x'}));await no(deleteDoc(doc(f,U+'/pc/c1')));await no(setDoc(doc(f,U+'/pc/z'),{by:'A',j:'x'}))});
await T('a linked person doesn\'t open the team project itself',async()=>{await g1();await no(getDoc(doc(as('E'),PT)));await no(getDocs(collection(as('E'),PT+'/drafts')));await no(getDocs(collection(as('E'),PT+'/props')))});
await T('team roles as before: Editor writes, Commenter comments, Viewer reads, no access nothing',async()=>{await g1({grove:[]});await rd('SE',PT,true);await wr('SE',PT,true);await rd('SC',PT,true);await pcs('SC',PT,true);await wr('SC',PT,false);await rd('SV',PT,true);await pcs('SV',PT,false);await rd('SX',PT,false);await wr('SX',PT,false)});
await T('a team project saved before (no grove field) works as before',async()=>{await g1();await env.withSecurityRulesDisabled(async c=>{const d=c.firestore();const x=(await getDoc(doc(d,PT))).data();delete x.grove;await setDoc(doc(d,PT),x)});await rd('SE',PT,true);await wr('SE',PT,true);await rd('X',PT,false);await rd('E',PT,false)});
await T('only an Owner changes the team plan\'s title, or who it is linked to',async()=>{await g1();await ok(updateDoc(doc(as('O'),PT),{title:'New',grove:['P']}));for(const u of ['SE','SX','SV','E'])await no(updateDoc(doc(as(u),PT),{title:'z'}));await no(updateDoc(doc(as('SE'),PT),{grove:['P9']}))});
const act=(u,at,x)=>setDoc(doc(as(u),at+'/act/a'+u),Object.assign({by:u,at:1,items:[]},x||{}));
await T('team activity: written by who can edit the script or the plan, in their own name',async()=>{await g1();for(const u of ['O','SE','SX','E'])await ok(act(u,PT));for(const u of ['SC','SV','C','K','X'])await no(act(u,PT));await no(act('SE',PT,{by:'O'}))});
await T('team activity: everyone on the project reads it',async()=>{await g1();for(const u of ['O','SE','SV','SX'])await ok(getDocs(collection(as(u),PT+'/act')));await no(getDocs(collection(as('X'),PT+'/act')))});
await T('activity on a layer: who can add notes writes it',async()=>{await g1();await ok(act('SV',PT+'/layers/l1'));await ok(act('SX',PT+'/layers/l1'));await no(act('SE',PT+'/layers/l1'));await no(act('X',PT+'/layers/l1'))});
await T('proposals: read by who has Shot Plot access',async()=>{await g1();for(const u of ['O','SE','SC','SV'])await ok(getDocs(query(collection(as(u),PT+'/props'),where('status','==','open'))));for(const u of ['SX','E','X'])await no(getDocs(collection(as(u),PT+'/props')));await ok(updateDoc(doc(as('O'),PT+'/props/p1'),{status:'accepted'}));await no(updateDoc(doc(as('SV'),PT+'/props/p1'),{status:'accepted'}))});
await T('production activity: written by who can edit something, in an area they see',async()=>{await g1();const a=(u,ar)=>setDoc(doc(as(u),P+'/act/z'+u+ar),{ar,by:u,ids:[]});await ok(a('A','budget'));await ok(a('E','seq'));await ok(a('L','sched'));await ok(a('E','base'));await no(a('C','seq'));await no(a('K','seq'));await no(a('G','base'));await no(a('E','budget'))});
const S0=(u,o)=>Object.assign({owner:u,tool:'shotplot',project:'team_T',title:'t',expiresMs:0,n:0},o||{});
await T('team plan links: only an Owner makes one',async()=>{await g1();await ok(setDoc(doc(as('O'),'shares/n1'),S0('O')));for(const u of ['SE','SV','E','X'])await no(setDoc(doc(as(u),'shares/n'+u),S0(u)));await no(setDoc(doc(as('O'),'shares/n2'),S0('SE')))});
await T('team plan links: an Owner lists, turns off, changes and deletes one another member made',async()=>{await g1();const f=as('A');await ok(getDocs(query(collection(f,'shares'),where('project','==','team_T'))));await ok(setDoc(doc(f,'shares/old'),{off:true,updated:2},{merge:true}));await ok(setDoc(doc(f,'shares/old'),{expiresMs:5,updated:2},{merge:true}));await no(updateDoc(doc(f,'shares/old'),{owner:'A'}));await no(updateDoc(doc(f,'shares/old'),{project:'mine'}));await ok(deleteDoc(doc(f,'shares/old/parts/0')));await ok(deleteDoc(doc(f,'shares/old')))});
await T('team plan links: the member who made one can turn it off or delete it, not change or reopen it',async()=>{await g1();const f=as('SE');await no(updateDoc(doc(f,'shares/old'),{expiresMs:9}));await ok(setDoc(doc(f,'shares/old/parts/0'),{j:'new'}));await ok(updateDoc(doc(f,'shares/old'),{off:true,updated:2}));await no(setDoc(doc(f,'shares/old/parts/0'),{j:'newer'}));await no(updateDoc(doc(f,'shares/old'),{off:false}));await no(updateDoc(doc(f,'shares/own'),{off:true}));await ok(deleteDoc(doc(f,'shares/old/parts/0')));await ok(deleteDoc(doc(f,'shares/old')));await ok(updateDoc(doc(f,'shares/lost'),{off:true}))});
await T('team plan links: nobody else lists or touches them; the link itself still opens',async()=>{await g1();for(const u of ['SE','SV','E','X'])await no(getDocs(query(collection(as(u),'shares'),where('project','==','team_T'))));await no(updateDoc(doc(as('SV'),'shares/old'),{off:true}));await ok(getDoc(doc(env.unauthenticatedContext().firestore(),'shares/old')));await ok(getDoc(doc(env.unauthenticatedContext().firestore(),'shares/old/parts/0')))});
await T('links to a plan of one\'s own: as before',async()=>{await g1();const f=as('A');await ok(setDoc(doc(f,'shares/q'),S0('A',{project:'mine'})));await ok(updateDoc(doc(f,'shares/pers'),{off:true}));await ok(getDocs(query(collection(f,'shares'),where('owner','==','A'))));await ok(getDocs(query(collection(as('SE'),'shares'),where('owner','==','SE'))));await no(updateDoc(doc(as('E'),'shares/pers'),{off:true}));await ok(deleteDoc(doc(f,'shares/pers')))});
await T('Script Desk links: as before',async()=>{await g1();const k=(o)=>Object.assign({owner:'O',tool:'scriptdesk',pj:'T',expiresMs:0},o||{});await ok(setDoc(doc(as('O'),'shares/s1'),k()));await ok(getDocs(query(collection(as('A'),'shares'),where('pj','==','T'))));await ok(updateDoc(doc(as('A'),'shares/s1'),{off:true}));await no(setDoc(doc(as('SX'),'shares/s2'),k({owner:'SX'})));await ok(setDoc(doc(as('SX'),'shares/s3'),k({owner:'SX',pj:''})));await no(setDoc(doc(as('SX'),'shares/s4'),{owner:'SX',tool:'scriptdesk',expiresMs:0}))});
await T('the scripts\' own parts: as before',async()=>{await g1();await ok(setDoc(doc(as('SX'),PT+'/drafts/d1/bd/x'),{j:1}));await no(setDoc(doc(as('SV'),PT+'/drafts/d1/bd/x'),{j:1}));await ok(getDoc(doc(as('SV'),PT+'/drafts/d1')));await no(getDoc(doc(as('E'),PT+'/drafts/d1')));await ok(setDoc(doc(as('SV'),PT+'/layers/l1/it/i1'),{by:'SV',j:1}))});
console.log(`\n${pass} passed, ${fail} failed`);await env.cleanup();process.exit(fail?1:0);
