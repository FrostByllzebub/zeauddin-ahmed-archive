import {test,expect,noOverflow} from './fixtures';
const cases=[
 ['bank','ব্যাংক'],['rohingya','রোহিঙ্গা'],['inflation','মূল্যস্ফীতি'],['elections','নির্বাচন'],['democracy','গণতন্ত্র'],['economics','অর্থনীতি'],['climate','জলবায়ু'],['politics','রাজনীতি'],['education','শিক্ষা'],['religion','ধর্ম'],['history','ইতিহাস'],['health','স্বাস্থ্য'],['মুদ্রাস্ফিতি','মূল্যস্ফীতি'],['বাংলাদেশ ব্যাঙ্ক','বাংলাদেশ ব্যাংক'],['দূর্নীতি','দুর্নীতি'],['অর্থনিতি','অর্থনীতি'],['স্বাধিনতা','স্বাধীনতা'],['আমেরিকা','যুক্তরাষ্ট্র'],['করোনা','কোভিড'],['টাকা ছাপানো','নোট মুদ্রণ'],['নোট মুদ্রণ','মুদ্রা সরবরাহ'],['usa','যুক্তরাষ্ট্র']
];
for(const [raw,target] of cases)test('choose related search '+raw,async({page})=>{
 await page.goto('/archive');
 const input=page.locator('#archive-search');
 await expect(input).toBeEnabled();await input.fill(raw);
 await page.locator('.hints-eight').getByRole('button',{name:target,exact:true}).click();
 await expect(input).toHaveValue(target);
 await expect.poll(()=>new URL(page.url()).searchParams.get('q')).toBe(target);
 await noOverflow(page);
});
test('selected excerpt links back to the original',async({page})=>{
 await page.goto('/');
 await page.locator('#rediscover16 button').last().click();
 const quote=page.locator('.quote-eight');
 const text=await quote.locator('blockquote').innerText();
 await quote.locator('a').click();await expect(page.locator('.article-body')).toContainText(text.slice(1,-1));
});
test('compact editions disclosure',async({page})=>{
 await page.goto('/');const panel=page.locator('.editions-eight');
 await expect(panel.locator('.issues')).toBeHidden();await panel.locator('summary').click();
 await expect(panel.locator('.issue-card').first()).toBeVisible();await noOverflow(page);
});
test('ranking help is available while searching',async({page})=>{
 await page.goto('/archive?q=bank');await page.locator('.hints-eight summary').click();
 await expect(page.locator('.hints-eight p')).toContainText('শিরোনাম');
});
