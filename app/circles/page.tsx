import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays, Handshake, MessageSquare, UsersRound } from "lucide-react";
import CircleCards from "@/components/CircleCards";
import { CtaBand, FaqSection, FeatureSection, StepsSection } from "@/components/PageSections";
import { circles } from "@/lib/circles";
import Illustration from "@/components/Illustration";

export const metadata: Metadata = {
  title: "Founder Circles",
  description: "Small sector peer groups inside Founders Circle: SaaS & AI, D2C, deeptech, bootstrapped, women founders and services. Planned with members.",
};

const WHY = [
  { Icon: MessageSquare, title: "Conversations that go deeper", body: "A D2C founder's inventory problem means little to a SaaS founder. In a Circle, everyone has dealt with something similar." },
  { Icon: UsersRound, title: "Small enough to know everyone", body: "Each Circle stays small, so people remember your name and your company and what you're stuck on." },
  { Icon: Handshake, title: "Introductions that fit", body: "Organizers can introduce you to the founder, vendor or operator who has solved your exact sector problem." },
  { Icon: CalendarDays, title: "A rhythm, not a one-off", body: "Circles meet regularly, so a conversation in one month carries on into the next." },
];

const HOW = [
  { title: "Join Founders Circle", body: "Circles are part of the free community. Create your member account first." },
  { title: "Tell us your sector", body: "Your profile says what you're building, so we know where demand is." },
  { title: "Circles open when there's a host", body: "Each Circle launches once a member founder agrees to host and enough people are interested." },
  { title: "Meet, share, follow up", body: "Regular small-group sessions, plus introductions between meetings when they're useful." },
];

export default function CirclesPage() {
  return (
    <div className="page-shell page-shell-full">
      <div className="container">
        <div className="page-heading has-art">
          <span className="eyebrow">FOUNDER CIRCLES</span>
          <h1>Your sector. <span>Your people.</span></h1>
          <p>Circles are small peer groups for founders building in the same space. They&rsquo;re planned with members, and each opens once it has a host. Until then, every Circle below is marked as planned.</p>
          <Illustration name="circle" className="heading-art" />
        </div>
        <CircleCards items={circles} />
        <div className="notice-box">Circle names, hosts and launch order are still being decided with Founders Circle leadership and members. Don&rsquo;t see your sector? <Link href="/join">Join</Link> and tell an organizer.</div>
      </div>

      <FeatureSection
        id="why-circles-heading"
        eyebrow="WHY CIRCLES"
        title={<>The big community, <span className="text-red">made smaller.</span></>}
        description="The whole community is where you meet people. A Circle is where you keep meeting the same ones."
        items={WHY}
        columns={4}
        tone="paper"
      />

      <StepsSection
        id="how-circles-heading"
        eyebrow="HOW A CIRCLE STARTS"
        title="From interest to a first meeting."
        description="We'd rather open one good Circle than six empty ones."
        steps={HOW}
      />

      <FaqSection
        id="circles-faq-heading"
        title={<>About <span className="text-red">Circles.</span></>}
        items={[
          { q: "Do Circles cost anything?", a: "No. Circles are part of the free community, and no Circle will need a paid plan." },
          { q: "Can I join more than one?", a: "Yes, if your work genuinely spans sectors. We'll ask you to pick a main one so each group stays focused." },
          { q: "Who runs a Circle?", a: "A member founder hosts each one, supported by Circle organizers. Hosts are chosen for being generous with what they know, not for being the biggest name." },
          { q: "Can I start a Circle for my sector?", a: <>Yes, that&rsquo;s how most will begin. <Link href="/join">Join the community</Link> and tell an organizer you&rsquo;d like to host.</> },
        ]}
      />

      <CtaBand title={<>Help start <span>your Circle.</span></>} body="Join for free, add your sector, and you'll hear first when your Circle opens." href="/join" label="Join the Circle" />
    </div>
  );
}
