import {test,expect,noOverflow,article} from './fixtures';

test('section links and additional destinations remain reachable',async({page})=>{
 await page.goto('/');
 await expect(page.locator('.quick-nav')).toBeAttached();
 await expect(page.locator('.home-index a[href="#editors-picks"]')).toHaveText('লেখকের বাছাই');
 await expect(page.locator('#starting-title')).toHaveText('লেখকের বাছাই');
 const picks=page.locator('#editors-picks article');
 await expect(picks).toHaveCount(6);
 const link=picks.last().locator('h3 a');
 await expect(link).toHaveText('অকুতোভয় কূটনীতিক মহিউদ্দিন আহমেদ');
 await expect(link).toHaveAttribute('href','/articles/2024-06-20-okutobhoy-kutnaitik-mahiuddin-ahmad');
 const menu=page.locator('.site-menu:visible').first();
 const toggle=menu.locator('summary');
 await toggle.click();
 await expect(menu.locator('a[href="/explore#books"]')).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(toggle).toBeFocused();
 await expect(menu).not.toHaveAttribute('open','');
 await toggle.click();
 await page.locator('#home-title').click({position:{x:8,y:8}});
 await expect(menu.locator('a').first()).toBeHidden();
 await page.locator('.home-index a[href="#home-topics"]').click();
 await expect(page.locator('#home-topics')).toBeInViewport();
 await noOverflow(page);
});
test('compact reading controls expand without cutting off content',async({page})=>{
 await page.setViewportSize({width:320,height:800});
 await page.goto(article);
 await expect(page.locator('.focus-switch')).toBeEnabled();
 const control=page.locator('.toolbar14>details').first();
 await control.locator(':scope > summary').click();
 await expect(control).toHaveAttribute('open','');
 await noOverflow(page);
});

for(const width of [1280,390])for(const theme of ['paper','night']){
 test('More menu uses full-width rows '+width+' '+theme,async({page})=>{
  await page.setViewportSize({width,height:800});
  await page.addInitScript(t=>localStorage.setItem('zea-reader-v1',JSON.stringify({theme:t,size:20,saved:[]})),theme);
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-reader-theme',theme);
  const menu=page.locator(width===390?'.quick-nav .site-menu':'.site-header .site-menu');
  await menu.locator('summary').click();
  await expect(menu.locator('a[href="/explore#books"]')).toBeVisible();
  await expect(menu.locator('a[href="/bibliography"]')).toBeVisible();
  const rows=await menu.locator('div > :is(a,button)').evaluateAll(items=>items.map(item=>{
   const {x,y,width,height}=item.getBoundingClientRect();
   return {x,y,width,height};
  }));
  expect(rows).toHaveLength(width===390?11:8);
  for(const [i,row] of rows.entries()){
   expect(row.height).toBeGreaterThanOrEqual(44);
   expect(row.x).toBeCloseTo(rows[0].x,0);
   expect(row.width).toBeCloseTo(rows[0].width,0);
   if(i)expect(row.y).toBeGreaterThanOrEqual(rows[i-1].y+rows[i-1].height-.5);
  }
  await noOverflow(page);
 });
}
