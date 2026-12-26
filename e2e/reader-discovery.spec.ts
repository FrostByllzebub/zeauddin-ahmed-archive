import {test,expect,noOverflow} from './fixtures';
test('Banglish suggestions and archive matches',async({page})=>{
 await page.goto('/archive');
 await page.locator('#archive-search').fill('mullosfiti');
 await expect(page.locator('.strip15').first()).toContainText('মূল্যস্ফীতি');
 await expect(page.locator('#archive-results article h2').first()).toContainText('মূল্যস্ফীতি');
 await noOverflow(page);
});
test('local history filter preserves paragraph links',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('zea-shelf-v2',JSON.stringify({history:[{slug:'2026-12-13-shotto-bola-kintu-baron',progress:.3},{slug:'2026-12-10-moodys-er-ray-bank-khat-very-weak-plus-chikitsa-kothay',progress:.4,paragraph:'p-1-2'}],folders:{},favorites:[]})));
 await page.goto('/library#recent');
 const search=page.locator('.reader-filter input');
 await search.fill('bank');
 await expect(page.locator('#recent .shelf-row')).toHaveCount(1);
 await expect(page.locator('#recent .shelf-row a')).toHaveAttribute('href',/#p-1-2$/);
 await search.clear();
 await expect(page.locator('#recent .shelf-row')).toHaveCount(2);
 await noOverflow(page);
});
