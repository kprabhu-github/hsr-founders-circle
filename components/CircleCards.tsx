import { Briefcase, CircuitBoard, Clock3, Cpu, ShoppingBag, Sparkles, Sprout, type LucideIcon } from "lucide-react";
import Reveal from "@/components/Reveal";
import { STATUS_LABELS, type Circle } from "@/lib/circles";

const ICONS: Record<Circle["icon"], LucideIcon> = { Cpu, ShoppingBag, CircuitBoard, Sprout, Sparkles, Briefcase };

/** Grid of sector Circles. Every card shows its status, so planned Circles never read as running. */
export default function CircleCards({ items, compact = false }: { items: Circle[]; compact?: boolean }) {
  return (
    <div className="circle-grid">
      {items.map((circle, i) => {
        const Icon = ICONS[circle.icon];
        return (
          <Reveal key={circle.slug} delay={i * 50}>
            <article className="circle-card" id={compact ? undefined : circle.slug}>
              <div className="circle-card-top">
                <span className="feature-icon"><Icon size={22} aria-hidden="true" /></span>
                <span className={`get-badge${circle.status === "active" ? " get-badge-live" : ""}`}>
                  <Clock3 size={12} aria-hidden="true" /> {STATUS_LABELS[circle.status]}
                </span>
              </div>
              <h3>{circle.name}</h3>
              <p>{circle.forWho}</p>
              {!compact && (
                <>
                  <span className="circle-card-label">Conversations like</span>
                  <ul>{circle.talksAbout.map((topic) => <li key={topic}>{topic}</li>)}</ul>
                </>
              )}
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}
