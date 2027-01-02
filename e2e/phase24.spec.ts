import type {Page} from '@playwright/test';
import {test,expect,noOverflow} from './fixtures';
const story='/articles/2019-01-01-amader-tankshal';
const phrase='বাংলাদেশ ব্যাংক';
async function openFind(page:Page){
 await page.goto(story);
 await expect(page.locator('.reader-preferences')).toBeAttached();
 await page.locator('.more14 > summary').click();
 await page.locator('.within summary').click();
 return page.locator('.within input');
}
async function currentText(page:Page){
 return page.evaluate(()=>{
  const ranges=CSS.highlights?.get('current24');
  return ranges?Array.from(ranges)[0]?.toString():document.querySelector('.article-body mark.current24')?.textContent;
 });
}
for(const [q,shown] of [['bank','ব্যাংক'],['টাঁকশাল','টাকশাল'],[phrase,phrase]]){
 test('in-text matching with original script and context '+q,async({page})=>{
  const input=await openFind(page);
  await input.fill(q);
  await expect(page.locator('.within mark').first()).toContainText(shown);
  await expect.poll(()=>currentText(page)).toContain(shown);
  await noOverflow(page);
 });
}
test('advance within one paragraph, then across a paragraph boundary',async({page})=>{
 const input=await openFind(page);await input.fill(phrase);
 await expect(page.locator('.within li')).toHaveCount(17);
 await input.press('Enter');
 await expect(page).toHaveURL(/#p-1-1$/);
 await page.locator('.jump15 button').nth(1).click();
 await expect(page).toHaveURL(/#p-1-1$/);
 await expect(page.locator('.jump15 [role=status]')).toHaveText('২ / ১৭');
 await page.locator('.jump15 button').nth(1).click();
 await expect(page).toHaveURL(/#p-1-2$/);
 await expect.poll(()=>currentText(page)).toContain(phrase);
});
test('clear highlights without moving the visible story or changing its text',async({page})=>{
 const input=await openFind(page);
 const before=await page.locator('.article-body p[id]').allTextContents();
 await input.fill(phrase);await input.press('Enter');
 await expect(page.locator('.within-match').first()).toBeVisible();
 await page.mouse.move(0,0);
 const y=await page.evaluate(()=>scrollY);
 await page.getByRole('button',{name:'মিল দেখানো বন্ধ করুন'}).click();
 await expect(page.locator('.within-match')).toHaveCount(0);
 expect(await page.locator('.article-body p[id]').allTextContents()).toEqual(before);
 expect(Math.abs(await page.evaluate(()=>scrollY)-y)).toBeLessThan(5);
});
test('no results and Escape release the temporary marks',async({page})=>{
 const input=await openFind(page);await input.fill('bank');
 await expect(page.locator('.jump15')).toBeVisible();
 await input.fill('xyzxyznohits');
 await expect(page.locator('.jump15')).toHaveCount(0);
 await expect(page.locator('.within [role=status]')).toContainText('কোনো মিল');
 await input.press('Escape');
 await expect(input).toHaveValue('');
});
test('open a matched archive paragraph on a narrow screen and return to filtered results',async({page})=>{
 await page.setViewportSize({width:320,height:680});
 await page.goto('/archive?q=bank');
 const link=page.locator('.matches15 a').first();
 await expect(link).toBeVisible();
 await link.click();
 await expect(page.locator('.jump15')).toBeVisible();
 await expect.poll(()=>currentText(page)).toContain('ব্যাংক');
 await noOverflow(page);
 await page.locator('.jump15 a').click();
 await expect(page.locator('#archive-search')).toHaveValue('bank');
 await expect(page.locator('.archive-article-link:focus')).toBeVisible();
});
test('a stale jump does not affect a different column with the same anchor',async({page})=>{
 await page.addInitScript(()=>sessionStorage.setItem('zea-jump',JSON.stringify({path:'/articles/other',query:'bank',lookup:'ব্যাংক',ids:['p-1-1'],at:Date.now()})));
 await page.goto(story+'#p-1-1');
 await expect(page.locator('.reader-preferences')).toBeAttached();
 await expect(page.locator('.article-body #p-1-1')).toBeVisible();
 await expect(page.locator('.jump15')).toHaveCount(0);
});
test('the series shows the current part and both directions remain reachable',async({page})=>{
 await page.goto('/articles/2019-10-27-abrarer-mrityu-ebng-chhatr-rajniti-1');
 await expect(page.locator('.part24')).toContainText('১ / ২');
 await page.locator('.series-step a[rel=next]').click();
 await expect(page.locator('.part24')).toContainText('২ / ২');
 await expect(page.locator('.series-step a[rel=prev]')).toHaveAttribute('href',/rajniti-1$/);
 await noOverflow(page);
});
test('reopen the saved line at a new reader width and size',async({page})=>{
 await page.addInitScript(()=>{
  localStorage.setItem('zea-reader-v1',JSON.stringify({size:22,width:540,theme:'night',saved:[]}));
  localStorage.setItem('zea-shelf-v2',JSON.stringify({history:[{slug:'2019-01-01-amader-tankshal',progress:.3,paragraph:'p-1-2',character:2313,offset:0}],folders:{},favorites:[]}));
 });
 await page.goto('/library#recent');
 const resume=page.locator('#recent .shelf-row a').first();
 await expect(resume).toHaveAttribute('href',story+'#continue-reading');
 await resume.click();
 await expect(page.locator('.reader-preferences')).toBeAttached();
 await expect.poll(()=>page.locator('#p-1-2').evaluate(p=>{
  const range=document.createRange();range.setStart(p.firstChild!,2313);range.setEnd(p.firstChild!,2320);
  const top=range.getBoundingClientRect().top;
  return top>=-2&&top<innerHeight/2;
 })).toBe(true);
});

test('multi-phrase archive search lands on the matching paragraph',async({page})=>{
 await page.goto('/archive?q='+encodeURIComponent('"বাংলাদেশ ব্যাংক" "খেলাপি ঋণ"'));
 await page.locator('.matches15 a').first().click();
 await expect(page.locator('.jump15')).toBeVisible();
 await expect.poll(()=>currentText(page)).toMatch(/বাংলাদেশ ব্যাংক|খেলাপি ঋণ/);
 await expect(page.locator('p.within-match:target')).toHaveCount(1);
});
test('an open notebook receives new and erased notes from a second tab',async({page,context})=>{
 await page.goto(story);
 const summary=page.locator('.local-memos summary');
 await expect(summary).toContainText('০');
 const other=await context.newPage();
 await other.goto('/library');
 const key='zea-notes-v1:'+story.split('/').pop();
 await other.evaluate(key=>localStorage.setItem(key,JSON.stringify([{anchor:'#p-1-1',quote:'বাংলাদেশ ব্যাংক',memo:'আমার প্রথম নোট'}])),key);
 await expect(summary).toContainText('১');
 await other.evaluate(key=>localStorage.removeItem(key),key);
 await expect(summary).toContainText('০');
 await other.close();
});

test('legacy highlight fallback preserves all original characters',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(window,'Highlight',{value:undefined}));
 const input=await openFind(page);
 const body=page.locator('.article-body p[id]');
 const initial=await body.allTextContents();
 await input.fill(phrase);
 const marked=page.locator('.article-body mark.current24');
 await expect(marked).toContainText(phrase);
 await expect(marked).toHaveCSS('background-color','rgb(140, 48, 29)');
 await input.press('Escape');
 await expect(marked).toHaveCount(0);
 expect(await body.allTextContents()).toEqual(initial);
});

test('a stale article cannot restore history erased in another tab on pagehide',async({page,context})=>{
 await page.goto(story);
 await expect(page.locator('.reader-preferences')).toBeAttached();
 await page.locator('#p-1-2').evaluate(p=>p.scrollIntoView({behavior:'instant'}));
 const key='zea-shelf-v2';
 await expect.poll(()=>page.evaluate(key=>localStorage.getItem(key),key)).toContain('amader-tankshal');
 const other=await context.newPage();
 await other.goto('/library');
 await other.evaluate(()=>{localStorage.removeItem('zea-shelf-v2');localStorage.removeItem('zea-reader-v1');});
 await page.bringToFront();
 await page.keyboard.press('Escape');
 await page.mouse.click(15,105);
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
 expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBeNull();
 await page.keyboard.press('PageDown');
 await expect.poll(()=>other.evaluate(key=>localStorage.getItem(key),key)).toContain('amader-tankshal');
 await other.close();
});
