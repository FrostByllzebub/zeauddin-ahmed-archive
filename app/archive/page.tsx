"use client";
import {useArchiveView} from '../../components/archive-view';
import NativeImage from '../../components/native-image';
import SeriesResults from '../../components/series-results';
import {engage,popularTerms} from '../../lib/engage';
import { useHydrated } from "../../hooks/use-hydrated";
import { topicNames, topicSlugs } from "../../lib/topics";
import { readReaderState } from "../../lib/reader-state";
import SiteBrand from "../../components/site-brand";


import PublicationDateNotice from "../../components/publication-date-notice";
import { exactPublicationDate } from "../../lib/publication-dates";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "../../components/safe-link";
import { archiveMetadata } from "../../lib/archiveMetadata";
import { normalizeSearchText, searchTokens } from "../../lib/search-normalization";
import {Suggestions,keepSearch} from '../../components/find15';
import type {Evidence} from '../../lib/passage15';
import {parseLookup} from '../../lib/discovery';
import { fetchArchiveJson,scoreArchiveRecord, matchingRecordIndexes, filterSearchRecords, loadSearchShard, readArchiveQuery, archiveUrl } from "../../lib/archive-search";
import type { SearchRecord } from "../../lib/archive-search";

import {SearchTools} from '../../components/research-search';
import {researchQuery} from '../../lib/research-query';
const allPublicationsLabel = "সব প্রকাশনা";
const allYearsLabel = "সব বছর";
const bengaliDigits = "০১২৩৪৫৬৭৮৯";
const metadataBySlug = new Map<string,(typeof archiveMetadata)[number]>(archiveMetadata.map(article=>[article.slug,article]));
const metadataOrder = new Map<string,number>(archiveMetadata.map((article,index)=>[article.slug,index]));
function displayYear(year: string) {
  return year.replace(/\d/g, (digit) => bengaliDigits[Number(digit)]);
}

