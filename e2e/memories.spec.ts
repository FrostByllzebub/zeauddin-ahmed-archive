import {test,expect,fillMemory,noOverflow} from './fixtures';
import {PhotonImage} from '@cf-wasm/photon';
import AxeBuilder from '@axe-core/playwright';
test('empty form and invalid photo are rejected without submitting data',async({page})=>{
 let writes=0;page.on('request',r=>{if(r.method()==='POST'&&new URL(r.url()).pathname==='/api/memories')writes++;});
 await page.goto('/memories');await page.getByRole('button',{name:/আগে দেখে নিন/}).click();await expect(page.locator('#memory-name')).toBeFocused();await expect(page.locator('#memory-name')).toHaveAttribute('aria-invalid','true');
 await page.getByText('একটি ছবি যোগ করুন (ঐচ্ছিক)',{exact:true}).click();
 await page.locator('#memory-photo').setInputFiles({name:'not-a-photo.txt',mimeType:'text/plain',buffer:Buffer.from('synthetic invalid attachment')});
 await expect(page.locator('#photo-error')).toContainText('JPG, PNG বা WebP');expect(writes).toBe(0);
});
test('real local photo submission, consent, editor publication, private projection and withdrawal',async({page,context})=>{
 const title='কাল্পনিক ব্রাউজার পরীক্ষা '+test.info().project.name;
 await page.goto('/memories');await fillMemory(page,title);
 await page.getByText('একটি ছবি যোগ করুন (ঐচ্ছিক)',{exact:true}).click();
 const image=new PhotonImage(new Uint8Array([40,80,120,255]),1,1);let bytes:Uint8Array;try{bytes=image.get_bytes();}finally{image.free();}
 await page.locator('#memory-photo').setInputFiles({name:'synthetic.png',mimeType:'image/png',buffer:Buffer.from(bytes)});
 await page.getByRole('button',{name:/আগে দেখে নিন/}).click();await expect(page.locator('#consentPhoto-error')).toContainText('অনুমতি');
 await page.locator('[name=consentPhoto]').check();await page.getByRole('button',{name:/আগে দেখে নিন/}).click();await expect(page.locator('#memory-preview-title')).toBeFocused();
 await expect(page.locator('.memory-preview')).not.toContainText('synthetic-private');await expect(page.locator('.memory-preview')).not.toContainText('+12025550123');
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
 await noOverflow(page);
 const result=page.waitForResponse(r=>new URL(r.url()).pathname==='/api/memories'&&r.request().method()==='POST');await page.getByRole('button',{name:/পর্যালোচনার জন্য জমা দিন/}).click();
 const receipt=await (await result).json();expect(receipt.id).toMatch(/^[a-f0-9-]{36}$/);expect(receipt.code).toBeTruthy();await expect(page.locator('#memory-success')).toBeFocused();
 expect((await page.request.get('/api/memories/photo/'+receipt.id)).status()).toBe(404);expect((await page.request.get('/api/memories/admin')).status()).toBe(401);
 await context.addCookies([{name:'e2e_editor',value:'1',url:'http://127.0.0.1:4173'}]);await page.goto('/admin');
 await page.getByRole('button',{name:new RegExp(title)}).click();await expect(page.locator('.memory-editor-detail')).toContainText('synthetic-private');
 await expect.poll(()=>page.locator('.memory-editor-detail img').evaluate(img=>(img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
 await noOverflow(page);
 await page.getByRole('button',{name:'পর্যালোচনা সম্পন্ন করুন',exact:true}).click();await expect(page.locator('.memory-editor-detail')).toHaveCount(0);await page.getByRole('button',{name:'পর্যালোচিত',exact:true}).click();
 await page.getByRole('button',{name:new RegExp(title)}).click();await page.getByRole('button',{name:'অনুমোদন করে প্রকাশ করুন',exact:true}).click();await expect(page.getByText('সিদ্ধান্ত সংরক্ষিত হয়েছে।',{exact:true})).toBeVisible();
 await context.clearCookies();await page.goto('/memories');const card=page.locator('.memory-story-card').filter({hasText:title});await expect(card).toBeVisible();await expect(card).toContainText('পরীক্ষার প্রকাশ্য নাম');
 await expect(card).not.toContainText('Synthetic Private Name');await expect(card).not.toContainText('synthetic-private');await expect(card).not.toContainText('+12025550123');
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
 const publicData=await (await page.request.get('/api/memories')).text();for(const privateValue of ['synthetic-private','Synthetic Private Name','+12025550123',receipt.code,'token_hash'])expect(publicData).not.toContain(privateValue);
 const photo=await page.request.get('/api/memories/photo/'+receipt.id);expect(photo.status()).toBe(200);expect(photo.headers()['content-type']).toContain('image/webp');
 await page.getByText('আগের জমার অবস্থা, সংশোধন বা প্রত্যাহার',{exact:true}).click();const manage=page.locator('#manage-memory');await manage.getByLabel('জমার নম্বর',{exact:true}).fill(receipt.id);await manage.getByLabel('গোপন কোড',{exact:true}).fill(receipt.code);await manage.getByRole('button',{name:'অবস্থা দেখুন',exact:true}).click();
 await manage.getByText('প্রকাশ থেকে প্রত্যাহার করতে চাই',{exact:true}).click();await manage.getByRole('button',{name:'প্রত্যাহার নিশ্চিত করুন',exact:true}).click();await expect(card).toHaveCount(0);expect((await page.request.get('/api/memories/photo/'+receipt.id)).status()).toBe(404);
});
test('anonymous attribution preview hides private identity and remains editable',async({page})=>{
 await page.goto('/memories');await fillMemory(page,'কাল্পনিক পরিচয় পরীক্ষা');await page.getByRole('radio',{name:'নাম প্রকাশ না করে',exact:true}).check();await expect(page.locator('#memory-publicName')).toHaveCount(0);
 await page.getByRole('button',{name:/আগে দেখে নিন/}).click();await expect(page.locator('.memory-preview')).toContainText('নাম প্রকাশে অনিচ্ছুক');await expect(page.locator('.memory-preview')).not.toContainText('Synthetic Private Name');
 await page.getByRole('button',{name:/ফিরে সম্পাদনা করুন/}).click();await page.getByRole('radio',{name:'আমার বেছে নেওয়া নামে',exact:true}).check();await expect(page.locator('#memory-publicName')).toHaveValue('পরীক্ষার প্রকাশ্য নাম');
});
test('server error retains the story for editing and a successful retry',async({page})=>{
 let attempts=0;
 await page.route('**/api/memories',route=>route.request().method()==='POST'&&++attempts===1?route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'কাল্পনিক সংযোগ সমস্যা'})}):route.continue());
 await page.goto('/memories');await fillMemory(page,'কাল্পনিক সংযোগ পরীক্ষা');await page.getByRole('button',{name:/আগে দেখে নিন/}).click();await page.getByRole('button',{name:/পর্যালোচনার জন্য জমা দিন/}).click();
 await expect(page.getByRole('alert').filter({hasText:'কাল্পনিক সংযোগ সমস্যা'})).toBeVisible();await page.getByRole('button',{name:/ফিরে সম্পাদনা করুন/}).click();await expect(page.locator('#memory-story')).toHaveValue(/স্বয়ংক্রিয় পরীক্ষার/);
 await page.getByRole('button',{name:/আগে দেখে নিন/}).click();await page.getByRole('button',{name:/পর্যালোচনার জন্য জমা দিন/}).click();await expect(page.locator('#memory-success')).toBeFocused();expect(attempts).toBe(2);
});


test('rate-limit notice is accessible and preserves a typed story for a later retry',async({page})=>{
 await page.route('**/api/memories',route=>route.request().method()==='POST'?route.fulfill({status:429,headers:{'Retry-After':'60'},contentType:'application/json',body:JSON.stringify({error:'ব্যবহারের সীমা পূর্ণ হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।'})}):route.continue());
 await page.goto('/memories');await fillMemory(page,'কাল্পনিক সীমা পরীক্ষা');const story=await page.locator('#memory-story').inputValue();
 await page.getByRole('button',{name:/আগে দেখে নিন/}).click();await page.getByRole('button',{name:/পর্যালোচনার জন্য জমা দিন/}).click();
 await expect(page.getByRole('alert').filter({hasText:'ব্যবহারের সীমা পূর্ণ হয়েছে'})).toBeVisible();
 await page.getByRole('button',{name:/ফিরে সম্পাদনা করুন/}).click();await expect(page.locator('#memory-story')).toHaveValue(story);
 expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
});
