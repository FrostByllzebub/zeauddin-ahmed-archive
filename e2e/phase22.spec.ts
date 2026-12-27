import {test,expect,noOverflow,article} from './fixtures';

test('discovery switches without duplicating the author or losing deep links',async({page})=>{
 await page.goto('/#home-topics');
 await expect(page.locator('#home-topics a').first()).toBeVisible();
 await expect(page.locator('#rediscover16')).toBeHidden();
 await page.locator('#discover22 a[href="#home-books"]').click();
 await expect(page.locator('#home-books a[href="/explore#guides"]')).toBeVisible();
 await page.goBack();
 await expect(page.locator('#home-topics')).toBeVisible();
 await noOverflow(page);
});

test('search highlights stay readable in night mode',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('zea-reader-v1',JSON.stringify({theme:'night',size:20,saved:[]})));
 await page.goto('/archive?q=bank');
 const mark=page.locator('.archive-results mark').first();
 await expect(mark).toBeVisible();
 await expect(mark).toHaveCSS('color','rgb(61, 33, 26)');
});

test('guide order reverses and keeps newspaper information',async({page})=>{
 await page.goto('/guide/society');
 const first=page.locator('.guide16 a').first();
 await expect(page.locator('.guide16 li')).toHaveCount(12);
 const url=await first.getAttribute('href');
 await page.locator('.order22 select').selectOption('old');
 await expect(first).not.toHaveAttribute('href',url!);
 await expect(page.locator('.guide16 small').first()).toContainText('·');
 await page.locator('.order22 select').selectOption('new');
 await expect(first).toHaveAttribute('href',url!);
 await noOverflow(page);
});

test('publication details and year links are keyboard accessible',async({page})=>{
 await page.goto(article);
 await page.locator('.publication22 summary').press('Enter');
 await expect(page.locator('.publication22 time')).toBeVisible();
 await page.goto('/bibliography');
 await page.locator('.years22 summary').press('Enter');
 await page.locator('.years22 a[href="#y2023"]').click();
 await expect(page.locator('#y2023 li').first()).toBeVisible();
 await noOverflow(page);
});

test('empty library keeps actions without displaying four zero counts',async({page})=>{
 await page.goto('/library');
 await expect(page.locator('.welcome22 a')).toHaveCount(2);
 await expect(page.locator('#reading a')).toHaveCount(4);
 await expect(page.locator('#reading')).not.toContainText('০');
 await noOverflow(page);
});
