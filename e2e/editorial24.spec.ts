import {test,expect,article} from './fixtures';
import {issueId,type QualityIssue} from '../lib/editorial24';

const flag:QualityIssue={kind:'body',slug:article.slice('/articles/'.length),other:'',paragraph:1,revision:'a'.repeat(64)};
const upload=(data:unknown)=>({name:'decisions.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});

test.beforeEach(async({page})=>{
 const rows=[{...flag,kind:'weak'},flag];
 await page.route('**/api/maintenance/vitals',r=>r.fulfill({json:{quality:{scanned:1,rows},engagement:[]}}));
 await page.goto('/admin');
 await expect(page.locator('.desk')).toBeVisible();
});

test('quality queue groups by urgency, filters, dismisses and reopens a single flag',async({page})=>{
 const panel=page.locator('.quality24');
 await panel.locator('summary').click();
 await expect(panel.locator('h3')).toHaveText(['জরুরি','ঐচ্ছিক']);
 await panel.getByLabel('অগ্রাধিকার').selectOption({label:'জরুরি'});
 await expect(panel.locator('li')).toHaveCount(1);
 await panel.getByLabel('পর্যালোচনার সিদ্ধান্ত').selectOption('confirmed');
 await panel.getByLabel('সিদ্ধান্ত অনুযায়ী দেখুন').selectOption('confirmed');
 await expect(panel.locator('li')).toHaveCount(1);
 await panel.getByLabel('পর্যালোচনার সিদ্ধান্ত').selectOption('dismissed');
 await expect(panel.locator('li')).toHaveCount(0);
 await panel.getByLabel('সিদ্ধান্ত অনুযায়ী দেখুন').selectOption('dismissed');
 await panel.getByLabel('পর্যালোচনার সিদ্ধান্ত').selectOption('suggested');
 await panel.getByLabel('সিদ্ধান্ত অনুযায়ী দেখুন').selectOption('suggested');
 await expect(panel.locator('li')).toHaveCount(1);
 await expect(panel.getByText('পরীক্ষার সিদ্ধান্ত নামান')).toBeEnabled();
});

test('only unchanged quality flags inherit decisions from private files',async({page})=>{
 const panel=page.locator('.quality24');
 await panel.locator('summary').click();
 const entries=[flag,{...flag,kind:'weak' as const,revision:'b'.repeat(64)}].map(r=>({
  id:issueId(r),status:'dismissed',at:'2026-12-30T00:00:00.000Z'
 }));
 await panel.getByLabel('পরীক্ষার সিদ্ধান্ত খুলুন').setInputFiles(upload({format:'quality-24',entries}));
 await expect(panel.locator('li')).toHaveCount(1);
 await expect(panel.locator('li')).toContainText('সুপারিশের মিল কম');
 await panel.getByLabel('পরীক্ষার সিদ্ধান্ত খুলুন').setInputFiles(upload({format:'other',entries}));
 await expect(panel.getByRole('status')).toContainText('সঠিক সিদ্ধান্তের ফাইল');
 await expect(panel.locator('li')).toHaveCount(1);
});

test('intake flags copied headings, author, contact and URL without exposing the contact in alerts',async({page})=>{
 const panel=page.locator('#compose');
 await panel.locator(':scope > summary').click();
 await panel.getByLabel('শিরোনাম',{exact:true}).fill('নমুনা লেখা');
 const draft='নমুনা লেখা\nজিয়াউদ্দীন আহমেদ\n\nমূল অনুচ্ছেদ।\n\nsample@example.com\nhttps://example.org/test';
 await panel.locator('textarea').first().fill(draft);
 await expect(panel.locator('.screen24 li')).toHaveCount(4);
 await expect(panel.locator('.screen24')).not.toContainText('sample@example.com');
 await expect(panel.locator('textarea').first()).toHaveValue(draft);
 await panel.locator('textarea').last().fill('মূল অনুচ্ছেদ।');
 await expect(panel.locator('.screen24')).toHaveCount(0);
});

test('a revised paragraph needs a reason before export and changing the draft resets the approval',async({page})=>{
 const panel=page.locator('#compose');
 await panel.locator(':scope > summary').click();
 await panel.locator('textarea').first().fill('খেলাপী ঋণ।');
 await panel.locator('textarea').last().fill('খেলাপি ঋণ।');
 await panel.getByText('সংশোধন গ্রহণ',{exact:true}).click();
 await expect(panel.locator('.ed-diff mark')).toHaveCount(2);
 await panel.getByText('পর্যালোচনার ফাইল রাখুন',{exact:true}).click();
 const reason=panel.getByLabel('এই সংশোধনের কারণ');
 await expect(reason).toBeFocused();
 await reason.fill('বানান');
 await expect(panel.getByText(/ফাইল রাখার আগে অনুচ্ছেদ/)).toHaveCount(0);
 await panel.locator('textarea').last().fill('খেলাপি ঋণ');
 await expect(panel.getByText('পর্যালোচনার ফাইল রাখুন',{exact:true})).toBeDisabled();
});

test('correction approval keeps the reason in memory with no device persistence by default',async({page})=>{
 const panel=page.locator('.review-twelve');
 await panel.locator('summary').click();
 const notes=[{kind:'review',paragraph:1,context:'খেলাপী ঋণ।',before:'খেলাপী',proposed:'খেলাপি'}];
 await panel.locator('input[type=file]').setInputFiles(upload([{slug:flag.slug,notes}]));
 const approve=panel.getByRole('button',{name:'গ্রহণ',exact:true});
 await expect(approve).toBeDisabled();
 await panel.getByLabel('অনুমোদনের কারণ').fill('বানানের ভুল');
 await approve.click();
 await panel.locator('select').selectOption('all');
 await expect(panel.locator('article li')).toContainText('বানানের ভুল');
 expect(await page.evaluate(()=>localStorage.getItem('zea-editor-decisions-v1'))).toBeNull();
});
