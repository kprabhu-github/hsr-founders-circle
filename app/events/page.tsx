import Link from "next/link";
import { ArrowUpRight, CalendarDays, Coffee, Lightbulb, UsersRound } from "lucide-react";
import EventsPreview from "@/components/EventsPreview";
import EmptyState from "@/components/EmptyState";
import { programs } from "@/lib/content";
import { isPreviewMode } from "@/lib/preview";

export const metadata = { title: "Events" };

const FORMAT_ICONS = [Coffee, Lightbulb, UsersRound];

export default function EventsPage() {
  if (isPreviewMode) return <EventsPreview />;

  const formats = programs.filter((p) => p.launch);
  return (
    <div className="page-shell">
      <div className="container">
        <div className="page-heading">
          <span className="eyebrow">CIRCLE GATHERINGS</span>
          <h1>Good things happen <span>in good company.</span></h1>
          <p>Small, purposeful gatherings where founders meet, solve real problems and help each other move forward.</p>
        </div>
        <EmptyState
          Icon={CalendarDays}
          title="The next gathering will be announced soon."
          body="Dates, venues and sign-up details are shared with members first. Join the Circle so you don't miss it."
          actionHref="/join"
          actionLabel="Join the Circle"
        />
        <div className="split-section-heading event-formats-heading">
          <div className="section-heading"><span className="eyebrow">WHAT WE HOST</span><h2>Formats built for <span className="text-red">real conversations.</span></h2></div>
          <Link href="/programs" className="inline-link">All programs <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="program-card-grid">
          {formats.map((p, i) => {
            const Icon = FORMAT_ICONS[i] ?? UsersRound;
            return (
              <Link href="/programs" className="program-card" key={p.slug}>
                <div className="program-card-top"><span>{p.category}</span><ArrowUpRight size={18} aria-hidden="true" /></div>
                <div className="program-icon"><Icon size={27} aria-hidden="true" /></div>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                <small>{p.publicFormat}</small>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
