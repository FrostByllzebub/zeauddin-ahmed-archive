import {articles} from '../lib/articles.ts';
import {normalizeSearchText as norm} from '../lib/search-normalization.ts';
import {handleArchiveSearch} from '../server/archive-search.ts';
import {retrieveSources} from '../server/archive-assistant.ts';
import assert from 'node:assert/strict';
const dataset=`ব্যাংক|bank|byank|baenk
বাংলাদেশ ব্যাংক|bangladesh bank|banglades bank|bangladesh byank
খেলাপি ঋণ|khelapi rin|khelapi riin|khelapi reen
মূল্যস্ফীতি|mullosfiti|mullo sphiti|mulyosfiti
অবমূল্যায়ন|obomullayon|obomulyayon|devaluation
দুর্নীতি|durniti|durneeti|durnity
মুক্তিযুদ্ধ|muktijuddho|muktijuddo|muktijuddha
নির্বাচন|nirbachon|nirbachan|nirbacon
অর্থনীতি|orthoniti|arthaniti|orthoneeti
রাজনীতি|rajniti|rajneeti|raj niti
গণতন্ত্র|gonotontro|ganatantra|gonotontra
ইতিহাস|itihash|itihas|itihaas
সমাজ|shomaj|somaj|samaj
ধর্ম|dhormo|dharma|dharmo
শিক্ষা|shikkha|shiksha|sikkha
রোহিঙ্গা|rohingya|rohinga|rohingga
বাংলাদেশ|bangladesh|banglades|bangla desh
ভারত|bharot|bharat|varot
পাকিস্তান|pakistan|pakisthan|pakistaan
ইসরায়েল|israel|israil|israyel
ফিলিস্তিন|filistin|palestine|filisteen
আমেরিকা|america|amerika|amerikaa
যুক্তরাষ্ট্র|juktorashtro|juktorastro|juktoraashtro
চীন|chin|cheen|china
টাকা|taka|taaka
মুদ্রা|mudra|mudraa|mudro
বাজেট|bajet|budget|baajet
স্বাধীনতা|shadhinota|swadhinata|sadhinota
সংবিধান|songbidhan|shongbidhan|sangbidhan
রাষ্ট্র|rashtro|rastro|rashtra
সরকার|sorkar|sarkar|shorkar
যুদ্ধ|juddho
ইসলাম|islam|islaam
আইএমএফ|imf|i m f|aiemef
ঋণ|rin|reen|riin
হুন্ডি|hundi|hoondi|hundee
বাজার|bazar|bajar|bazaar
দাম|dam|daam
করোনা|corona|korona|coronavIrus
ইরান|iran|iraan
গাজা|gaza|gaja
নোট|note|bank note|banknote
ট্রাম্প|trump|tramp
মুসলিম|muslim|musalim|moslim
মুক্তিযোদ্ধা|muktijoddha|muktijodha|muktijoddhaa
খেলাপি|khelapi|khelapy|khelapee
ডলার|dollar|dolar
ঢাকা|dhaka|dacca|dhaaka
পুলিশ|police|pulish|pulis
বিচার|bichar|bicar|bichaar
মূল্যস্ফীতি|মুল্যস্ফীতি|মুল্যস্ফিতি
ব্যাংক|ব্যংক|ব্যাঙ্ক
মুক্তিযুদ্ধ|মুক্তিযূদ্ধ
অবমূল্যায়ন|টাকার দাম কমে যাওয়া
দুর্নীতি|দুর্নিতি|দূর্নীতি
ব্যাংক দুর্নীতি|ব্যাংক দুর্নিতি|bank durniti|byank দুর্নীতি
রিজার্ভ|rijarv|reserve|রিজার্ব
ব্যাংকিং|banking|byanking|banking
সুদ|shud
বঙ্গবন্ধু|bangabandhu|bongobondhu|bongobondhu
আওয়ামী লীগ|awami league|awami lig`;
const queries=new Map(),data=new Map(articles.map(a=>[a.slug,{title:norm(a.title),body:a.body.flatMap(s=>s.paragraphs).join(' '),a}]));
for(const line of dataset.split('\n')){
 const [term,...q]=line.split('|');
 for(const v of [term,...q])queries.set(v,term);
}
const failures=[],miss=[],invalid=[];
for(const [q,term] of queries){
 const result=await handleArchiveSearch(new Request('https://example.org/?q='+encodeURIComponent(q))).json();
 const hits=result.slugs.slice(0,3).map(s=>data.get(s));
 if(!hits.some(r=>r.title.includes(norm(term))||norm(r.body).split(norm(term)).length>=4)) failures.push(q);
}
const questions=new Set();
for(const line of dataset.split('\n').slice(0,50)){
 const [term,roman]=line.split('|');
 for(const question of [term+' নিয়ে কী লিখেছেন?',roman+' নিয়ে লেখা খুঁজুন']){
 questions.add(question);
 const {sources}=retrieveSources(question);
 if(!sources.length)miss.push(question);
 for(const s of sources){
 const r=data.get(s.slug);
 if(!r||s.title!==r.a.title||r.a.publicationStatus==='unpublished'||r.a.rightsStatus!=='full_text_permitted'||!norm(r.body).includes(norm(s.excerpt)))invalid.push(question);
 }
 }
}
const report={queries:queries.size,failures,questions:questions.size,miss,invalid:invalid.length};
console.log(JSON.stringify(report));
assert.ok(queries.size>=200 && failures.length<=queries.size*.05);
assert.ok(questions.size>=100 && miss.length<=questions.size*.05 && !invalid.length);
