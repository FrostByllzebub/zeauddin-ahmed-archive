import fs from 'node:fs';
import { getRepublications } from '../lib/publication-history';
import path from 'node:path';
import assert from 'node:assert/strict';
import { articles } from '../lib/articles';
import { siteOrigin, sitePages } from '../lib/site-pages';
import { legacyArticleSlugs } from '../lib/articleRedirects';
import { publicationDateNotice, exactPublicationDate } from '../lib/publication-dates';
import {articleDescription,articleStructuredData,socialImage} from '../lib/article-seo';
import {editorialCovers} from '../lib/editorialCovers';
import {articleSourceLink} from '../lib/verified-archived-sources';

const directory = process.argv[process.argv.indexOf('--directory') + 1];
assert(directory && fs.existsSync(directory), 'A real built HTML directory is required');
const decode = (s: string) => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#x27;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');
const routes = [...sitePages.map(page => ({ route: page.path, title: page.title })),
  ...articles.map(article => ({ route: `/articles/${article.slug}`, title: `${article.title} | জিয়ার দৃষ্টিতে` }))];
const seenDescriptions=new Set<string>(),seenTitles=new Set<string>();
const destinations=new Set<string>(routes.map(r=>r.route));
destinations.add('/admin');
for (const { route, title } of routes) {
  const file = path.join(directory, route === '/' ? 'index.html' : route.slice(1) + '.html');
  assert(fs.existsSync(file), `Missing built route: ${route}`);
  const html = fs.readFileSync(file, 'utf8');
  for(const [,target] of html.matchAll(/<a\b[^>]*?\bhref="(\/[^"]*)"/g)){
    const url=new URL(decode(target),siteOrigin);
    if(url.origin!==new URL(siteOrigin).origin)continue;
    const to=url.pathname.replace(/\/$/,'')||'/';
    if(destinations.has(to))continue;
    const local=path.join(directory,to);
    assert(fs.existsSync(local)||fs.existsSync(local+'.html'),'Missing internal link '+route+' to '+to);
    destinations.add(to);
  }
  const mainTags=[...html.matchAll(/<main\b[^>]*>/g)];
  assert.equal(mainTags.length,1,`Exactly one main landmark required: ${route}`);
  assert(/id="main-content"/.test(mainTags[0][0])&&/tabindex="-1"/.test(mainTags[0][0]),`Skip link must target the focusable main landmark: ${route}`);
  assert(html.indexOf('<header class="site-header"')<html.indexOf(mainTags[0][0]),`Header must precede main: ${route}`);
  assert(html.indexOf('</main>')<html.indexOf('<footer class="site-footer"'),`Footer must follow main: ${route}`);
  assert(!/href=["'](?:https:\/\/zeauddinahmed\.com)?\/publications(?:["'?#/])/.test(html), `Retired publications link returned: ${route}`);
  assert(html.includes('class="day-switch"'), 'Missing day/night control: '+route);
  if (route === '/archive' || route === '/policies') {
    assert(html.includes(publicationDateNotice), `Publication date notice missing: ${route}`);
  }
  const canonicalTags = [...html.matchAll(/<link\b[^>]*rel="canonical"[^>]*>/g)];
  assert.equal(canonicalTags.length, 1, `Exactly one canonical required: ${route}`);
  const canonical = canonicalTags[0][0].match(/href="([^"]+)"/)?.[1];
  assert.equal(canonical?.replace(/\/$/, ''), (siteOrigin + route).replace(/\/$/, ''), `Wrong canonical: ${route}`);
  assert.equal(decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''), title, `Wrong title: ${route}`);
  const ogUrl = html.match(/<meta\b[^>]*property="og:url"[^>]*>/)?.[0].match(/content="([^"]+)"/)?.[1];
  assert.equal(ogUrl?.replace(/\/$/, ''), (siteOrigin + route).replace(/\/$/, ''), `Wrong share URL: ${route}`);
  const json=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  const expected=route.startsWith('/articles/')?'Article':route==='/'?'WebSite':route==='/about'?'ProfilePage':route.startsWith('/guide/')||route.startsWith('/books/')||['/archive','/bibliography','/explore'].includes(route)?'CollectionPage':'WebPage';
  const identity=json.find(row=>row['@type']===expected);
  assert(identity?.['@context']==='https://schema.org'&&identity.url===siteOrigin+route,'Missing or invalid structured identity '+route);
  if(expected==='Article'){
   const trail=json.find(row=>row['@type']==='BreadcrumbList')?.itemListElement;
   assert.deepEqual(trail?.map((t:{position:number;item:string})=>[t.position,t.item]),[[1,siteOrigin+'/'],[2,siteOrigin+'/archive'],[3,identity.url]],'Breadcrumb drift '+route);
   assert(identity.author['@id']===siteOrigin+'/about#author'&&identity.keywords.length&&identity.about.length,'Missing author or themes '+route);
   assert(!seenDescriptions.has(identity.description)&&!seenTitles.has(title),'Duplicate article preview '+route);
   seenDescriptions.add(identity.description);seenTitles.add(title);
   assert(!/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html),'Unexpected noindex '+route);
  }
  for (const image of html.matchAll(/<img\b[^>]*src="([^"]+)"[^>]*>/g)) {
    if (image[1].startsWith('/')) {
      assert(fs.existsSync(path.join(directory, decode(image[1]).split('?')[0])), `Missing rendered image asset: ${route}: ${image[1]}`);
    }
  }
  if (route === '/policies') {
    for (const id of ['about-archive','sources-dates','editing-corrections','copyright','memory-privacy','archive-assistant-privacy','requests']) assert(html.includes(`id="${id}"`), `Missing policy section: ${id}`);
    assert(!html.includes('মতামত নীতি'), 'Unavailable public-comment policy returned');
    assert(html.includes('2026-12-26') && html.includes('request-form'), 'Policy date and private request route required');
  }
  if (route === '/archive') {
    assert(html.includes('<h1><em>লেখার আর্কাইভ</em></h1>'), 'Archive heading must be one italic phrase');
    assert(!html.includes('archive-status-strip'), 'Repetitive archive status strip returned');
    assert(html.indexOf('archive-date-note') > html.indexOf('archive-results'), 'Date guidance must follow the archive results');
  }
  if (route.startsWith('/articles/')) {
    assert(!html.includes(publicationDateNotice), `Repetitive article notice returned: ${route}`);
    const article = articles.find(a => route === `/articles/${a.slug}`)!;
    const sourceAside = html.match(/<aside class="admin-card"[\s\S]*?<\/aside>/)?.[0] ?? '';
    const sourceLink = articleSourceLink(article);
    assert(!sourceAside.includes('source-status-broken'), `Stale source warning returned: ${route}`);
    if (article.hideOriginalSource) {
      assert(!sourceAside.includes('<dt>মূল উৎস</dt>'), `Owner-hidden source returned: ${route}`);
    } else if (!sourceLink && !article.sourceEditions?.length) {
      assert(!sourceAside.includes('<dt>মূল উৎস</dt>'), `Empty or misleading source row returned: ${route}`);
    } else if (sourceLink && !article.sourceEditions?.length) {
      const links = [...sourceAside.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)];
      assert(links.some(link => decode(link[1]) === sourceLink.url && decode(link[2].replace(/<[^>]*>/g, '')).includes(sourceLink.label)), `Verified source link or label missing: ${route}`);
    }
    const meta=(key:string)=>[...html.matchAll(/<meta\b[^>]*>/g)].filter(m=>m[0].includes(`name="${key}"`)||m[0].includes(`property="${key}"`)).map(m=>decode(m[0].match(/content="([^"]*)"/)?.[1]??''));
    const description=articleDescription(article),image=editorialCovers[article.slug]?.src??article.heroImage;
    const head=html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/)?.[1]??'';
    const sectionTags=[...head.matchAll(/<meta\b[^>]*>/g)].filter(m=>m[0].includes('property="article:section"'));
    assert.equal(sectionTags.length,1,`One publisher section tag required in head: ${route}`);
    assert(meta('twitter:image:alt').some(v=>v.trim())&&meta('og:locale').includes('bn_BD'),'Missing accessible preview '+route);
    assert.deepEqual(meta('article:section'),[article.section],`Wrong publisher section: ${route}`);
    for(const key of ['description','og:description','twitter:description'])assert.deepEqual(meta(key),[description],`Wrong substantive description (${key}): ${route}`);
    assert.deepEqual(meta('twitter:card'),['summary_large_image'],'Wrong preview layout: '+route);
    assert.deepEqual(meta('og:image'),[siteOrigin+socialImage(image)],`Wrong social image: ${route}`);
    const schemas=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
    assert.equal(schemas.find(s=>s['@type']==='Article')?.articleSection,article.section,`Structured publisher section missing: ${route}`);
    assert.deepEqual(schemas.find(s=>s['@type']==='Article'),articleStructuredData(article,image),`Structured data drift: ${route}`);
    for (const edition of article.sourceEditions ?? []) {
      assert(html.includes(`href="${edition.url}"`) && html.includes(edition.language === 'bn' ? 'বাংলা সংস্করণ' : 'English edition'), `Language edition link missing: ${route}`);
    }
    for (const edition of getRepublications(article.slug)) {
      assert(html.includes('পুনঃপ্রকাশ সম্পর্কিত তথ্য') && html.includes(edition.title) && html.includes(edition.publishedDateLabel) && html.includes(edition.originalUrl), `Republication notice missing: ${route}`);
    }
    if (article.publicationStatus === 'unpublished') {
      assert(article.archiveNote && html.includes(article.archiveNote), `Manuscript provenance missing: ${route}`);
      assert(html.includes('পাণ্ডুলিপি প্রাপ্তির তারিখ'), `Receipt date label missing: ${route}`);
      assert(!html.includes('"datePublished"') && !html.includes('article:published_time'), `Unpublished manuscript falsely dated as published: ${route}`);
    }
    if(exactPublicationDate(article)) assert(html.includes(`<time dateTime="${article.publishedAt}">${article.publishedDateLabel}</time>`) || html.includes(`<time datetime="${article.publishedAt}">${article.publishedDateLabel}</time>`), `Single online date missing: ${route}`);
    else if(article.publicationStatus!=='unpublished') {
      assert(html.includes(`<time>${article.publishedDateLabel}</time>`), `Unknown-date label missing: ${route}`);
      assert(!html.includes('"datePublished"')&&!html.includes('article:published_time'), `Unknown publication day falsely advertised: ${route}`);
    }
    const hero = html.match(/<figure class="article-hero">([\s\S]*?)<\/figure>/)?.[1] ?? '';
    assert(!hero.includes('<figcaption'), `Unexpected column cover caption: ${route}`);
    assert(/\bwidth="\d+"/.test(hero) && /\bheight="\d+"/.test(hero), `Hero dimensions missing: ${route}`);
  }
}
if (directory === 'out') for (const [alias, canonical] of Object.entries(legacyArticleSlugs)) {
  const file = path.join(directory, 'articles', alias + '.html');
  assert(fs.existsSync(file), `Missing static legacy route: ${alias}`);
  const html = fs.readFileSync(file, 'utf8');
  assert(html.includes(`0;url=/articles/${canonical}`), `Missing static redirect: ${alias}`);
}
const adminHtml=fs.readFileSync(path.join(directory,'admin.html'),'utf8');
assert([...adminHtml.matchAll(/<meta\b[^>]*>/g)].some(m=>/name="robots"/.test(m[0])&&/content="[^"]*noindex/.test(m[0])),'Admin shell must explicitly prevent indexing');
assert(adminHtml.includes('rel="canonical" href="https://zeauddinahmed.com/admin"'),'Admin shell canonical must identify itself');
console.log(`Rendered HTML gate passed for all ${routes.length} canonical routes and admin noindex.`);

if (directory === 'out') {
const retiredHtml = fs.readFileSync(path.join(directory, 'publications.html'), 'utf8');
assert(retiredHtml.includes('0;url=/archive'), 'Static publications fallback must redirect to archive');
assert(!retiredHtml.includes('প্রকাশনা তালিকা প্রস্তুত হচ্ছে'), 'Retired placeholder returned');
}
