"use client";
import { useState } from "react";
import { ArrowRight, Handshake, HelpCircle, Send } from "lucide-react";

export default function AskOfferDemo(){
 const [mode,setMode]=useState<"ask"|"offer">("ask");
 const [text,setText]=useState("");
 const [examples,setExamples]=useState<string[]>([]);
 function submit(){const value=text.trim();if(!value)return;setExamples(prev=>[`${mode==="ask"?"ASK":"OFFER"}: ${value}`,...prev].slice(0,4));setText("")}
 return <div className="ask-offer-wrap">
   <div className="ask-offer-intro"><span className="eyebrow">THE VALUE EXCHANGE</span><h2>Ask for help.<br/><span>Offer yours.</span></h2><p>The strongest networks work in both directions. Tell the Circle what you need—or how you can support another founder.</p>
    <div className="ask-offer-options"><button className={mode==="ask"?"active":""} onClick={()=>setMode("ask")}><HelpCircle size={19}/> I need help with…</button><button className={mode==="offer"?"active":""} onClick={()=>setMode("offer")}><Handshake size={19}/> I can help with…</button></div>
   </div>
   <div className="ask-offer-board"><div className="ask-offer-head"><span className="online-dot"/> COMMUNITY BOARD · INTERACTIVE PREVIEW</div><div className="sample-post"><span>ASK</span><p>Looking for practical advice on finding our first 100 B2B customers.</p><small>Sample founder request</small></div><div className="sample-post offer-post"><span>OFFER</span><p>Happy to share feedback on positioning and first customer conversations.</p><small>Sample member offer</small></div>{examples.map((e,i)=><div className="sample-post" key={`${e}-${i}`}><span>LOCAL PREVIEW</span><p>{e}</p></div>)}<label htmlFor="askoffertxt">{mode==="ask"?"Post an example Ask":"Post an example Offer"}</label><div className="ask-input"><input id="askoffertxt" value={text} onChange={e=>setText(e.target.value)} placeholder={mode==="ask"?"I am looking for...":"I can help other founders with..."} maxLength={240}/><button type="button" aria-label="Add to demo board" onClick={submit} disabled={!text.trim()}><Send size={17}/></button></div><small className="board-note">Changes stay in this browser session; there is no live posting or member database.</small></div>
 </div>
}