function highlight(text: string, query: string) {
  const tokens = [...new Set(searchTokens(query))].sort((a,b)=>b.length-a.length);
  // Match both Bengali and Latin digits while keeping the displayed text intact.
  if (!tokens.length) return text;
  const escaped = tokens.map((token) => token.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")).join("|");
  const digits=escaped.replace(/[0-9]/g,n=>'['+n+'০১২৩৪৫৬৭৮৯'[Number(n)]+']');
  const pattern = new RegExp('('+digits.normalize('NFC')+')', 'giu');
  return text.normalize('NFC').split(pattern).map((part, index) => index % 2 === 1 ? <mark key={`${part}-${index}`}>{part}</mark> : part);
}

export default function ArchivePage() {
  const ready = useHydrated();
  return <ArchiveContent key={String(ready)} ready={ready} search={ready ? window.location.search : ""} />;
}

import { editions } from '../../lib/editions';
const publicationOptions = archiveMetadata.flatMap(record=>editions(record));
const crossYears = new Set(archiveMetadata.flatMap(a=>editions(a).filter(e=>e.publishedAt.slice(0,4)!==a.publishedAt.slice(0,4)).map(e=>e.publishedAt.slice(0,4))));

function ArchiveContent({ ready, search }: { ready: boolean; search: string }) {
  const initialParams = new URLSearchParams(search);
  const initialQuery = readArchiveQuery(initialParams, publicationOptions);
  const initialWords=researchQuery(initialQuery.query,publicationOptions.map(e=>e.publication));
  const [from,setFrom]=useState(initialParams.get('from')||initialWords?.from||''),[to,setTo]=useState(initialParams.get('to')||initialWords?.to||'');
  const [correct,setCorrect]=useState({raw:'',value:''});
  const initialTopic = initialParams.get("topic") ?? "";
  const [visibleCount,setVisibleCount] = useState(16);
  const nextResultFocus = useRef<number | null>(null);
  const [excerpts,setExcerpts] = useState<Record<string,Evidence>>({});
  const [topic,setTopic] = useState(topicNames.includes(initialTopic as typeof topicNames[number]) ? initialTopic : "");
  const [savedOnly,setSavedOnly] = useState(initialParams.get("saved") === "1");
  const [savedSlugs,setSavedSlugs] = useState<string[]>(() => ready ? readReaderState().saved : []);
  const urlReady = ready;
  const interpreted=initialWords;
  const [query,setQuery]=useState(interpreted?.q??initialQuery.query);
  const [picked,pick]=useState(initialParams.getAll('paper').filter(p=>publicationOptions.some(e=>e.publication===p)));
  const [tags,tag]=useState(initialParams.getAll('subject').filter(t=>topicNames.some(x=>x===t)));
  const natural=researchQuery(query,publicationOptions.map(e=>e.publication));
  const [searchRecords, setSearchRecords] = useState<SearchRecord[]>([]);
  const [loadedSearch, setLoadedSearch] = useState("");
  const [indexError, setIndexError] = useState(false);
  const [activeFilter, setActiveFilter] = useState({ publication: initialQuery.publication || interpreted?.paper || allPublicationsLabel, year: initialQuery.year || allYearsLabel });
  const lookup=(correct.raw===query&&correct.value)||parseLookup(query).text;
  const searchKey = JSON.stringify([query, activeFilter.year]);
  const resultsReady = loadedSearch === searchKey;
  const searchInputRef = useRef<HTMLInputElement>(null);
  const emptyShelf = savedOnly && !query.trim() && !picked.length && !tags.length && !from && !to && !topic && activeFilter.publication === allPublicationsLabel && activeFilter.year === allYearsLabel;
  const hasFilters = !!picked.length||!!tags.length|| !!from||!!to|| Boolean(topic) || savedOnly || query.trim().length > 0 || activeFilter.publication !== allPublicationsLabel || activeFilter.year !== allYearsLabel;

  useEffect(() => {
    const update=()=>setSavedSlugs(readReaderState().saved);
    window.addEventListener("reader-change",update); window.addEventListener("storage",update);
    return ()=>{ window.removeEventListener("reader-change",update); window.removeEventListener("storage",update); };
  }, []);

  useEffect(() => {
    if (!query.trim() || indexError) return;
    let cancelled = false;
    const requestedYear = crossYears.has(activeFilter.year) || activeFilter.year === allYearsLabel ? "all" : activeFilter.year;
    const controller=new AbortController();
    const legacySearch=async()=>{
      const manifest=await fetchArchiveJson<{years:string[];revisions:Record<string,string>}>("/search-manifest.json",{cache:"no-cache",signal:controller.signal});
      const years=requestedYear==="all"?manifest.years:[requestedYear];
      if(years.some(year=>!manifest.years.includes(year)))throw new Error("Unknown archive year");
      const shards=await Promise.all(years.map(year=>loadSearchShard(year,manifest.revisions[year])));
      const parsed=parseLookup(query);
      if(parsed.exclude.length||parsed.phrases.length)throw Error('Exact search needs a connection');
      return shards.flatMap(shard=>matchingRecordIndexes(shard,parsed.text).map(index=>shard.records[index]));
    };
    const timer=setTimeout(()=>{
      void (async()=>{
        try{
          const params=new URLSearchParams({q:query});if(requestedYear!=="all")params.set("year",requestedYear);
          const data=await fetchArchiveJson<{format:number;slugs:string[];total:number;correction?:string}>("/api/archive-search?"+params,{cache:"no-store",signal:controller.signal},12000);
          const metadata=new Map<string,(typeof archiveMetadata)[number]>(archiveMetadata.map(a=>[a.slug,a]));
          if(data.format!==1||!Array.isArray(data.slugs)||data.slugs.length>archiveMetadata.length||data.total!==data.slugs.length||new Set(data.slugs).size!==data.slugs.length||data.slugs.some(slug=>!metadata.has(slug)))throw new Error("Invalid search response");
          // The API already ranked full-text signals that this metadata does
          // not carry. Preserve its order instead of re-scoring partial data.
          if(!cancelled)setCorrect({raw:query,value:data.correction||''});
          return data.slugs.map((slug,serverRank)=>({...metadata.get(slug)!,excerpt:"",serverRank}));
        }catch(error){
          if(cancelled)throw error;
          return legacySearch();
        }
      })().then(records=>{if(!cancelled){setSearchRecords(records);setLoadedSearch(JSON.stringify([query, activeFilter.year]));}})
        .catch(()=>{if(!cancelled)setIndexError(true);});
    },150);
    return ()=>{cancelled=true;clearTimeout(timer);controller.abort();};
  }, [activeFilter.year, indexError, query]);

  useEffect(() => {
    if (!urlReady) return;
    const next = archiveUrl(query,
      activeFilter.publication === allPublicationsLabel ? "" : activeFilter.publication,
      activeFilter.year === allYearsLabel ? "" : activeFilter.year);
    const url=new URL(next,window.location.origin); if(from)url.searchParams.set('from',from);if(to)url.searchParams.set('to',to);if(savedOnly) url.searchParams.set("saved","1"); if(topic) url.searchParams.set("topic",topic);
    picked.forEach(p=>url.searchParams.append('paper',p));tags.forEach(t=>url.searchParams.append('subject',t));
    window.history.replaceState(null, "",url.pathname+url.search);
  }, [activeFilter, query, urlReady, savedOnly, topic,from,to,picked,tags]);

  const publications = [...new Set(publicationOptions.map((article) => article.publication).filter(Boolean))].sort((a, b) => a.localeCompare(b, "bn-BD"));
  const years = [...new Set(publicationOptions.map((article) => article.publishedAt.slice(0, 4)).filter(Boolean))].sort().reverse();
  const matched = useMemo(() => {
    const queryActive = Boolean(query.trim());

    if (queryActive && !resultsReady) return [];
    return filterSearchRecords(queryActive ? searchRecords : archiveMetadata.map((article) => ({ ...article, excerpt: "" })),
      activeFilter.publication === allPublicationsLabel ? "" : activeFilter.publication,
      activeFilter.year === allYearsLabel ? "" : activeFilter.year)
      .map((record, index) => {
        const article = metadataBySlug.get(record.slug);
        return article ? { record, article, index:metadataOrder.get(record.slug)??index } : null;
      })
      .filter((item): item is { record: SearchRecord; article: (typeof archiveMetadata)[number]; index: number } => item !== null
        && ((!picked.length&&!from&&!to)||editions(item.article).some(e=>(!picked.length||picked.includes(e.publication))&&((!from&&!to)||!!exactPublicationDate(e))&&(!from||e.publishedAt>=from)&&(!to||e.publishedAt<=to)&&(activeFilter.publication===allPublicationsLabel||e.publication===activeFilter.publication)&&(activeFilter.year===allYearsLabel||e.publishedAt.slice(0,4)===activeFilter.year)))
        && (!tags.length||tags.some(t=>topicSlugs(t).includes(item.article.slug)))
        && (!topic || topicSlugs(topic).includes(item.article.slug))
        && (!savedOnly || savedSlugs.includes(item.article.slug))
      )
      .sort((a, b) => queryActive
        ? a.record.serverRank!==undefined&&b.record.serverRank!==undefined
          ? a.record.serverRank-b.record.serverRank
          : scoreArchiveRecord(b.record, query) - scoreArchiveRecord(a.record, query) || a.index - b.index
        : a.index - b.index);
  }, [activeFilter, resultsReady, query, searchRecords, savedOnly, savedSlugs, topic,from,to,picked,tags]);
  const view=useArchiveView(urlReady,!query.trim()||resultsReady,matched.length,visibleCount,setVisibleCount);
  const filteredArticles=useMemo(()=>view.order==='match'?matched:[...matched].sort((a,b)=>(view.order==='old'?1:-1)*a.article.publishedAt.localeCompare(b.article.publishedAt)),[matched,view.order]);
  useEffect(()=>{
    if(!query.trim()||!resultsReady||indexError||filteredArticles.length)return;
    const timer=setTimeout(()=>engage('empty'),1800);return()=>clearTimeout(timer);
  },[query,resultsReady,indexError,filteredArticles.length]);
  useEffect(()=>{
    const key=popularTerms.find(t=>t.normalize()===query.trim().normalize());
    if(!key||!resultsReady||indexError)return;
    const timer=setTimeout(()=>engage(filteredArticles.length?'search':'zero',String(popularTerms.indexOf(key))),1800);
    return()=>clearTimeout(timer);
  },[query,resultsReady,indexError,filteredArticles.length]);
  const filterKey = JSON.stringify([view.order,query, activeFilter, topic, savedOnly,from,to,picked,tags]);
  const [previousFilter, setPreviousFilter] = useState(filterKey);
  if (previousFilter !== filterKey) {
    setPreviousFilter(filterKey);
    setVisibleCount(16);
    setExcerpts({});
  }
  useEffect(()=>{
    if(nextResultFocus.current===null)return;
    document.querySelectorAll<HTMLElement>('.archive-article-link')[nextResultFocus.current]?.focus();
    nextResultFocus.current=null;
  },[visibleCount]);
  const excerptCache=useRef({key:'',rows:new Map<string,Evidence>()});
  const excerptSlugs=query.trim()?filteredArticles.slice(0,visibleCount).map(a=>a.article.slug).join(","):"";
  useEffect(()=>{
    if(!excerptSlugs || !query.trim())return;
    let cancelled=false;const controller=new AbortController();
    const key=lookup.trim().slice(0,120);
    if(excerptCache.current.key!==key)excerptCache.current={key,rows:new Map()};
    const cache=excerptCache.current.rows;
    const slugs=excerptSlugs.split(",").filter(slug=>!cache.has(slug));
    const batches=Array.from({length:Math.ceil(slugs.length/16)},(_,i)=>slugs.slice(i*16,(i+1)*16));
    void Promise.allSettled(batches.map(async batch=>{const params=new URLSearchParams({detail:"1",q:lookup.trim().slice(0,120),slugs:batch.join(",")});const response=await fetch("/api/search-excerpts?"+params,{signal:controller.signal});if(!response.ok)throw Error("Excerpt unavailable");return response.json() as Promise<Record<string,Evidence>>;})).then(results=>{if(cancelled)return;for(const result of results)if(result.status==="fulfilled")for(const [slug,row] of Object.entries(result.value))cache.set(slug,row);setExcerpts(Object.fromEntries(cache));}).catch(()=>{});
    return ()=>{cancelled=true;controller.abort();};
  },[excerptSlugs,query,lookup]);

  const clearQuery = () => {
    setIndexError(false);
    setQuery("");
    searchInputRef.current?.focus();
  };

  const resetFilters = () => {
    view.sort('match');
    if (searchInputRef.current) searchInputRef.current.value = "";
    setIndexError(false);
    setQuery("");
    pick([]);tag([]);setTopic("");setFrom("");setTo("");
    setSavedOnly(false);
    setActiveFilter({ publication: allPublicationsLabel, year: allYearsLabel });
  };
  const applyRequest=()=>{if(!natural)return;resetFilters();setQuery(natural.q);setFrom(natural.from);setTo(natural.to);setActiveFilter({publication:natural.paper||allPublicationsLabel,year:allYearsLabel});};
  const loadingSearch = Boolean(query.trim()) && !resultsReady && !indexError;
  const publishedCount=archiveMetadata.filter(a=>a.publication!=='অপ্রকাশিত পাণ্ডুলিপি').length;
  const resultLabel=loadingSearch?'লেখাগুলো খোঁজা হচ্ছে':hasFilters?filteredArticles.length.toLocaleString('bn')+'টি লেখা পাওয়া গেছে':
    archiveMetadata.length.toLocaleString('bn')+'টি লেখা · '+publishedCount.toLocaleString('bn')+'টি প্রকাশিত'+(publishedCount<archiveMetadata.length?' · '+(archiveMetadata.length-publishedCount).toLocaleString('bn')+'টি অপ্রকাশিত পাণ্ডুলিপি':'');
  const queryActive = Boolean(query.trim());

  const exactTerm=normalizeSearchText(lookup);
  return <div className="site-shell">
    <header className="site-header"><SiteBrand /></header><main id="main-content" tabIndex={-1}>
    <section className="page-wrap">
      <div className="page-heading archive-heading"><h1><em>লেখার আর্কাইভ</em></h1></div>
      <div className="search-panel"><div className="archive-toolbar" data-ready={urlReady} role="search" aria-label="আর্কাইভ অনুসন্ধান">
        <label className="sr-only" htmlFor="archive-search">বাংলায় খুঁজুন</label>
        <div className="archive-search-field">
          <input ref={searchInputRef} id="archive-search" disabled={!urlReady} type="search" inputMode="search" enterKeyHint="search" aria-label="শিরোনাম বা বিষয় দিয়ে খুঁজুন" placeholder="বাংলা বা Banglish লিখুন…" value={query} onChange={(event) => { setIndexError(false); setQuery(event.target.value); }} onKeyDown={(event) => { if(event.key==="Enter"&&!event.nativeEvent.isComposing&&query.trim())keepSearch(query); if(event.key==="Enter"&&natural&&!event.nativeEvent.isComposing){event.preventDefault();applyRequest();} if (event.key === "Escape" && query) { event.preventDefault(); clearQuery(); } }} />
          {query && <button type="button" className="archive-search-clear" aria-label="খোঁজার শব্দ মুছুন" onClick={clearQuery}><span aria-hidden="true">×</span></button>}
        </div>
        <div className="archive-choices">
        <label><span className="sr-only">সাজান</span><select value={view.order} onChange={e=>view.sort(e.target.value as typeof view.order)}><option value="match">{query.trim()?'সেরা মিল':'প্রকাশের ক্রম'}</option><option value="new">নতুন থেকে পুরোনো</option><option value="old">পুরোনো থেকে নতুন</option></select></label>
        <button type="button" aria-pressed={view.illustrated} onClick={view.toggle}>ছবিসহ তালিকা</button></div>
        </div>
        <details className="filters14"><summary>বাছাই করুন</summary><div className="filter-fields">
        <label className="filter-control"><span className="sr-only">প্রকাশনা</span><select disabled={!urlReady} aria-label="প্রকাশনা" value={activeFilter.publication} onChange={(event) => {pick([]);setActiveFilter((current) => ({ ...current, publication: event.target.value }));}}><option value={allPublicationsLabel}>{allPublicationsLabel}</option>{publications.map((publication) => <option key={publication} value={publication}>{publication}</option>)}</select></label>
        <label className="filter-control"><span className="sr-only">বছর</span><select disabled={!urlReady} aria-label="বছর" value={activeFilter.year} onChange={(event) => setActiveFilter((current) => ({ ...current, year: event.target.value }))}><option value={allYearsLabel}>{allYearsLabel}</option>{years.map((year) => <option key={year} value={year}>{displayYear(year)}</option>)}</select></label>
        <label className="filter-control"><span className="sr-only">বিষয়</span><select aria-label="বিষয়" disabled={!urlReady} value={topic} onChange={e=>{tag([]);setTopic(e.target.value);}}><option value="">সব বিষয়</option>{topicNames.map(t=><option key={t} value={t}>{t}</option>)}</select></label>

      </div>
      <div className="search-options"><details className="research" open={!!from||!!to||undefined}><summary>তারিখ ও খোঁজার কৌশল</summary><a href="/explore?compare=#compare">একাধিক বছর ও সংকলনে খুঁজুন</a>
      <div className="room-controls"><label>শুরু <input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>শেষ <input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></div>
      {from&&to&&from>to&&<p role="alert">শেষের তারিখটি শুরুর আগে।</p>}
      <p>পাশাপাশি দুটি শব্দ খুঁজতে উদ্ধৃতি চিহ্ন দিন, যেমন “বাংলাদেশ ব্যাংক”। ঋণ শব্দটি বাদ দিতে লিখুন ব্যাংক -ঋণ। ইংরেজি হরফেও লিখতে পারেন, যেমন khelapi rin।</p></details>
      {ready&&<SearchTools papers={publications} topics={topicNames} active={hasFilters} picked={picked} tags={tags} update={v=>{pick(v);setActiveFilter(a=>({...a,publication:allPublicationsLabel}));}} tag={v=>{tag(v);setTopic('');}}/>}
      </div>
      <label className="saved-filter"><input type="checkbox" checked={savedOnly} onChange={e=>setSavedOnly(e.target.checked)} /> শুধু সংরক্ষিত লেখা</label></details>
      {hasFilters&&<div className="active14">
       {query.trim()&&<button onClick={clearQuery}>{query} ×</button>}
       {topic&&<button onClick={()=>setTopic('')}>{topic} ×</button>}
       {activeFilter.publication!==allPublicationsLabel&&<button onClick={()=>setActiveFilter({...activeFilter,publication:allPublicationsLabel})}>{activeFilter.publication} ×</button>}
       {activeFilter.year!==allYearsLabel&&<button onClick={()=>setActiveFilter({...activeFilter,year:allYearsLabel})}>{activeFilter.year} ×</button>}
       {from&&<button onClick={()=>setFrom('')}>শুরু {from} ×</button>}
       {to&&<button onClick={()=>setTo('')}>শেষ {to} ×</button>}
       {picked.map(t=><button key={t} onClick={()=>pick(picked.filter(p=>p!==t))}>{t} ×</button>)}
       {tags.map(t=><button key={t} onClick={()=>tag(tags.filter(p=>p!==t))}>{t} ×</button>)}
       {savedOnly&&<button onClick={()=>setSavedOnly(false)}>সংরক্ষিত ×</button>}
       <button type="button" className="archive-reset" onClick={resetFilters}>সব ফিল্টার মুছুন</button></div>}
      {view.failed&&<p>ছবি খোলা যায়নি। লেখার তালিকা থেকে পড়ুন।</p>}</div>{natural&&<button onClick={applyRequest}>প্রশ্ন অনুযায়ী খুঁজুন · {natural.q} {natural.paper} {natural.from} {natural.to}</button>}
      {lookup&&lookup!==query.trim()&&<p>‘{query.trim()}’ দিয়ে ‘{lookup}’ খোঁজা হয়েছে।</p>}
      {!query.trim()&&<Suggestions q={query} empty={!filteredArticles.length&&!loadingSearch} choose={v=>{setIndexError(false);setQuery(v);searchInputRef.current?.focus();}}/>}
      {query.trim()&&<aside className="hints-eight" aria-label="অনুসন্ধানের সহায়তা">
      <Suggestions q={query} empty={!filteredArticles.length&&!loadingSearch} choose={v=>{setIndexError(false);setQuery(v);searchInputRef.current?.focus();}}/>

      <details><summary>ফলাফল কীভাবে সাজানো হয়?</summary><p>শিরোনাম, বিষয় ও লেখার ভেতরে শব্দের মিল অনুযায়ী ফল সাজানো হয়। হুবহু বাক্যাংশ খুঁজতে উদ্ধৃতি চিহ্ন ব্যবহার করুন।</p></details></aside>}
      {topic && <p className="sr-only">{topic} · এই বিষয়ের সব লেখা</p>}

      <p className="result16" role="status" aria-live="polite">{indexError?"":loadingSearch||filteredArticles.length?resultLabel:emptyShelf?"কোনো লেখা সংরক্ষণ করা হয়নি।":"এই খোঁজের সঙ্গে কোনো লেখা মেলেনি"}</p>
      {!loadingSearch&&!indexError&&queryActive&&<SeriesResults slugs={filteredArticles.map(a=>a.article.slug)} query={query}/>}
      {indexError ? <div className="empty-panel"><div className="empty-stamp" aria-hidden="true">!</div><div><p className="eyebrow">সাময়িক সমস্যা</p><h2>এখন খোঁজা যাচ্ছে না</h2><p>ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।</p><button onClick={()=>setIndexError(false)}>আবার চেষ্টা করুন</button></div></div> : filteredArticles.length === 0 ? (!loadingSearch && <div className="empty-panel"><p>{emptyShelf?"পছন্দের লেখায় ‘সংরক্ষণ করুন’ চাপলে এখানে দেখতে পাবেন।":"বানান বদলে দেখুন অথবা সব ফিল্টার মুছে আবার খুঁজুন।"}</p><button onClick={()=>{resetFilters();searchInputRef.current?.focus();}}>নতুন করে খুঁজুন</button></div>) : <div className="archive-results" id="archive-results" aria-busy={loadingSearch}>{filteredArticles.slice(0,visibleCount).map(({ article, record }) => <article className="content-card" key={article.slug}>{view.illustrated&&view.covers[article.slug]&&<NativeImage className="thumb14" loading="lazy" width={144} height={96} src={view.covers[article.slug]} alt=""/>}<h2><Link className="archive-article-link" onClick={e=>{keepSearch(query);view.remember(e.currentTarget.pathname);}} href={`/articles/${article.slug}`}>{queryActive ? highlight(record.title, lookup) : article.title}</Link></h2>{queryActive && (excerpts[article.slug]?.excerpt || record.excerpt) && <p className="search-excerpt">{highlight(excerpts[article.slug]?.excerpt || record.excerpt, lookup)}</p>}{queryActive&&excerpts[article.slug]&&<div className="matches15">{excerpts[article.slug].title&&<span>{exactTerm&&(' '+normalizeSearchText(article.title)+' ').includes(' '+exactTerm+' ')?"শিরোনামে পুরো শব্দের মিল":"শিরোনামে মিল"}</span>}{excerpts[article.slug].ids.length>0&&<a href={'/articles/'+article.slug+'#'+excerpts[article.slug].ids[0]} onClick={e=>{view.remember(e.currentTarget.pathname);keepSearch(query,excerpts[article.slug].ids);}}>মিল পাওয়া অনুচ্ছেদ পড়ুন ({excerpts[article.slug].ids.length.toLocaleString('bn')}) →</a>}</div>}<div className="article-meta">{view.seen.has(article.slug)&&<strong>পড়া হয়েছে · </strong>}{article.publication} · <time dateTime={exactPublicationDate(article)}>{article.publishedDateLabel}</time>{editions(article).slice(1).map(e=><span key={e.publication+e.publishedAt}> · {e.publication} ({e.publishedDateLabel})</span>)}</div></article>)}</div>}
      {filteredArticles.length>visibleCount && <button className="archive-reset" type="button" aria-controls="archive-results" disabled={!urlReady} onClick={()=>{nextResultFocus.current=visibleCount;setVisibleCount(n=>n+16);}}>{queryActive?"আরও ফলাফল দেখুন":"আরও লেখা দেখুন"}</button>}
      <details className="archive-date-note"><summary>প্রকাশের তারিখ সম্পর্কে</summary><PublicationDateNotice /></details>
    </section>
    </main><footer className="site-footer"><span>জিয়ার দৃষ্টিতে</span><span><Link href="/policies">কপিরাইট ও যোগাযোগ</Link></span></footer>
  </div>;
}
