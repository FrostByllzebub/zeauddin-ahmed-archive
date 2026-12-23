import AxeBuilder from '@axe-core/playwright';
import {test,expect,noOverflow} from './fixtures';

test('assistant removes incidental matches and offers an honest no-evidence state',async({page})=>{
 await page.goto('/archive');await page.getByRole('button',{name:'লেখা সহায়ক',exact:true}).click();
 const dialog=page.getByRole('dialog'),input=page.getByRole('textbox',{name:'আপনার প্রশ্ন'});
 await input.fill('২০২৩ ব্যাংকিং নিয়ে কী লিখেছেন?');await page.getByRole('button',{name:'প্রশ্ন পাঠান',exact:true}).click();
 await expect(dialog.getByRole('link',{name:/ব্যাংকিং খাতের খেলাপি ঋণ/})).toBeVisible();await expect(dialog.getByRole('link',{name:/র‍্যাগিংয়ের দায় কার/})).toHaveCount(0);
 await input.fill('মঙ্গলগ্রহের খেলাপি ঋণ নিয়ে লেখা খুঁজুন');await page.getByRole('button',{name:'প্রশ্ন পাঠান',exact:true}).click();
 await expect(dialog.locator('.assistant-turn').last()).toContainText('যথেষ্ট মিল');await expect(dialog.locator('.assistant-turn').last().locator('.assistant-sources a')).toHaveCount(0);await noOverflow(page);
});

test('Bengali assistant opens at bottom right, returns genuine article citations and restores focus',async({page})=>{
  await page.goto('/archive');
  const launcher=page.getByRole('button',{name:'লেখা সহায়ক',exact:true});await launcher.click();
  const dialog=page.getByRole('dialog',{name:'লেখা সহায়ক'});await expect(dialog).toBeVisible();await expect(page.getByRole('textbox',{name:'আপনার প্রশ্ন'})).toBeFocused();
  await page.getByRole('button',{name:'ব্যাংকিং নিয়ে লেখা খুঁজুন',exact:true}).click();
  await expect(dialog.getByText('আর্কাইভ অনুসন্ধান',{exact:true})).toBeInViewport();await expect(dialog.getByText(/AI সংযোগ এখনো সক্রিয় হয়নি/)).toBeVisible();
  const citations=dialog.locator('.assistant-sources a');expect(await citations.count()).toBeGreaterThan(0);
  const link=await citations.first().getAttribute('href');expect(link).toMatch(/^\/articles\/[a-z0-9-]+$/);
  expect((await page.request.get(link!)).status()).toBe(200);await noOverflow(page);
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
  await page.getByRole('button',{name:'আলাপ মুছুন',exact:true}).click();await expect(dialog.locator('.assistant-turn')).toHaveCount(0);
  await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(launcher).toBeFocused();
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  expect(await page.locator('.site-footer a').last().evaluate(a=>{const b=a.getBoundingClientRect();return a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));}),'Chat launcher must not cover footer links').toBe(true);
});
test('assistant handles connection failure and prevents sending contact details',async({page})=>{
  await page.goto('/');await page.getByRole('button',{name:'লেখা সহায়ক',exact:true}).click();
  const input=page.getByRole('textbox',{name:'আপনার প্রশ্ন'});await input.fill('আমার ইমেইল synthetic@example.org');await page.getByRole('button',{name:'প্রশ্ন পাঠান',exact:true}).click();
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('ব্যক্তিগত তথ্য');
  await page.route('**/api/archive-assistant',r=>r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'এখন সংযোগ পাওয়া যাচ্ছে না।'})}));
  await input.fill('মূল্যস্ফীতি');await page.getByRole('button',{name:'প্রশ্ন পাঠান',exact:true}).click();await expect(page.getByRole('dialog').getByRole('alert')).toContainText('সংযোগ পাওয়া যাচ্ছে না');await expect(input).toHaveValue('মূল্যস্ফীতি');
  await page.getByRole('button',{name:'সহায়ক বন্ধ করুন'}).click();
});
test('assistant displays cited AI response safely, remains usable at 320px and hides from print',async({page})=>{
  await page.setViewportSize({width:320,height:700});await page.goto('/');
  await page.route('**/api/archive-assistant',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({mode:'ai',answer:'প্রকাশিত লেখায় লেখকের বক্তব্যের সংক্ষিপ্ত উত্তর। [1]',sources:[{id:1,slug:'2026-12-13-shotto-bola-kintu-baron',title:'‘সত্য বলা কিন্তু বারণ’',publication:'সংবাদ',date:'১৩ ডিসেম্বর ২০২৬',excerpt:'প্রকাশিত লেখার উদ্ধৃত অংশ।'}],searchUrl:'/archive?q='+encodeURIComponent('লেখা')})}));
  await page.getByRole('button',{name:'লেখা সহায়ক',exact:true}).click();await page.getByRole('textbox',{name:'আপনার প্রশ্ন'}).fill('লেখা খুঁজুন');await page.getByRole('button',{name:'প্রশ্ন পাঠান',exact:true}).click();
  await expect(page.getByText('AI নির্বাচিত উদ্ধৃতি',{exact:true})).toBeVisible();await noOverflow(page);
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
  await page.getByRole('button',{name:'সহায়ক বন্ধ করুন'}).click();await page.emulateMedia({media:'print'});await expect(page.getByRole('button',{name:'লেখা সহায়ক',exact:true})).not.toBeVisible();
});


test('assistant rate limit retains the question and provides an archive alternative',async({page})=>{
 await page.route('**/api/archive-assistant',route=>route.fulfill({status:429,headers:{'Retry-After':'60'},contentType:'application/json',body:JSON.stringify({error:'ব্যবহারের সীমা পূর্ণ হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।'})}));
 await page.goto('/');await page.getByRole('button',{name:'লেখা সহায়ক',exact:true}).click();await page.getByRole('textbox',{name:'আপনার প্রশ্ন'}).fill('ব্যাংকিং নিয়ে লেখা');await page.getByRole('button',{name:'প্রশ্ন পাঠান',exact:true}).click();
 await expect(page.getByRole('alert').filter({hasText:'ব্যবহারের সীমা পূর্ণ হয়েছে'})).toBeVisible();await expect(page.getByRole('textbox',{name:'আপনার প্রশ্ন'})).toHaveValue('ব্যাংকিং নিয়ে লেখা');await expect(page.getByRole('link',{name:'সরাসরি আর্কাইভে খুঁজুন'})).toHaveAttribute('href',/\/archive/);
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
});
