import {test,expect} from '@playwright/test';

test('approved author biography and revised English publication are readable',async({page})=>{
  await page.goto('/about');
  await expect(page.getByRole('heading',{name:'জিয়াউদ্দীন আহমেদ',exact:true})).toBeVisible();
  await expect(page.getByText(/ঢাকা বিশ্ববিদ্যালয়ে বাংলা ভাষা ও সাহিত্য/)).toBeVisible();
  await expect(page.getByRole('link',{name:'লেখার আর্কাইভ',exact:true})).toHaveAttribute('href','/archive');
  await page.goto('/articles/2018-07-01-hyakarder-rajtb');
  const edition=page.getByRole('complementary',{name:'পুনঃপ্রকাশ সম্পর্কিত তথ্য'});
  await expect(edition).toContainText('পরিমার্জিত ইংরেজি সংস্করণ');
  await expect(edition.getByRole('link',{name:'“World of Hackers”',exact:true})).toHaveAttribute('href','https://dailyasianage.com/news/281912/world-of-hackers');
});

test('author-announced versions disclose unresolved publisher verification',async({page})=>{
  for(const slug of ['2023-03-09-imf-er-rin-o-shart','2023-08-04-chapano-takay-mulyosphiti']){
    await page.goto('/articles/'+slug);
    const notice=page.getByRole('complementary',{name:'পুনঃপ্রকাশ সম্পর্কিত তথ্য'}).filter({hasText:'লেখকের প্রকাশ-ঘোষণা অনুযায়ী'});
    await expect(notice).toContainText('স্বতন্ত্রভাবে যাচাই করা হয়নি');
    await expect(notice.getByRole('link',{name:'লেখকের প্রকাশ-ঘোষণা',exact:true})).toHaveAttribute('href',/^https:\/\/www.facebook.com\/zeauddinahmed.bitu\/posts\//);
    await expect(page.locator('a[href=""]')).toHaveCount(0);
  }
});
