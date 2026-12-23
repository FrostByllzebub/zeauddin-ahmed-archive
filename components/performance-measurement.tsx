"use client";
import {engage} from '../lib/engage';
import { useEffect } from 'react';
export default function PerformanceMeasurement() {
 useEffect(()=>{
  if(document.querySelector('meta[name="robots"][content*="noindex"]')&&document.title.includes('404'))engage('broken');
  const path=window.location.pathname;const page=path==='/'?'home':path==='/archive'?'archive':path.startsWith('/articles/')?'article':null;
  if(!page || navigator.doNotTrack==='1' || (navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl)return;
  let active=true;const reported=new Set<string>();
  void import('web-vitals').then(({onCLS,onINP,onLCP})=>{
   if(!active)return;
   const report=(metric:{id:string;name:string;value:number})=>{if(!active || reported.has(metric.id))return;reported.add(metric.id);const body=JSON.stringify({page,device:window.matchMedia('(max-width:760px)').matches?'mobile':'desktop',metric:metric.name,value:metric.value});navigator.sendBeacon('/api/maintenance/vitals',new Blob([body],{type:'application/json'}));};
   onCLS(report);onINP(report);onLCP(report);
  }).catch(()=>{});
  return ()=>{active=false;};
 },[]);
 return null;
}
