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


test('owner-confirmed Deshkal attribution and cleaned June article are visible',async({page})=>{
 for(const slug of ['2021-09-25-taleban-shasne-shriya-ain','2021-06-18-atirikt-atirnjn']){
  await page.goto('/articles/'+slug);
  await expect(page.locator('main')).toContainText('সাম্প্রতিক দেশকাল');
  if(slug.startsWith('2021-09')){
   await expect(page.locator('.article-body p')).toHaveCount(9);
   await expect(page.locator('.article-body')).not.toContainText('প্রকাশ: ২৫ সেপ্টেম্বর ২০২১');
   await expect(page.locator('.article-body')).not.toContainText('সাবেক নির্বাহী পরিচালক');
   await expect(page.locator('a[href*="210957828"]')).toHaveCount(1);
  }
 }
 const body=page.locator('.article-body');
 await expect(body.locator('p')).toHaveCount(7);
 await expect(body).not.toContainText('আজ শুক্রবার, ১৮ জুন, ২০২১');
 await expect(body).not.toContainText('https://shampratikdeshkal.com/');
 await expect(body.locator('p').first()).toContainText('প্রাত্যহিক বিষয়গুলোকে');
 await expect(page.locator('a[href*="210647582"]')).toHaveCount(1);
});

test('earliest IMF edition and separate printed date retain a linked Deshkal disclaimer',async({page})=>{
 await page.goto('/articles/2023-03-09-imf-er-rin-o-shart');
 await expect(page.locator('main')).toContainText('২৫ ফেব্রুয়ারি ২০২৩');
 await expect(page.getByRole('complementary',{name:'মুদ্রিত সংস্করণের তথ্য'})).toContainText('২৬ ফেব্রুয়ারি ২০২৩');
 const edition=page.getByRole('complementary',{name:'পুনঃপ্রকাশ সম্পর্কিত তথ্য'});
 await expect(edition).toContainText('৯ মার্চ ২০২৩ তারিখে সাম্প্রতিক দেশকাল');
 await expect(edition.getByRole('link',{name:'“আইএমএফ-এর ঋণ ও শর্ত”'})).toHaveAttribute('href','https://www.shampratikdeshkal.com/opinion/105683');
});
