import type { Metadata } from "next";
import { BookOpenText, ClipboardList, Mic, NotebookPen, PenLine } from "lucide-react";
import Reveal from "@/components/Reveal";
import { ContributeSection, ResourceHero } from "@/components/ResourcePage";
import { CtaBand, FaqSection, FeatureSection, StepsSection, StorySection } from "@/components/PageSections";
import { CategoryNav, PostGrid, categoryCounts } from "@/components/blog/BlogParts";
import { SITE_POSTS } from "@/lib/blog/site";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Founder Blogs",
  description: "First-hand stories, field notes and practical playbooks written by founders in the Circle — specific, honest and credited.",
};

const PATH = "/resources/blogs";

const WRITING_WE_WANT = [
  { Icon: NotebookPen, title: "Field notes", body: "What happened when you tried something real — the messy version, not the polished one." },
  { Icon: ClipboardList, title: "Playbooks", body: "A process you actually use, laid out so another founder can copy it on Monday." },
  { Icon: Mic, title: "Conversations", body: "Interviews with founders and operators about one specific decision." },
  { Icon: BookOpenText, title: "Lessons", body: "The mistake, what it cost, and what you'd do differently next time." },
];

const STORY_IDEAS = [
  { tag: "Field notes", title: "Finding our first ten paying customers", body: "What worked, what didn't, and what changed after the first real conversations." },
  { tag: "Playbook", title: "A hiring process a five-person team can run", body: "Roles, interviews, ownership and reference checks — without an HR team." },
  { tag: "Lesson", title: "What makes a founder roundtable actually useful", body: "How a small group turns an open problem into a clear next step." },
];

const HOW_IT_WORKS = [
  { title: "Send a pitch", body: "A working title and a few lines on the challenge, the decision and the outcome." },
  { title: "Talk with an editor", body: "An editor gets in touch to shape the angle — usually narrower and more useful than you'd expect." },
  { title: "Write it together", body: "You write it in your own voice. We help with structure and clarity, never with made-up quotes." },
  { title: "Published with your name", body: "It goes live credited to you, once you've approved the final version." },
];

export default function BlogsPage() {
  return (
    <div className="page-shell page-shell-full">
      <ResourceHero
        art="writing"
        current={PATH}
        eyebrow="RESOURCES · FOUNDER BLOGS"
        title={<>Ideas tested <span>in the real world.</span></>}
        intro="Stories and playbooks from founders who've actually done the thing — specific enough that you can use them tomorrow."
        ctaLabel="Pitch a story"
      />

      <section id="stories" className="page-section tone-white blog-latest" aria-labelledby="stories-heading">
        <div className="container">
          <div className="blog-latest-head">
            <span className="eyebrow">LATEST STORIES</span>
            <h2 id="stories-heading">Read by <span className="text-red">category.</span></h2>
          </div>
          <CategoryNav current={null} counts={categoryCounts(SITE_POSTS)} />
          {SITE_POSTS.length > 0
            ? <PostGrid posts={SITE_POSTS} />
            : <p className="blog-none">No stories are published yet. The first ones appear here once their authors approve them.</p>}
        </div>
      </section>

      <FeatureSection id="writing-heading" eyebrow="WHAT WE PUBLISH" title={<>Writing that <span className="text-red">earns its place.</span></>} items={WRITING_WE_WANT} columns={4} tone="paper" />

      <section className="section-pad page-section tone-white" aria-labelledby="ideas-heading">
        <div className="container">
          <Reveal>
            <div className="section-heading">
              <span className="eyebrow">STORIES WE&rsquo;D LOVE TO PUBLISH</span>
              <h2 id="ideas-heading">Could one of these <span className="text-red">be yours?</span></h2>
              <p>These are open ideas, not articles that exist yet. If you&rsquo;ve lived one of them, we&rsquo;d like to hear from you.</p>
            </div>
          </Reveal>
          <div className="idea-list">
            {STORY_IDEAS.map((idea, i) => (
              <Reveal key={idea.title} delay={i * 60}>
                <a href="#contribute" className="idea-row">
                  <span className="idea-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <span className="idea-copy">
                    <span className="get-badge">{idea.tag} · open idea</span>
                    <strong>{idea.title}</strong>
                    <span>{idea.body}</span>
                  </span>
                  <span className="idea-cta"><PenLine size={16} aria-hidden="true" /> Pitch this</span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <StorySection id="standard-heading" eyebrow="OUR EDITORIAL STANDARD" title={<>The strongest story is <span className="text-red">a specific one.</span></>}>
        <p>We prioritise lived experience, a named author, real examples and something the reader can act on.</p>
        <p>We skip generic &ldquo;10 tips&rdquo; lists, invented quotes and thin AI-written articles. If a piece wouldn&rsquo;t help a founder you respect, it doesn&rsquo;t go up.</p>
      </StorySection>

      <StepsSection id="blog-how-heading" eyebrow="HOW IT WORKS" title="From a pitch to your published story." steps={HOW_IT_WORKS} />

      <ContributeSection
        kind="blog"
        path={PATH}
        eyebrow="CONTRIBUTE"
        title="Have a story with a real lesson?"
        intro="Share the challenge, the decision and the outcome. An editor will help shape it — you don't need to have written anything before."
      />

      <FaqSection
        id="blogs-faq-heading"
        title={<>About <span className="text-red">writing for the Circle.</span></>}
        items={[
          { q: "Do I need to be a good writer?", a: "No. You need a real experience worth sharing. Editors help with structure and clarity; the voice stays yours." },
          { q: "Will my name be on it?", a: "Yes. Every piece is credited to its author, and nothing is published until you've approved the final version." },
          { q: "Can I write about my own product?", a: "You can mention it where it's genuinely part of the story. Pieces that read as adverts aren't published." },
          { q: "How long does it take?", a: "It depends on the piece. Your editor will agree a realistic timeline with you before you start writing." },
        ]}
      />

      <CtaBand title={<>Your lesson could save <span>someone months.</span></>} body="Pitch a story — it takes a few minutes." href="#contribute" label="Pitch a story" />
    </div>
  );
}
