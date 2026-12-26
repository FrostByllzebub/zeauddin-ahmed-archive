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
