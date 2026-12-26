import test from 'node:test';
import assert from 'node:assert/strict';
import {additions,digest} from '../lib/returning';
const items=['2025-01-01','2024-12-26','2024-12-25','2025-01-02'].map((publishedAt,i)=>({slug:String(i),title:'ক',publishedAt,publication:'সংবাদ',publishedDateLabel:''}));
test('a first visit or unreadable record never reports a backlog',()=>{
 for(const value of [null,'broken','{}','[]','[null]'])assert.deepEqual(additions(items,value),[]);
});
test('an older addition is surfaced once regardless of publication date',()=>{
 assert.deepEqual(additions(items,'["0","1","3"]'),[items[2]]);
 assert.deepEqual(additions(items,JSON.stringify(items.map(x=>x.slug))),[]);
});
test('digests use inclusive Dhaka dates across years and exclude future dates',()=>{
 const midnight=Date.parse('2024-12-31T18:00:00Z');
 assert.deepEqual(digest(items,7,midnight),items.slice(0,2));
 assert.deepEqual(digest(items,30,midnight),items.slice(0,3));
 assert.deepEqual(digest(items,7,midnight-1),items.slice(1,3));
});
