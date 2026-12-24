import {test,expect,noOverflow,article} from './fixtures';
import series from '../lib/series.json' with {type:'json'};
for(const group of series)test('series navigation and bookmarks '+group[0],async({page})=>{
 await page.goto('/articles/'+group[0]);
 const nav=page.locator('.series-line');
 await expect(nav.locator('a')).toHaveCount(group.length);
 const save=nav.getByRole('button',{name:'সব পর্ব রাখুন'});
 await save.click();
 await expect(nav.getByRole('button',{name:'সব পর্ব সংরক্ষিত'})).toBeDisabled();
 await expect(page.locator('.series-step a[rel=next]')).toHaveAttribute('href','/articles/'+group[1]);
 await noOverflow(page);
 await page.locator('.series-step a[rel=next]').click();
 await expect(page.locator('.series-step a[rel=prev]')).toHaveAttribute('href','/articles/'+group[0]);
 await expect(page.locator('.series-line [aria-current]')).toHaveAttribute('href','/articles/'+group[1]);
 await expect(page.locator('.series-progress button',{hasText:'সব পর্ব সংরক্ষিত'})).toBeDisabled();
});
for(const width of [320,390,768,1280])test('paragraph target at '+width,async({page})=>{
 await page.setViewportSize({width,height:780});
 await page.goto('/articles/'+series[0][0]+'#p-1-2');
 await expect(page.locator('p:target')).toHaveCount(1);
 await expect(page.locator('p:target')).toBeInViewport({ratio:0.01});
 await noOverflow(page);
});
test('a stale note keeps its text without a false destination',async({page})=>{
 await page.addInitScript(slug=>localStorage.setItem('zea-notes-v1:'+slug,JSON.stringify([{quote:'synthetic missing phrase',anchor:'#p-1-1',memo:'private memo'}])),article.split('/').pop()!);
 await page.goto(article);
 await page.locator('.local-memos summary').click();
 await expect(page.locator('.local-memos')).toContainText('private memo');
 await expect(page.locator('.local-memos a')).toHaveCount(0);
});
test('a series search offers a chronological path',async({page})=>{
 await page.goto('/archive?q='+encodeURIComponent('বিদেশমুখিন মিছিল'));
 await expect(page.locator('.series-results a')).toHaveCount(3);
 await expect(page.locator('.series-results a').first()).toHaveAttribute('href','/articles/'+series[7][0]);
});
