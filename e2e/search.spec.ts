import {test,expect,noOverflow} from './fixtures';
test('archive pagination transfers focus to the next article',async({page})=>{
 await page.goto('/archive');await expect(page.locator('.archive-article-link')).toHaveCount(16);
 const more=page.getByRole('button',{name:'আরও লেখা দেখুন'});await expect(more).toBeEnabled();await more.click();
 await expect(page.locator('.archive-article-link')).toHaveCount(32);await expect(page.locator('.archive-article-link').nth(16)).toBeFocused();await noOverflow(page);
});
test('Bengali search, publication/year/topic filters and shared URLs persist',async({page})=>{
 await page.goto('/archive');await expect(page.getByRole('searchbox')).toBeEnabled();
 await page.locator('.filters14 > summary').click();await page.getByRole('combobox',{name:'বছর',exact:true}).selectOption('2024');await page.getByRole('searchbox').fill('বাংলাদেশ ব্যাংক');
 await expect(page.getByRole('status')).toHaveText('১৫টি লেখা পাওয়া গেছে');await expect(page.locator('.archive-article-link')).toHaveCount(15);
 await page.getByRole('combobox',{name:'প্রকাশনা',exact:true}).selectOption({label:'সংবাদ'});
 await expect(page).toHaveURL(/publication=/);await page.reload();
 await expect(page.getByRole('searchbox')).toHaveValue('বাংলাদেশ ব্যাংক');await page.locator('.filters14 > summary').click();await expect(page.getByRole('combobox',{name:'বছর',exact:true})).toHaveValue('2024');
 await expect(page.getByRole('combobox',{name:'প্রকাশনা',exact:true})).toHaveValue('সংবাদ');
 await page.getByRole('combobox',{name:'বিষয়',exact:true}).selectOption({label:'অর্থনীতি'});await expect(page).toHaveURL(/topic=/);await page.reload();await expect(page.getByRole('searchbox')).toBeEnabled();
 await page.locator('.filters14 > summary').click();await expect(page.getByRole('combobox',{name:'বিষয়',exact:true})).toHaveValue('অর্থনীতি');
 await page.getByRole('button',{name:'সব ফিল্টার মুছুন',exact:true}).click();await expect(page).toHaveURL(/\/archive$/);await expect(page.locator('.archive-article-link')).toHaveCount(16);
});
test('documented Bengali spelling variants return equivalent results',async({page})=>{
 const firstSearch=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/archive-search'&&new URL(r.url()).searchParams.get('q')==='টাঁকশাল');
 await page.goto('/archive?q='+encodeURIComponent('টাঁকশাল'));
 await firstSearch;
 await expect(page.getByRole('status')).not.toContainText('খোঁজা হচ্ছে');await expect(page.locator('.archive-article-link').first()).toBeVisible();
 const links=await page.locator('.archive-article-link').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href'))),label=await page.getByRole('status').innerText();
 const nextSearch=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/archive-search'&&new URL(r.url()).searchParams.get('q')==='টাকশাল');
 await page.getByRole('searchbox').fill('টাকশাল');await nextSearch;await expect(page.getByRole('status')).toHaveText(label);
 await expect.poll(()=>page.locator('.archive-article-link').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))).toEqual(links);
});
test('empty results remain accessible and can be cleared',async({page})=>{
 await page.goto('/archive?q=zzzxxyynotfound');await expect(page.getByRole('status')).toHaveText('এই খোঁজের সঙ্গে কোনো লেখা মেলেনি');
 await expect(page.locator('.archive-article-link')).toHaveCount(0);await expect(page.getByRole('button',{name:'সব ফিল্টার মুছুন',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'খোঁজার শব্দ মুছুন'}).click();await expect(page.getByRole('searchbox')).toBeFocused();await expect(page.locator('.archive-article-link')).toHaveCount(16);
});
test('search falls back to versioned shards when search API fails',async({page})=>{
 await page.route('**/api/archive-search?*',route=>route.fulfill({status:503,body:'unavailable'}));
 await page.goto('/archive?year=2024&q='+encodeURIComponent('বাংলাদেশ ব্যাংক'));await expect(page.getByRole('status')).toHaveText('১৫টি লেখা পাওয়া গেছে');await expect(page.locator('.archive-article-link')).toHaveCount(15);
});

test('archive respects authoritative API order and retains it with downloaded-shard fallback',async({page})=>{
 const params=new URLSearchParams({year:'2024',q:'বাংলাদেশ ব্যাংক'}),api='/api/archive-search?'+params;
 const expected=(await (await page.request.get(api)).json()).slugs as string[];
 const links=()=>page.locator('.archive-article-link').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
 const hrefs=expected.map(slug=>'/articles/'+slug);await page.goto('/archive?'+params);await expect.poll(links).toEqual(hrefs);
 // A synthetic server order proves that the browser does not secretly rank
 // stripped metadata instead of respecting the ordered response contract.
 const synthetic=[...expected].reverse();await page.route('**/api/archive-search?*',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({format:1,slugs:synthetic,total:synthetic.length})}));
 await page.reload();await expect.poll(links).toEqual(synthetic.map(slug=>'/articles/'+slug));
 await page.unroute('**/api/archive-search?*');await page.route('**/api/archive-search?*',r=>r.fulfill({status:503,body:'unavailable'}));
 await page.reload();await expect.poll(links).toEqual(hrefs);
});


test('changing filters resets pagination and hides results from the previous request',async({page})=>{
 await page.goto('/archive');await page.getByRole('button',{name:'আরও লেখা দেখুন'}).click();
 await expect(page.locator('.archive-article-link')).toHaveCount(32);
 let release:()=>void=()=>{};
 const gate=new Promise<void>(resolve=>{release=resolve;});
 await page.route('**/api/archive-search?*',async route=>{await gate;await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({format:1,slugs:[],total:0})});});
 await page.getByRole('searchbox').fill('অস্তিত্বহীনশব্দপরীক্ষা');
 await expect(page.getByRole('status')).toContainText('খোঁজা হচ্ছে');
 await expect(page.locator('.archive-article-link')).toHaveCount(0);
 release();await expect(page.getByRole('status')).toHaveText('এই খোঁজের সঙ্গে কোনো লেখা মেলেনি');
 await page.getByRole('button',{name:'খোঁজার শব্দ মুছুন'}).click();
 await expect(page.locator('.archive-article-link')).toHaveCount(16);
});
