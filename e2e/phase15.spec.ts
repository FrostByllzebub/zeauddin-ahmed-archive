import {test,expect,noOverflow} from './fixtures';

test('search evidence opens a real paragraph and returns to the query',async({page})=>{
 await page.goto('/archive?q='+encodeURIComponent('ব্যাংক'));
 const jump=page.locator('.matches15 a').filter({hasText:/\([২-৯]|\([১-৯][০-৯]/}).first();
 await expect(jump).toBeVisible();
 const href=await jump.getAttribute('href');
 await jump.click();
 await expect(page.locator('.article-body '+href!.slice(href!.indexOf('#')))).toBeAttached();
 await page.locator('.jump15 button').nth(1).click();
 expect(new URL(page.url()).hash).not.toBe(href!.slice(href!.indexOf('#')));
 await page.locator('.jump15 button').last().click();
 await page.locator('.end14 a[data-return]').click();
 await expect(page.locator('#archive-search')).toHaveValue('ব্যাংক');
 // Allow the returning result to regain focus before a mobile tap scrolls to the search box.
 await expect(page.locator('.archive-article-link:focus')).toHaveAttribute('href',href!.split('#')[0]);
 await page.locator('.archive-search-clear').click();
 await expect(page.locator('#archive-search')).toHaveValue('');
 await page.locator('.strip15 summary').first().click();
 await page.getByText('ইতিহাস মুছুন',{exact:true}).click();
 await expect(page.getByText('এই ট্যাবে আগের খোঁজ')).toHaveCount(0);
});
test('timeline, definitions and paired comparison',async({page})=>{
 await page.goto('/explore#perspectives');
 await page.locator('#perspectives select').selectOption('ইতিহাস');
 await page.locator('#perspectives select').selectOption('অর্থনীতি');
 const years=page.locator('#perspectives details');
 for(const y of [years.first(),years.last()]){
  await y.locator('summary').click();await y.locator('input').first().check();
 }
 await years.first().locator('button').first().click();
 await expect(years.first().locator('blockquote a').first()).toHaveAttribute('href',/#p-/);
 await page.locator('.switch16 a[href="#compare"]').click();
 await page.locator('.sub21 a[href="#terms"]').click();
 await page.locator('#terms summary').filter({hasText:'মূল্যস্ফীতি'}).click();
 await expect(page.locator('#terms')).toContainText('সাধারণ মূল্যস্তর');
 await noOverflow(page);
 const pair=page.locator('#perspectives a[href*="compare="]');
 expect(new URL((await pair.getAttribute('href'))!,page.url()).searchParams.getAll('compare')).toHaveLength(2);
});
test('approved notes use no model request',async({page})=>{
 let sent=false;page.on('request',r=>{if(r.url().endsWith('/api/archive-assistant'))sent=true;});
 await page.goto('/library');
 await expect(page.locator('.panel15')).toContainText('পরে পড়ব');
 await page.locator('.assistant-launcher').click();
 await page.locator('#assistant-question').fill('মূল্যস্ফীতি মানে কী?');
 await page.getByRole('button',{name:'প্রশ্ন পাঠান',exact:true}).click();
 await expect(page.locator('.assistant-answer')).toContainText('সাধারণ মূল্যস্তর');
 expect(sent).toBe(false);
});
