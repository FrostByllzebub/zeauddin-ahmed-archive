import {test,expect,noOverflow} from './fixtures';
import {archiveMetadata} from '../lib/archiveMetadata';
const pageUrl='/explore?compare=#compare';
const terms=[['bank','ব্যাংক'],['inflation','মূল্যস্ফীতি'],['nirbachon','নির্বাচন'],['muktijuddho','মুক্তিযুদ্ধ'],['education','শিক্ষা'],['politics','রাজনীতি'],['dhormo','ধর্ম'],['corruption','দুর্নীতি'],['dollar','ডলার'],['money','টাকা'],['history','ইতিহাস'],['budget','বাজেট']];
for(const [input,target] of terms)test('research timeline '+input,async({page})=>{
 await page.goto(pageUrl);
 const root=page.locator('#compare');
 await root.getByRole('textbox').fill('compare '+input);
 await root.getByRole('button',{name:'সময়রেখা দেখুন'}).click();
 await expect(root.getByRole('status')).toContainText(target+' · ');
 await root.getByRole('button',{name:'শুরু, মাঝামাঝি ও শেষ'}).click();
 await expect(root.locator('.grid-nine article').first()).toBeVisible();
 await expect(root.getByRole('link',{name:'এই তুলনার স্থায়ী লিংক'})).toHaveAttribute('href',/compare=20/);
 await noOverflow(page);
 await root.getByRole('button',{name:'সব মুছুন'}).click();
 await expect(root.locator('article')).toHaveCount(0);
});
for(const year of ['2018','2019','2020','2021','2022','2023','2024','2025','2026'])test('dated selections '+year,async({page})=>{
 await page.goto(pageUrl);
 const root=page.locator('#compare');
 await root.getByText('সংকলন, বছর ও পত্রিকা বাছুন',{exact:true}).click();
 await root.getByRole('checkbox',{name:year,exact:true}).check();
 await root.getByRole('button',{name:'শুরু, মাঝামাঝি ও শেষ'}).click();
 await expect(root.locator('article h3 a')).toHaveCount(3);
 for(const link of await root.locator('article h3 a').all()){
  const url=await link.getAttribute('href');
  const record=archiveMetadata.find(a=>'/articles/'+a.slug===url);
  expect(record?.publishedAt.slice(0,4)).toBe(year);
  await expect(link.locator('../..').locator('small')).toContainText(record!.publishedDateLabel);
 }
 await expect(root.locator('blockquote a')).toHaveCount(3);
 await noOverflow(page);
});
test('shared comparison evidence',async({page})=>{
 const ids=archiveMetadata.slice(0,2).map(a=>a.slug);
 await page.goto('/explore?compare='+ids.join('&compare=')+'#compare');
 await expect(page.locator('#compare blockquote a')).toHaveCount(2);
 await expect(page.locator('#compare').getByRole('heading',{level:2})).toHaveCount(1);
 await expect(page.locator('#compare blockquote a').first()).toHaveAttribute('href',/\#p-\d+-\d+/);
});
test('contact data held locally',async({page})=>{
 await page.goto(pageUrl);
 const root=page.locator('#compare');
 await root.getByRole('textbox').fill('test@example.com');
 await root.getByRole('button',{name:'সময়রেখা দেখুন'}).click();
 await expect(root.getByRole('status')).toContainText('ব্যক্তিগত তথ্য ছাড়া');
});
test('no empty citation',async({page})=>{
 await page.goto(pageUrl);
 const root=page.locator('#compare');
 await root.getByRole('textbox').fill('nonexistentxyzabc');
 await root.getByRole('button',{name:'সময়রেখা দেখুন'}).click();
 await expect(root.getByRole('status')).toContainText('০টি লেখা');
 await expect(root.getByRole('button',{name:'শুরু, মাঝামাঝি ও শেষ'})).toBeDisabled();
});
