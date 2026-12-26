import {test,expect,noOverflow,article} from './fixtures';

const bank='/articles/2026-12-10-moodys-er-ray-bank-khat-very-weak-plus-chikitsa-kothay';
for(const url of [article,bank,'/articles/2026-11-25-rohingyader-protyaborton-onishchit','/articles/2023-06-01-banking-khater-khelapi-rin']){
 test('related reading and chronological comparison '+url,async({page})=>{
  await page.goto(url);
  const list=page.locator('#related-list'),toggle=page.locator('[aria-controls="related-list"]');
  await expect(list.locator('.kin')).toHaveCount(3);
  const links=await list.locator('li a').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')));
  expect(new Set(links).size).toBe(3);
  expect(links).not.toContain(url);
  for(const text of await list.locator('.kin').allTextContents())expect(text).toMatch(/.+ · .*২[০-৯]{3}/);
  await toggle.click();
  await expect(list.locator('.reading-filters')).toBeVisible();
  await expect(list.locator('li button').first()).toBeVisible();
  await noOverflow(page);
  await toggle.click();
  await expect(list.locator('.kin')).toHaveCount(3);
 });
}
for(const query of ['bank','ব্যাংক','বাজেট','মূল্যস্ফীতি']){
 test('filter timeline and reset '+query,async({page})=>{
  await page.goto('/explore#perspectives');
  const wrap=page.locator('#perspectives'),input=wrap.locator('input[type=search]');
  await input.fill(query);
  await expect(wrap.locator('.timeline17 button')).toBeVisible();
  await wrap.locator('.ends17 button').click();
  const pair=wrap.locator('a[href*="compare="]');
  await expect(pair).toHaveAttribute('href',/compare=.*compare=/);
  await input.fill('xyzqqqqqq');
  await expect(wrap.locator('.ends17')).toHaveCount(0);
  await expect(pair).toHaveCount(0);
  await wrap.locator('.timeline17 button').click();
  await expect(input).toHaveValue('');
  await expect(wrap.locator('.ends17 a')).toHaveCount(2);
  await noOverflow(page);
 });
}
for(const q of ['এই লেখাটি সহজ করে বুঝিয়ে বলুন','এই লেখার গুরুত্বপূর্ণ উদ্ধৃতি দেখান','এই বিষয়ে লেখক আগে কী লিখেছেন?']){
 test('reading evidence '+q,async({page})=>{
  await page.goto(bank);
  await page.getByRole('button',{name:'লেখা সহায়ক',exact:true}).click();
  const dialog=page.getByRole('dialog');
  await dialog.getByText('এই লেখা নিয়ে আরও প্রশ্ন',{exact:true}).click();
  await dialog.getByRole('button',{name:q,exact:true}).click();
  await expect(dialog.locator('.assistant-answer')).toBeVisible();
  const ref=dialog.locator('.assistant-sources a[href*="#p-"]').first();
  await expect(ref).toHaveAttribute('href',/#p-/);
  expect((await ref.getAttribute('href'))?.includes(bank)).toBe(!q.includes('আগে'));
  await noOverflow(page);
 });
}
