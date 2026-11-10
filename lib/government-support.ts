// Plain-language guide to Government of India startup support.
//
// Every link below was opened and confirmed working on GUIDE_LAST_CHECKED.
// Rules, limits and schemes change: re-check each link and the eligibility
// wording against the official pages before updating the date.
// Do not copy official logos or present Founders Circle as affiliated.

import { DPIIT_MAX_AGE_YEARS, DPIIT_MAX_TURNOVER_CRORE } from "./founder-tools.ts";

export const GUIDE_LAST_CHECKED = "9 November 2026";

export interface GuideLink {
  title: string;
  body: string;
  href: string;
  linkLabel: string;
  isPdf?: boolean;
}

/** DPIIT "normal" recognition criteria, as listed on the official recognition page. */
export const DPIIT_ELIGIBILITY = [
  { label: "Company age", text: `Up to ${DPIIT_MAX_AGE_YEARS} years from the date of incorporation.` },
  { label: "Company type", text: "Private limited company, registered partnership firm, LLP or cooperative society." },
  { label: "Annual turnover", text: `Not above ₹${DPIIT_MAX_TURNOVER_CRORE} crore in any financial year since incorporation.` },
  { label: "Original entity", text: "Not formed by splitting up or reconstructing an existing business." },
  { label: "Innovative & scalable", text: "Developing or improving a product, process or service, and/or a scalable business model." },
];

export const DPIIT_LINKS = {
  eligibility: "https://www.startupindia.gov.in/content/sih/en/startup-scheme.html",
  apply: "https://www.startupindia.gov.in/content/sih/en/startupgov/startup_recognition_page.html",
  validate: "https://www.startupindia.gov.in/content/sih/en/startupgov/validate-startup-recognition.html",
  updates: "https://www.startupindia.gov.in/content/sih/en/startupgov/regulatory_updates.html",
};

export const RECOGNITION_BENEFITS: GuideLink[] = [
  {
    title: "Tax benefits",
    body: "Recognised startups can apply for certain income-tax benefits. The official tax playbook explains what's available and how to apply.",
    href: "https://www.startupindia.gov.in/content/dam/startupindia/Tax-Playbook-for-Startup-Ecosystem-May-2026.pdf",
    linkLabel: "Tax playbook (May 2026)",
    isPdf: true,
  },
  {
    title: "Self-certification",
    body: "Recognised startups can self-certify compliance under certain labour and environmental laws, reducing early-stage paperwork.",
    href: "https://www.startupindia.gov.in/content/sih/en/startupgov/self-certification.html",
    linkLabel: "Self-certification",
  },
  {
    title: "Patents and IP",
    body: "Support for patent applications and IP protection, including faster processing for recognised startups.",
    href: "https://www.startupindia.gov.in/content/sih/en/intellectual-property-rights.html",
    linkLabel: "Patents and IPR",
  },
  {
    title: "Selling to government",
    body: "Relaxed public procurement norms can make it easier for recognised startups to bid for government contracts.",
    href: "https://www.startupindia.gov.in/content/sih/en/public_procurement.html",
    linkLabel: "Public procurement",
  },
];

export const FUNDING_SCHEMES: GuideLink[] = [
  {
    title: "Startup India Seed Fund Scheme",
    body: "Early financial help for proof of concept, prototype development, product trials, market entry and commercialisation — usually applied for through incubators.",
    href: "https://seedfund.startupindia.gov.in/",
    linkLabel: "Seed Fund Scheme",
  },
  {
    title: "Fund of Funds for Startups",
    body: "Government money invested in startups indirectly, through SEBI-registered venture funds (AIFs) — not given to startups directly.",
    href: "https://www.startupindia.gov.in/content/dam/startupindia/Startup-India-Fund-of-Funds-2.0-Scheme.pdf",
    linkLabel: "Fund of Funds 2.0 scheme",
    isPdf: true,
  },
  {
    title: "Credit Guarantee Scheme for Startups",
    body: "Guarantee cover that can make it easier for recognised startups to borrow from eligible lenders.",
    href: "https://www.startupindia.gov.in/content/sih/en/credit-guarantee-scheme-for-startups.html",
    linkLabel: "Credit guarantee scheme",
  },
  {
    title: "Every central scheme in one place",
    body: "Startup India keeps a list of startup-focused schemes across ministries, plus a playbook that summarises them.",
    href: "https://www.startupindia.gov.in/content/dam/startupindia/homebanners/Startup-Schemes-Playbook-June-2026.pdf",
    linkLabel: "Schemes playbook (June 2026)",
    isPdf: true,
  },
];

export const NETWORKS: GuideLink[] = [
  {
    title: "MAARG mentorship",
    body: "The government's mentorship portal, matching startups with mentors across sectors, functions and stages.",
    href: "https://maarg.startupindia.gov.in/",
    linkLabel: "MAARG portal",
  },
  {
    title: "BHASKAR",
    body: "The Bharat Startup Knowledge Access Registry — a national platform connecting founders, investors, mentors and policymakers.",
    href: "https://www.startupindia.gov.in/bhaskar",
    linkLabel: "BHASKAR",
  },
];

export const KARNATAKA: GuideLink[] = [
  {
    title: "Startup Karnataka",
    body: "The Government of Karnataka's startup portal — the place to check the state's current startup policy, programmes and incentives.",
    href: "https://www.missionstartupkarnataka.org/",
    linkLabel: "Startup Karnataka",
  },
  {
    title: "Every state's startup policy",
    body: "Startup India's directory of state and UT startup policies. Its Karnataka entry may show an older policy, so confirm on Startup Karnataka.",
    href: "https://www.startupindia.gov.in/content/sih/en/state-startup-policies.html",
    linkLabel: "State startup policies",
  },
];

export const OFFICIAL_BENEFITS_PLAYBOOK =
  "https://www.startupindia.gov.in/content/dam/invest-india/HomePage/Startup-Playbook-Exclusive-Benefits-for-DPIIT-Recognised-Startups-in-India-April-2026.pdf";

/** Every external link on the page, for the link-check test. */
export const ALL_GUIDE_URLS: string[] = [
  ...Object.values(DPIIT_LINKS),
  ...[...RECOGNITION_BENEFITS, ...FUNDING_SCHEMES, ...NETWORKS, ...KARNATAKA].map((l) => l.href),
  OFFICIAL_BENEFITS_PLAYBOOK,
];
