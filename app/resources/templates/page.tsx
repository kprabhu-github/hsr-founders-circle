import type { Metadata } from "next";
import Link from "next/link";
import { Info } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import Reveal from "@/components/Reveal";
import { ResourceHero } from "@/components/ResourcePage";
import { CtaBand, FaqSection } from "@/components/PageSections";
import { templates } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Founder Templates",
  description: "Free, copy-and-adapt templates for founders: investor updates, pitch deck outline, customer interviews, co-founder checklist, hiring scorecard and accelerator prep.",
};

export default function TemplatesPage() {
  return (
    <div className="page-shell page-shell-full">
      <ResourceHero
        art="documents"
        current="/resources/templates"
        eyebrow="FOUNDER TEMPLATES"
        title={<>Start from a draft, <span>not a blank page.</span></>}
        intro="Short, plain-text templates for the documents founders write again and again. Copy one, adapt it to your company, and get back to building."
      />
      <div className="container">
        <nav className="tool-jump" aria-label="Jump to a template">
          {templates.map((t) => <a key={t.slug} href={`#${t.slug}`}>{t.title}</a>)}
        </nav>
        <div className="template-list">
          {templates.map((t, i) => (
            <div key={t.slug} id={t.slug}>
              <Reveal delay={i * 30}>
                <article className="template-card" aria-labelledby={`${t.slug}-title`}>
                  <div className="template-card-head">
                    <span className="template-number">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <h2 id={`${t.slug}-title`}>{t.title}</h2>
                      <p>{t.useWhen}</p>
                    </div>
                    <CopyButton text={t.body} label="Copy template" />
                  </div>
                  <pre className="template-body" tabIndex={0} aria-label={`${t.title} template text`}>{t.body}</pre>
                  {t.note && <p className="template-note"><Info size={15} aria-hidden="true" />{t.note}</p>}
                </article>
              </Reveal>
            </div>
          ))}
        </div>
      </div>

      <FaqSection
        id="templates-faq-heading"
        title={<>About <span className="text-red">templates.</span></>}
        items={[
          { q: "Can I use these for my company?", a: "Yes, freely. Copy, change and share them. They're starting points, not finished documents." },
          { q: "Are they legal documents?", a: "No. The co-founder checklist in particular is for starting the conversation. Have a lawyer draft anything you'll sign." },
          { q: "Can I contribute a template?", a: <>Please. <Link href="/resources/blogs">Pitch it as a founder piece</Link> and tell us what it&rsquo;s for.</> },
        ]}
      />

      <CtaBand title={<>Better with <span>feedback.</span></>} body="Join the Circle to get a founder's eyes on your deck, update or plan." href="/join" label="Join the Circle" />
    </div>
  );
}
