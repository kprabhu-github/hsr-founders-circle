// Shared building blocks for the inner pages, so every page has the same rhythm:
// hero → explanation → how it works → questions → next step.
import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import SectionHeading from "@/components/SectionHeading";

export interface FeatureItem {
  Icon: LucideIcon;
  title: string;
  body: string;
}

export interface StepItem {
  title: string;
  body: string;
}

export interface FaqItem {
  q: string;
  a: ReactNode;
}

interface SectionHeaderProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  id: string;
}

function Header({ eyebrow, title, description, id }: SectionHeaderProps) {
  return (
    <Reveal>
      <SectionHeading eyebrow={eyebrow} description={description}>
        <span id={id}>{title}</span>
      </SectionHeading>
    </Reveal>
  );
}

/** Grid of icon cards. `tone="paper"` gives the section a warm background. */
export function FeatureSection({
  id, eyebrow, title, description, items, tone = "white", columns = 3,
}: SectionHeaderProps & { items: FeatureItem[]; tone?: "white" | "paper"; columns?: 2 | 3 | 4 }) {
  return (
    <section className={`section-pad page-section tone-${tone}`} aria-labelledby={id}>
      <div className="container">
        <Header id={id} eyebrow={eyebrow} title={title} description={description} />
        <div className={`feature-grid cols-${columns}`}>
          {items.map(({ Icon, title: itemTitle, body }, i) => (
            <Reveal key={itemTitle} delay={i * 50}>
              <article className="feature-card">
                <span className="feature-icon"><Icon size={22} aria-hidden="true" /></span>
                <h3>{itemTitle}</h3>
                <p>{body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Numbered "how it works" steps on a dark panel. */
export function StepsSection({ id, eyebrow, title, description, steps }: SectionHeaderProps & { steps: StepItem[] }) {
  return (
    <section className="section-pad page-section tone-white" aria-labelledby={id}>
      <div className="container">
        <Reveal>
          <div className="steps-panel glow-surface">
            <div className="steps-intro">
              <span className="eyebrow">{eyebrow}</span>
              <h2 id={id}>{title}</h2>
              {description && <p>{description}</p>}
            </div>
            <ol className="steps-list">
              {steps.map((step, i) => (
                <li key={step.title}>
                  <span className="steps-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <strong>{step.title}</strong>
                  <span>{step.body}</span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Expandable questions with the heading on the left. */
export function FaqSection({ id, eyebrow = "QUESTIONS", title, description, items, art }: Omit<SectionHeaderProps, "eyebrow"> & { eyebrow?: string; items: FaqItem[]; art?: ReactNode }) {
  return (
    <section className="section-pad home-faq-section" aria-labelledby={id}>
      <div className="container home-faq-grid">
        <div className="home-faq-intro">
          <Header id={id} eyebrow={eyebrow} title={title} description={description} />
          {art}
        </div>
        <div className="faq home-faq">
          {items.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Closing call to action on the dark band. */
export function CtaBand({ eyebrow = "YOUR NEXT STEP", title, body, href, label }: { eyebrow?: string; title: ReactNode; body: string; href: string; label: string }) {
  return (
    <section className="final-cta" aria-label="Next step">
      <div className="container cta-inner">
        <div>
          <span className="eyebrow">{eyebrow}</span>
          <h2>{title}</h2>
          <p>{body}</p>
        </div>
        <Link href={href} className="button button-red">{label} <ArrowUpRight size={18} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

/** Two-column text block: heading left, paragraphs right. For the "story" moments. */
export function StorySection({ id, eyebrow, title, children, tone = "paper" }: Omit<SectionHeaderProps, "description"> & { children: ReactNode; tone?: "white" | "paper" }) {
  return (
    <section className={`section-pad page-section tone-${tone}`} aria-labelledby={id}>
      <div className="container story-split">
        <Reveal>
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h2 id={id} className="story-split-title">{title}</h2>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <div className="story-split-body">{children}</div>
        </Reveal>
      </div>
    </section>
  );
}
