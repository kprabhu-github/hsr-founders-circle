import Link from "next/link";
import {
  ArrowUpRight, BadgeCheck, CalendarDays, Check, Clock3, Handshake,
  MessageSquare, Search, UserRound,
} from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";
import { contact } from "@/lib/community";
import { FaqSection } from "@/components/PageSections";
import Image from "next/image";

// ---------------------------------------------------------------- Who it's for

const AUDIENCES = [
  { img: "audience-first-time", title: "First-time founders", body: "You've started, or you're about to, and want people who've been a step ahead to compare notes with." },
  { img: "audience-scaling", title: "Founders who are scaling", body: "Hiring, raising, selling — you want peers facing the same decisions, not generic advice." },
  { img: "audience-operators", title: "Operators about to leap", body: "You're still in a job but building on the side, and want to learn from people who made the jump." },
  { img: "audience-mentors", title: "Mentors who give back", body: "You've built before and want to help the next set of Bengaluru founders get there faster." },
];

export function WhoItsFor() {
  return (
    <section className="section-pad audience-section" aria-labelledby="audience-heading">
      <div className="container">
        <Reveal>
          <SectionHeading eyebrow="WHO IT'S FOR" description="If you're building something — or about to — you'll find people here who get it.">
            <span id="audience-heading">You might be <span className="text-red">one of us.</span></span>
          </SectionHeading>
        </Reveal>
        <div className="audience-grid">
          {AUDIENCES.map(({ img, title, body }, i) => (
            <Reveal key={title} delay={i * 60}>
              <article className="audience-card">
                <Image src={`/illustrations/scenes/${img}.webp`} alt="" width={64} height={64} className="audience-icon" />
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- What you get (now vs coming soon)
// Keep "available" honest: move an item to AVAILABLE_NOW only when it actually works.

const AVAILABLE_NOW = [
  { Icon: UserRound, title: "Your member account", body: "Free to join with secure Google sign-in — no password to remember." },
  { Icon: BadgeCheck, title: "Founder verification", body: "Reviewed by Circle organizers, always free, never tied to a paid plan." },
  { Icon: CalendarDays, title: "Circle gatherings", body: "Small breakfasts, hot seats and after-hours meetups, shared with members first." },
];

const COMING_SOON = [
  { Icon: Search, title: "Founder directory", body: "Find founders by industry, stage and what they need — visible only to verified members." },
  { Icon: Handshake, title: "Curated introductions", body: "Ask for an intro; contact details are shared only when both sides say yes." },
  { Icon: MessageSquare, title: "Ask & Offer board", body: "Post what you need or how you can help, and see what other founders are asking." },
];

export function WhatYouGet() {
  return (
    <section className="section-pad get-section" aria-labelledby="get-heading">
      <div className="container">
        <Reveal>
          <div className="split-section-heading">
            <SectionHeading eyebrow="WHAT YOU GET" description="What works today, and what we're building next — no padding, no fake features.">
              <span id="get-heading">What joining <span className="text-red">gives you.</span></span>
            </SectionHeading>
            <Link href="/join" className="inline-link">Join for free <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
        </Reveal>
        <div className="get-grid">
          {AVAILABLE_NOW.map(({ Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 50}>
              <article className="get-card">
                <div className="get-card-top">
                  <span className="get-icon"><Icon size={21} aria-hidden="true" /></span>
                  <span className="get-badge get-badge-live"><Check size={12} aria-hidden="true" /> Available now</span>
                </div>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            </Reveal>
          ))}
          {COMING_SOON.map(({ Icon, title, body }, i) => (
            <Reveal key={title} delay={(i + 3) * 50}>
              <article className="get-card get-card-soon">
                <div className="get-card-top">
                  <span className="get-icon"><Icon size={21} aria-hidden="true" /></span>
                  <span className="get-badge"><Clock3 size={12} aria-hidden="true" /> Coming soon</span>
                </div>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Homepage FAQ

export function HomeFaq() {
  const reachUs = contact.email
    ? <>Email <a href={`mailto:${contact.email}`}>{contact.email}</a> — a real person on the organizing team reads every message.</>
    : <>Talk to any Circle organizer at a gathering or in the founders&rsquo; WhatsApp community. Every new member is reviewed by an organizer, so you&rsquo;ll be dealing with real people from day one.</>;

  const items = [
    {
      q: "Who can join Founder Circle?",
      a: <>Founders and co-founders, people about to start something, and operators or mentors who want to help. The community is open; verified founder status is a separate, free review.</>,
    },
    {
      q: "Is it really free?",
      a: <>Yes. Joining is free and so is founder verification. If we ever add a paid plan, it will never be needed for the core community or to get verified.</>,
    },
    {
      q: "How does founder verification work?",
      a: <>You sign in with Google, share your company and role, and a Circle organizer reviews it — no bots, no automatic approvals. <Link href="/#trust">See the steps</Link>.</>,
    },
    {
      q: "What happens to my information?",
      a: <>Google shares your name, email and profile photo with us. We never show your phone or email publicly, and we never sell your data or hand member lists to sponsors. <Link href="/privacy">Read how we handle your data</Link>.</>,
    },
    {
      q: "Do I need a registered company to join?",
      a: <>No. Many members are still testing an idea. The <Link href="/resources/journey">founder journey</Link> shows what founders usually do at each stage, and when you&rsquo;re ready, our <Link href="/resources/tools#company-type">company type finder</Link> and <Link href="/resources/government-support">government support guide</Link> help you choose and register.</>,
    },
    {
      q: "How do I hear about events and programs?",
      a: <>Members hear first. Once you <Link href="/join">join</Link>, organizers share confirmed gatherings, and you can choose separately whether to get email or WhatsApp updates.</>,
    },
    { q: "How do I talk to a real person?", a: reachUs },
  ];

  return (
    <FaqSection
      id="home-faq-heading"
      title={<>Before you <span className="text-red">join.</span></>}
      description="Straight answers to what founders usually ask before joining."
      items={items}
      art={
        <figure className="home-faq-art">
          <Image src="/illustrations/founder-hot-seat.webp" alt="" width={1254} height={1254} sizes="(max-width: 1050px) 280px, 400px" />
        </figure>
      }
    />
  );
}
