import {test,expect,noOverflow} from './fixtures';
test('collections, statistics and personal library work at reading widths',async({page})=>{
 await page.goto('/explore');await expect(page.locator('.room-card')).toHaveCount(10);await noOverflow(page);
 await expect(page.locator('.quick-nav')).toBeAttached();
 await page.locator('.sub21 a[href="#collections"]').click();
 await expect(page.locator('.sub21 a[href="#collections"]')).toHaveAttribute('aria-current','location');
 await page.locator('.room-card').first().click();await expect(page.locator('.collection-intro')).toBeVisible();
 await page.locator('.reading-list a').first().click();
 await page.getByRole('button',{name:'সংরক্ষণ করুন',exact:true}).click();
 await expect(page.getByRole('button',{name:'সংরক্ষিত',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.reader-preferences')).toBeAttached();await page.locator('.more14 > summary').click();await page.getByRole('link',{name:'আমার পাঠাগার'}).click();
 await page.locator('.sub21 a[href="#bookmarks"]').click();
 await expect(page.locator('#bookmarks .shelf-row')).toHaveCount(1);await noOverflow(page);
 await page.getByPlaceholder('সংগ্রহের নাম').fill('পছন্দ');await page.getByPlaceholder('সংগ্রহের নাম').blur();
 await page.reload();await expect(page.getByPlaceholder('সংগ্রহের নাম')).toHaveValue('পছন্দ');
});
test('combined reading and paragraph evidence',async({page})=>{
 await page.goto('/articles/2019-09-08-asam-kamrup-kamakhya-1');
 await expect(page.locator('.reader-preferences')).toBeAttached();await page.locator('.more14 > summary').click();await page.getByText('সব পর্ব একসঙ্গে পড়ুন').click();await expect(page.locator('.combined section')).toHaveCount(2);
 await page.getByText('এক পর্বে ফিরুন').click();await expect(page.locator('.article-body')).toBeVisible();
 await page.locator('.assistant-launcher').click();await page.getByText('এই লেখার মূল বক্তব্য',{exact:true}).click();
 await expect(page.locator('.assistant-sources a[href*="#p-"]').first()).toBeVisible();
});
test('reading settings, selection tools and print-friendly quiet mode',async({page})=>{
 await page.goto('/articles/2022-01-04-bijoyer-50-bochor');
 await page.getByText('পড়ার ধরন',{exact:true}).click();
 await page.getByRole('button',{name:'সেপিয়া'}).click();
 await expect(page.locator('html')).toHaveAttribute('data-reader-theme','sepia');
 await page.getByLabel('লাইনের ফাঁক').selectOption('2.1');
 await page.getByRole('button',{name:'শুধু লেখা পড়ুন'}).click();
 await expect(page.locator('.article-hero')).toBeHidden();
 await page.getByRole('button',{name:'স্বাভাবিক পাঠ'}).click();
 await page.locator('.article-body p[id]').first().evaluate(p=>{
   const r=document.createRange();r.setStart(p.firstChild!,0);r.setEnd(p.firstChild!,24);
   const selection=getSelection()!;selection.removeAllRanges();selection.addRange(r);
 });
 await expect(page.locator('.quote-dock')).toBeVisible();
 await noOverflow(page);
});
test('authorized dashboard preview keeps drafts out of the network',async({page})=>{
 await page.route('**/api/maintenance/vitals',r=>r.fulfill({json:{engagement:[]}}));
 await page.goto('/admin');await page.getByText('নতুন লেখা ও সংশোধন',{exact:true}).click();
 const outgoing:string[]=[];page.on('request',r=>{if(r.postData()?.includes('phase-two-draft'))outgoing.push(r.url());});
 await page.locator('.desk textarea').first().fill('phase-two-draft');
 await page.locator('.desk textarea').last().fill('phase-two-draft-revised');
 const exportButton=page.getByRole('button',{name:'পর্যালোচনার ফাইল রাখুন'});
 await expect(exportButton).toBeDisabled();await page.getByText('সংশোধন গ্রহণ',{exact:true}).click();
 await expect(exportButton).toBeEnabled();expect(outgoing).toEqual([]);
});
