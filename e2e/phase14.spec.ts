import {test,expect,article,noOverflow} from './fixtures';

test('illustrated results, order and return to a later record',async({page})=>{
 await page.goto('/archive');
 await expect(page.locator('#archive-search')).toBeEnabled();
 await page.getByRole('combobox',{name:'সাজান',exact:true}).selectOption('old');
 await page.getByRole('button',{name:'ছবিসহ তালিকা'}).click();
 await page.locator('.thumb14').first().evaluate((i:HTMLImageElement)=>i.decode());
 await page.getByRole('button',{name:'আরও লেখা দেখুন'}).click();
 const row=page.locator('.archive-article-link').nth(18);
 const href=await row.getAttribute('href');
 await row.click();
 await expect(page.locator('.reader-preferences')).toBeAttached();
 await page.route('http://127.0.0.1:4173/archive-art.json',async route=>{
  await new Promise(resolve=>setTimeout(resolve,450));
  await route.fallback();
 });
 await page.locator('.end14 a[data-return]').click();
 await expect(page.getByRole('combobox',{name:'সাজান',exact:true})).toHaveValue('old');
 await expect(row).toHaveAttribute('href',href!);
 await expect(row).toBeInViewport();
 await expect(page.locator('.thumb14')).toHaveCount(32);
 await expect(row).toBeInViewport();
 await noOverflow(page);
});

test('hide and recover the assistant during a session',async({page})=>{
 await page.goto('/');
 await page.locator('.assistant-launcher').click();
 await page.locator('.hide14').click();
 await expect(page.locator('.assistant-launcher')).toBeHidden();
 await page.reload();
 await expect(page.locator('.quick-nav')).toBeAttached();
 await expect(page.locator('.assistant-launcher')).toBeHidden();
 const menu=page.locator('.site-menu:visible').first();
 await menu.locator('summary').click();
 await menu.locator('.open-helper14').click();
 await expect(page.locator('#archive-assistant')).toBeVisible();
});

for(const mode of ['paper','sepia','night']){
 test('design checks '+mode,async({page})=>{
  await page.setViewportSize({width:360,height:800});
  await page.addInitScript(theme=>localStorage.setItem('zea-reader-v1',JSON.stringify({theme,size:20,saved:[]})),mode);
  for(const route of ['/',article,'/archive','/library']){
   await page.goto(route);
   await expect(page.locator('.quick-nav')).toBeAttached();
   await expect(page.locator('html')).toHaveAttribute('data-reader-theme',mode);
   await page.evaluate(()=>document.fonts.ready);
   await noOverflow(page);
   const nav=page.locator('.quick-nav');
   const assistant=await page.locator('.assistant-launcher').boundingBox();
   expect(assistant!.y+assistant!.height).toBeLessThanOrEqual((await nav.boundingBox())!.y);
   const size=await page.locator('h1').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize));
   expect(size).toBeGreaterThanOrEqual(30);expect(size).toBeLessThanOrEqual(34);
   if(route===article){
    const more=page.locator('.more14>summary');
    await more.click();await expect(page.locator('.within summary')).toBeVisible();
    await page.keyboard.press('Escape');await expect(more).toBeFocused();
    await page.locator('.end14 a[href="#share14"]').click();await expect(page.locator('#share14')).toHaveAttribute('open','');
    await page.locator('#share14>summary').click();
   }
   if(route==='/archive')await page.locator('.filters14 > summary').click();
   await page.addStyleTag({content:'html{font-size:200% !important}'});
   await noOverflow(page);
  }
 });
}
