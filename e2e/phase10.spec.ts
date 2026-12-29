import {test,expect,noOverflow} from './fixtures';
import {archiveMetadata} from '../lib/archiveMetadata';
import library from '../lib/reading-editions.json' with {type:'json'};
const {books}=library;
for(const book of books)test('shelf links and cover '+book.id,async({page})=>{
 await page.goto('/explore#books');
 const card=page.locator('#books li').filter({has:page.locator('a[href="/books/'+book.id+'"]')});
 await card.scrollIntoViewIfNeeded();
 await expect(card.locator('img')).toHaveAttribute('src',book.cover);
 await expect(card.locator('a[download]')).toHaveCount(2);
 await expect(card.locator('a[download]').first()).toContainText('মেগাবাইট');
 for(const link of await card.locator('a[download]').all())await expect(link).toHaveAccessibleName((await link.innerText())+' · '+book.title);
 await noOverflow(page);
});
for(const item of archiveMetadata.filter((_,i)=>i%31===0))test('easy reading '+item.slug,async({page})=>{
 await page.goto('/articles/'+item.slug);
 const button=page.locator('.simple-ten button').first();
 await expect(button).toBeEnabled();
 await page.locator('.reader-preferences > summary').click();await button.click();
 await expect(button).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.article-hero')).toBeHidden();
 await noOverflow(page);
 await page.reload();
 await expect(button).toHaveAttribute('aria-pressed','true');
 await page.locator('.reader-preferences > summary').click();await page.locator('.simple-ten').getByText('পাঠ শুনুন',{exact:true}).click();
 await expect(page.locator('#listen-ten')).toHaveAttribute('open','');
 await page.locator('.reader-preferences > summary').click();await button.click();
 await expect(button).toHaveAttribute('aria-pressed','false');
});
test('reader preferences change the rendered paragraphs in standard and easy reading',async({page})=>{
 await page.goto('/articles/2026-12-13-shotto-bola-kintu-baron');
 const panel=page.locator('.reader-preferences');
 const paragraph=page.locator('.article-body section p[id]').first();
 const measure=()=>paragraph.evaluate(el=>{
  const style=getComputedStyle(el),size=parseFloat(style.fontSize);
  return {size,leading:+(parseFloat(style.lineHeight)/size).toFixed(2),gap:+(parseFloat(style.marginBottom)/size).toFixed(2)};
 });
 await panel.locator('summary').click();
 const toggle=panel.locator('.simple-ten button').first();
 for(const easy of [false,true]){
  if(easy)await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed',String(easy));
  const sizes=[];
  for(const [size,leading,gap] of [[18,1.6,0.65],[20,1.85,1],[22,2.1,1.6]]){
   await panel.getByLabel('অক্ষরের আকার').selectOption(String(size));
   await panel.getByLabel('লাইনের ফাঁক').selectOption(String(leading));
   await panel.getByLabel('অনুচ্ছেদের ফাঁক').selectOption(String(gap));
   await expect.poll(measure).toMatchObject({leading,gap});
   const actual=(await measure()).size;
   sizes.push(actual);
   if(easy)expect(actual).toBeGreaterThan(size);
   else expect(actual).toBeCloseTo(size);
  }
  expect(sizes[2]).toBeGreaterThan(sizes[1]);
  expect(sizes[1]).toBeGreaterThan(sizes[0]);
 }
 const saved=await measure();
 await page.reload();
 await expect(toggle).toHaveAttribute('aria-pressed','true');
 await expect.poll(measure).toEqual(saved);
 await noOverflow(page);
 await page.emulateMedia({media:'print'});
 await expect.poll(measure).toMatchObject({leading:1.6,gap:1.15});
});
test('editor shortcut opens the publication calendar directly',async({page})=>{
 await page.route('**/api/maintenance/vitals',r=>r.fulfill({json:{engagement:[]}}));
 await page.goto('/admin');
 const link=page.locator('.ten-desk').getByRole('link',{name:'প্রকাশের ক্যালেন্ডার'});
 await expect(link).toBeVisible();
 await link.focus();
 await link.press('Enter');
 await expect(page).toHaveURL(/#publication-calendar$/);
 await expect(page.locator('#publication-calendar').getByLabel('প্রকাশের বছর')).toBeVisible();
});
