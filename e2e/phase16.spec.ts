import {test,expect,noOverflow} from './fixtures';
test('collection views and previous links',async({page})=>{
 await page.goto('/explore#books');
 await expect(page.locator('#books')).toBeVisible();
 await expect(page.locator('#topics')).toBeHidden();
 await page.locator('.switch16 a[href="#perspectives"]').click();
 await expect(page.locator('#timeline')).toBeVisible();
 await expect(page.locator('#books')).toBeHidden();
 await page.goBack();
 await expect(page.locator('#books')).toBeVisible();
 await page.goto('/explore#terms');
 await expect(page.locator('#terms')).toBeVisible();
 await noOverflow(page);
});
test('library and first visit',async({page})=>{
 await page.goto('/library');
 await expect(page.locator('.dashboard16 a[href="/archive"]')).toBeVisible();
 await page.locator('.switch16 a[href="#finished"]').click();
 await expect(page.locator('#recent')).toBeVisible();
 await expect(page.locator('#bookmarks')).toBeHidden();
 await page.locator('a[href="#favorites"]').click();
 await expect(page.locator('#favorites button').first()).toBeVisible();
 await noOverflow(page);
});
test('long lists and policy fragments',async({page})=>{
 await page.goto('/guide/society');
 const rows=page.locator('.guide16 li');
 await expect(rows).toHaveCount(12);
 await page.locator('.next16').click();
 await expect(rows).toHaveCount(24);
 await page.reload();await expect(rows).toHaveCount(24);
 await page.goto('/bibliography#y2023');
 await expect(page.locator('#y2023 li').first()).toBeVisible();
 await page.goto('/policies#memory-privacy');
 await expect(page.locator('#memory-privacy p').first()).toBeVisible();
 await noOverflow(page);
});
test('book chapters retain full reading and fragment links',async({page})=>{
 await page.goto('/books/banking#c2');
 await expect(page.locator('#c2')).toBeVisible();
 await expect(page.locator('#c0')).toBeHidden();
 await page.locator('#c2 a[href="#c3"]').click();
 await expect(page.locator('#c3')).toBeVisible();
 await page.locator('.chapter-mode16 button').click();
 await expect(page.locator('#c0')).toBeVisible();
 await expect(page.locator('#c3')).toBeVisible();
 await noOverflow(page);
});
