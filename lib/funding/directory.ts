// Funding directory data. Every entry was opened on the funder's own official page
// (`sourceUrl`) on its `lastChecked` date and states only what that page says.
// Never copy entries from other directories. Re-run `npm run check:guide-links`
// and re-confirm facts before updating dates.
import type { Funder } from "./types.ts";

export const DIRECTORY_LAST_CHECKED = "2026-11-09";

export const FUNDERS: Funder[] = [
  {
    "slug": "antler-india",
    "name": "Antler India",
    "type": "vc",
    "summary": "Day-zero investor that backs pre-product and pre-revenue teams, currently prioritising AI-first startups, through a Bengaluru residency or by direct approach.",
    "offers": "equity",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "AI"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 40000000,
      "text": "Standard deal up to about INR 4 crore for 11% equity (site also quotes ~$425K–$470K)"
    },
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://www.antler.co/apply",
    "websiteUrl": "https://www.antler.co/location/india",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Next AI Residency (3 weeks, in person in Bengaluru) is listed as 'to be announced'; founders can also approach Antler directly at any time.",
    "sourceUrl": "https://www.antler.co/location/india",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "accel-atoms",
    "name": "Accel Atoms",
    "type": "accelerator",
    "summary": "Accel's pre-seed programme for Indian and Indian-origin founders, combining early capital with Accel's network and scaling support.",
    "offers": null,
    "stages": [
      "pre-seed"
    ],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://apply.accel-atoms.com/",
    "websiteUrl": "https://atoms.accel.com/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "The apply page says applications for the 2026 AI cohort have closed. Check their site for the next cohort.",
    "sourceUrl": "https://atoms.accel.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "surge-by-peak-xv",
    "name": "Surge by Peak XV",
    "type": "vc",
    "summary": "Peak XV's seed programme for very early founders, pairing seed capital with an operator team that helps on hiring, product, go-to-market and global expansion.",
    "offers": "equity",
    "stages": [
      "pre-seed",
      "seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "$500K to $5M seed capital"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://surge.peakxv.com/apply",
    "websiteUrl": "https://surge.peakxv.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://surge.peakxv.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "3one4-capital",
    "name": "3one4 Capital",
    "type": "vc",
    "summary": "Early-stage venture fund backing Indian tech companies across SaaS, consumer internet, fintech, digital health and SMB digitisation, with an open pitch form.",
    "offers": "equity",
    "stages": [
      "seed"
    ],
    "sectors": [
      "SaaS",
      "Consumer internet",
      "Fintech",
      "Health",
      "Enterprise & SMB digitisation"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://3one4capital.typeform.com/to/fsVovi?origin=website",
    "websiteUrl": "https://www.3one4capital.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://www.3one4capital.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "kalaari-capital",
    "name": "Kalaari Capital",
    "type": "vc",
    "summary": "Technology investor writing first cheques from pre-seed to Series A in consumer tech, deep tech and enterprise AI, with an online funding application.",
    "offers": "equity",
    "stages": [
      "pre-seed",
      "seed",
      "series-a"
    ],
    "sectors": [
      "Consumer",
      "Deep tech",
      "Enterprise AI"
    ],
    "cheque": {
      "minInr": 40000000,
      "maxInr": 400000000,
      "text": "Average first cheque INR 4 crore to 40 crore"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://www.kalaari.com/seek-funding-form",
    "websiteUrl": "https://kalaari.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://kalaari.com/seek-funding",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "titan-capital",
    "name": "Titan Capital",
    "type": "vc",
    "summary": "Gurugram-based early-stage investor with an online 'Get Investment' form that it says it reads in full.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Gurugram",
    "applyUrl": "https://titancapital.vc/getinvestment",
    "websiteUrl": "https://titancapital.vc/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://titancapital.vc/getinvestment",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "chiratae-sonic",
    "name": "Chiratae Sonic",
    "type": "vc",
    "summary": "Chiratae Ventures' fast-track seed initiative for deep-tech startups, promising a first response within 48 hours and running in small batches.",
    "offers": "equity",
    "stages": [
      "seed"
    ],
    "sectors": [
      "Climate",
      "AI",
      "Quantum",
      "Biotech/Medtech",
      "Robotics & advanced manufacturing",
      "Space tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to $2M seed investment"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://chiratae.typeform.com/sonic",
    "websiteUrl": "https://chiratae.com/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Winter 2025 batch applications closed on 16 Feb 2026 (8–10 startups per batch); no newer window shown.",
    "sourceUrl": "https://chiratae.com/chiratae-sonic/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "speciale-invest",
    "name": "Speciale Invest",
    "type": "vc",
    "summary": "Deep-tech VC investing at pre-seed and seed in hardware and software frontier technologies such as energy, space, synthetic biology, advanced manufacturing and AI.",
    "offers": "equity",
    "stages": [
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Deep tech",
      "Climate",
      "Space tech",
      "Synthetic biology",
      "Advanced manufacturing",
      "AI"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Sweet spot around $1M"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://form.typeform.com/to/yYgnIq1Z?typeform-source=www.specialeinvest.com",
    "websiteUrl": "https://www.specialeinvest.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://www.specialeinvest.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "indian-angel-network",
    "name": "Indian Angel Network (IAN Group)",
    "type": "angel",
    "summary": "Long-running Indian angel network and fund platform backing technology companies solving real-world problems, with a business-plan submission route for founders.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://iangroup.vc/submit-plan/",
    "websiteUrl": "https://iangroup.vc/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://iangroup.vc/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "the-chennai-angels",
    "name": "The Chennai Angels",
    "type": "angel",
    "summary": "Angel investor group backing early-revenue startups with scalable ideas, using a staged screening, pitch and due-diligence process that typically takes four to six months.",
    "offers": "equity",
    "stages": [
      "seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": 5000000,
      "maxInr": 30000000,
      "text": "On average Rs 50 lakh to Rs 3 crore; larger rounds may be syndicated"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://survey.zohopublic.in/zs/HpCkjC",
    "websiteUrl": "https://thechennaiangels.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://thechennaiangels.com/funding/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "venture-catalysts",
    "name": "Venture Catalysts",
    "type": "angel",
    "summary": "Investment platform supporting founders from pre-seed to Series B across tech, consumer, fintech, health and climate, with an online fundraising form.",
    "offers": "equity",
    "stages": [
      "idea",
      "pre-seed",
      "seed",
      "series-a",
      "growth"
    ],
    "sectors": [
      "Technology",
      "Consumer",
      "Fintech",
      "Health",
      "Climate"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.venturecatalysts.in/Form",
    "websiteUrl": "https://www.venturecatalysts.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://www.venturecatalysts.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "lvx-letsventure",
    "name": "LVX (LetsVenture)",
    "type": "angel",
    "summary": "Bengaluru-based online fundraising platform (LetsVenture products) where founders complete an automated assessment and then apply to raise from its angel and investor community; it also offers venture debt.",
    "offers": "mixed",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://app.lvxventures.com/intro/startup",
    "websiteUrl": "https://lvxventures.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "LV Elite Studio runs as a separate 6-week cohort programme.",
    "sourceUrl": "https://lvxventures.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ah-ventures",
    "name": "ah! Ventures",
    "type": "angel",
    "summary": "Startup investment platform that showcases curated startups to its investor community through tracks for very early companies (First Gear), angel rounds and larger 'High Tables' raises.",
    "offers": "equity",
    "stages": [
      "pre-seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Angel track: raise up to USD 1M; High Tables: USD 1–10M"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://www.ahventures.in/get-funded",
    "websiteUrl": "https://www.ahventures.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "High Tables showcases are held in Mumbai, Bengaluru or Delhi, or by video.",
    "sourceUrl": "https://www.ahventures.in/get-funded",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nsrcel-launchpad",
    "name": "NSRCEL Launchpad (IIM Bangalore)",
    "type": "incubator",
    "summary": "Free five-month pre-incubation programme from IIM Bangalore's incubator for idea-to-MVP founders, mostly online with two Bengaluru bootcamps; NSRCEL also runs many sector and growth-stage programmes.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 500000,
      "text": "Top 2 incubatees receive grants of up to Rs 5 lakh"
    },
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://nsrcel.accubate.app/ext/form/23263/1/apply",
    "websiteUrl": "https://www.nsrcel.org/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Current Launchpad cohort is closed; an interest form collects founders for the next cohort. Other NSRCEL programmes (e.g. Women Startup Program, Circular Bharat Accelerator) were marked open on the homepage.",
    "sourceUrl": "https://nsrcel.org/launchpad/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iima-ventures",
    "name": "IIMA Ventures (formerly IIMA-CIIE / CIIE.CO)",
    "type": "incubator",
    "summary": "IIM Ahmedabad's incubator and accelerator, running thematic programmes in deep tech, digitalisation and climate tech plus fund-incubation and a venture studio.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Deep tech",
      "Digitalisation",
      "Climate"
    ],
    "cheque": null,
    "location": "india",
    "city": "Ahmedabad",
    "applyUrl": "https://go.iimaventures.com/WebsiteForm",
    "websiteUrl": "https://iimaventures.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Runs multiple themed programmes at once (e.g. Kotak BizLabs Season 3, Bharat ClimateTech Initiative, Aerospace & Defence Acceleration Fund); check each programme page for windows.",
    "sourceUrl": "https://iimaventures.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "kotak-bizlabs-t-hub",
    "name": "Kotak BizLabs Season 3 at T-Hub",
    "type": "accelerator",
    "summary": "Equity-free, no-fee 6–8 month programme at T-Hub for DPIIT-registered, revenue-earning startups, with grants for selected high-growth companies.",
    "offers": "grant",
    "stages": [
      "seed"
    ],
    "sectors": [
      "Agritech",
      "Climate",
      "Deep tech",
      "Fintech",
      "Health",
      "Edtech",
      "Mobility",
      "Supply chain & logistics"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 3000000,
      "text": "Grants up to Rs 30 lakh for select startups"
    },
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://kotakbizlabs.accubate.app/ext/form/24005/1/apply",
    "websiteUrl": "https://www.t-hub.co/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Season 3 application deadline was 6 Oct 2026 (now passed).",
    "sourceUrl": "https://www.t-hub.co/kotak-bizlabs-s3",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "google-for-startups-accelerator",
    "name": "Google for Startups Accelerator: India",
    "type": "accelerator",
    "summary": "Equity-free, three-month hybrid accelerator for funded, AI-first startups headquartered in India, offering Google mentorship and technical support rather than capital.",
    "offers": null,
    "stages": [
      "seed",
      "series-a"
    ],
    "sectors": [
      "AI"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://rsvp.withgoogle.com/events/google-for-startups-accelerator-updates",
    "websiteUrl": "https://startup.google.com/programs/accelerator/india/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "2026 cohort applications closed on 19 Apr 2026; the programme ran June–September 2026. A register-interest link is offered for future cohorts.",
    "sourceUrl": "https://startup.google.com/programs/accelerator/india/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "y-combinator",
    "name": "Y Combinator",
    "type": "accelerator",
    "summary": "San Francisco accelerator that invests in startups on acceptance and runs an in-person batch programme; Indian founders apply through the same global application.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "$500K standard deal: $125K post-money SAFE for 7% plus $375K uncapped MFN SAFE"
    },
    "location": "global",
    "city": "San Francisco",
    "applyUrl": "https://apply.ycombinator.com/home",
    "websiteUrl": "https://www.ycombinator.com/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Winter 2027 batch runs Jan–Mar in San Francisco; the on-time deadline (2 Nov, 8pm PT) has passed but late applications are still considered.",
    "sourceUrl": "https://www.ycombinator.com/apply",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-india-seed-fund",
    "name": "Startup India Seed Fund Scheme (SISFS)",
    "type": "government",
    "summary": "DPIIT scheme that channels grant and debt/convertible seed support to young DPIIT-recognised startups through approved incubators, for proof of concept through market entry.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://seedfund.startupindia.gov.in/",
    "websiteUrl": "https://seedfund.startupindia.gov.in/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Final extended last date for startup applications was 31 May 2026; incubators were to finish selection by 30 June 2026.",
    "sourceUrl": "https://seedfund.startupindia.gov.in/about",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "karnataka-elevate-nxt-2026",
    "name": "Karnataka ELEVATE NxT 2026",
    "type": "government",
    "summary": "Karnataka government grant-in-aid track for deep-tech startups from anywhere in India, with milestone-based funding and mentorship; winners from other states must move their registered office to Karnataka.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Deep tech",
      "Quantum",
      "Climate",
      "Generative AI",
      "Cybersecurity",
      "Fintech",
      "Space tech",
      "Defence",
      "Agritech",
      "Health",
      "Semiconductors",
      "Robotics"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Up to Rs 1 crore grant-in-aid"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://elevate.startupkarnataka.in/",
    "websiteUrl": "https://eitbt.karnataka.gov.in/startup/public/",
    "applications": "cohort",
    "deadline": "2026-11-13",
    "cohortNote": "Applications open 13 Oct 2026 and close 13 Nov 2026 at 5:00 PM.",
    "sourceUrl": "https://eitbt.karnataka.gov.in/startup/public/163/elevate-nxt-2026-and-elevate-minorities-2026/en",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "karnataka-elevate-minorities-2026",
    "name": "Karnataka ELEVATE Minorities 2026",
    "type": "government",
    "summary": "One-time Karnataka government grant for minority-led startups incorporated in Karnataka, to take ideas to proof of concept and scale, plus subsidised incubation at government-supported centres.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "One-time grant-in-aid up to Rs 50 lakh"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://elevate.startupkarnataka.in/",
    "websiteUrl": "https://eitbt.karnataka.gov.in/startup/public/",
    "applications": "cohort",
    "deadline": "2026-11-13",
    "cohortNote": "Applications open 13 Oct 2026 and close 13 Nov 2026 at 5:00 PM.",
    "sourceUrl": "https://eitbt.karnataka.gov.in/startup/public/163/elevate-nxt-2026-and-elevate-minorities-2026/en",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "microsoft-for-startups",
    "name": "Microsoft for Startups",
    "type": "corporate",
    "summary": "Microsoft's startup programme giving Azure credits, AI tooling, technical guidance and go-to-market help; support only, no equity.",
    "offers": "credits",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Software",
      "AI"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to $150K in Azure startup credits (starts with early credits, up to $5K after business verification)"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://go.microsoft.com/fwlink/?linkid=2325925&clcid=0x409&culture=en-us&country=us",
    "websiteUrl": "https://www.microsoft.com/en-us/startups",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://www.microsoft.com/en-us/startups",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aws-activate",
    "name": "AWS Activate",
    "type": "corporate",
    "summary": "Amazon Web Services credits programme for pre-Series B startups, with a self-serve tier for bootstrapped founders and a larger tier for startups backed by an Activate provider; support only, no equity.",
    "offers": "credits",
    "stages": [
      "idea",
      "pre-seed",
      "seed",
      "series-a"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Founders tier from $1,000 (some up to $5,000); Portfolio tier up to $200,000 in credits"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://aws.amazon.com/startups/join?destination=/credits/apply",
    "websiteUrl": "https://aws.amazon.com/startups/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://aws.amazon.com/startups/credits",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "google-for-startups-cloud-program",
    "name": "Google for Startups Cloud Program",
    "type": "corporate",
    "summary": "Google Cloud credits, AI model access, training and Workspace perks for pre-seed to Series A startups, with higher limits for AI startups; support only, no equity.",
    "offers": "credits",
    "stages": [
      "pre-seed",
      "seed",
      "series-a"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to $350K in Cloud credits over two years for AI startups (up to $200K for others)"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://cloud.google.com/startup/apply",
    "websiteUrl": "https://cloud.google.com/startup",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://cloud.google.com/startup",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "entrepreneurs-first-bengaluru",
    "name": "Entrepreneurs First (Bengaluru)",
    "type": "accelerator",
    "summary": "Twelve-week programme run from Bangalore that helps individuals find a cofounder and build a company from scratch; funded teams then move to a launch phase in San Francisco.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "₹3.6 lakh equity-free talent grant during the programme (10% TDS applies), then up to $250K investment: $125K for 8% on a post-money SAFE plus an optional $125K uncapped SAFE. Indian companies receive CCPS instead."
    },
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://apply.joinef.com",
    "websiteUrl": "https://www.joinef.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No cohort dates or open/closed status are published.",
    "sourceUrl": "https://www.joinef.com/bangalore/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "india-accelerator",
    "name": "India Accelerator",
    "type": "accelerator",
    "summary": "Fund-led accelerator in Gurugram that runs accelerator, seed and growth funds with mentoring and sector programmes in defence, frontier tech, energy, healthcare, consumer and impact.",
    "offers": null,
    "stages": [
      "seed",
      "growth"
    ],
    "sectors": [
      "Defence & Aerospace",
      "Frontier tech",
      "Energy",
      "Healthcare",
      "Consumer",
      "Impact"
    ],
    "cheque": null,
    "location": "india",
    "city": "Gurugram",
    "applyUrl": "https://www.indiaaccelerator.co/apply/?id=Founder",
    "websiteUrl": "https://www.indiaaccelerator.co/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Its programmes page lists six programmes taking applications, including the regular funding programme, ArthaX (fintech) and Niramay (healthcare).",
    "sourceUrl": "https://www.indiaaccelerator.co/we-fund-you/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "inflection-point-ventures",
    "name": "Inflection Point Ventures",
    "type": "angel",
    "summary": "Gurgaon-based angel platform that connects startups with its investor members and supports them up to Series A, charging startups an agreed fee on money raised through it.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Gurgaon",
    "applyUrl": "https://ipventures.in/get-funding-for-your-startup/",
    "websiteUrl": "https://ipventures.in",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": null,
    "sourceUrl": "https://ipventures.in/index.php/startups-faqs/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "campus-fund",
    "name": "Campus Fund",
    "type": "vc",
    "summary": "SEBI-registered fund in Bengaluru that invests only in student-led startups: current students, or founders who left campus within three years, holding at least 25% equity.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://forms.clickup.com/37405585/f/13ngwh-100044/I6QLND2PAKWXLIIW0O",
    "websiteUrl": "https://yourcampusfund.com",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "The general application form is open. Its separate 2026 Grand Challenge closed to applications on 10 October 2026.",
    "sourceUrl": "https://yourcampusfund.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "avaana-capital",
    "name": "Avaana Capital",
    "type": "vc",
    "summary": "Climate investor backing deep-tech founders in energy, supply chains, advanced materials, and agriculture and food systems, with business-building support and introductions.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Climate",
      "Energy",
      "Supply chains",
      "Advanced materials",
      "Agriculture & food"
    ],
    "cheque": null,
    "location": "india",
    "city": "Mumbai",
    "applyUrl": "https://www.avaanacapital.com/",
    "websiteUrl": "https://www.avaanacapital.com",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Pitch through the form on its homepage. It also lists a Bengaluru office in Koramangala.",
    "sourceUrl": "https://www.avaanacapital.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ikp-eden",
    "name": "IKP EDEN (IKP Knowledge Park, Bengaluru)",
    "type": "incubator",
    "summary": "IKP Knowledge Park's Bengaluru incubator for deep-science, hardware, medtech and biotech startups, with labs, prototyping, workspace, mentoring and grant and seed-funding support.",
    "offers": "mixed",
    "stages": [
      "idea",
      "seed"
    ],
    "sectors": [
      "MedTech",
      "Hardware",
      "BioTech",
      "Deep science"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Up to ₹1 crore through the NIDHI Seed Support Program; proof-of-concept grants are also offered"
    },
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://app.athena.page/public/registration",
    "websiteUrl": "https://ikpeden.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "The general incubation application form is open. Its listed calls (NIDHI-SSP Call 2, Genesis, ARK) closed in July–August 2026.",
    "sourceUrl": "https://ikpeden.com/programs/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "fsid-iisc",
    "name": "FSID, IISc (Foundation for Science Innovation and Development)",
    "type": "incubator",
    "summary": "IISc's deep science and technology incubator in Bengaluru, offering seed funding through grants and equity, campus space, access to IISc labs and mentoring.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Deep science",
      "Deep tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Up to ₹1 crore seed funding through grants and equity-linked funding"
    },
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://www.fsid-iisc.in/stem/",
    "websiteUrl": "https://www.fsid-iisc.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Applications are taken year-round by email: send a business plan or pitch deck to the address on the apply page.",
    "sourceUrl": "https://www.fsid-iisc.in/stem/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iiitb-innovation-centre",
    "name": "IIITB Innovation Centre (IIIT Bangalore)",
    "type": "incubator",
    "summary": "IIIT Bangalore's deeptech incubator for digital-technology startups, running pre-incubation and incubation and giving access to grants such as MeitY TIDE 2.0 and the Startup India Seed Fund.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Healthcare",
      "Agritech",
      "Space tech",
      "Climate tech",
      "Defence",
      "Cyber security"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 700000,
      "text": "TIDE 2.0 grants: up to ₹4 lakh (idea to proof of concept) or ₹7 lakh (proof of concept to product)"
    },
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://forms.office.com/r/9vtdVL0XJ3",
    "websiteUrl": "https://ic.iiitb.ac.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "The general application form is open. The last TIDE 2.0 call closed on 17 August 2025.",
    "sourceUrl": "https://ic.iiitb.ac.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "samridh-meity",
    "name": "SAMRIDH (MeitY Startup Hub)",
    "type": "government",
    "summary": "MeitY scheme that funds selected accelerators to scale IT-based startups, giving each startup acceleration support and matching funding of up to ₹40 lakh.",
    "offers": null,
    "stages": [],
    "sectors": [
      "IT / tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 4000000,
      "text": "One-to-one matching funding of up to ₹40 lakh per startup, delivered through selected accelerators"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://msh.meity.gov.in/schemes/samridh",
    "websiteUrl": "https://msh.meity.gov.in/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Startups join through the scheme's participating accelerators, not by applying to MeitY directly. Cohort 2 results are published.",
    "sourceUrl": "https://msh.meity.gov.in/schemes/samridh",
    "lastChecked": "2026-11-09"
  }
];

export function getFunder(slug: string): Funder | undefined {
  return FUNDERS.find((f) => f.slug === slug);
}
