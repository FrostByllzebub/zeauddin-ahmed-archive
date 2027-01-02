import {test,expect,noOverflow,article} from './fixtures';
import {archiveMetadata} from '../lib/archiveMetadata';
for(const width of [320,390,768,1024])for(const route of ['/library',article,'/offline/read']){
 test('reader layout '+width+route,async({page})=>{
  await page.setViewportSize({width,height:800});await page.goto(route);
  await expect(page.locator('h1').first()).toBeVisible();
  if(route==='/library'){
   await expect(page.locator('.day-switch').first()).toBeEnabled();
   await page.evaluate(()=>document.fonts.ready.then(()=>true));
   const settings=page.locator('.dashboard16 a[href="#personal"]');
   await settings.click();
   await expect(settings).toHaveAttribute('aria-current','location');
   await page.locator('.portable summary').first().click();
   await expect(page.locator('.portable input[type=file]')).toBeEnabled();
  }
  if(route===article){await page.locator('.reader-preferences > summary').click();await expect(page.locator('.focus-switch')).toBeVisible();}
  if(route==='/offline/read')await expect(page.locator('#refresh')).toBeVisible();
  await page.addStyleTag({content:'html{font-size:200% !important}'});await noOverflow(page);
 });
}
for(const target of ['/','/explore','/archive','/library','/archive#archive-search']){
 test('mobile destination '+target,async({page})=>{
  await page.setViewportSize({width:390,height:800});await page.goto('/about');
  if(target==='/archive')await page.locator('.quick-nav summary').click();
  await page.locator('.quick-nav a[href="'+target+'"]').click();
  await expect(page).toHaveURL(new URL(target,'http://127.0.0.1:4173').href);
 });
}
test('more closes from keyboard',async({page})=>{
 await page.setViewportSize({width:320,height:720});await page.goto('/');
 const more=page.locator('.quick-nav summary');await more.click();
 await expect(page.locator('.quick-nav a[href="/about"]')).toBeVisible();
 await more.press('Escape');await expect(more).toBeFocused();await noOverflow(page);
});
test('quiet reading reverses',async({page})=>{
 await page.goto(article);const toggle=page.locator('.focus-switch');await page.locator('.reader-preferences > summary').click();await toggle.click();
 await expect(page.locator('.site-header')).toBeHidden();await expect(page.locator('.article-body')).toBeVisible();
 await page.keyboard.press('Escape');await expect(page.locator('.site-header')).toBeVisible();
});
test('notebook search and removal',async({page})=>{
 await page.addInitScript(s=>localStorage.setItem('zea-notes-v1:'+s,JSON.stringify([{quote:'স্মৃতি',memo:'নিজের কথা',anchor:'#p-1-1'}])),article.slice(10));
 await page.goto('/library');await page.locator('a[href="#notes15"]').click();const d=page.locator('#notes15');
 await expect(d.locator('article')).toHaveCount(1);await d.locator('input').fill('absent');await expect(d.locator('article')).toHaveCount(0);
 await d.locator('input').fill('নিজের');
 page.once('dialog',dialog=>dialog.dismiss());
 await d.locator('button').click();await expect(d.locator('article')).toHaveCount(1);
 page.once('dialog',dialog=>dialog.accept());
 await d.locator('button').click();await expect(d.locator('article')).toHaveCount(0);
});
test('invalid restore is refused',async({page})=>{
 await page.goto('/library#personal');
 await expect(page.locator('.dashboard16 a[href="#personal"]')).toHaveAttribute('aria-current','location');
 await page.locator('.portable summary').first().click();
 await expect(page.locator('.portable input[type=file]')).toBeEnabled();
 await page.locator('.portable input[type=file]').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await expect(page.locator('.portable [role=status]')).toContainText('বদলায়নি');
});
test('offline search only shows matching saved copies',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('zea-copy:example',JSON.stringify({title:'নাম',citation:'প্রকাশ',body:['আলো']})));
 await page.goto('/offline/read');const field=page.locator('#books input');await field.fill('নেই');await expect(page.locator('#books details')).toBeHidden();
 await field.fill('আলো');await page.locator('#books summary').click();await page.locator('#books button').click();await expect(page.locator('#books details')).toHaveCount(0);
});
for(const a of archiveMetadata.slice(0,4))test('related paths '+a.slug,async({page})=>{
 await page.goto('/articles/'+a.slug);const d=page.locator('.related-reading');
 await expect(d).toHaveCount(1);
 await expect(d.locator('h2')).toHaveText('এই প্রসঙ্গে আরও পড়ুন');
 await expect(d.locator('li')).toHaveCount(3);
 const checkLabels=async()=>{
  const rows=await d.locator('li').evaluateAll(items=>items.map(li=>({
   href:li.querySelector('a')?.getAttribute('href'),label:li.querySelector('.kin')?.textContent
  })));
  expect(rows.length).toBeGreaterThan(0);
  for(const row of rows){
   const entry=archiveMetadata.find(item=>'/articles/'+item.slug===row.href);
   expect(entry).toBeDefined();
   expect(row.label).toBe(entry!.publication+' · '+entry!.publishedDateLabel);
  }
 };
 await checkLabels();
 await d.locator('header button').click();
 await expect(d.locator('li button').first()).toBeVisible();
 await checkLabels();
 const links=await d.locator('a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
 expect(links.length).toBeGreaterThan(0);expect(new Set(links).size).toBe(links.length);expect(links).not.toContain('/articles/'+a.slug);
 await noOverflow(page);
});

test('one related list supports filtering, expansion and collapse',async({page})=>{
 await page.goto('/articles/2026-12-10-moodys-er-ray-bank-khat-very-weak-plus-chikitsa-kothay');
 const d=page.locator('.related-reading'),toggle=d.locator('header button');
 await expect(d.locator('li')).toHaveCount(3);
 await toggle.click();
 await expect(d.locator('li')).toHaveCount(6);
 await d.locator('#related-list > button').click();
 await expect.poll(()=>d.locator('li').count()).toBeGreaterThan(6);
 const links=await d.locator('li a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
 expect(new Set(links).size).toBe(links.length);
 await d.locator('select').selectOption({index:1});
 await expect(d.locator('li').first()).toBeVisible();
 await noOverflow(page);
 await toggle.click();
 await expect(d.locator('li')).toHaveCount(3);
 await expect(d.locator('select')).toHaveCount(0);
});
