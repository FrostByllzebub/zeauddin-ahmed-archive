import {test,expect,noOverflow,article} from './fixtures';
import {topicNames} from '../lib/topics';

for(const topic of topicNames)test('topic reading path '+topic,async({page})=>{
 await page.goto('/explore?topic='+encodeURIComponent(topic));
 const card=page.locator('.theme19');
 await expect(card.locator('[role=status]')).toContainText(topic);
 const button=card.getByRole('button').nth(1);
 await button.click();
 await expect(button).toHaveAttribute('aria-pressed','true');
 await expect(card.locator('[role=status]')).toContainText(await button.innerText());
 await expect(page.locator('.topic-seven details').first()).toBeVisible();
 await card.getByRole('button').first().click();
 await expect(card.locator('[role=status]')).toContainText(topic);
 await noOverflow(page);
});
test('approved author introduction and bibliography',async({page})=>{
 await page.goto('/about');await page.locator('.bio19 summary').click();
 await expect(page.locator('.bio19 p')).toContainText('University of Dhaka');
 await expect(page.locator('a[href="/bibliography.csv"]')).toHaveAttribute('download','');
 await noOverflow(page);
});
test('article schema matches accessible social preview',async({page})=>{
 await page.goto(article);
 const schemas=await page.locator('script[type="application/ld+json"]').evaluateAll(tags=>tags.map(t=>JSON.parse(t.textContent||'{}')));
 expect(schemas.find(s=>s['@type']==='BreadcrumbList').itemListElement[2].item).toEqual('https://zeauddinahmed.com'+article);
 await expect(page.locator('meta[name="twitter:image:alt"]')).toHaveAttribute('content',/.+/);
});
test('selected bibliography available offline and in print',async({page})=>{
 await page.goto('/explore?compare=2026-12-13-shotto-bola-kintu-baron&compare=2026-12-10-moodys-er-ray-bank-khat-very-weak-plus-chikitsa-kothay#compare');
 const box=page.locator('.export19');
 await box.locator('summary').click();
 await expect(box.locator('li')).toHaveCount(2);
 const ris=decodeURIComponent(await box.locator('a[download]').getAttribute('href')||'');
 expect(ris.match(/TY  - NEWS/g)).toHaveLength(2);
 await page.emulateMedia({media:'print'});
 await expect(box.locator('li').first()).toBeVisible();
 await expect(box.locator('button').first()).toBeHidden();
});
test('subject and date constraints can be cleared together',async({page})=>{
 await page.goto('/explore#compare');
 const box=page.locator('#compare');
 if(!await box.evaluate(d=>d.hasAttribute('open')))await box.locator(':scope > summary').click();
 await box.getByText('সংকলন, বছর ও পত্রিকা বাছুন',{exact:true}).click();
 const picker=box.getByLabel('তুলনার বিভাগ');
 await picker.selectOption('অর্থনীতি');
 await box.locator('input[type=date]').first().fill('2020-01-01');
 await box.getByRole('button',{name:'সব মুছুন',exact:true}).click();
 await expect(picker).toHaveValue('');
 await expect(box.locator('input[type=date]').first()).toHaveValue('');
 await noOverflow(page);
});
