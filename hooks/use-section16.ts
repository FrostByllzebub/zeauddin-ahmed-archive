'use client';
import {useEffect,useState} from 'react';

// Keep all links usable before hydration. An existing fragment selects its parent view.
export function useSection16(){
 const [id,set]=useState('');
 useEffect(()=>{
  const sync=()=>{
   const query=new URLSearchParams(location.search);
   set(location.hash.slice(1)||(query.has('compare')?'compare':query.has('year')?'timeline':'start'));
  };
  const timer=setTimeout(sync,0);
  window.addEventListener('hashchange',sync);
  window.addEventListener('popstate',sync);
  return()=>{clearTimeout(timer);window.removeEventListener('hashchange',sync);window.removeEventListener('popstate',sync);};
 },[]);
 return id;
}
