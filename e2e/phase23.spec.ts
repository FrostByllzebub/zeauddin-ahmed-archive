import {test,expect,noOverflow,article} from './fixtures';
const routes=['/','/archive?q=bank','/library','/explore','/about','/bibliography','/memories','/policies','/guide/society',article];
for(const [width,height,theme] of [[320,680,'night'],[740,360,'paper'],[1920,1080,'night'],[768,1024,'paper']] as const){
 for(const route of routes)test('reader layout '+width+' '+route,async({page})=>{
  await page.setViewportSize({width,height});
  await page.addInitScript(t=>localStorage.setItem('zea-reader-v1',JSON.stringify({theme:t,size:22,saved:[]})),theme);
  await page.goto(route);
  await expect(page.locator('main h1').first()).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-reader-theme',theme);
  await page.evaluate(()=>document.fonts.ready.then(()=>true));
  if(width===768)await page.evaluate(()=>document.documentElement.style.setProperty('font-size','200%','important'));
  await noOverflow(page);
  const headings=page.locator('main h1:not(.sr-only),main h2:not(.sr-only)');
  expect(await headings.evaluateAll(list=>list.filter(el=>el.clientWidth>0&&el.scrollWidth>el.clientWidth+3).map(el=>el.textContent?.slice(0,40)))).toEqual([]);
 });
}
test('independent favourites survive reload and removal can be undone',async({page})=>{
 await page.addInitScript(slug=>{if(!localStorage.getItem('zea-reader-v1'))localStorage.setItem('zea-reader-v1',JSON.stringify({saved:[slug],size:20,theme:'paper'}));},article.split('/').pop()!);
 await page.goto('/library#bookmarks');
 await page.locator('#bookmarks .star23').click();
 await page.locator('a[href="#starred"]').click();
 await page.reload();
 await expect(page.locator('#bookmarks .star23')).toHaveAttribute('aria-pressed','true');
 await page.locator('#bookmarks .star23').click();
 await expect(page.locator('#bookmarks .star23')).toHaveCount(0);
 await page.locator('.feedback23 button').click();
 await expect(page.locator('#bookmarks .star23')).toHaveCount(1);
 await noOverflow(page);
});
test('clear empty quotation results without losing focus',async({page})=>{
 await page.goto('/bibliography');
 const search=page.locator('.seven input');
 await expect(search).toBeEnabled();
 await page.locator('.seven summary').click();
 await search.fill('xyz999');
 await page.locator('.seven button').click();
 await expect(search).toBeFocused();
 await expect(page.locator('.seven blockquote')).toHaveCount(4);
});
