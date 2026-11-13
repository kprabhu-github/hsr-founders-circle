import Link from "next/link";
import { ArrowUpRight, BadgeCheck, CalendarDays, Coffee, Compass, GraduationCap, Lightbulb, Rocket, TrendingUp, UsersRound } from "lucide-react";
import EventsPreview from "@/components/EventsPreview";
import EventCalendar from "@/components/events/EventCalendar";
import { CtaBand, FaqSection, FeatureSection, StepsSection } from "@/components/PageSections";
import HouseRules from "@/components/HouseRules";
import JsonLd from "@/components/JsonLd";
import { eventsJsonLd } from "@/lib/ai-readable/json-ld";
import { programs } from "@/lib/content";
import { isPreviewMode } from "@/lib/preview";
import { istNowKey } from "@/lib/events/calendar";
import { loadSiteEvents } from "@/lib/events/load";
import { getViewer } from "@/lib/events/viewer";
import SurrealArt from "@/components/SurrealArt";

export const metadata = { title: "Events" };
// Events come from the database and members-only events depend on who is signed in.
export const dynamic = "force-dynamic";

const FORMAT_ICONS = [Coffee, Lightbulb, UsersRound];

const GATHERING_FLOW = [
  { title: "Arrive and meet", body: "Small groups mean you'll actually talk to people — not just swap cards with whoever is nearest the door." },
  { title: "One focused conversation", body: "Each gathering has a clear purpose: a theme, a founder's real challenge, or simply getting to know each other." },
  { title: "Useful introductions", body: "Organizers help connect people who should meet — founders facing the same problem, or who can help each other." },
  { title: "Follow up afterwards", body: "Members get a short recap of the useful bits, and introductions continue after everyone heads home." },
];

const WHO_YOU_MEET = [
  { Icon: Rocket, title: "Early-stage founders", body: "People figuring out their first customers, first hires and first real decisions." },
  { Icon: TrendingUp, title: "Founders who are scaling", body: "Teams dealing with growth, fundraising, hiring and systems that need to keep up." },
  { Icon: Compass, title: "Builders about to start", body: "Operators and professionals getting ready to make the leap into their own company." },
  { Icon: GraduationCap, title: "Mentors and experts", body: "Experienced builders who come to share what they've learned the hard way." },
];

const INVITE_STEPS = [
  { title: "Join the Circle", body: "Create your free member account with Google." },
  { title: "Get your invite", body: "Gathering dates and sign-up details are shared with members first." },
  { title: "Confirm your place", body: "Spots are limited to keep groups small, so let us know you're coming." },
  { title: "Get the venue details", body: "The exact location is shared with confirmed attendees before the day." },
];

function LoadFailed() {
  return <p className="event-banner is-cancelled" role="status">We couldn&rsquo;t load the latest events just now. Please try again in a few minutes.</p>;
}

function CalendarSubscribe() {
  return (
    <p className="ecal-subscribe">
      <CalendarDays size={15} aria-hidden="true" />
      Follow along in Google Calendar, Apple Calendar or Outlook: <a href="/events.ics" className="inline-link">subscribe to the events calendar</a>.
    </p>
  );
}

function EventsDetails() {
  return (
    <>
      <StepsSection
        id="gathering-heading"
        eyebrow="WHAT TO EXPECT"
        title="What a Circle gathering feels like."
        description="Every format is different, but the rhythm is the same: real conversations, useful people, and something to take home."
        steps={GATHERING_FLOW}
      />
      <FeatureSection
        id="meet-heading"
        eyebrow="WHO YOU'LL MEET"
        title={<>The people <span className="text-red">in the room.</span></>}
        items={WHO_YOU_MEET}
        columns={4}
        tone="paper"
      />
      <FeatureSection
        id="invite-heading"
        eyebrow="HOW INVITES WORK"
        title={<>From member <span className="text-red">to the room.</span></>}
        description="Gatherings are for members, so you always know who you'll be sitting with."
        items={INVITE_STEPS.map((step, i) => ({ Icon: [UsersRound, CalendarDays, BadgeCheck, Compass][i], ...step }))}
        columns={4}
      />
      <HouseRules compact />
      <FaqSection
        id="events-faq-heading"
        title={<>About <span className="text-red">gatherings.</span></>}
        items={[
          { q: "How do I hear about upcoming gatherings?", a: <>Join the Circle — dates and sign-up details are shared with members first. <Link href="/join">Join for free</Link>.</> },
          { q: "How big are gatherings?", a: "Deliberately small. A Circle Breakfast is around 12–20 founders, so everyone can take part in the conversation." },
          { q: "Is there a cost?", a: "Each invite says clearly what's included and whether there's any cost, before you confirm." },
          { q: "Will photos be taken?", a: "Only with the consent of the people in them. You can always ask not to be photographed, or for a photo to be removed later." },
          { q: "Can I host or suggest a gathering?", a: <>Yes, please. Tell an organizer what you have in mind, or <Link href="/partners">get in touch about hosting a venue</Link>.</> },
        ]}
      />
      <CtaBand title={<>Be in the room <span>next time.</span></>} body="Members hear about gatherings first. Joining is free." href="/join" label="Join the Circle" />
    </>
  );
}

export default async function EventsPage() {
  const { events, failed } = await loadSiteEvents(await getViewer());
  if (isPreviewMode) {
    return (
      <>
        <EventsPreview />
        <div className="container">{failed && <LoadFailed />}<EventCalendar events={events} initialNowKey={istNowKey(new Date())} /><CalendarSubscribe /></div>
        <EventsDetails />
      </>
    );
  }

  const formats = programs.filter((p) => p.launch);
  return (
    <div className="page-shell page-shell-full">
      <JsonLd data={eventsJsonLd(events.filter((e) => !e.cancelled))} />
      <div className="container">
        <div className="page-heading has-art">
          <span className="eyebrow">CIRCLE GATHERINGS</span>
          <h1>Good things happen <span>in good company.</span></h1>
          <p>Small, purposeful gatherings where founders meet, solve real problems and help each other move forward.</p>
          <SurrealArt name="gathering" className="heading-art" />
        </div>
        {failed && <LoadFailed />}
        <EventCalendar events={events} initialNowKey={istNowKey(new Date())} />
        <CalendarSubscribe />
        <div className="split-section-heading event-formats-heading">
          <div className="section-heading"><span className="eyebrow">WHAT WE HOST</span><h2>Formats built for <span className="text-red">real conversations.</span></h2></div>
          <Link href="/programs" className="inline-link">All programs <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="program-card-grid event-format-grid">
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
      <EventsDetails />
    </div>
  );
}
