"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import { testimonials } from "@/lib/content";
import Image from "next/image";

export default function Testimonials(){
 const [offset,setOffset]=useState(0);
 const ordered=[...testimonials.slice(offset),...testimonials.slice(0,offset)];
 return <div className="testimonial-wrap">
   <div className="testimonial-left"><span className="eyebrow">MEMBER VOICES</span><h2>What founder stories <span>can say.</span></h2><p>Use this layout for approved, authentic experiences from members of Founders Circle.</p><div className="testimonial-controls"><button aria-label="Previous testimonials" onClick={()=>setOffset(i=>(i-1+testimonials.length)%testimonials.length)}><ArrowLeft size={17}/></button><button aria-label="Next testimonials" onClick={()=>setOffset(i=>(i+1)%testimonials.length)}><ArrowRight size={17}/></button></div></div>
   <div className="testimonial-cards">{ordered.map(t=><article className="testimonial-card" key={t.id}><Quote size={28} color="#f43138"/><p>“{t.quote}”</p><div className="testimonial-author"><Image src={t.image} alt="AI-generated example founder portrait" width={36} height={36}/><span><strong>{t.name}</strong><small>{t.role}</small></span></div></article>)}</div>
   <p className="disclaimer testimonial-note">Illustrative copy and images only — no real testimonial is being attributed to a member.</p>
 </div>;
}
