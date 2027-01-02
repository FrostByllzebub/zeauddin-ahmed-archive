import AxeBuilder from '@axe-core/playwright';
import {test,expect,article,noOverflow} from './fixtures';

for(const term of ['bank','ব্যাংক']){
 test('a quoted exclusion keeps positive paragraph links for '+term,async({page})=>{
  const query=term+' -"খেলাপি ঋণ"';
  await page.goto('/archive?q='+encodeURIComponent(query));
  const jump=page.locator('.matches15 a').first();
  await expect(jump).toBeVisible();
  await jump.click();
  await expect(page.locator('.jump15')).toBeVisible();
  await expect(page.locator('p.within-match:target')).toContainText('ব্যাংক');
  await page.locator('.jump15 a').click();
  await expect(page.locator('#archive-search')).toHaveValue(query);
 });
}

test('a retired article cannot silently make full library replacement irreversible',async({page})=>{
 const key='zea-notes-v1:'+article.split('/').pop();
 const notes=JSON.stringify([{anchor:'#p-1-1',quote:'আমার উদ্ধৃতি',memo:'এই নোট রাখতে চাই'}]);
 await page.addInitScript(({key,notes})=>{
  localStorage.setItem('zea-reader-v1',JSON.stringify({size:20,theme:'paper',saved:['retired-column']}));
  localStorage.setItem(key,notes);
 },{key,notes});
 await page.goto('/library#personal');
 await page.locator('.portable summary').first().click();
 const file=page.locator('.portable input[type=file]');
 await expect(file).toBeEnabled();
 await file.setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({format:'zea-library-1',data:{'zea-gap':'1'}}))});
 await expect(page.locator('.import24 [role=alert]')).toContainText('অক্ষত');
 await expect(page.locator('.import24 button').first()).toBeDisabled();
 expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(notes);
});

for(const theme of ['night','paper']){
 test('search navigation on a narrow screen remains accessible in '+theme,async({page})=>{
  await page.setViewportSize({width:320,height:680});
  await page.addInitScript(value=>{
   localStorage.setItem('zea-reader-v1',JSON.stringify({theme:value,size:22,saved:[]}));
   Object.defineProperty(Intl,'Segmenter',{value:undefined});
  },theme);
  await page.goto('/articles/2019-01-01-amader-tankshal');
  await expect(page.locator('.reader-preferences')).toBeAttached();
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  await page.locator('.more14 > summary').click();
  await page.locator('.within summary').click();
  const field=page.locator('.within input');
  await field.fill('bank');
  await expect(page.locator('.within mark').first()).toContainText('ব্যাংক');
  await expect(page.locator('html')).toHaveAttribute('data-reader-theme',theme);
  const check=await new AxeBuilder({page}).include('.jump15').include('.within')
   .withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(check.violations).toEqual([]);
  await field.press('Enter');
  await expect(page.locator('.jump15')).toBeVisible();
  await noOverflow(page);
  await expect(page.locator('.jump15 button').last()).toBeInViewport();
 });
}
