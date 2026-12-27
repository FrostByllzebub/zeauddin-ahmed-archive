import {test,expect,noOverflow} from './fixtures';

test('collection subviews keep navigation and deep links',async({page})=>{
 await page.goto('/explore#guides');
 await expect(page.locator('#guides')).toBeVisible();
 await expect(page.locator('#books')).toBeHidden();
 await page.locator('.sub21 a[href="#books"]').click();
 await expect(page.locator('#books')).toBeVisible();
 await page.goBack();
 await expect(page.locator('#guides')).toBeVisible();
 await page.goto('/explore#charts');
 await expect(page.locator('#charts')).toBeVisible();
 await expect(page.locator('#terms')).toBeHidden();
 await noOverflow(page);
});

test('personal controls stay separate and old links still work',async({page})=>{
 await page.goto('/library#favorites');
 await expect(page.locator('#favorites button').first()).toBeVisible();
 await expect(page.locator('#notes15')).toBeHidden();
 await page.locator('.dashboard16 a[href="#notes15"]').click();
 await expect(page.locator('#notes15 input').first()).toBeVisible();
 await expect(page.locator('.portable input[type=file]')).toBeHidden();
 await page.locator('.dashboard16 a[href="#reading"]').click();
 await expect(page.locator('.dashboard16 .sub21')).toBeVisible();
 await expect(page.locator('#personal')).toBeHidden();
 await noOverflow(page);
});

test('book and bibliography download formats remain discoverable',async({page})=>{
 await page.goto('/books/banking#c2');
 await page.locator('#c2 a[href="#toc"]').click();
 await expect(page.locator('#toc a').first()).toBeVisible();
 await page.locator('.formats21 summary').click();
 await expect(page.locator('.formats21 a[download]')).toHaveCount(2);
 await noOverflow(page);
 await page.goto('/bibliography');
 await page.locator('.formats21 summary').click();
 await expect(page.locator('.formats21 a[download]')).toHaveCount(3);
 await noOverflow(page);
});
