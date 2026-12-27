import cap from './hubcap.mjs';
export default async(page,ok,shot,errs)=>{await page.evaluate(()=>GroveShell.newProduction());await page.waitForTimeout(600);await page.evaluate(()=>{GroveShell.np('title','Untitled Short');return GroveShell.npCreate()});await page.waitForFunction(()=>GroveShell.handle(),null,{timeout:30000});await page.waitForTimeout(2500);await cap(page,ok,shot,errs)};
