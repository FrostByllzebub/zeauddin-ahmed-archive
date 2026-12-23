import {test,expect} from './fixtures';
test('real Worker rejects malformed traffic then caps the network without storing a story',async({page})=>{
 await page.goto('/memories');
 const origin='http://127.0.0.1:4173';
 // The loopback proxy gives this test an isolated synthetic network, not a production override.
 for(let i=0;i<30;i++){
  const r=await page.request.post('/api/memories',{headers:{Origin:origin,'Content-Type':'application/json'},data:'{}'});expect(r.status()).toBe(415);
 }
 const limited=await page.request.post('/api/memories',{headers:{Origin:origin,'Content-Type':'application/json'},data:'{}'});
 expect(limited.status()).toBe(429);expect(Number(limited.headers()['retry-after'])).toBeGreaterThan(0);
 const body=await limited.json();expect(body.error).toContain('সীমা পূর্ণ');expect(limited.headers()['cache-control']).toContain('no-store');
 expect((await page.request.get('/archive')).status()).toBe(200);
 expect((await page.request.get('/api/memories/admin')).status()).toBe(401);
});
