import type { Fields } from "../src/domain.ts";
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'vite';
import {DEFAULT_SETTINGS} from '../src/defaultSettings.ts';
import {fixture} from './lib/fixtures-v2.mts';
import {watchBrowserErrors} from './lib/watch-browser-errors.mts';
import {descriptionSummary} from './lib/describe-workspace.mts';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.AWDF_NODE_MODULES?path.join(process.env.AWDF_NODE_MODULES,'playwright'):'playwright');
const base=path.resolve('.tmp-evidence-checks/ui');fs.mkdirSync(base,{recursive:true});
const report=JSON.parse(fs.readFileSync('examples/codex-workspace.ai-setup.json', 'utf8'));
const settings=structuredClone(DEFAULT_SETTINGS);settings.initialized=true;settings.workspace.folders=[process.cwd()];
// Generated HTML reports are test artifacts. Do not scan them or reload the app when they change.
const server=await createServer({
  optimizeDeps:{entries:['index.html']},
  server:{host:'127.0.0.1',port:4321,strictPort:true,watch:{ignored:['**/.tmp-evidence-checks/**']}}
});
await server.listen();
let browser;
const errors: string[]=[];
try {
  try{browser=await chromium.launch({headless:true});}catch{browser=await chromium.launch({headless:true,channel:'msedge'});}
  // Local scan state machine: explicit launch, refresh recovery, failure and retry.
  const scanPage=await browser.newPage({viewport:{width:1440,height:1000}});
  await watchBrowserErrors(scanPage,errors);
  const generated=fixture('codex',{}, {name:'Local scan generated'}).report;
  let job: { status: string; id?: string; error?: string; summary?: ReturnType<typeof descriptionSummary> } = {status:'idle'};
  let scanSettings=structuredClone(settings), currentReport=report, scanRequests=0, finishScan=false, failScan=false, statusUnavailable=false;
  await scanPage.route('**/api/settings',async (route: {fulfill:(options:Fields)=>Promise<void>;request:()=>{method:()=>string;postDataJSON:()=>typeof settings}})=>{
    if(route.request().method()==='PUT')scanSettings=route.request().postDataJSON();
    await route.fulfill({json:scanSettings});
  });
  await scanPage.route('**/api/report',(route: {fulfill:(options:Fields)=>Promise<void>;request:()=>{method:()=>string;postDataJSON:()=>typeof settings}})=>route.fulfill({json:currentReport}));
  await scanPage.route('**/api/describe',async (route: {fulfill:(options:Fields)=>Promise<void>;request:()=>{method:()=>string;postDataJSON:()=>typeof settings}})=>{
    if(route.request().method()==='POST') {
      scanRequests++; job={id:'browser-scan-'+scanRequests,status:'running'};
      return route.fulfill({status:202,json:job});
    }
    if(statusUnavailable)return route.fulfill({status:503,json:{error:'Fixture status unavailable'}});
    if(job.status==='running'&&failScan)job={...job,status:'failed',error:'Fixture scanner failure'};
    if(job.status==='running'&&finishScan){currentReport=generated;job={...job,status:'succeeded',summary:descriptionSummary(generated)};}
    await route.fulfill({json:job});
  });
  await scanPage.goto('http://127.0.0.1:4321');
  const generate=scanPage.getByRole('button',{name:'Genera descrizione',exact:true});
  await generate.waitFor();
  await scanPage.getByRole('button',{name:'⚙ Impostazioni',exact:true}).click();
  await scanPage.getByLabel('Nome workspace',{exact:true}).fill('Unsaved scan draft');
  await scanPage.keyboard.press('Escape');
  assert.equal(await generate.isDisabled(),true,'Unsaved authorization cannot be used for scanning');
  await scanPage.getByRole('button',{name:'Apri impostazioni',exact:true}).click();
  await scanPage.getByRole('button',{name:'Salva',exact:true}).click();
  await scanPage.waitForFunction(()=>!document.querySelector('dialog'));
  await generate.evaluate((button: HTMLButtonElement)=>{button.click();button.click();});
  await scanPage.getByText('Scansione in corso. Puoi continuare a consultare il report precedente.',{exact:true}).waitFor();
  assert.equal(scanRequests,1);
  assert.equal(await generate.isDisabled(),true);
  assert.equal(await scanPage.getByRole('button',{name:'↑ Importa AWDF',exact:true}).isDisabled(),true);
  await scanPage.reload();
  await scanPage.getByText('Scansione in corso. Puoi continuare a consultare il report precedente.',{exact:true}).waitFor();
  assert.equal(scanRequests,1,'Reload must not launch another scan');
  finishScan=true;
  await scanPage.getByRole('heading',{name:'Descrizione del setup',exact:true}).waitFor();
  await scanPage.locator('.scan-summary').waitFor();
  assert.equal(await scanPage.getByRole('tab',{name:'Descrizione',exact:true}).getAttribute('aria-selected'),'true');
  assert.equal(await scanPage.locator('.brand span').innerText(),'Local scan generated');
  await scanPage.screenshot({path:path.join(base,'scan-success-desktop.png'),fullPage:true,animations:'disabled'});
  finishScan=false;failScan=true;
  await generate.focus(); await scanPage.keyboard.press('Enter');
  await scanPage.getByText('Scansione non riuscita. La descrizione precedente è conservata.',{exact:true}).waitFor();
  assert.equal(await scanPage.locator('.brand span').innerText(),'Local scan generated');
  await scanPage.getByText('Fixture scanner failure',{exact:true}).waitFor();
  failScan=false;statusUnavailable=true;
  await generate.click();
  await scanPage.getByText('Fixture status unavailable',{exact:false}).waitFor();
  assert.equal(await generate.isDisabled(),true);
  finishScan=true;statusUnavailable=false;
  await scanPage.getByRole('button',{name:'Verifica stato',exact:true}).click();
  await scanPage.waitForFunction(()=>!document.querySelector('.description-scan [role=alert]'));
  await scanPage.waitForFunction(()=>document.querySelector<HTMLButtonElement>('.description-scan button')?.disabled===false);
  assert.equal(scanRequests,3,'State recovery must not launch another scan');
  // A slow startup report must not replace the result discovered through job status.
  const race=await browser.newPage();
  await watchBrowserErrors(race,errors);
  let reportReads=0, releaseStatus!:()=>void, reportStarted: (value?:unknown)=>void;
  const statusGate=new Promise<void>(resolve=>{releaseStatus=resolve;});
  const firstReportStarted=new Promise(resolve=>{reportStarted=resolve;});
  await race.route('**/api/settings',(route: {fulfill:(options:Fields)=>Promise<void>;request:()=>{method:()=>string;postDataJSON:()=>typeof settings}})=>route.fulfill({json:scanSettings}));
  await race.route('**/api/describe',async (route: {fulfill:(options:Fields)=>Promise<void>;request:()=>{method:()=>string;postDataJSON:()=>typeof settings}})=>{await statusGate;await route.fulfill({json:job});});
  await race.route('**/api/report',async (route: {fulfill:(options:Fields)=>Promise<void>;request:()=>{method:()=>string;postDataJSON:()=>typeof settings}})=>{
    reportReads++;
    if(reportReads===1){reportStarted();await new Promise(resolve=>setTimeout(resolve,1200));return route.fulfill({json:report});}
    return route.fulfill({json:generated});
  });
  await race.goto('http://127.0.0.1:4321');
  await firstReportStarted; releaseStatus();
  await race.waitForFunction(()=>document.querySelector('.brand span')?.textContent==='Local scan generated' && document.querySelector('#active-panel')?.getAttribute('aria-busy')==='false' && !document.querySelector<HTMLButtonElement>('.description-scan button')?.disabled);
  assert.equal(await race.locator('.brand span').innerText(),'Local scan generated');
  await race.close();
  // A newer CLI report must supersede cached job metadata without blocking generation.
  currentReport=report;
  await scanPage.reload();
  await scanPage.waitForFunction(()=>document.querySelector<HTMLButtonElement>('.description-scan button')?.disabled===false);
  assert.equal(await scanPage.locator('.brand span').innerText(),report.workspace.name);
  assert.equal(await scanPage.locator('.description-scan [role=alert]').count(),0);
  currentReport=generated;
  scanSettings.viewer={...scanSettings.viewer,language:'de',palette:'light'};
  await scanPage.setViewportSize({width:390,height:844});
  await scanPage.emulateMedia({reducedMotion:'reduce'});
  await scanPage.reload();
  await scanPage.getByRole('button',{name:'Beschreibung erstellen',exact:true}).waitFor();
  assert.equal(await scanPage.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  assert.equal(await scanPage.locator('.app.light').count(),1);
  await scanPage.screenshot({path:path.join(base,'scan-mobile-de-light.png'),fullPage:true,animations:'disabled'});
  await scanPage.close();
  assert.deepEqual(errors,[]);
  console.log('Local scan UI PASS: unsaved settings, launch, duplicate prevention, refresh, failure preservation, status recovery, startup race, CLI supersession, German/light/mobile/reduced motion');
} catch(error) {
  console.error('Local scan browser errors:',errors);
  for(const context of browser?.contexts()||[])for(const page of context.pages())console.error((await page.locator('body').innerText().catch(()=>'' )).slice(0,2500));
  throw error;
} finally { await browser?.close(); await server.close(); }
