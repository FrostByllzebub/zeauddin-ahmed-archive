'use client';
import {createPortal} from 'react-dom';
import {useEffect,useRef,useState} from 'react';
import {hasQuotedTerms,findHits,previewMatch,quotedMatches,searchPhrase,type Hit} from '../lib/passage-matches';
import {normalizeSearchText} from '../lib/search-normalization';
import {useHydrated} from '../hooks/use-hydrated';
import {archiveDestination} from './archive-view';

const bn=(n:number)=>n.toLocaleString('bn');
const paragraphs=()=>Array.from(document.querySelectorAll<HTMLElement>('.article-body section p[id]'));
const readRows=()=>paragraphs().map(p=>({id:p.id,text:p.textContent??''}));

function hitRange(hit:Hit){
  const p=document.getElementById(hit.id);
  if(!p||p.textContent!==hit.text)return;
  const iterator=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
  const range=document.createRange();
  let length=0;
  for(let node=iterator.nextNode();node;node=iterator.nextNode()){
    const next=length+(node.textContent?.length??0);
    if(length<=hit.start&&hit.start<next)range.setStart(node,hit.start-length);
    if(length<hit.end&&hit.end<=next){
      range.setEnd(node,hit.end-length);
      return range;
    }
    length=next;
  }
}
function reveal(hit:Hit){
  const rect=hitRange(hit)?.getBoundingClientRect();
  if(rect?.height)window.scrollBy({top:rect.top+rect.height/2-innerHeight/2,behavior:'instant'});
  else document.getElementById(hit.id)?.scrollIntoView({block:'center'});
}

function paint(matches:Hit[],active:number){
  const nodes=paragraphs().filter(p=>matches.some(m=>m.id===p.id));
  for(const p of nodes)p.classList.add('within-match');
  if(typeof Highlight==='function'&&CSS.highlights){
    const others=new Highlight();
    matches.forEach((hit,i)=>{
      const range=hitRange(hit);
      if(range&&i!==active)others.add(range);
      if(range&&i===active)CSS.highlights.set('current24',new Highlight(range));
    });
    CSS.highlights.set('found24',others);
  }else{
    // Old engines have no Highlight registry. Article paragraphs contain plain
    // text only. Avoid innerHTML and leave any future rich paragraphs intact.
    for(const p of nodes){
      if(p.children.length)continue;
      const text=p.textContent??'',fragment=document.createDocumentFragment();
      let from=0;
      matches.forEach((hit,i)=>{
        if(hit.id!==p.id)return;
        const mark=document.createElement('mark');
        mark.className=i===active?'current24':'found24';
        mark.textContent=text.slice(hit.start,hit.end);
        fragment.append(text.slice(from,hit.start),mark);
        from=hit.end;
      });
      fragment.append(text.slice(from));
      p.replaceChildren(fragment);
    }
  }
  return ()=>{
    CSS.highlights?.delete('current24');
    CSS.highlights?.delete('found24');
    for(const p of nodes){
      p.classList.remove('within-match');
      if(p.querySelector('mark.current24,mark.found24'))p.textContent=p.textContent;
    }
  };
}

function arrival(){
  const raw=sessionStorage.getItem('zea-jump');
  if(!raw)return;
  sessionStorage.removeItem('zea-jump');
  const item=JSON.parse(raw);
  if(!item||item.path!==location.pathname||!Array.isArray(item.ids)||!item.ids.length||
    '#'+item.ids[0]!==location.hash||typeof item.lookup!=='string'||typeof item.query!=='string'||
    item.lookup.length>240||!(Date.now()-item.at<3600000))return;
  const rows=readRows().filter(p=>item.ids.includes(p.id));
  const hits=item.quoted
    ?rows.flatMap(row=>quotedMatches(row.text,item.query).map(span=>({...row,...span})))
    :findHits(rows,normalizeSearchText(item.lookup),true);
  if(hits.length)return {query:item.query as string,hits};
}

