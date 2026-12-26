import {test,expect,noOverflow,article} from './fixtures';
import {archiveMetadata} from '../lib/archiveMetadata';
test('returning readers see additions once and retain digest preferences',async({page})=>{
 await page.goto('/');
 await page.waitForFunction(()=>localStorage.getItem('zea-return-13')!==null);
 await page.evaluate(slugs=>localStorage.setItem('zea-return-13',JSON.stringify(slugs)),archiveMetadata.slice(1).map(a=>a.slug));
 await page.reload();
 const panel=page.locator('.return13');
 await expect(panel.locator('li').first()).toContainText(archiveMetadata[0].title);
 await panel.locator('summary').last().click();
 await panel.locator('select').first().selectOption('30');
 await page.reload();
 await expect(panel.locator('select').first()).toHaveValue('30');
 await expect(panel.locator('summary').filter({hasText:'শেষবার'})).toHaveCount(0);
});
test('topic timeline links to dated comparisons',async({page})=>{
 await page.goto('/explore#timeline');
 const section=page.locator('#timeline');
 await section.locator('select').first().selectOption('অর্থনীতি');
 const link=section.locator('a[href*="compare="]').first();
 await expect(link).toBeVisible();await noOverflow(page);
 await link.click();await expect(page.locator('#compare[open] > summary')).toBeVisible();
});
for(const path of ['/','/explore',article])test('day and night layout '+path,async({page})=>{
 await page.setViewportSize({width:320,height:820});await page.goto(path);
 await page.waitForFunction(()=>document.querySelector('.day-switch')&&document.fonts.status==='loaded');
  await expect(page.locator('.day-switch')).toBeVisible();
 if(path==='/')await page.locator('.return13 summary').last().click();
 for(const mode of ['paper','night']){
  if(mode==='night'){await page.locator('.day-switch').click();await expect(page.locator('html')).toHaveAttribute('data-reader-theme','night');}
  await noOverflow(page);
  const image=page.locator('.article-hero img,.lead-column img').first();
  if(path!=='/explore'){
   await image.evaluate((img:HTMLImageElement)=>img.decode());
   const rect=await image.boundingBox();expect(Math.abs(rect!.width-1.5*rect!.height)).toBeLessThan(1);
  }
 }
});
test('selected text can be downloaded with a local QR code',async({page,browserName})=>{
 test.skip(browserName!=='chromium','Download checks run on desktop and mobile Chromium');
 await page.goto(article);
 await expect(page.locator('.focus-switch')).toBeEnabled();
 await page.locator('.article-body p[id]').first().evaluate(p=>{
  const r=document.createRange();r.setStart(p.firstChild!,0);r.setEnd(p.firstChild!,24);
  const s=getSelection()!;s.removeAllRanges();s.addRange(r);
 });
 await page.getByLabel('কার্ডে কিউআর কোড দিন').check();
 const downloading=page.waitForEvent('download');
 await page.getByText('কার্ড ডাউনলোড',{exact:true}).click();
 const download=await downloading;
 expect(download.suggestedFilename()).toBe(article.slice(10)+'.png');
 expect(await download.failure()).toBeNull();
});
