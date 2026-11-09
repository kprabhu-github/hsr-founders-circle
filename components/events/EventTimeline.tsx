import Image from "next/image";
import { ArrowUpRight, Clock, MapPin, UsersRound } from "lucide-react";
import { formatDay, formatTime, type DayGroup } from "@/lib/events/calendar";
import { EVENT_CATEGORIES, type CircleEvent } from "@/lib/events/types";

function EventAction({ event, isPast }: { event: CircleEvent; isPast: boolean }) {
  if (isPast) return null;
  if (event.rsvpUrl) {
    return (
      <a className="button button-red ecal-rsvp" href={event.rsvpUrl} target="_blank" rel="noopener noreferrer">
        Register <ArrowUpRight size={15} aria-hidden="true" /><span className="sr-only"> for {event.title} (opens in a new tab)</span>
      </a>
    );
  }
  return <span className="ecal-closed">Registration opens soon</span>;
}

function EventCard({ event, isPast }: { event: CircleEvent; isPast: boolean }) {
  const time = event.end ? `${formatTime(event.start)} – ${formatTime(event.end)}` : formatTime(event.start);
  return (
    <article className="ecal-card">
      <div className="ecal-card-body">
        <p className="ecal-time"><Clock size={14} aria-hidden="true" />{time}{event.status === "sample" && <span className="ecal-sample">Sample</span>}</p>
        <h3>{event.title}</h3>
        <p className="ecal-meta"><UsersRound size={14} aria-hidden="true" />By {event.hosts.join(", ") || "Circle organisers"}</p>
        <p className="ecal-meta"><MapPin size={14} aria-hidden="true" />{event.venue ? `${event.venue}, ${event.area}` : `${event.area} · venue shared with confirmed attendees`}</p>
        <p className="ecal-summary">{event.summary}</p>
        <div className="ecal-card-foot">
          <span className="ecal-tag">{EVENT_CATEGORIES[event.category]}</span>
          <EventAction event={event} isPast={isPast} />
        </div>
      </div>
      {event.image && (
        <Image className="ecal-thumb" src={event.image} alt="" width={240} height={240} sizes="(max-width: 700px) 84px, 120px" />
      )}
    </article>
  );
}

/** Events grouped under a date rail, as on an events calendar. */
export default function EventTimeline({ groups, isPast }: { groups: DayGroup[]; isPast: boolean }) {
  return (
    <ol className="ecal-timeline">
      {groups.map(({ date, events }) => {
        const { day, weekday } = formatDay(date);
        return (
          <li key={date} className="ecal-daygroup">
            <h3 className="ecal-date"><time dateTime={date}>{day}</time><span>{weekday}</span></h3>
            <div className="ecal-day-events">
              {events.map((e) => <EventCard key={e.slug} event={e} isPast={isPast} />)}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
