"use client";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { gallery } from "@/lib/content";
import Image from "next/image";

const filters=["All","Networking","Talks","Get-togethers","Roundtables"] as const;
type Filter=typeof filters[number];
export default function Gallery({preview=false}:{preview?:boolean}){
 const [filter,setFilter]=useState<Filter>("All");
 const [selected,setSelected]=useState<number|null>(null);
 const items=(filter==="All"?gallery:gallery.filter(g=>g.tag===filter)).slice(0,preview?5:undefined);
 useEffect(()=>{
  function esc(e:KeyboardEvent){if(e.key==="Escape")setSelected(null);}
  window.addEventListener("keydown",esc);return()=>window.removeEventListener("keydown",esc);
 },[]);
 const active=selected===null?null:items.find(x=>x.id===selected)??null;
 const move=(delta:number)=>{if(selected===null)return;const idx=items.findIndex(x=>x.id===selected);setSelected(items[(idx+delta+items.length)%items.length]?.id??null)};
 return <>
 <div className="gallery-filter" role="group" aria-label="Filter gallery">{filters.map(f=><button key={f} className={filter===f?"active":""} onClick={()=>{setFilter(f);setSelected(null)}}>{f}</button>)}</div>
 <div className={`gallery-mosaic ${preview?"preview":""}`}>{items.map((image,i)=><button key={image.id} className={`gallery-photo photo-${i%6}`} onClick={()=>setSelected(image.id)} aria-label={`Open image: ${image.title}`}>
  <Image src={image.image} alt={`${image.title} — generated design concept, not historical Founders Circle photography`} width={810} height={600} sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 420px"/>
  <span className="gallery-photo-caption"><span>{image.title}<small>{image.tag}</small></span><ArrowUpRight size={19}/></span>
 </button>)}</div>
 <p className="disclaimer"><Images size={14}/> Gallery currently contains AI-generated design placeholders. Replace with consented, authentic Founders Circle event media before public launch.</p>
 {active&&<div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={()=>setSelected(null)}><div className="lightbox-content" onClick={e=>e.stopPropagation()}><button aria-label="Close photo viewer" className="lightbox-close" onClick={()=>setSelected(null)}><X size={22}/></button>{/* Full-size viewer: sizes itself to each photo's own dimensions, which next/image needs up front. */}<img src={active.image} alt={active.title}/>{/* eslint-disable-line @next/next/no-img-element */}<div className="lightbox-bottom"><span>{active.title} · Concept image</span><div><button aria-label="Previous image" onClick={()=>move(-1)}><ChevronLeft size={18}/></button><button aria-label="Next image" onClick={()=>move(1)}><ChevronRight size={18}/></button></div></div></div></div>}
 </>
}
