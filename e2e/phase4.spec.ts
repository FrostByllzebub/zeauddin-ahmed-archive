import {test,expect,noOverflow} from './fixtures';
test('latest column and reading editions',async({page})=>{
 await page.goto('/');
 await expect(page.getByText('সর্বশেষ কলাম',{exact:true}).first()).toBeVisible();
 await noOverflow(page);
 for(const id of ['banking','history']){
  await page.goto('/books/'+id);
  await page.locator('.formats21 summary').filter({hasText:'বই ডাউনলোড'}).click();
  await noOverflow(page);
  for(const ext of ['pdf','epub'])await expect(page.locator('a[href="/editions/'+id+'.'+ext+'"]')).toBeVisible();
 }
});

