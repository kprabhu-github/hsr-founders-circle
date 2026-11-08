"use client";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export default function Reveal({children, className="", delay=0}:{children:ReactNode,className?:string,delay?:number}){
  const ref=useRef<HTMLDivElement|null>(null);
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    const element=ref.current; if(!element) return;
    if(!("IntersectionObserver" in window)||window.matchMedia("(prefers-reduced-motion: reduce)").matches){const frame=requestAnimationFrame(()=>setVisible(true));return ()=>cancelAnimationFrame(frame);}
    const observer=new IntersectionObserver(entries=>{if(entries[0]?.isIntersecting){setVisible(true);observer.disconnect();}},{threshold:.08});
    observer.observe(element);return ()=>observer.disconnect();
  },[]);
  return <div ref={ref} style={{transitionDelay:`${delay}ms`}} className={`reveal ${visible?"is-visible":""} ${className}`}>{children}</div>;
}
