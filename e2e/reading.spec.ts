import {test,expect,article,noOverflow} from './fixtures';
test('reader preferences and bookmarks persist across reloads and archive filtering',async({page})=>{
 await page.goto(article);await page.locator('.reader-preferences > summary').click();
 await page.getByLabel('অক্ষরের আকার').selectOption('22');await page.getByRole('button',{name:'রাতের রং'}).click();
 await expect(page.locator('html')).toHaveAttribute('data-reader-theme','night');
 await page.getByRole('button',{name:'সংরক্ষণ করুন',exact:true}).click();await expect(page.getByRole('button',{name:'সংরক্ষিত',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-reader-theme','night');await expect.poll(()=>page.locator('html').evaluate(el=>el.style.getPropertyValue('--reader-size'))).toBe('22px');
 await page.goto('/archive?saved=1');await expect(page.locator('.archive-article-link')).toHaveCount(1);await expect(page.locator('.archive-article-link')).toHaveAttribute('href',article);
 await page.locator('.archive-article-link').click();await page.getByRole('button',{name:'সংরক্ষিত',exact:true}).click();await page.goto('/archive?saved=1');await expect(page.getByRole('status')).toHaveText('কোনো লেখা সংরক্ষণ করা হয়নি।');
});
test('skip link, reading progress, continue reading and back-to-top support keyboard use',async({page,browserName})=>{
 await page.goto(article);await expect(page.locator('.article-body')).toBeVisible();await expect(page.getByText('পড়ার ধরন',{exact:true})).toBeVisible();
 const skip=page.getByRole('link',{name:'মূল লেখায় যান'});expect(await skip.evaluate(el=>(el as HTMLAnchorElement).tabIndex)).toBe(0);
 await page.bringToFront();
 // WebKit key traversal varies with host accessibility preferences; our Windows
 // mobile engine skips links with both gestures. Verify its semantic tab stop,
 // focus visibility and Enter activation. Chromium/Firefox cover native Tab.
 if(browserName==='webkit')await skip.focus();else await page.keyboard.press('Tab');
 await expect(skip).toBeFocused();await expect(skip).toBeInViewport();await page.keyboard.press('Enter');await expect(page.locator('#main-content')).toBeFocused();
 // Let the native skip navigation land before starting a separate reading gesture.
 await expect(page.locator('.reader-preferences')).toBeAttached();
 await expect(page.locator('#main-content')).toBeInViewport();
 await page.locator('.article-body p').nth(4).scrollIntoViewIfNeeded();
 await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('zea-reader-v1')||'{}').last?.progress||0)).toBeGreaterThan(.02);
 await expect(page.getByRole('button',{name:'পাতার ওপরে ফিরে যান'})).toBeVisible();await page.getByRole('button',{name:'পাতার ওপরে ফিরে যান'}).click();await expect(page.locator('#main-content')).toBeFocused();
 await page.goto('/');await page.getByRole('link',{name:/পড়া চালিয়ে যান:/}).click();await expect(page).toHaveURL(/#continue-reading$/);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(0);await noOverflow(page);
});
test('article images load and print layout retains readable content',async({page})=>{
 await page.goto(article);await expect.poll(()=>page.locator('.article-hero img').evaluateAll(imgs=>imgs.length>0&&imgs.every(img=>(img as HTMLImageElement).naturalWidth>0))).toBe(true);
 await noOverflow(page);await page.emulateMedia({media:'print'});await expect(page.locator('.article-body')).toBeVisible();await expect(page.locator('.article-tools')).toBeHidden();
});


test('bookmark controls follow reader-store changes without a reload',async({page})=>{
 await page.goto(article);
 const save=page.getByRole('button',{name:'সংরক্ষণ করুন',exact:true});await expect(save).toBeVisible();
 await page.evaluate(()=>{const slug=location.pathname.split('/').pop()!;localStorage.setItem('zea-reader-v1',JSON.stringify({saved:[slug],size:20,theme:'paper'}));window.dispatchEvent(new Event('reader-change'));});
 await expect(page.getByRole('button',{name:'সংরক্ষিত',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.evaluate(()=>{localStorage.removeItem('zea-reader-v1');window.dispatchEvent(new StorageEvent('storage',{key:'zea-reader-v1'}));});
 await expect(save).toHaveAttribute('aria-pressed','false');
});
