import {test,expect,article,noOverflow} from './fixtures';
import sharp from 'sharp';

for(const path of ['/','/archive','/library','/explore','/about','/policies','/memories','/statistics','/bibliography','/books/banking','/guide/society',article]){
 test('visual contract for '+path,async({page},info)=>{
  await page.goto(path);
  if(path==='/archive')await expect(page.locator('#archive-search')).toBeEnabled();
  await page.evaluate(()=>document.fonts.ready);
  const brand=page.locator('.site-header .brand').first();
  await expect(brand).toBeVisible();
  const heading=page.locator('main h1').first();
  await expect(heading).toBeVisible();
  const bounds=await heading.boundingBox();
  expect(bounds!.width).toBeGreaterThan(50);
  expect(bounds!.x).toBeGreaterThanOrEqual(-1);
  const pen=brand.locator('img');
  await pen.evaluate(i=>(i as HTMLImageElement).decode());
  const pixel=await pen.screenshot({animations:'disabled',scale:'css'});
  const image=sharp(pixel),size=await image.metadata();
  expect(Math.abs(size.width!-size.height!)).toBeLessThanOrEqual(2);
  expect(size.width!).toBeGreaterThanOrEqual(24);
  const stats=await image.stats();
  expect(Math.max(...stats.channels.slice(0,3).map(c=>c.max-c.min))).toBeGreaterThan(45);
  await noOverflow(page);
  await info.attach('viewport',{body:await page.screenshot({animations:'disabled',scale:'css'}),contentType:'image/png'});
 });
}
test('single section index reaches the intended content',async({page})=>{
 for(const [url,selector,id] of [['/','.home-index','recent-posts'],['/about','.index18','years-title']]){
  await page.goto(url);
  await expect(page.locator('.day-switch').first()).toBeEnabled();
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  if(url==='/')await expect(page.locator('.home-index a')).toHaveCount(6);
  await page.locator(selector+' a[href="#'+id+'"]').click();
  await expect(page).toHaveURL(new RegExp('#'+id+'$'));
  await expect(page.locator('#'+id)).toBeInViewport();
 }
});
for(const theme of ['night','paper']){
 test('full illustration and reversible reading choice '+theme,async({page})=>{
  await page.addInitScript(t=>localStorage.setItem('zea-reader-v1',JSON.stringify({theme:t,size:20,saved:[]})),theme);
  await page.goto(article);
  const figure=page.locator('.article-hero');
  await expect(figure.locator('img')).toHaveCSS('object-fit','contain');
  await page.locator('.more14 > summary').click();
  const control=page.locator('.toggle18');
  await control.click();
  await expect(figure).toBeHidden();
  await control.click();
  await expect(figure).toBeVisible();
  await noOverflow(page);
 });
}
test('paragraph answer points to second paragraph',async({page})=>{
 await page.goto('/articles/2026-12-10-moodys-er-ray-bank-khat-very-weak-plus-chikitsa-kothay');
 await page.getByRole('button',{name:'লেখা সহায়ক',exact:true}).click();
 await page.getByRole('textbox',{name:'আপনার প্রশ্ন'}).fill('অনুচ্ছেদ ২ সহজ করে বলুন');
 await page.getByRole('button',{name:'প্রশ্ন পাঠান',exact:true}).click();
 await expect(page.locator('.assistant-sources a[href*="#p-"]').first()).toHaveAttribute('href',/#p-1-2$/);
});
