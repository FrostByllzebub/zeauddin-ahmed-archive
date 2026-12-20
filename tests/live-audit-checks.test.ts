import test from 'node:test';
import assert from 'node:assert/strict';
import { auditHasFailures, inspectPermanentRedirect } from '../scripts/live-audit-checks';

test('live audit fails for page, sitemap or redirect failures independently', () => {
  assert.equal(auditHasFailures({technicalFailures:0,sitemapMissing:[],redirectFailures:0}),false);
  assert.equal(auditHasFailures({technicalFailures:1,sitemapMissing:[]}),true);
  assert.equal(auditHasFailures({technicalFailures:0,sitemapMissing:['missing']}),true);
  assert.equal(auditHasFailures({technicalFailures:0,sitemapMissing:[],redirectFailures:1}),true);
});

test('redirect audit requires a permanent one-hop exact destination and preserves filters', async () => {
  const source='https://zeauddinahmed.com/publications?year=2026';
  const target='https://zeauddinahmed.com/archive?year=2026';
  for (const status of [301,308]) {
    const request:typeof fetch=async (_url,options)=>{
      assert.equal(options?.redirect,'manual');
      return new Response(null,{status,headers:{location:'/archive?year=2026'}});
    };
    assert.equal((await inspectPermanentRedirect(source,target,request)).passed,true);
  }
  for (const [status,location] of [[302,target],[307,target],[200,target],[301,source],[301,'/archive'],[301,'https://example.com/archive?year=2026'],[301,'/intermediate']] as const) {
    const request:typeof fetch=async()=>new Response(null,{status,headers:{location}});
    assert.equal((await inspectPermanentRedirect(source,target,request)).passed,false);
  }
  assert.equal((await inspectPermanentRedirect(source,target,async()=>{throw Error('offline')})).passed,false);
  assert.equal((await inspectPermanentRedirect(source,target,async()=>new Response(null,{status:301}))).passed,false);
});
