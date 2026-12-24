import {chromium} from 'playwright-core';import fs from 'fs';
export const OLD='http://127.0.0.1:8003/',NEW='http://127.0.0.1:8000/';
const FD='/home/claude/the-grove/design/print-four/fonts/';const FF=(f,w,st,n)=>`@font-face{font-family:"${f}";font-weight:${w};font-style:${st};src:url(data:font/woff2;base64,${fs.readFileSync(FD+n+'.woff2').toString('base64')})}`;
const FCSS=FF('EB Garamond','400 800','normal','eb-garamond-latin-600-normal')+FF('EB Garamond','500 800','italic','eb-garamond-latin-600-italic')+FF('Lato',400,'normal','lato-latin-400-normal')+FF('Lato',700,'normal','lato-latin-700-normal')+FF('Lato',900,'normal','lato-latin-900-normal');
export async function start(o={}){const W=o.W||1440,HH=o.HH||(W<700?844:W===1280?800:900);
  const args=['--no-sandbox','--js-flags=--expose-gc'];
  const browser=o.browser||await chromium.launch({executablePath:'/usr/bin/google-chrome',args});
  const ctx=await browser.newContext({viewport:{width:W,height:HH},serviceWorkers:o.sw?'allow':'block',hasTouch:W<700,isMobile:W<700,acceptDownloads:true});
  await ctx.addInitScript(()=>{window.CF_ACCOUNT_TEST={auth:'http://127.0.0.1:9099',fs:true}});
  await ctx.route(/tile\.openstreetmap|arcgisonline|nominatim|open-meteo|google\.com/,r=>r.fulfill({status:200,contentType:'text/plain',body:''}));
  await ctx.route(/fonts\.googleapis\.com/,r=>r.fulfill({status:200,contentType:'text/css',headers:{'access-control-allow-origin':'*'},body:FCSS}));
  const page=await ctx.newPage();const errs=[];page.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,500)));page.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load resource/.test(m.text()))errs.push(m.text().slice(0,400))});
  return {browser,ctx,page,errs}}
export async function signUp(page,base,email){await page.goto(base);await page.waitForFunction(()=>window.CFAccount);await page.evaluate(async e=>{await CFAccount.create(e,'testtest1','Arsh')},email);await page.reload();await page.waitForFunction(()=>window.GroveHome&&window.GroveShell,null,{timeout:60000});await page.waitForTimeout(2500)}
export async function signIn(page,base,email){await page.goto(base);await page.waitForFunction(()=>window.CFAccount);await page.evaluate(async e=>{await CFAccount.init();await CFAccount.signIn(e,'testtest1')},email)}
