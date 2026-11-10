import Reveal from "@/components/Reveal";
import TangleRings from "@/components/ui/TangleRings";

// The Circle's house rules. Each one restates a commitment the site already makes
// elsewhere (Events, Gallery, Founders, Membership, Mentorship pages).
// NEEDS LEADERSHIP SIGN-OFF before launch: these are public promises.
export const HOUSE_RULES = [
  { rule: "Nobody pitches.", detail: "Gatherings are for honest conversations — not selling to investors, customers or each other." },
  { rule: "Help first, ask second.", detail: "Come ready to share what you've learned, not only to take." },
  { rule: "Contact details stay private.", detail: "Phone numbers and emails are shared only when both founders say yes to an introduction." },
  { rule: "What's said in the room stays in the room.", detail: "Some gatherings are off the record. Respect it, every time." },
  { rule: "Photos need a yes.", detail: "Nobody is photographed or posted without agreeing — and anything can come down on request." },
  { rule: "Verification can't be bought.", detail: "It's free and reviewed by real people. No plan or payment changes that." },
];

// Ribbon copy for the rotating rings: the rules in founder shorthand, plus the
// community tagline. Decorative only (aria-hidden); the list above is the real content.
export const RING_LINES = [
  "NO PITCH DECKS — JUST HONEST FOUNDER TALK",
  "HELP FIRST · ASK SECOND",
  "SHARE WHAT BROKE, NOT JUST WHAT SHIPPED",
  "INTROS ONLY WHEN BOTH FOUNDERS SAY YES",
  "OFF THE RECORD MEANS OFF THE RECORD",
  "GOOD FOUNDERS. BETTER TOGETHER.",
  "NO PHOTO WITHOUT A YES",
  "VERIFICATION IS EARNED, NEVER BOUGHT",
  "BUILT IN BENGALURU · FOR FOUNDERS ACROSS INDIA",
  "OFFER THE LESSON BEFORE YOU ASK FOR THE INTRO",
  "FOUNDERS CIRCLE",
];

/** "House rules" band: short, blunt rules that show how the Circle actually behaves. */
export default function HouseRules({ compact = false, rings = true }: { compact?: boolean; rings?: boolean }) {
  return (
    <section className={`house-rules${compact ? " is-compact" : ""}`} aria-labelledby="house-rules-heading">
      <div className="container">
        <Reveal>
          <div className="house-rules-intro">
            <span className="eyebrow">THE HOUSE RULES</span>
            <h2 id="house-rules-heading">Six rules that keep the Circle <span>worth showing up for.</span></h2>
            <p>Every gathering runs on the same promises — for members, guests, speakers and organizers alike.</p>
          </div>
        </Reveal>
        <ol className="house-rules-grid">
          {HOUSE_RULES.map(({ rule, detail }, i) => (
            <li key={rule}>
              <Reveal delay={i * 60} className="house-rule">
                <span className="house-rule-number" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <strong>{rule}</strong>
                <span className="house-rule-detail">{detail}</span>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
      {rings && <TangleRings lines={RING_LINES} maxHeight={compact ? 300 : 420} className="house-rules-rings" />}
    </section>
  );
}
