import type { ReactNode } from "react";
export default function SectionHeading({eyebrow,children,description,light=false}:{eyebrow:string,children:ReactNode,description?:string,light?:boolean}){
 return <div className={`section-heading ${light?"light":""}`}><span className="eyebrow">{eyebrow}</span><h2>{children}</h2>{description&&<p>{description}</p>}</div>;
}
