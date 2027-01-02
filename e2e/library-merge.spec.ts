import type {Page} from '@playwright/test';
import {test,expect,article,noOverflow} from './fixtures';
import {archiveMetadata} from '../lib/archiveMetadata';
import type {Snapshot} from '../lib/portable';
const a=article.slice('/articles/'.length),b=archiveMetadata.find(r=>r.slug!==a&&r.publication!=='অপ্রকাশিত পাণ্ডুলিপি')!.slug;
const reader='zea-reader-v1',shelf='zea-shelf-v2',note='zea-notes-v1:'+a;
const saved=(slug:string)=>JSON.stringify({saved:[slug],theme:'paper',size:20});
const annotation=(memo:string)=>JSON.stringify([{anchor:'#p-1-1',quote:'একই উদ্ধৃতি',memo}]);
const rack=(progress:number)=>JSON.stringify({history:[{slug:a,progress}],favorites:[],folders:{}});
async function open(page:Page,data:Snapshot){
 await page.addInitScript(payload=>{
  if(!sessionStorage.getItem('seeded24')){
   sessionStorage.setItem('seeded24','yes');
   for(const [k,v] of Object.entries(payload))localStorage.setItem(k,v);
  }
 },data);
 await page.goto('/library#personal');
 await expect(page.locator('.dashboard16 a[href="#personal"]')).toHaveAttribute('aria-current','location');
 await page.locator('.portable summary').first().click();
 await expect(page.locator('.portable input[type=file]')).toBeEnabled();
}
async function preview(page:Page,data:Snapshot){
 await page.locator('.portable input[type=file]').setInputFiles({
  name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'zea-library-1',data}))
 });
 await expect(page.locator('.import24')).toBeVisible();
}
function get(page:Page,key:string){return page.evaluate(k=>localStorage.getItem(k),key);}
const merge=(page:Page)=>page.getByRole('button',{name:'মিলিয়ে নিন',exact:true});
const undo=(page:Page)=>page.getByRole('button',{name:'আমদানি বাতিল করুন',exact:true});

test('preview is read-only, repeatable and cancellable',async({page})=>{
 await open(page,{[reader]:saved(a)});
 await preview(page,{[reader]:saved(b)});
 expect(await get(page,reader)).toBe(saved(a));
 await page.locator('.import24').getByRole('button',{name:'বাতিল',exact:true}).click();
 await expect(page.locator('.import24')).toBeHidden();
 await preview(page,{[reader]:saved(b)});
 expect(await get(page,reader)).toBe(saved(a));
});
test('merge retains notes on a shared quote and updates the notebook without reload',async({page})=>{
 await open(page,{[note]:annotation('প্রথম নোট')});await preview(page,{[note]:annotation('দ্বিতীয় নোট')});
 await expect(page.locator('.import24')).toContainText('সব সংস্করণ রাখা হবে');
 await merge(page).click();
 await page.locator('a[href="#notes15"]').click();
 await expect(page.locator('#notes15 article')).toHaveCount(2);
 await expect(page.locator('#notes15')).toContainText('প্রথম নোট');
 await expect(page.locator('#notes15')).toContainText('দ্বিতীয় নোট');
});
test('mobile reader chooses an imported position and can undo the whole merge',async({page})=>{
 await page.setViewportSize({width:320,height:680});
 await open(page,{[reader]:saved(a),[shelf]:rack(.2)});
 await preview(page,{[reader]:saved(b),[shelf]:rack(.8)});
 const select=page.locator('.import24 select');await expect(select).toHaveValue('local');
 await select.selectOption('file');await noOverflow(page);await merge(page).click();
 expect(JSON.parse((await get(page,shelf))!).history[0].progress).toBe(.8);
 expect(JSON.parse((await get(page,reader))!).saved).toEqual([a,b]);
 await undo(page).click();
 expect(await get(page,shelf)).toBe(rack(.2));
 expect(await get(page,reader)).toBe(saved(a));
 await noOverflow(page);
});
test('undo protects new edits',async({page})=>{
 await open(page,{[reader]:saved(a)});await preview(page,{[reader]:saved(b)});await merge(page).click();
 await page.evaluate(([key,value])=>localStorage.setItem(key,value),[note,annotation('নতুন')]);
 await undo(page).click();
 await expect(page.locator('.portable [role=status]')).toContainText('তথ্য বদলেছে');
 expect(await get(page,note)).toBe(annotation('নতুন'));
});
test('full replacement requires confirmation and supports undo',async({page})=>{
 await open(page,{[reader]:saved(a),[note]:annotation('নোট')});await preview(page,{[reader]:saved(b)});
 const replace=page.getByRole('button',{name:'বর্তমান তথ্য বদলে পুনরুদ্ধার করুন'});
 page.once('dialog',d=>d.dismiss());await replace.click();
 expect(await get(page,note)).toBe(annotation('নোট'));
 page.once('dialog',d=>d.accept());await replace.click();
 expect(await get(page,note)).toBeNull();expect(await get(page,reader)).toBe(saved(b));
 await undo(page).click();expect(await get(page,note)).toBe(annotation('নোট'));
});
test('large combined lists leave data unchanged and explain limits',async({page})=>{
 const key='zea-searches-v1',urls=JSON.stringify(Array.from({length:20},(_,i)=>'/archive?q='+i));
 await open(page,{[key]:urls});await preview(page,{[key]:'["/archive?q=extra"]'});
 await expect(merge(page)).toBeDisabled();await expect(page.locator('.import24')).toContainText('সংরক্ষিত খোঁজ ২০টি');
 expect(await get(page,key)).toBe(urls);
});
test('same-tab favorites refresh the backup reminder even when deleting the last item',async({page})=>{
 await open(page,{});
 const reminder=page.locator('.export24');
 await expect(reminder).toHaveCount(0);
 await page.locator('#favorites summary').click();
 const favorite=page.locator('#favorites .room-controls button').first();
 await favorite.click();
 await expect(reminder).toContainText('ব্যাকআপ নিন');
 const transfer=page.waitForEvent('download');
 await page.getByRole('button',{name:'সম্পূর্ণ ব্যাকআপ নিন'}).click();
 await transfer;await expect(reminder).toContainText('সর্বশেষ ব্যাকআপ');
 await expect(reminder).not.toContainText('নতুন ব্যাকআপ নিন');
 await favorite.click();
 await expect(reminder).toContainText('নতুন ব্যাকআপ নিন');
 await favorite.click();
 await expect(reminder).not.toContainText('নতুন ব্যাকআপ নিন');
});
test('backup reminder tracks intentional local changes and erasure removes its stamp',async({page})=>{
 await open(page,{[reader]:saved(a)});
 const reminder=page.locator('.export24');await expect(reminder).toContainText('ব্যাকআপ নিন');
 const transfer=page.waitForEvent('download');await page.getByRole('button',{name:'সম্পূর্ণ ব্যাকআপ নিন'}).click();
 await transfer;await expect(reminder).toContainText('সর্বশেষ ব্যাকআপ');
 await expect(reminder).not.toContainText('ব্যাকআপ নিন');
 await preview(page,{[reader]:saved(b)});await merge(page).click();
 await expect(reminder).toContainText('নতুন ব্যাকআপ নিন');
 page.once('dialog',d=>d.accept());
 const reload=page.waitForEvent('domcontentloaded');
 await page.getByRole('button',{name:'সমস্ত ব্যক্তিগত পাঠতথ্য মুছুন'}).click();
 await reload;
 await expect.poll(()=>get(page,'zea-library-export-v1')).toBeNull();
});