export function InText(){
  const ready=useHydrated();
  const [q,type]=useState(''),[hits,setHits]=useState<Hit[]>([]);
  const [index,select]=useState(0),[byParagraph,group]=useState(false);
  const [back,returnTo]=useState('');
  const input=useRef<HTMLInputElement>(null);
  useEffect(()=>{
    let stopped=false;
    const timer=setTimeout(()=>{
      try{
        returnTo(archiveDestination()||'');
        const jump=arrival();
        if(!jump)return;
        type(jump.query);setHits(jump.hits);group(jump.hits.some(hit=>hit.id!==jump.hits[0].id));
        void document.fonts.ready.then(()=>requestAnimationFrame(()=>{
          if(!stopped)reveal(jump.hits[0]);
        }));
      }catch{/* Direct links work even if browser storage is blocked. */}
    },0);
    const stop=()=>{stopped=true;};
    const events=['pointerdown','wheel','keydown','touchstart'];
    for(const name of events)window.addEventListener(name,stop,{once:true,passive:true});
    return()=>{stop();clearTimeout(timer);for(const name of events)window.removeEventListener(name,stop);};
  },[]);
  useEffect(()=>hits.length?paint(hits,index):undefined,[hits,index]);
  function update(value:string){
    type(value);select(0);group(false);
    const phrase=searchPhrase(value);
    const rows=readRows();
    setHits(hasQuotedTerms(value)
      ?rows.flatMap(row=>quotedMatches(row.text,value).map(span=>({...row,...span})))
      :phrase?findHits(rows,phrase):[]);
  }
  function go(i:number){
    const hit=hits[i];if(!hit)return;
    const panel=input.current?.closest<HTMLDetailsElement>('.more14');
    if(panel?.open){
      if(panel.contains(document.activeElement))document.getElementById('story-start')?.focus({preventScroll:true});
      panel.open=false;
    }
    select(i);
    history.replaceState(history.state,'','#'+hit.id);
    reveal(hit);
  }
  const ids=[...new Set(hits.map(h=>h.id))];
  const current=byParagraph?ids.indexOf(hits[index]?.id):index;
  const count=byParagraph?ids.length:hits.length;
  function move(step:number){
    const next=current+step;
    go(byParagraph?hits.findIndex(h=>h.id===ids[next]):next);
  }
  return <><details className="within"><summary>এই লেখায় খুঁজুন</summary>
    <input ref={input} disabled={!ready} type="search" maxLength={120} aria-label="এই লেখায় শব্দ খুঁজুন" value={q}
      placeholder="শব্দ বা বাক্যাংশ লিখুন" onChange={e=>update(e.target.value)}
      onKeyDown={e=>{
        if(e.key==='Enter'&&hits.length&&!e.nativeEvent.isComposing){e.preventDefault();go(index);}
        if(e.key==='Escape'&&q){e.preventDefault();update('');}
      }}/>
    {q&&<p role="status">{hits.length?bn(ids.length)+'টি অনুচ্ছেদে '+bn(hits.length)+'টি মিল':'কোনো মিল পাওয়া যায়নি।'}</p>}
    {hits.length>0&&<ol>{hits.map((hit,i)=>{
      const {before,match,after}=previewMatch(hit);
      return <li key={hit.id+'-'+hit.start}><a href={'#'+hit.id} aria-current={i===index?'location':undefined}
        onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();group(false);go(i);}}}>
        {before}<mark>{match}</mark>{after}</a></li>;
    })}</ol>}
  </details>
  {!!hits.length&&createPortal(<nav className="jump15 strip15" aria-label="মিল পাওয়া অনুচ্ছেদ">
    {ids.length<hits.length&&ids.length>1&&<select aria-label="কীভাবে এগোবেন" value={byParagraph?'paragraph':'hit'} onChange={e=>group(e.target.value==='paragraph')}>
      <option value="hit">প্রতি মিল</option><option value="paragraph">অনুচ্ছেদ</option>
    </select>}
    <button type="button" disabled={current<=0} onClick={()=>move(-1)}>আগের</button>
    <span role="status">{bn(current+1)} / {bn(count)}</span>
    <button type="button" disabled={current>=count-1} onClick={()=>move(1)}>পরের</button>
    {back&&<a href={back}>ফলাফলে ফিরুন</a>}
    <button type="button" aria-label="মিল দেখানো বন্ধ করুন" onClick={()=>{
      const target=input.current?.offsetHeight?input.current:document.getElementById('story-start');
      update('');target?.focus({preventScroll:true});
    }}>×</button>
  </nav>,document.body)}
  </>;
}
