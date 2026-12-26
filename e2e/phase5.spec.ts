import {test,expect,noOverflow} from './fixtures';
test('retain and remove a local paragraph note',async({page})=>{
 await page.goto('/articles/2022-01-04-bijoyer-50-bochor');
 await expect(page.getByText('শুধু লেখা পড়ুন',{exact:true})).toBeEnabled();
 const p=page.locator('.article-body p[id]').first();
 await p.evaluate(el=>{
  const r=document.createRange();r.selectNodeContents(el);
  const s=getSelection()!;s.removeAllRanges();s.addRange(r);
 });
 await page.getByLabel('ব্যক্তিগত নোট (ঐচ্ছিক)').fill('আমার নোট');
 await page.getByText('দাগ দিয়ে রাখুন',{exact:true}).click();
 await page.reload();
 await expect(p).toHaveClass(/reader-mark/);
 await page.locator('.local-memos summary').click();
 await page.locator('.local-memos button').click();
 await expect(p).not.toHaveClass(/reader-mark/);
 await noOverflow(page);
});
test('reading room links to all eight books',async({page})=>{
 await page.goto('/explore');
 await expect(page.locator('#books li a.cover-ten')).toHaveCount(8);
 await noOverflow(page);
});

test('compare articles with a shared subject',async({page})=>{
 await page.goto('/articles/2022-01-04-bijoyer-50-bochor');
 await page.locator('.reading-path header button').click();
 await page.locator('.reading-path li button').first().click();
 await expect(page.locator('.parallel-text section')).toHaveCount(2);
 await noOverflow(page);
});
