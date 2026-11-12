"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Check, CircleUserRound, LockKeyhole, ShieldCheck, UsersRound } from "lucide-react";
import { withAnswer, type StepAnswers, type StepField, type StepOption, type StepValue } from "@/lib/step-form";
import StepForm from "@/components/step-form/StepForm";

// Design prototype for new-member onboarding and existing-member account claims. It saves nothing.

type Mode = "new" | "existing";

const opts = (labels: string[]): StepOption[] => labels.map((label) => ({ key: label, label }));
const CITIES = opts(["Bengaluru", "Hyderabad", "Mumbai", "Delhi NCR", "Pune", "Chennai", "Other"]);
const ROLES = opts(["Founder / Co-founder", "Aspiring founder", "Mentor", "Investor", "Partner / Professional"]);
const INDUSTRIES = opts(["AI / SaaS / Technology", "E-commerce / D2C", "Fintech", "Healthcare", "Education", "Manufacturing", "Services", "Other"]);
const STAGES = opts(["Idea", "Building an MVP", "Early revenue", "Growth", "Established", "Not applicable"]);
const GOALS = opts(["Networking", "Business referrals", "Mentorship", "Events and workshops", "Partnerships", "All community benefits"]);

const NAME: StepField = { key: "name", type: "text", label: "What's your full name?", placeholder: "Your full name", required: true, max: 120, autoComplete: "name" };
const EMAIL: StepField = { key: "email", type: "email", label: "Your email address", placeholder: "you@company.com", required: true, autoComplete: "email" };
const MOBILE: StepField = { key: "mobile", type: "tel", label: "Mobile / WhatsApp number", placeholder: "+91 98765 43210", required: true, autoComplete: "tel" };
const CITY: StepField = { key: "city", type: "choice", label: "Your primary city", options: CITIES, required: true };
const COMPANY: StepField = { key: "company", type: "text", label: "Startup or organization", placeholder: "Company name", max: 160, autoComplete: "organization" };
const SHARED_END: StepField[] = [
  { key: "goal", type: "choice", label: "What do you most want from the Circle?", options: GOALS, required: true },
  { key: "referral", type: "text", label: "Who invited you?", hint: "Optional: a referral name or code.", placeholder: "Name or code", max: 120 },
  { key: "terms", type: "consent", label: "I have reviewed the privacy and membership information (required in the production application).", required: true },
  { key: "marketingEmail", type: "consent", label: "I opt in to optional email announcements." },
  { key: "marketingWhatsApp", type: "consent", label: "I opt in to optional WhatsApp announcements." },
];

const FIELDS: Record<Mode, StepField[]> = {
  new: [
    { ...NAME, section: "About you" }, EMAIL, MOBILE, CITY,
    { key: "role", type: "choice", label: "Which describes you best?", options: ROLES, required: true, section: "What you do", hint: "Founder verification is separate from any paid subscription." },
    COMPANY,
    { key: "industry", type: "choice", label: "Your industry", options: INDUSTRIES },
    { key: "stage", type: "choice", label: "Your business stage", options: STAGES },
    { ...SHARED_END[0], section: "Make the Circle useful to you" }, ...SHARED_END.slice(1),
  ],
  existing: [
    { ...EMAIL, section: "Welcome back", hint: "We'll check your contact against approved existing records." },
    MOBILE,
    { key: "claim", type: "statement", label: "How your membership is verified", section: "Verify your membership" },
    NAME, CITY, COMPANY,
    { ...SHARED_END[0], section: "Make the Circle useful to you" }, ...SHARED_END.slice(1),
  ],
};

const CLAIM_STEPS = (
  <>
    <div className="claim-steps">
      <div><BadgeCheck aria-hidden="true" />Verify contact ownership</div>
      <div><ShieldCheck aria-hidden="true" />Match an approved member record</div>
      <div><LockKeyhole aria-hidden="true" />Escalate uncertain matches to a human admin</div>
      <div><Check aria-hidden="true" />Activate access after review</div>
    </div>
    <div className="notice-box"><LockKeyhole size={18} aria-hidden="true" /> The production system will send an OTP, check for authorized member records and prevent unsafe duplicate account claims. No real OTP is sent and no historical members are checked here.</div>
  </>
);

const INITIAL: StepAnswers = { city: "Bengaluru" };

export default function JoinForm() {
  const [mode, setMode] = useState<Mode>("new");
  const [answers, setAnswers] = useState<StepAnswers>(INITIAL);
  const [complete, setComplete] = useState(false);

  function choose(next: Mode) {
    setMode(next);
    setAnswers(INITIAL);
  }
  function reset() {
    choose("new");
    setComplete(false);
  }

  if (complete) {
    return (
      <div className="form-success">
        <div className="success-icon"><Check size={34} aria-hidden="true" /></div>
        <h2>Onboarding preview complete.</h2>
        <p>Nothing was submitted. An actual implementation will need secure authentication, consent records, member matching and administrative review.</p>
        <div className="hero-cta">
          <button type="button" className="button button-red" onClick={reset}>Restart the preview <ArrowRight size={15} aria-hidden="true" /></button>
          <Link className="button button-light" href="/member">Explore member portal</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="join-form-wrap">
      <div className="join-intro">
        <span className="eyebrow">FOUNDER CIRCLE MEMBERSHIP</span>
        <h1>A simpler way to <span>belong.</span></h1>
        <p>Choose the path that fits you. New members apply once; existing members claim a historical profile after verification.</p>
      </div>
      <div className="join-mode" role="group" aria-label="Choose how to join">
        <button type="button" className={mode === "new" ? "active" : ""} aria-pressed={mode === "new"} onClick={() => choose("new")}>
          <CircleUserRound size={20} aria-hidden="true" /><span>New member<small>Create a community identity</small></span>
        </button>
        <button type="button" className={mode === "existing" ? "active" : ""} aria-pressed={mode === "existing"} onClick={() => choose("existing")}>
          <UsersRound size={20} aria-hidden="true" /><span>Existing member<small>Claim my Circle profile</small></span>
        </button>
      </div>
      <StepForm
        key={mode} id={`join-${mode}`} fields={FIELDS[mode]} answers={answers}
        onAnswer={(key: string, value: StepValue | undefined) => setAnswers((a) => withAnswer(a, key, value))}
        onComplete={() => setComplete(true)}
        submitLabel="Finish preview" statements={{ claim: CLAIM_STEPS }}
      />
      <p className="disclaimer"><LockKeyhole size={14} aria-hidden="true" /> Demo only. No verification, payment, marketing message or data submission occurs.</p>
    </div>
  );
}
