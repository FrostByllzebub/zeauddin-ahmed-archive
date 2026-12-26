'use client';
import {useEffect,useState} from 'react';
import {shelf} from '../lib/shelf';

type Choice={slug:string;title:string;label:string;reason:string;direction:number};
export default function Related({choices}:{choices:Choice[]}){
 const [read,set]=useState<string[]>([]);
 useEffect(()=>{const timer=setTimeout(()=>set(shelf().history.filter(x=>x.progress>=.98).map(x=>x.slug)),0);return()=>clearTimeout(timer);},[]);
 const pool=choices.slice().sort((a,b)=>Number(read.includes(a.slug))-Number(read.includes(b.slug)));
 const directions=[-1,1,0];
 const picks=directions.map(d=>{const i=d?pool.findIndex(x=>x.direction===d):0;return i<0?undefined:pool.splice(i,1)[0];});
 picks.unshift(picks.pop());
 return <ul>{picks.map((pick,i)=>{
  const a=pick||pool.shift();if(!a)return null;
  const heading=i===0||!pick?'একই বিষয়ে আরও লেখা':i===1?'আগে যা লিখেছিলেন':'পরবর্তী ভাবনা';
  return <li key={a.slug}><strong className="label15">{a.direction===2?'আরও পড়ুন':heading}</strong><a href={'/articles/'+a.slug}>{a.title}</a><small className="kin">{a.label} · {a.reason}{read.includes(a.slug)&&' · পড়া হয়েছে'}</small></li>;
 })}</ul>;
}
