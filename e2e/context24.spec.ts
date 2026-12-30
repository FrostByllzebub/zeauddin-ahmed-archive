import type {Page} from '@playwright/test';
import {test,expect,noOverflow} from './fixtures';

const slug='2024-10-26-biday-agnikonna';
const quote='রাজপথে তার এই সদর্প বিচরণ এবং অগ্নিঝরা বক্তব্য তাকে এনে দিয়েছিল ‘অগ্নিকন্যা’র খেতাব।';
const ref={id:1,slug,title:'বিদায় অগ্নিকন্যা',publication:'সংবাদ',date:'২৬ অক্টোবর ২০২৪',anchor:'p-1-2',excerpt:quote};
async function showReply(page:Page,source:typeof ref & {quoteMode?:'link'},mode:'ai'|'search'='ai'){
 const answer=mode==='ai'?'বিদায় অগ্নিকন্যা (২৬ অক্টোবর ২০২৪)-এ লেখা আছে: “'+quote+'” [1]':'মূল লেখাটি পড়ুন।';
 await page.route('**/api/archive-assistant',route=>route.fulfill({json:{
  answer,mode,sources:[source],searchUrl:'/archive?q='+encodeURIComponent('অগ্নিকন্যা')
 }}));
 await page.goto('/');
 await page.getByRole('button',{name:'লেখা সহায়ক',exact:true}).click();
 const dialog=page.getByRole('dialog');
 await dialog.getByRole('textbox',{name:'আপনার প্রশ্ন'}).fill('অগ্নিকন্যা');
 await dialog.getByRole('button',{name:'প্রশ্ন পাঠান'}).click();
 await expect(dialog.locator('.assistant-answer')).toBeVisible();
 return dialog;
}

test('exact AI quotation appears once and the original paragraph is accessible',async({page})=>{
 await page.setViewportSize({width:320,height:680});
 const dialog=await showReply(page,ref);
 await expect(dialog.getByText(quote,{exact:false})).toHaveCount(1);
 const card=dialog.locator('.assistant-sources li');
 await expect(card.getByRole('link',{name:/মূল অনুচ্ছেদ/})).toHaveAttribute('href','/articles/'+slug+'#p-1-2');
 await card.getByText('প্রসঙ্গসহ পড়ুন',{exact:true}).click();
 await card.getByText('আগের অনুচ্ছেদ',{exact:true}).click();
 await expect(card.getByText(/সাবেক মন্ত্রী বেগম মতিয়া চৌধুরী/)).toBeVisible();
 await noOverflow(page);
});

test('additional source text is available on demand by keyboard',async({page})=>{
 const dialog=await showReply(page,{...ref,excerpt:'পাকিস্তান আমলে শেষবার গ্রেফতার হন ১৯৬৭ সনে এবং দুই বছর জেল খেটে ১৯৬৯ সনে গণঅভ্যুত্থানে আইয়ুব খানের পতন হলে অন্যান্য রাজবন্দীর সাথে তিনিও মুক্তি পান। '+quote});
 const excerpt=dialog.getByText(/পাকিস্তান আমলে শেষবার/);
 await expect(excerpt).toBeHidden();
 const toggle=dialog.getByText('নির্বাচিত অংশ দেখুন',{exact:true});
 await toggle.focus();
 await page.keyboard.press('Enter');
 await expect(excerpt).toBeVisible();
 await page.keyboard.press('Space');
 await expect(excerpt).toBeHidden();
});

test('a search fallback with no safe quotation keeps the article and context links',async({page})=>{
 const dialog=await showReply(page,{...ref,quoteMode:'link'},'search');
 await expect(dialog.getByText(quote,{exact:false})).toHaveCount(0);
 await expect(dialog.getByRole('link',{name:/বিদায় অগ্নিকন্যা/})).toHaveAttribute('href','/articles/'+slug);
 await expect(dialog.getByText('প্রসঙ্গসহ পড়ুন',{exact:true})).toBeVisible();
 await expect(dialog.getByRole('link',{name:/মূল অনুচ্ছেদ/})).toBeVisible();
});

test('copy keeps source details and the original anchor without duplicating the quotation',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{
  writeText:async (text:string)=>{document.body.dataset.copied=text;}
 }}));
 const dialog=await showReply(page,ref);
 await dialog.getByRole('button',{name:'সূত্রসহ কপি করুন'}).click();
 await expect(dialog.getByText('কপি হয়েছে।',{exact:true})).toBeVisible();
 const copied=await page.locator('body').getAttribute('data-copied');
 expect(copied?.split(quote)).toHaveLength(2);
 expect(copied).toContain(ref.publication+' · '+ref.date);
 expect(copied).toContain('https://zeauddinahmed.com/articles/'+slug+'#p-1-2');
});
