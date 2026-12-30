// Persist a character position as well as the paragraph fraction. A character
// on the first visible line stays meaningful after a font or width change.
function textAt(p:Element,offset:number){
  const nodes=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
  for(let node=nodes.nextNode();node;node=nodes.nextNode()){
    const n=node.textContent?.length||0;
    if(offset<n){
      const range=document.createRange();
      range.setStart(node,offset);
      range.setEnd(node,offset+1);
      const box=range.getBoundingClientRect();
      return box.height?box:undefined;
    }
    offset-=n;
  }
}
export function visibleCharacter(p:Element){
  const box=p.getBoundingClientRect();
  if(box.top>=0)return 0;
  let start=0,end=p.textContent?.length||0;
  while(start<end){
    const mid=(start+end)>>>1;
    const r=textAt(p,mid);
    if(!r)return;
    if(r.bottom<Math.min(box.bottom-1,r.height/2))start=mid+1;
    else end=mid;
  }
  return start;
}
export function restoredTop(p:HTMLElement,character:number|undefined,fraction:number){
  if(character!=null&&Number.isInteger(character)&&character>=0){
    const r=textAt(p,character);
    if(r)return window.scrollY+r.top-12;
  }
  return window.scrollY+p.getBoundingClientRect().top+fraction*p.offsetHeight;
}

// Fonts, responsive controls and the mobile viewport can settle independently.
// Measure from the original saved position after each reflow until the reader
// takes control. Never treat an intermediate programmatic scroll as a new save.
export function followReadingPosition(body:HTMLElement,prior:{paragraph?:string;character?:number;offset?:number}|undefined,resume:number){
  let active=true,frame=0;
  const events=['wheel','touchstart','pointerdown','keydown','hashchange'];
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(schedule):undefined;
  const paragraph=prior?.paragraph?document.getElementById(prior.paragraph):null;
  function stop(){
    active=false;
    cancelAnimationFrame(frame);
    observer?.disconnect();
    for(const name of events)window.removeEventListener(name,stop,true);
    window.removeEventListener('resize',schedule);
    window.removeEventListener('load',schedule);
    document.fonts.removeEventListener('loadingdone',schedule);
  }
  function align(){
    frame=0;
    if(!active)return;
    if(prior?.paragraph&&(!paragraph||!paragraph.matches('.article-body section p[id]'))){
      stop();
      const warning=document.getElementById('reading-position-warning');
      if(warning){warning.hidden=false;warning.focus();}
      return;
    }
    const target=paragraph?restoredTop(paragraph,prior?.character,prior?.offset||0)
      :window.scrollY+body.getBoundingClientRect().top+resume*Math.max(0,body.offsetHeight-window.innerHeight);
    if(Math.abs(target-window.scrollY)>1)window.scrollTo({top:target,behavior:'instant'});
  }
  function schedule(){if(active&&!frame)frame=requestAnimationFrame(align);}
  for(const name of events)window.addEventListener(name,stop,{capture:true,passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('load',schedule);
  document.fonts.addEventListener('loadingdone',schedule);
  for(const el of [document.documentElement,body,paragraph,document.querySelector('.toolbar14')]){
    if(el)observer?.observe(el);
  }
  schedule();
  void document.fonts.ready.then(schedule);
  return {stop,get active(){return active;}};
}
