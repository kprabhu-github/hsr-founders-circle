"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { events } from "@/lib/content";

export default function EventSlider(){
 const slides=events.slice(0,3);
 const [index,setIndex]=useState(0), [paused,setPaused]=useState(false);
 const startX=useRef<number|null>(null);
 useEffect(()=>{
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(paused||reduced)return;
  const id=window.setInterval(()=>setIndex(i=>(i+1)%slides.length),6000);
  return ()=>window.clearInterval(id);
 },[paused,slides.length]);
 const move=(delta:number)=>setIndex(i=>(i+delta+slides.length)%slides.length);
 const slide=slides[index];
 return <section className="event-slider-section" aria-label="Featured event concepts">
   <div className="event-slider" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={(e)=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setPaused(false)}} onTouchStart={e=>{startX.current=e.touches[0]?.clientX??null}} onTouchEnd={e=>{if(startX.current===null)return;const dx=e.changedTouches[0].clientX-startX.current;if(Math.abs(dx)>45)move(dx>0?-1:1);startX.current=null}}>
    <div className="slide-image" style={{backgroundImage:`linear-gradient(90deg,rgba(15,12,13,.88),rgba(15,12,13,.4) 62%,rgba(15,12,13,.12)),url('${slide.image}')`}} key={slide.id}/>
    <div className="slide-content"><span className="slide-chip">{slide.type} · Visual preview</span><p className="eyebrow light-eyebrow">{slide.eyebrow}</p><h2>{slide.title}</h2><p>{slide.summary}</p><div className="slide-meta"><span><CalendarDays size={16}/>{slide.dateLabel}</span><span><MapPin size={16}/>{slide.location}</span></div><Link href="/events" className="button button-red">Explore events <ArrowRight size={16}/></Link></div>
    <div className="slider-controls"><button aria-label="Previous event" onClick={()=>move(-1)}><ArrowLeft size={18}/></button><div className="slider-dots" aria-label="Choose event slide">{slides.map((v,i)=><button key={v.id} aria-label={`Slide ${i+1}`} aria-current={index===i?"true":undefined} className={index===i?"active":""} onClick={()=>setIndex(i)}/>)}</div><button aria-label="Next event" onClick={()=>move(1)}><ArrowRight size={18}/></button></div>
   </div><div className="event-slider-foot"><span>01 / COMMUNITY EXPERIENCES</span><span>Meetups · Workshops · Shared experiences</span></div>
 </section>
}
