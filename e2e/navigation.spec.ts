import {test,expect,noOverflow,article} from './fixtures';

test('section links and additional destinations remain reachable',async({page})=>{
 await page.goto('/');
 await expect(page.locator('.quick-nav')).toBeAttached();
 const menu=page.locator('.site-menu:visible').first();
 const toggle=menu.locator('summary');
 await toggle.click();
 await expect(menu.locator('a[href="/explore#books"]')).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(toggle).toBeFocused();
 await expect(menu).not.toHaveAttribute('open','');
 await toggle.click();
 await page.locator('#home-title').click({position:{x:8,y:8}});
 await expect(menu.locator('a').first()).toBeHidden();
 await page.locator('.home-index a[href="#home-topics"]').click();
 await expect(page.locator('#home-topics')).toBeInViewport();
 await noOverflow(page);
});
test('compact reading controls expand without cutting off content',async({page})=>{
 await page.setViewportSize({width:320,height:800});
 await page.goto(article);
 await expect(page.locator('.focus-switch')).toBeEnabled();
 const control=page.locator('.reading-actions>.room-controls>details').first();
 await control.locator(':scope > summary').click();
 await expect(control).toHaveAttribute('open','');
 await noOverflow(page);
});
