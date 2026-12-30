import {test,expect,article,noOverflow} from './fixtures';
test('guides and transliterated search',async({page})=>{
 await page.goto('/guide/economics');
 await expect(page.locator('h1')).toHaveText('অর্থনীতি');
 await noOverflow(page);
 // Exercise the final mobile layout with the fixed navigation in place.
 await expect(page.locator('.quick-nav')).toBeAttached();
 await page.getByPlaceholder('এই বিষয়ে খুঁজুন').fill('khelapi rin');
 await page.getByRole('button',{name:'খুঁজুন',exact:true}).click();
 await expect(page.locator('.archive-article-link').first()).toBeVisible({timeout:20000});
 await expect(page.locator('#archive-search')).toHaveValue('khelapi rin');
 await noOverflow(page);
});
test('research export and offline reading',async({page,context,browserName})=>{
 await page.goto(article);
 await expect(page.locator('.reading-actions button').first()).toBeEnabled();
 await expect(page.locator('.reader-preferences')).toBeAttached();await page.locator('.more14 > summary').click();await page.getByText('পড়ার অন্যান্য সুবিধা',{exact:true}).click();
 for(const name of ['BibTeX','RIS']){
  const file=page.waitForEvent('download');await page.getByRole('button',{name,exact:true}).click();
  expect((await file).suggestedFilename()).toContain(article.slice(10));
 }
 await noOverflow(page);
 if(browserName==='chromium'){
  await page.getByRole('button',{name:'অফলাইনে রাখুন',exact:true}).click();
  await expect(page.getByText('অফলাইন পাঠাগারে রাখা হয়েছে।')).toBeVisible({timeout:24000});
  await context.setOffline(true);
  try{await page.goto('/offline/read');await page.locator('summary').first().click();await expect(page.locator('details p').nth(1)).toBeVisible();}
  finally{await context.setOffline(false);}
 }
});
