import AxeBuilder from '@axe-core/playwright';
import {test,expect,article,noOverflow} from './fixtures';
for(const route of ['/','/archive','/explore','/library','/guide/economics','/bibliography','/offline/read',article,'/memories','/about','/policies','/admin'])test('WCAG automated checks '+route,async({page})=>{
 await page.goto(route);await expect(page.locator('h1')).toBeVisible();
 if(route==='/memories')await expect(page.getByRole('button',{name:/আগে দেখে নিন/})).toBeEnabled();
 if(route==='/admin')await expect(page.getByRole('heading',{name:'সম্পাদকের সাইন-ইন প্রয়োজন'})).toBeVisible();
 const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(results.violations).toEqual([]);
});
test('night reader controls retain accessible contrast and labels',async({page})=>{
 await page.goto(article);await page.getByText('পড়ার সেটিংস',{exact:true}).click();await page.getByRole('button',{name:'রাতের রং'}).click();
 await expect(page.locator('html')).toHaveAttribute('data-reader-theme','night');
 const ink='rgb(244, 238, 227)';
 await expect.poll(()=>page.locator('body').evaluate(el=>getComputedStyle(el).color)).toBe(ink);
 for(const selector of ['.reader-preferences summary','.reader-preferences label','h1','.admin-card dd','.related-reading a'])await expect.poll(()=>page.locator(selector).first().evaluate(el=>getComputedStyle(el).color)).toBe(ink);
 const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(result.violations).toEqual([]);
});
test('320px reflow and doubled text size retain page content without horizontal scrolling',async({page})=>{
 await page.setViewportSize({width:320,height:900});
 for(const route of ['/','/archive',article,'/memories','/policies']){
  await page.goto(route);await page.addStyleTag({content:'html {font-size:200% !important}'});await expect(page.locator('h1')).toBeVisible();await noOverflow(page);
 }
});
