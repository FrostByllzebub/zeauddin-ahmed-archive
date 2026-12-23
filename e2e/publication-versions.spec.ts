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

test('additional publications use concise dated notices without empty publisher links',async({page})=>{
  for(const [slug,text] of [
    ['2023-03-09-imf-er-rin-o-shart','এই লেখাটি ২৫ ফেব্রুয়ারি ২০২৩ তারিখে সংবাদ পত্রিকাতেও প্রকাশিত হয়েছে।'],
    ['2023-08-04-chapano-takay-mulyosphiti','এই লেখাটি ৪ আগস্ট ২০২৩ তারিখে সাম্প্রতিক দেশকাল পত্রিকাতেও প্রকাশিত হয়েছে।'],
  ]){
    await page.goto('/articles/'+slug);
    const notice=page.getByRole('complementary',{name:'পুনঃপ্রকাশ সম্পর্কিত তথ্য'}).filter({hasText:text});
    await expect(notice).toHaveText(text);
    await expect(notice.getByRole('link')).toHaveCount(0);
    await expect(page.getByText('মূল প্রকাশক-পৃষ্ঠাটি এখনো স্বতন্ত্রভাবে যাচাই করা হয়নি।',{exact:false})).toHaveCount(0);
    await expect(page.locator('a[href=""]')).toHaveCount(0);
  }
});
