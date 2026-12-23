import {test as base,expect} from '@playwright/test';
import type {Page} from '@playwright/test';
export const article='/articles/2026-12-13-shotto-bola-kintu-baron';
export const test=base.extend<{guard:void}>({
 guard:[async({context,page},use)=>{
  await context.addCookies([{name:'e2e_network',value:crypto.randomUUID().replaceAll('-',''),url:'http://127.0.0.1:4173',sameSite:'Strict'}]);
  const external:string[]=[],errors:string[]=[];
  await context.route('**/*',async route=>{
   const url=new URL(route.request().url());
   if(['http:','https:'].includes(url.protocol)&&url.origin!=='http://127.0.0.1:4173'){external.push(url.origin);await route.abort();return;}
   await route.continue();
  });
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error'&&/Content Security Policy|violates.*directive|Refused to execute/i.test(message.text()))errors.push(message.text());});
  await use();expect(external,'Browser tests must not contact production or third parties').toEqual([]);expect(errors,'No unhandled application errors').toEqual([]);
 },{auto:true}],
});
export {expect};
export async function noOverflow(page:Page){expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
export async function fillMemory(page:Page,title:string){
 await page.locator('#memory-name').fill('Synthetic Private Name');
 await page.locator('#memory-email').fill('synthetic-private+'+crypto.randomUUID()+'@example.org');
 await page.locator('#memory-phone').fill('+12025550123');
 await page.locator('#memory-relationship').selectOption({label:'পাঠক'});
 await page.locator('#memory-title').fill(title);
 await page.locator('#memory-story').fill('এটি কেবল স্বয়ংক্রিয় পরীক্ষার কাল্পনিক গল্প। প্রকৃত স্মৃতি বা কারও প্রশংসাপত্র নয়।');
 await page.locator('#memory-publicName').fill('পরীক্ষার প্রকাশ্য নাম');
 await page.locator('[name=consentStory]').check();
}
