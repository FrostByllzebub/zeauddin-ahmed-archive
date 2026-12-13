import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {catalogSourceRecords} from '../lib/articles';
import {folderArticles} from '../lib/folderArticles';

test('intake duplicate gate reads every quoted and unquoted catalog record',()=>{
 const result=spawnSync(process.execPath,['scripts/weekly-article-intake.mjs','catalog'],{encoding:'utf8'});
 assert.equal(result.status,0,result.stderr);
 const output=JSON.parse(result.stdout);
 assert.equal(output.records,new Set(catalogSourceRecords.map(a=>a.slug)).size);
});

test('intake rejects a duplicate imported folder article, not just hand-authored entries',()=>{
 const article=folderArticles[0];
 const directory=fs.mkdtempSync(path.join(os.tmpdir(),'zea-intake-regression-'));
 const file=path.join(directory,'candidate.json');
 fs.writeFileSync(file,JSON.stringify({workId:'regression',title:article.title,publication:article.publication,publishedAt:article.publishedAt,publishedDateLabel:article.publishedDateLabel,sourceType:'newspaper',rightsStatus:'full_text_permitted',verificationStatus:'verified',evidenceNotes:'Non-publishing duplicate regression input',heroImage:article.heroImage,heroCaption:article.heroCaption,imageCredit:article.imageCredit,body:['পরীক্ষার জন্য লেখা।']}));
 const result=spawnSync(process.execPath,['scripts/weekly-article-intake.mjs','check',file],{encoding:'utf8'});
 assert.equal(result.status,1,result.stdout+result.stderr);
 assert(result.stdout.includes(article.slug));
 assert(result.stdout.includes('duplicate candidate(s)'));
 const errors=result.stdout.split('\n').find(line=>line.includes('errors:'))!;
 assert(errors.includes('duplicate candidate(s)'));
 assert(!errors.includes('missing '));
});
