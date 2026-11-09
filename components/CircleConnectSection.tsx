import Link from "next/link";
import { ArrowUpRight, LineChart, MessagesSquare, Route } from "lucide-react";
import Reveal from "@/components/Reveal";

const STEPS = [
  { Icon: MessagesSquare, title: "Tell us what you need", body: "Who you sell to, and what's in the way." },
  { Icon: Route, title: "Get relevant help", body: "Practical guidance, and opt-in introductions when someone has agreed to help." },
  { Icon: LineChart, title: "Follow up and learn", body: "Log how it went, so the next conversation is better." },
];

/** Homepage: Circle Connect, the customer-acquisition program. Dark charcoal band, red accents. */
export default function CircleConnectSection() {
  return (
    <section className="cc-home section-pad" aria-labelledby="cc-home-heading">
      <div className="container cc-home-grid">
        <Reveal>
          <div className="cc-home-copy">
            <span className="eyebrow">CIRCLE CONNECT</span>
            <h2 id="cc-home-heading">Finding customers? <span>Start with the right conversations.</span></h2>
            <p>Share whom you want to reach. Get practical guidance, relevant connections and a better next step.</p>
            <div className="hero-cta">
              <Link href="/member/customer-growth" className="button button-red">Find customer connections <ArrowUpRight size={16} aria-hidden="true" /></Link>
              <Link href="/programs/circle-connect" className="button cc-home-secondary">Explore the program</Link>
            </div>
            <small>Pilot for members. Introductions only happen when the other person says yes.</small>
          </div>
        </Reveal>
        <ol className="cc-home-steps">
          {STEPS.map(({ Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 80}>
              <li>
                <span className="cc-home-num" aria-hidden="true">0{i + 1}</span>
                <Icon size={22} aria-hidden="true" />
                <div><strong>{title}</strong><span>{body}</span></div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
