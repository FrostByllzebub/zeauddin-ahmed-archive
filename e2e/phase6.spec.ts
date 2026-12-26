import {test,expect,noOverflow,article} from './fixtures';
for(const [i,name] of ['প্রকাশের বছর','পত্রিকা','মাস','বিষয়','উল্লেখ','শব্দসংখ্যা'].entries()){
 test('statistics drill down '+name,async({page})=>{
  await page.goto('/statistics');
  await expect(page.locator('.stat-grid button').first()).toBeVisible();
  await page.locator('.stats-view nav button').nth(i).click();
  const first=page.locator('.stat-grid button').first();
  await first.click();
  await expect(first).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.stat-grid ol li a').first()).toHaveAttribute('href',/^\/articles\//);
  await noOverflow(page);
 });
}
test('daily recommendation links to a column',async({page})=>{
 await page.goto('/');await expect(page.locator('.today-list a').first()).toHaveAttribute('href',/^\/articles\//);await noOverflow(page);
});
test('printed bio, published bibliography and quotes',async({page})=>{
 await page.goto('/about');await expect(page.locator('.author-years blockquote')).toHaveCount(4);
 await expect(page.locator('a[href="/biography.pdf"]')).toHaveAttribute('download','');
 await noOverflow(page);
});
test('filter multiple publications and reset',async({page})=>{
 await page.goto('/archive');await expect(page.locator('#archive-search')).toBeEnabled();
 await page.locator('.filters14 > summary').click();await page.locator('.research-search summary').click();
 const checks=page.locator('.research-search fieldset').first().locator('input');
 await checks.nth(0).check();await checks.nth(1).check();
 await expect.poll(()=>new URL(page.url()).searchParams.getAll('paper').length).toBe(2);
 await page.getByText('সব ফিল্টার মুছুন',{exact:true}).click();
 await expect(checks.first()).not.toBeChecked();
});
test('multiple topic search persists in URL',async({page})=>{
 await page.goto('/archive');await expect(page.locator('#archive-search')).toBeEnabled();
 await page.locator('.filters14 > summary').click();await page.locator('.research-search summary').click();
 const checks=page.locator('.research-search fieldset').last().locator('input');
 await checks.nth(0).check();await checks.nth(1).check();
 await expect.poll(()=>new URL(page.url()).searchParams.getAll('subject').length).toBe(2);
 await page.reload();await expect(page.locator('#archive-search')).toBeEnabled();await page.locator('.filters14 > summary').click();await page.locator('.research-search summary').click();await expect(checks.nth(1)).toBeChecked();await noOverflow(page);
});
test('save and remove a search locally',async({page})=>{
 await page.goto('/archive?q=bank');await expect(page.locator('#archive-search')).toBeEnabled();
 await page.locator('.filters14 > summary').click();await page.locator('.research-search summary').click();await page.getByText('এই খোঁজ রাখুন',{exact:true}).click();
 await page.reload();await expect(page.locator('#archive-search')).toBeEnabled();await page.locator('.filters14 > summary').click();await page.locator('.research-search summary').click();
 await expect(page.locator('.research-search a')).toHaveCount(1);await page.locator('.research-search p button').click();
 await expect(page.locator('.research-search a')).toHaveCount(0);
});
test('natural date request',async({page})=>{
 await page.goto('/archive?q='+encodeURIComponent('২০১৮ থেকে ২০২৪ সালের মধ্যে ব্যাংক নিয়ে প্রকাশিত লেখাগুলো দেখান'));
 await expect(page.locator('#archive-search')).toHaveValue('ব্যাংক');
 await expect(page.locator('input[type=date]').first()).toHaveValue('2018-01-01');
 await expect(page.locator('input[type=date]').last()).toHaveValue('2024-12-31');
});
test('in-article search marks relevant paragraphs',async({page})=>{
 await page.goto(article);await expect(page.getByText('শুধু লেখা পড়ুন',{exact:true})).toBeEnabled();
 await expect(page.locator('.reader-preferences')).toBeAttached();await page.locator('.more14 > summary').click();await page.locator('.within summary').click();
 const sample=(await page.locator('.article-body p[id]').first().innerText()).split(' ').slice(0,3).join(' ');
 await page.locator('.within input').fill(sample);await expect(page.locator('.within-match').first()).toBeVisible();
 await page.locator('.within input').fill('');await expect(page.locator('.within-match')).toHaveCount(0);
});
test('private editorial queue records a reason without publishing',async({page})=>{
 await page.route('**/api/maintenance/vitals',r=>r.fulfill({json:{engagement:[]}}));
 await page.goto('/admin');await page.getByText('সম্পাদনার তালিকা',{exact:true}).click();
 await page.getByLabel('সম্পাদনার তালিকা খুলুন').setInputFiles({name:'queue.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({details:[{code:'a'.repeat(24),title:'পরীক্ষা',source:'demo',matches:[]}]}))});
 await page.locator('.desk input[name=reason]').fill('local-only');
 await page.getByText('সিদ্ধান্ত যোগ করুন',{exact:true}).click();
 await expect(page.locator('.desk fieldset').first()).toContainText('local-only');
});
