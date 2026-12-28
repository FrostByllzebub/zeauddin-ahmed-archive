import {test,expect,noOverflow,article} from './fixtures';
import {topicNames} from '../lib/topics';
import annual from '../lib/annual.json' with {type:'json'};
for(const name of topicNames)test('chronological topic '+name,async({page})=>{
 await page.goto('/explore?topic='+encodeURIComponent(name));
 const panel=page.locator('.topic-seven');
 await expect(panel.locator('h2')).toHaveText(name);
 await panel.locator('summary').first().click();
 await expect(panel.locator('details[open] a').first()).toHaveAttribute('href',/^\/articles\//);
 await noOverflow(page);
});
for(const [year,count] of Object.entries(annual))test('annual edition '+year,async({page})=>{
 await page.goto('/bibliography#y'+year);
 const block=page.locator('#y'+year);
 await expect(block.locator('ol li')).toHaveCount(count);
 const href=await block.locator('.annual-link').getAttribute('href');
 expect(href).toBe('/annual/'+year+'.epub');
 const response=await page.request.get(href!);
 expect((await response.body()).subarray(0,2).toString()).toBe('PK');
});
test('quotes filter and clear',async({page})=>{
 await page.goto('/bibliography');
 const q=page.locator('.seven input');
 await expect(q).toBeEnabled();
 await page.locator('.seven summary').click();
 await q.fill('টাকা');await expect(page.locator('.seven blockquote').first()).toContainText('টাকা');
 await q.fill('zzzz999');await expect(page.locator('.seven blockquote')).toHaveCount(0);
 await q.clear();await expect(page.locator('.seven blockquote')).toHaveCount(4);
});
test('random published destination',async({page})=>{
 await page.goto('/explore');await page.locator('.topic-seven button').click();
 await expect(page).toHaveURL(/\/articles\//);await expect(page.locator('.article-body')).toBeVisible();
});
test('paragraph spacing persists',async({page})=>{
 await page.goto(article);const tools=page.locator('.reader-preferences').first();
 await tools.locator('summary').click();await tools.getByLabel('অনুচ্ছেদের ফাঁক').selectOption('1.6');
 await page.reload();await tools.locator('summary').click();
 await expect(tools.getByLabel('অনুচ্ছেদের ফাঁক')).toHaveValue('1.6');
});
test('cross reading has dates and destinations',async({page})=>{
 await page.goto(article);const group=page.locator('.related-reading');
 await expect(group.locator('.kin')).toHaveCount(3);
 await expect(group.locator('a').first()).toHaveAttribute('href',/^\/articles\//);
 await noOverflow(page);
});
