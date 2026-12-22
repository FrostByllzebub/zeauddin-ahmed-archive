"use client";
import {useEffect,useState} from 'react';
import environments from '../release/environments.json' with {type:'json'};
export default function EnvironmentBanner(){
 const [staging,setStaging]=useState(false);
 useEffect(()=>{setStaging(window.location.origin===environments.staging.origin);},[]);
 return staging?<aside role="note" style={{padding:12,background:'#682942',color:'#fff',textAlign:'center'}}>ব্যক্তিগত পরীক্ষামূলক সাইট — শুধু কৃত্রিম পরীক্ষার তথ্য ব্যবহার করুন</aside>:null;
}
