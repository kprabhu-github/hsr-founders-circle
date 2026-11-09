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
  },
  {
    "slug": "acic-vgu-foundation",
    "name": "ACIC-VGU Foundation (Vivekananda Global University, Jaipur)",
    "type": "incubator",
    "summary": "Atal Community Innovation Centre at Vivekananda Global University offering pre-incubation, incubation and accelerator support with labs, and channelling government grants such as SISFS, DST NIDHI-SSP and MeitY GENESIS, with a Tier 2/3 and Rajasthan focus.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Design & craft",
      "Handicrafts",
      "Lifestyle & fashion",
      "Agriculture",
      "Deep tech",
      "Social innovation"
    ],
    "cheque": null,
    "location": "india",
    "city": "Jaipur",
    "applyUrl": "https://connect.acicvgu.com/programs/apply/inc5691/upcubatex-call-for-incubation",
    "websiteUrl": "https://acicvgu.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "UpcubateX call for incubation listed on the official site; no deadline published.",
    "sourceUrl": "https://acicvgu.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "acsel-avinya-accelerator",
    "name": "ACSEL Technology Forum (AVINYA Accelerator, Bengaluru)",
    "type": "accelerator",
    "summary": "AVINYA is a four-month accelerator for early-stage AI startups strictly based in Karnataka, giving each cohort startup seed funding up to Rs 10 lakh and the top two per cohort Rs 1 crore for 7% equity.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "AI",
      "Healthcare",
      "Agriculture",
      "Education",
      "Governance",
      "Fintech",
      "Climate tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Up to Rs 10 lakh seed per cohort startup; top two per cohort get Rs 1 crore for 7% equity"
    },
    "location": "india",
    "city": "Karnataka",
    "applyUrl": "https://acsel.in/accelerator-application-form/",
    "websiteUrl": "https://acsel.in/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Cohort 3 applications closed 10 Oct 2026 (orientation 3 Nov 2026); Karnataka-based, full-time founders only.",
    "sourceUrl": "https://acsel.in/avinya/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aghub-pjtau",
    "name": "AgHub (Agri & Food Innovation Hub, PJTAU Hyderabad)",
    "type": "incubator",
    "summary": "Food and agritech incubator at PJTAU Hyderabad with spokes across Telangana, supporting early-stage startups, student and rural entrepreneurs with mentoring, pilots, labs and funding and grant support.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Agritech",
      "Food tech"
    ],
    "cheque": null,
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://ag-hub.co/incubation/",
    "websiteUrl": "https://ag-hub.co/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No open call or online form published; contact ceo@ag-hub.co or community@ag-hub.co.",
    "sourceUrl": "https://ag-hub.co/incubation/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "afbic-iit-kharagpur",
    "name": "Agri Food Business Incubation Centre (AFBIC), IIT Kharagpur",
    "type": "incubator",
    "summary": "RKVY-RAFTAAR agribusiness incubator at IIT Kharagpur whose agri-startup incubation programme offers selected MVP or expansion-stage agriculture and allied startups grant-in-aid of up to Rs 25 lakh.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Agriculture",
      "Food processing",
      "Dairy",
      "Aquaculture",
      "Agri IoT & AI",
      "Rural technology"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Grant up to 85% of evaluated business plan, max Rs 25 lakh"
    },
    "location": "india",
    "city": "Kharagpur",
    "applyUrl": "https://afbic.iitkgp.ac.in/Afbic/aip",
    "websiteUrl": "https://afbic.iitkgp.ac.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Applications via the Apply Now form on the official site; no current call dates published.",
    "sourceUrl": "https://afbic.iitkgp.ac.in/Afbic/aip",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-anna-incubator",
    "name": "AIC Anna Incubator (Anna University, Chennai)",
    "type": "incubator",
    "summary": "Stage- and industry-agnostic Atal incubator at Anna University for tech-enabled founders, offering mentoring, labs and access to government grants, CSR funds, seed funds and investor networks.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": null,
    "location": "india",
    "city": "Chennai",
    "applyUrl": "https://annaincubator.org/incubation-form/",
    "websiteUrl": "https://annaincubator.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply through the online incubation form; no deadlines published.",
    "sourceUrl": "https://annaincubator.org/incubation/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-banasthali",
    "name": "AIC Banasthali Vidyapith",
    "type": "incubator",
    "summary": "Atal incubator at Banasthali Vidyapith focused solely on women-led startups, listing programmes such as DST NIDHI-SSS, NIDHI PRAYAS, Startup India Seed Fund, MeitY TIDE 2.0 and SAMRIDH.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://aicbanasthali.org/",
    "websiteUrl": "https://aicbanasthali.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Women-led startups only; per-programme application links on the site, or contact aic@banasthali.in.",
    "sourceUrl": "https://aicbanasthali.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-iit-delhi",
    "name": "AIC IIT Delhi (Atal Incubation Centre, Sonipat)",
    "type": "incubator",
    "summary": "Atal Incubation Centre set up by FITT and IIT Delhi at the I-TEC Sonipat campus, offering incubation space, equipment, mentoring, industry links and seed capital support to startups.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Sonipat",
    "applyUrl": "https://accubate.fitt-iitd.in/",
    "websiteUrl": "https://fitt-iitd.in/web/atal-incubation-centre",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply for incubation via the FITT Accubate portal; aic-iitd.in was returning an error when checked.",
    "sourceUrl": "https://fitt-iitd.in/web/atal-incubation-centre",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-isb",
    "name": "Atal Incubation Centre - ISB (AIC ISB, Mohali)",
    "type": "incubator",
    "summary": "ISB's Atal Incubation Centre runs pre-incubation, incubation and sector accelerators, and channels government funding such as NIDHI-EIR fellowships, Startup India Seed Fund and MeitY GENESIS pilot funding of up to Rs 40 lakh.",
    "offers": "mixed",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 4000000,
      "text": "MeitY GENESIS Pilot 2.0: up to Rs 40 lakh per startup against a pilot order, for up to 3% equity; NIDHI-EIR fellowship up to Rs 30,000 a month"
    },
    "location": "india",
    "city": "Mohali",
    "applyUrl": "https://aicisb.org/programs/",
    "websiteUrl": "https://aicisb.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Programmes page lists most calls as closed; the GENESIS Pilot 2.0 call (Tier-2/3 DPIIT startups in ESDM, ICT/AI, deep tech) closed on 30 Oct 2026. Check the programmes page for new calls.",
    "sourceUrl": "https://aicisb.org/meity-genesis-pilot-funding/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-raise",
    "name": "AIC RAISE (Coimbatore)",
    "type": "incubator",
    "summary": "Atal Incubation Centre in Coimbatore backing for-profit, mission-driven startups that build tech for social and environmental problems, with an incubation programme that provides seed capital and access to SISFS, MeitY GENESIS and CSR funding.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Climate",
      "Advanced Hardware",
      "EdTech"
    ],
    "cheque": null,
    "location": "india",
    "city": "Coimbatore",
    "applyUrl": "https://aicraise.com/incubation-programs/",
    "websiteUrl": "https://aicraise.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the Apply Now form on the incubation programme page; no open or closing dates are published.",
    "sourceUrl": "https://aicraise.com/incubation-programs/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-shiv-nadar-university",
    "name": "Atal Incubation Centre - Shiv Nadar University",
    "type": "incubator",
    "summary": "Hardware-focused, tech-agnostic Atal Incubation Centre at Shiv Nadar University that runs the annual Venture Challenge incubation programme and the InvestoNet angel platform, where early-stage startups raise equity from Rs 5 lakh.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": 500000,
      "maxInr": null,
      "text": "InvestoNet angel deals start at Rs 5 lakh for 2% equity; investors can pool for larger stakes"
    },
    "location": "india",
    "city": "Delhi NCR",
    "applyUrl": "https://snu.edu.in/centres/atal-incubation-centre/venture-challenge/venture-challenge-9.0/",
    "websiteUrl": "https://snu.edu.in/centres/atal-incubation-centre/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Venture Challenge 9.0 (9-month hybrid incubation) takes applications through an F6S form linked on the page; open status and deadline are not stated.",
    "sourceUrl": "https://snu.edu.in/centres/atal-incubation-centre/funding/investonet/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-smutbi",
    "name": "AIC-SMUTBI (Sikkim Manipal University Technology Business Incubator)",
    "type": "incubator",
    "summary": "The first Atal Incubation Centre in North-East India, offering early-stage tech startups seed grants and funding of up to Rs 25 lakh per startup, plus labs, mentoring and investor access; startups must be under 10 years old with turnover below Rs 25 crore.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Funding of up to Rs 25 lakh per startup"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://www.smutbi.com/apply/",
    "websiteUrl": "https://www.smutbi.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply through the online incubation application; shortlisted applicants pitch to a selection committee. No current deadline is published.",
    "sourceUrl": "https://www.smutbi.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-adt-baramati-foundation",
    "name": "AIC-ADT Baramati Foundation",
    "type": "incubator",
    "summary": "Atal Incubation Centre for agriculture and allied-sector startups offering pre-incubation, incubation and acceleration with mentoring and funding assistance, including Startup India and MeitY GENESIS schemes.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Agri Technology",
      "Smart Farming",
      "Food Processing",
      "Agribusiness",
      "Climate Tech",
      "Sustainable Development"
    ],
    "cheque": null,
    "location": "india",
    "city": "Baramati",
    "applyUrl": "https://aicadtbaramatifoundation.org/incubation/",
    "websiteUrl": "https://aicadtbaramatifoundation.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply online via the incubation page, followed by expert screening and a committee pitch. The homepage lists MeitY GENESIS Pilot Scheme 2.0 as open, with no deadline given.",
    "sourceUrl": "https://aicadtbaramatifoundation.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-bimtech",
    "name": "AIC-BIMTECH",
    "type": "incubator",
    "summary": "BIMTECH's Atal Incubation Centre runs pre-incubation, incubation and acceleration tracks; incubated startups can apply for government grants of up to Rs 50 lakh (SISFS, MeitY GENESIS) and meet investors through its Udaan funding platform.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "DeepTech",
      "Agritech",
      "Healthcare",
      "FinTech",
      "Social Enterprises"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "Government grants up to Rs 50 lakh for incubated startups via SISFS and MeitY GENESIS"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://aicbimtech.com/",
    "websiteUrl": "https://aicbimtech.com/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Site states cohort applications are open; no deadline published. Grants are only for startups incubated at AIC-BIMTECH.",
    "sourceUrl": "https://aicbimtech.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-iiith-foundation",
    "name": "AIC-IIITH Foundation (Hyderabad)",
    "type": "incubator",
    "summary": "IIIT Hyderabad's Atal Incubation Centre for tech-based social-impact startups, where cohort startups can pitch for seed funding, and whose EPAM programme gives green-tech startups a Rs 5 lakh equity-free grant.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Social impact",
      "GreenTech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 500000,
      "text": "Rs 5 lakh equity-free grant under the EPAM Social Impact Innovation Program; seed fund amount not published"
    },
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://aic.iiit.ac.in/",
    "websiteUrl": "https://aic.iiit.ac.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Calls (Akash Acceleration, EPAM Social Impact Innovation Program) are applied for via F6S links on the homepage; deadlines not shown.",
    "sourceUrl": "https://aic.iiit.ac.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-pinnacle-entrepreneurship-forum",
    "name": "AIC-Pinnacle Entrepreneurship Forum",
    "type": "incubator",
    "summary": "Atal Incubation Centre hosted by Pinnacle Industries, offering pre-incubation, a 12-month incubation programme with a funding-access module and investor demo day, acceleration, and government schemes such as Startup India Seed Fund and MeitY TIDE 2.0.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.aic-pinnacle.org/",
    "websiteUrl": "https://www.aic-pinnacle.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No open calls or amounts published; contact manager@aic-pinnacle.org.",
    "sourceUrl": "https://www.aic-pinnacle.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-rntu-foundation",
    "name": "AIC-RNTU Foundation",
    "type": "incubator",
    "summary": "Atal Incubation Centre at Rabindranath Tagore University running idea-stage, early-stage and accelerator programmes, and an incubator for Startup India Seed Fund, NIDHI-SSP and GENESIS funding with investor pitch days.",
    "offers": null,
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://aicrntu.com/SISFS.php",
    "websiteUrl": "https://aicrntu.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "For seed funding, apply on the Startup India Seed Fund portal choosing AIC-RNTU; programme applications use the Apply Now links on the site.",
    "sourceUrl": "https://aicrntu.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-nalanda-institute-of-technology-foundation",
    "name": "AIC-Nalanda Institute of Technology Foundation (Bhubaneswar)",
    "type": "incubator",
    "summary": "Odisha's Atal Incubation Centre at Nalanda Institute of Technology offering incubation, mentoring and seed fund support of up to Rs 25 lakh, focused on IoT, AI and data analytics, edtech and agri-machinery startups.",
    "offers": null,
    "stages": [],
    "sectors": [
      "IoT",
      "AI",
      "Data analytics",
      "Education",
      "Agricultural machinery"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Seed fund support up to Rs 25 lakh"
    },
    "location": "india",
    "city": "Bhubaneswar",
    "applyUrl": "https://www.aicnalanda.com/",
    "websiteUrl": "https://www.aicnalanda.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Programmes are listed under the site's Apply menu, but announcements appear dated; confirm open calls with the centre.",
    "sourceUrl": "https://www.aicnalanda.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aiims-patna-incubation-innovation-council",
    "name": "AIIMS Patna Incubation and Innovation Council (APIIC)",
    "type": "incubator",
    "summary": "DST NIDHI i-TBI supported MedTech and healthcare incubator at AIIMS Patna offering pre-incubation, incubation with clinical validation support, and Ignition Grants of up to Rs 10 lakh under its 2026 call.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "MedTech",
      "Healthcare",
      "Digital health"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Ignition Grant funding up to Rs 10 lakh (2nd Call for Incubation and Ignition Grant 2026)"
    },
    "location": "india",
    "city": "Patna",
    "applyUrl": "https://apiic.org/programs-apply",
    "websiteUrl": "https://apiic.org",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Site lists the 2nd Call for Incubation and Ignition Grant 2026; incubation and pre-incubation application forms are on the site. No closing date published on the official page.",
    "sourceUrl": "https://apiic.org/programs-available",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "allenhouse-startup-incubation-foundation",
    "name": "Allenhouse Startup and Incubation Foundation (ASIF), Kanpur",
    "type": "incubator",
    "summary": "Section 8 incubator of the Allenhouse Group of Institutions in Kanpur offering physical and virtual incubation for incorporated startups (fee plus 2-9.5% equity), investor connect, and discretionary seed funding or loans for incubatees.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Kanpur",
    "applyUrl": "https://allenhouse.ac.in/wp-content/uploads/2024/12/ASIF_Poilcy.pdf",
    "websiteUrl": "https://allenhouse.ac.in",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the online application/Annexure-I described in the ASIF policy. Pre-incubation is limited to Allenhouse students, staff and alumni; seed funding/loan only for incubated registered companies, subject to fund availability, three months after admission.",
    "sourceUrl": "https://allenhouse.ac.in/wp-content/uploads/2024/12/ASIF_Poilcy.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "amity-innovation-incubator",
    "name": "Amity Innovation Incubator (Noida)",
    "type": "incubator",
    "summary": "Not-for-profit incubator at Amity University Noida offering resident and virtual incubation, fundraising support, and investment through Amity Capital Ventures and the Amity Innovation Fund with co-investing HNIs, PEs and VCs.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Noida",
    "applyUrl": "https://amity.edu/aii/",
    "websiteUrl": "https://amity.edu/aii/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the Apply Now option on the incubator site or email info@aii.amity.edu. The official pages appear not to have been updated recently; confirm current terms directly.",
    "sourceUrl": "https://amity.edu/aii/Investment.aspx",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "amrita-technology-business-incubator",
    "name": "Amrita Technology Business Incubator (Amrita TBI)",
    "type": "incubator",
    "summary": "Deep-tech incubator of Amrita Vishwa Vidyapeetham (Kollam, with offices in Coimbatore and Bengaluru) offering incubation with up to Rs 1 crore via loan and/or equity, PRAYAS grants, SISFS support and MeitY Genesis programmes.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Deep tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Incubation investment up to Rs 1 crore (loan and/or equity); PRAYAS grant up to Rs 10 lakh; SISFS up to Rs 20 lakh grant / Rs 50 lakh investment"
    },
    "location": "india",
    "city": "Kollam",
    "applyUrl": "https://www.amritatbi.com/incubation-apply.html",
    "websiteUrl": "https://www.amritatbi.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Incubation applications have no listed deadline; SISFS slots shown as filled; individual MeitY Genesis calls carry their own deadlines.",
    "sourceUrl": "https://www.amritatbi.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "angrau-poshan-incubator",
    "name": "ANGRAU Agri Innovation Foundation (RKVY-RAFTAAR ANGRAU Poshan Incubator)",
    "type": "incubator",
    "summary": "RKVY-RAFTAAR agribusiness incubator at ANGRAU, Tirupati offering grant-in-aid up to Rs 25 lakh for DPIIT-recognised agri startups with an MVP (Agri INVO) and up to Rs 4 lakh for student innovators (Meristems).",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Agriculture and allied sectors"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Agri INVO grant-in-aid up to Rs 25 lakh (85% of project cost; 15% borne by startup); Meristems up to Rs 4 lakh for students"
    },
    "location": "india",
    "city": "Tirupati",
    "applyUrl": "https://www.angraurabitpt.org/program_details/22",
    "websiteUrl": "https://www.angraurabitpt.org",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Programme pages list the 2025 rounds with an application form but no current call status; startups that already received government grant-in-aid are ineligible.",
    "sourceUrl": "https://www.angraurabitpt.org/program_details/22",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "anupam-innovation-incubation-centre",
    "name": "Anupam Innovation & Incubation Centre (AIIC), LNCT Bhopal",
    "type": "incubator",
    "summary": "LNCT Group incubator that is a MeitY GENESIS EiR partner, offering selected early-stage founders up to Rs 10 lakh plus mentoring and MVP support in electronics, IT, ICT and deep tech.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Electronics",
      "IT",
      "ICT",
      "Deep tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Up to Rs 10 lakh under MeitY GENESIS EiR Cohort-3"
    },
    "location": "india",
    "city": "Bhopal",
    "applyUrl": "https://lnct.ac.in/genesis-eir-cohort-3-applications-open-at-anupam-incubation-and-innovation-center-aiic/",
    "websiteUrl": "https://lnct.ac.in",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the MeitY Startup Hub GENESIS EiR form selecting AIIC as first preference (announced Aug 2026); no deadline on the official post. AIIC's own domain did not load.",
    "sourceUrl": "https://lnct.ac.in/genesis-eir-cohort-3-applications-open-at-anupam-incubation-and-innovation-center-aiic/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ihub-awadh-iit-ropar",
    "name": "iHub - AWaDH (IIT Ropar Technology and Innovation Foundation)",
    "type": "incubator",
    "summary": "IIT Ropar technology hub running SISFS (up to Rs 20 lakh PoC grant and Rs 50 lakh debt-linked investment) and multiple accelerators, focused on agriculture, water, hardware and deep tech startups.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Agriculture",
      "Water",
      "Livestock",
      "Hardware",
      "Deep tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "SISFS: up to Rs 20 lakh grant for proof of concept; up to Rs 50 lakh via convertible debentures/debt for market entry and scaling"
    },
    "location": "india",
    "city": "Rupnagar",
    "applyUrl": "https://ihub-awadh.in/sisfs/",
    "websiteUrl": "https://ihub-awadh.in",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "SISFS applications via seedfund.startupindia.gov.in selecting IIT Ropar (iHub-AWaDH); DPIIT-recognised startups incorporated within 2 years. Other programmes (SPRINT, SAMRIDHI, etc.) have their own pages; no open-call dates published.",
    "sourceUrl": "https://ihub-awadh.in/sisfs/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "bennett-hatchery-foundation",
    "name": "Bennett Hatchery Foundation (Bennett University)",
    "type": "incubator",
    "summary": "DPIIT-recognised incubator at Bennett University offering physical and virtual incubation, mentoring and up to Rs 10 lakh seed funding plus support for angel/VC raises; the Hatchery is open to Bennett students, faculty and staff.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Up to Rs 10 lakh seed funding"
    },
    "location": "india",
    "city": "Greater Noida",
    "applyUrl": "https://www.bennett.edu.in/innovation-centre/",
    "websiteUrl": "https://www.bennett.edu.in/innovation-centre/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No application form or call dates published on the innovation centre page; enquiries via info@bennett.edu.in.",
    "sourceUrl": "https://www.bennett.edu.in/innovation-centre/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "bgiies-bits-birac-bionest",
    "name": "BGIIES (BITS BIRAC BioNEST, BITS Pilani Goa)",
    "type": "incubator",
    "summary": "BITS Pilani Goa society running the BITS BIRAC BioNEST incubator for early-stage health and environment startups, inviting Startup India Seed Fund Scheme applications across deeptech, healthcare, water, waste, agri, energy and more.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Deep tech",
      "Healthcare",
      "Waste management",
      "Water management",
      "Education",
      "Agriculture",
      "Food processing",
      "Energy",
      "Mobility"
    ],
    "cheque": null,
    "location": "india",
    "city": "Goa",
    "applyUrl": "https://www.bits-pilani.ac.in/goa/bits-birac-bionest/join-us/",
    "websiteUrl": "https://www.bits-pilani.ac.in/goa/bits-birac-bionest/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "SISFS applications via seedfund.startupindia.gov.in; incubation via the Join as Incubatee form. No amounts or deadlines published on the official pages.",
    "sourceUrl": "https://www.bits-pilani.ac.in/goa/bits-birac-bionest/sisfs/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "bhau-institute-coep",
    "name": "COEP's Bhau Institute of Innovation, Entrepreneurship and Leadership (Pune)",
    "type": "incubator",
    "summary": "Incubator at COEP Technological University in Pune running pre-, physical and virtual incubation, and an implementing incubator for the Startup India Seed Fund Scheme offering grant and debt/convertible support to DPIIT-recognised startups under two years old.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "IoT & AI",
      "Cybersecurity",
      "Agritech",
      "Healthtech",
      "EV & Smart Mobility",
      "Grassroots Innovation",
      "Renewable Energy"
    ],
    "cheque": null,
    "location": "india",
    "city": "Pune",
    "applyUrl": "https://bhau.org/startup-india-seed-fund-scheme/",
    "websiteUrl": "https://bhau.org/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "SISFS call marked open; apply via seedfund.startupindia.gov.in selecting Bhau Institute. Queries: sisfs.bhau@coep.ac.in. AMRUT, SARTHI and MahaJyoti incubation calls also listed as open on the homepage.",
    "sourceUrl": "https://bhau.org/startup-india-seed-fund-scheme/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "bits-biocytih-foundation",
    "name": "BITS BioCyTiH Foundation (BASE Program)",
    "type": "incubator",
    "summary": "Technology innovation hub of BITS Pilani in Bio-Cyber Physical Systems; its BASE programme makes equity investments in startups and MSMEs with market-ready or recently launched products in healthcare, agriculture and environment tech.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "Medtech",
      "Wearables",
      "CPS Security",
      "Sensors",
      "Robotics",
      "AI in Healthcare",
      "Sustainability",
      "Precision Agriculture"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://biocytih.co.in/biocytih-advanced-startup-equity-program/",
    "websiteUrl": "https://biocytih.co.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the form on the BASE page; no current deadline published. Also runs physical and virtual incubation across Pilani, Goa and Hyderabad campuses. Queries: manager.incubation@biocytih.co.in.",
    "sourceUrl": "https://biocytih.co.in/biocytih-advanced-startup-equity-program/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "bicep-bmsit",
    "name": "BICEP - BMS Innovation Centre and Entrepreneurship Park (BMSIT&M, Bengaluru)",
    "type": "incubator",
    "summary": "Incubation centre of BMS Institute of Technology and Management for student and faculty ventures, offering workspace and mentoring plus merit-based seed loans to registered incubated companies after three months, subject to fund availability.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 100000,
      "text": "Cash support of up to Rs 1 lakh mentioned; seed loans subject to available funds"
    },
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://bmsit.ac.in/bicep-incubation-centre.php",
    "websiteUrl": "https://bmsit.ac.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No dedicated application form; contact the institute (080-26146800). Mentors require at least 1% equity; admission does not guarantee a seed loan.",
    "sourceUrl": "https://bmsit.ac.in/bicep-incubation-centre.php",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "cie-iiit-hyderabad",
    "name": "Centre for Innovation and Entrepreneurship (CIE), IIIT Hyderabad - Avishkar",
    "type": "incubator",
    "summary": "IIIT Hyderabad's incubator runs the six-month Avishkar venture studio for India-registered emerging-tech startups with a full-time founder, offering seed funding, professor mentoring, lab access and cloud credits.",
    "offers": null,
    "stages": [],
    "sectors": [
      "AI",
      "AR/VR",
      "Robotics",
      "Machine Learning",
      "Computer Vision",
      "Deep Tech",
      "NLP",
      "Medtech",
      "Mediatech",
      "Mobility"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 4000000,
      "text": "Seed fund cited as up to Rs 10 lakh, FAQ says it could be up to Rs 40 lakh depending on stage"
    },
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://cie.iiit.ac.in/avishkar/",
    "websiteUrl": "https://cie.iiit.ac.in/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "New cohort twice a year; register via the form on the Avishkar page, shortlisted startups pitch at IIIT-H. Queries: Incubation@iiit.ac.in.",
    "sourceUrl": "https://cie.iiit.ac.in/avishkar/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "chitkara-innovation-incubator-foundation",
    "name": "Chitkara Innovation Incubator Foundation (CIIF) - NIDHI Seed Support",
    "type": "incubator",
    "summary": "Chitkara University's incubator offers NIDHI Seed Support of Rs 10-25 lakh as equity, convertibles or debt to India-registered startups that have spent at least three months in its resident or virtual incubation.",
    "offers": "mixed",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": 1000000,
      "maxInr": 2500000,
      "text": "Rs 10-25 lakh, higher in exceptional cases"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://ciif.accubate.app/ext/form/12074/1/apply",
    "websiteUrl": "https://chitkara.edu.in/ciif/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Page says applications are being called, no closing date. Requires 51% Indian promoter holding; queries to ciif@chitkara.edu.in.",
    "sourceUrl": "https://chitkara.edu.in/ciif/nidhissp.php",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "cmrit-incubation-center",
    "name": "CMRIT Incubation Center (CMR Institute of Technology, Bengaluru)",
    "type": "incubator",
    "summary": "Incubation centre at CMR Institute of Technology supporting students, faculty and individual innovators with workspace, makerspace, mentoring and access to angel investors, VC firms and CSR bodies.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://sites.google.com/cmrit.ac.in/cmr-incubation-center/our-services",
    "websiteUrl": "https://sites.google.com/cmrit.ac.in/cmr-incubation-center/home",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No online application form; contact head.incubation@cmrit.ac.in or cmrit.incubation@cmrit.ac.in. No direct seed fund published.",
    "sourceUrl": "https://sites.google.com/cmrit.ac.in/cmr-incubation-center/our-services",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "csjm-innovation-foundation",
    "name": "CSJM Innovation Foundation (CSJM University, Kanpur)",
    "type": "incubator",
    "summary": "Incubator promoted by CSJM University in Kanpur that supports innovators and startups with incubation, mentorship, funding support and technology transfer; applicants submit an online incubation form with company and DPIIT details.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Kanpur",
    "applyUrl": "https://innovation.csjmu.ac.in/?page_id=7175",
    "websiteUrl": "https://innovation.csjmu.ac.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Online incubation application form; the site does not state whether intake is open and notes submission does not guarantee selection or funding. Queries: infocsjmif@csjmu.ac.in.",
    "sourceUrl": "https://innovation.csjmu.ac.in/?page_id=7175",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "derbi-foundation",
    "name": "DERBI Foundation (Dayananda Sagar University, Bengaluru)",
    "type": "incubator",
    "summary": "Bengaluru incubator at Dayananda Sagar University running PACE pre-incubation, the 2-year GALLOP incubation for healthcare startups at PoC/MVP stage, and EMERGE acceleration, with access to NIDHI, MeitY TIDE 2.0 and Startup India Seed Fund support.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Healthcare",
      "Medical devices",
      "Digital health",
      "Wellness & nutrition"
    ],
    "cheque": null,
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://derbifoundation.com/pitch-to-us/",
    "websiteUrl": "https://derbifoundation.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply via the 'Pitch To Us' form choosing a programme and scheme; selection is screening, external committee pitch, then onboarding. No deadline published.",
    "sourceUrl": "https://derbifoundation.com/gallop/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "dharti-foundation-iit-dharwad",
    "name": "dhaRti Foundation (dhaRti-BioNEST, IIT Dharwad)",
    "type": "incubator",
    "summary": "Non-profit incubator at IIT Dharwad, including the BIRAC-backed dhaRti-BioNEST, offering labs, mentorship, seed funding for R&D, investor introductions and access to government grants in biosciences, new-gen tech, clean energy and agri-food.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Biosciences",
      "Medical technology",
      "Clean energy",
      "Sustainability",
      "Agritech & foodtech",
      "Deeptech"
    ],
    "cheque": null,
    "location": "india",
    "city": "Dharwad",
    "applyUrl": "https://iitdharti.org/programs/",
    "websiteUrl": "https://iitdharti.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No online application link or open call is published; the site asks founders to contact the team by email (info@iitdharti.org) or WhatsApp.",
    "sourceUrl": "https://iitdharti.org/programs/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "edii-tn-innovation-voucher-programme",
    "name": "EDII-TN (Innovation Voucher Programme)",
    "type": "government",
    "summary": "Tamil Nadu government institute whose Innovation Voucher Programme gives manufacturing MSMEs and startups registered and located in Tamil Nadu grants of up to Rs 3 lakh for prototypes and up to Rs 7 lakh for commercialisation, with co-financing required.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Agriculture",
      "Energy",
      "Health",
      "Electronics",
      "Deeptech",
      "Manufacturing"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 700000,
      "text": "Voucher A up to Rs 3 lakh (prototype); Voucher B up to Rs 7 lakh (commercialisation)"
    },
    "location": "india",
    "city": "Tamil Nadu",
    "applyUrl": "https://editn.in/Web-IVP",
    "websiteUrl": "https://editn.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Online application via the IVP page; state-level screening committee selects. CIBIL 750+ where applicable. No deadline or status published; contact ivp@editn.in.",
    "sourceUrl": "https://editn.in/Web-IVP",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "fied-iim-kashipur",
    "name": "FIED, IIM Kashipur",
    "type": "incubator",
    "summary": "IIM Kashipur's incubator runs the RKVY-RABI agribusiness incubation with Rs 5-25 lakh support, the Startup India Seed Fund (grants and convertible debentures), MeitY GENESIS EIR for Tier-II/III tech startups and an MSME accelerator for SC/ST entrepreneurs.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Agriculture",
      "Education",
      "Ayurveda & wellness",
      "Tourism",
      "Manufacturing",
      "Logistics",
      "Fintech",
      "Social enterprise"
    ],
    "cheque": {
      "minInr": 500000,
      "maxInr": 5000000,
      "text": "RABI agri support Rs 5-25 lakh; SISFS grants of Rs 6-15 lakh or convertible debentures of Rs 15-50 lakh"
    },
    "location": "india",
    "city": "Kashipur",
    "applyUrl": "https://fied.in/",
    "websiteUrl": "https://fied.in/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Homepage shows Apply Now links for RABI Cohort 8.0, SISFS, Business Accelerator 2026-27 and GENESIS EIR Cohort-3; no deadlines printed.",
    "sourceUrl": "https://fied.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "fiire-goa",
    "name": "FiiRE (Forum for Innovation, Incubation, Research & Entrepreneurship), Goa",
    "type": "incubator",
    "summary": "Goa-based TourismTech incubator offering incubation, mentorship and investor access to early-stage tourism, travel and hospitality startups, with funding through NIDHI Seed Support and NIDHI PRAYAS; seed support requires 3 months' incubation at FiiRE.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Tourism",
      "Hospitality",
      "Travel",
      "Sustainability",
      "Mobility"
    ],
    "cheque": null,
    "location": "india",
    "city": "Goa",
    "applyUrl": "https://fiire.org.in/investments/",
    "websiteUrl": "https://fiire.org.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "NIDHI Seed Support and NIDHI PRAYAS listed as active (apply via F6S); SISFS and HDFC Parivartan grants marked completed. Incubation is applied for via the F6S form.",
    "sourceUrl": "https://fiire.org.in/investments/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ginserv-bengaluru",
    "name": "Global Incubation Services (GINSERV)",
    "type": "incubator",
    "summary": "Bengaluru incubator running cohort-based pre-incubation, post-MVP incubation and acceleration programmes, with access to funding through government schemes, a DST-supported seed fund and an angel investor panel.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://ginserv.com/incubation/",
    "websiteUrl": "https://ginserv.com/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Apply via the 'Join Our Next Cohort' form on the incubation page; cohorts of 15-20 startups. Elevate Women track targets women co-founders in Hubballi, Dharwad and Belagavi.",
    "sourceUrl": "https://ginserv.com/incubation/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "glbcri-gl-bajaj-greater-noida",
    "name": "GL Bajaj Center for Research and Incubation (GLBCRI), Greater Noida",
    "type": "incubator",
    "summary": "Incubator of GL Bajaj Institute of Technology and Management that hosts DST NIDHI-PRAYAS, giving innovators and young Indian startups grants of up to Rs 10 lakh to build physical proof-of-concept prototypes; pure software and app projects are excluded.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [
      "Manufacturing",
      "Agriculture",
      "Healthcare",
      "Clean-tech",
      "Energy",
      "Water",
      "IoT"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "NIDHI-PRAYAS prototype grant up to Rs 10 lakh, final amount set by the monitoring committee"
    },
    "location": "india",
    "city": "Greater Noida",
    "applyUrl": "https://app.incubexa.com/intake/4b7abb89636c4f0984711cd5f7031d9a",
    "websiteUrl": "https://glbcri.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Incubation intake via the 'Incubate Us' form; PRAYAS startups must be under 7 years old with turnover not above Rs 25 lakh in any year. No current PRAYAS call dates published.",
    "sourceUrl": "https://glbcri.org/Nidhi-Prayas.php",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "greenovator-incubation-foundation-nit-srinagar",
    "name": "Greenovator Incubation Foundation (GIF), NIT Srinagar",
    "type": "incubator",
    "summary": "DST-supported green-tech incubator at NIT Srinagar offering incubation and ignition grants of up to Rs 10 lakh for Indian innovators and startups building physical prototypes in AgriTech, EnviroTech and AlterTech.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [
      "AgriTech",
      "EnviroTech",
      "AlterTech"
    ],
    "cheque": {
      "minInr": 200000,
      "maxInr": 1000000,
      "text": "Ignition grant (grant-in-aid) of Rs 2 lakh to Rs 10 lakh for prototype development"
    },
    "location": "india",
    "city": "Srinagar",
    "applyUrl": "https://greenovator.org/registration",
    "websiteUrl": "https://greenovator.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Ignition grants are awarded through periodic open calls; individual innovators or startups under 2 years old (51% Indian-held) may apply. No current call deadline published; incubation registration form is online.",
    "sourceUrl": "https://greenovator.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gusec-gujarat-university",
    "name": "Gujarat University Startup and Entrepreneurship Council (GUSEC)",
    "type": "incubator",
    "summary": "Zero-cost incubation and co-working at Gujarat University, Ahmedabad, with mentorship, labs and access to seed funding through schemes such as SISFS, NIDHI-SSS and SSIP 2.0, plus programmes like herSTART for women founders.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Ahmedabad",
    "applyUrl": "https://gusec.edu.in/Incubation/",
    "websiteUrl": "https://gusec.edu.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Incubation page says applications are open, via the linked Google Form; no deadline or intake schedule published.",
    "sourceUrl": "https://gusec.edu.in/Incubation/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "i-dapt-hub-foundation-iit-bhu",
    "name": "I-DAPT HUB Foundation, IIT (BHU) Varanasi",
    "type": "incubator",
    "summary": "Technology Innovation Hub at IIT (BHU) whose startup incubation programme gives DPIIT-recognised Indian startups office space, mentorship and funding access, with Data Analytics and Predictive Technologies as its core focus.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Sector-agnostic",
      "Data Analytics & Predictive Technologies"
    ],
    "cheque": null,
    "location": "india",
    "city": "Varanasi",
    "applyUrl": "https://www.idapthub.org/applications/startup_incubation",
    "websiteUrl": "https://www.idapthub.org/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Applications accepted any time via an F6S form; startups must be incorporated in India with DPIIT recognition and a full-time founder holding at least 51% equity.",
    "sourceUrl": "https://www.idapthub.org/applications/startup_incubation",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ihfc-iit-delhi-ready",
    "name": "IHFC, IIT Delhi (READY Program)",
    "type": "incubator",
    "summary": "IIT Delhi's Technology Innovation Hub runs READY, a six-month pre-seed incubation programme for deep-tech founders in cobotics, AI, drones and autonomous systems, with funding of up to Rs 5 lakh, mentorship and lab access.",
    "offers": null,
    "stages": [
      "pre-seed"
    ],
    "sectors": [
      "Cobotics",
      "AI",
      "Drones",
      "Autonomous systems"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 500000,
      "text": "READY funding up to Rs 5 lakh"
    },
    "location": "india",
    "city": "New Delhi",
    "applyUrl": "https://www.ihfc.co.in/ready-program/",
    "websiteUrl": "https://www.ihfc.co.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Applications accepted year-round with quarterly screening in February, May, August and November; final-year students onboard in January and July.",
    "sourceUrl": "https://www.ihfc.co.in/ready-program/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iiec-iit-gandhinagar",
    "name": "IIEC, IIT Gandhinagar",
    "type": "incubator",
    "summary": "IIT Gandhinagar's incubation centre runs ideation, pre-incubation, incubation and acceleration tracks with limited financing, and has hosted the NIDHI PRAYAS prototype grant of up to ₹10 lakh for Indian innovators.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Advanced manufacturing",
      "IoT",
      "Robotics",
      "Mobility",
      "Healthtech",
      "Agritech",
      "Sustainability"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "NIDHI PRAYAS prototype grant of up to ₹10 lakh"
    },
    "location": "india",
    "city": "Gandhinagar",
    "applyUrl": "https://iieciitgn.com/",
    "websiteUrl": "https://iieciitgn.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Incubation starts with IIEC's pre-application questionnaire (contact iiec@iitgn.ac.in); the NIDHI PRAYAS page says applications are closed now.",
    "sourceUrl": "https://iieciitgn.com/prayas/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iiitd-innovation-incubation-center",
    "name": "IIITD Innovation & Incubation Center (IIIT Delhi)",
    "type": "incubator",
    "summary": "IIIT Delhi's incubation centre offers pre-incubation, physical and virtual incubation for technology startups, with seed funding (including NIDHI-SSP-backed startups), NIDHI PRAYAS and an EIR programme listed.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Technology"
    ],
    "cheque": null,
    "location": "india",
    "city": "New Delhi",
    "applyUrl": "https://iiitdic.in/",
    "websiteUrl": "https://iiitdic.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Site lists funding programmes without amounts or open calls; contact info@iiitdic.in for current status.",
    "sourceUrl": "https://iiitdic.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iim-calcutta-innovation-park",
    "name": "IIM Calcutta Innovation Park (IIMCIP)",
    "type": "incubator",
    "summary": "IIM Calcutta's innovation park runs pre-incubation, incubation and acceleration programmes offering seed capital, investor connects and mentoring, and is an implementing incubator for the Startup India Seed Fund Scheme.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Kolkata",
    "applyUrl": "https://iimcip.org/incubation/",
    "websiteUrl": "https://iimcip.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Several sponsored cohorts (e.g. Bengal Business Accelerator, Kotak BizLabs, IGNITE) each with their own eligibility; contact contact@iimcip.org.",
    "sourceUrl": "https://iimcip.org/incubation/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iim-lucknow-enterprise-incubation-centre",
    "name": "IIM Lucknow Enterprise Incubation Centre (IIML EIC)",
    "type": "incubator",
    "summary": "IIM Lucknow's Noida-based incubator runs the IIML-Venture Fund, investing up to ₹25 lakh via CCPS in DPIIT-recognised startups incubated at the centre with at least 51% Indian promoter holding.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Up to ₹25 lakh via CCPS (IIML-Venture Fund)"
    },
    "location": "india",
    "city": "Noida",
    "applyUrl": "https://www.iimleic.com/",
    "websiteUrl": "https://www.iimleic.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Fund is for startups incubated at IIML EIC; join via the startup registration on the site or email incubator@iiml.ac.in.",
    "sourceUrl": "https://www.iimleic.com/eic-seed-fund",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iim-udaipur-incubation-centre",
    "name": "IIM Udaipur Incubation Centre",
    "type": "incubator",
    "summary": "IIM Udaipur's incubator implements the Startup India Seed Fund Scheme, offering DPIIT-recognised startups under two years old up to ₹10 lakh grant and up to ₹30 lakh seed investment with 12 months of incubation.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 3000000,
      "text": "SISFS: grant up to ₹10 lakh; seed investment up to ₹30 lakh"
    },
    "location": "india",
    "city": "Udaipur",
    "applyUrl": "https://iimuic.org/startup-india-seed/",
    "websiteUrl": "https://iimuic.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "SISFS page says applications are closed; other current programmes include MeitY Samridh and a women entrepreneurs programme. Contact incubation@iimu.ac.in.",
    "sourceUrl": "https://iimuic.org/startup-india-seed/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iimk-live",
    "name": "IIMK LIVE (IIM Kozhikode)",
    "type": "incubator",
    "summary": "IIM Kozhikode's incubator runs NIDHI-SSS, SISFS and sector programmes, plus the DEEP LEAP deep-tech programme offering selected Indian startups with a prototype or MVP funding of up to ₹30 lakh.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Deep tech",
      "AI/ML",
      "IoT",
      "Robotics",
      "SpaceTech",
      "Climate tech",
      "Semiconductors",
      "Maritime"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 3000000,
      "text": "DEEP LEAP: funding up to ₹30 lakh for a few selected startups"
    },
    "location": "india",
    "city": "Kozhikode",
    "applyUrl": "https://www.iimklive.org/programs",
    "websiteUrl": "https://iimklive.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Each programme has its own page; DEEP LEAP applications are via F6S. Open/closed status not published; contact enquiry@iimklive.org.",
    "sourceUrl": "https://www.iimklive.org/deepleap",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iimt-university-business-incubator",
    "name": "IIMT University Business Incubators",
    "type": "incubator",
    "summary": "IIMT University runs two incubators offering pre-incubation, incubation, mentoring and budgeted seed funding for early startups of students, staff and outside innovators, plus access to government seed grants.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Engineering",
      "Biotechnology",
      "Pharmaceuticals",
      "Agriculture",
      "Health sciences"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://iimtu.edu.in/page/incubation-support",
    "websiteUrl": "https://iimtu.edu.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No application process or amounts published; contact the university by phone listed on the incubation page.",
    "sourceUrl": "https://iimtu.edu.in/page/incubation-support",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iimv-field",
    "name": "IIMV FIELD (IIM Visakhapatnam)",
    "type": "incubator",
    "summary": "IIM Visakhapatnam's incubator implements the Startup India Seed Fund Scheme with up to ₹50 lakh in grants and investment instruments for startups across sectors, and runs women-founder and enterprise programmes.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "SISFS: up to ₹50 lakh via grants and investment instruments"
    },
    "location": "india",
    "city": "Visakhapatnam",
    "applyUrl": "https://iimvfield.com/startup-india-seed-fund-scheme/",
    "websiteUrl": "https://iimvfield.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "SISFS applications are paused on the national portal per the page; other programmes (Naaripreneur for Her, Sampannakaari) have own calls.",
    "sourceUrl": "https://iimvfield.com/startup-india-seed-fund-scheme/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iit-madras-incubation-cell",
    "name": "IIT Madras Incubation Cell (IITMIC)",
    "type": "incubator",
    "summary": "Not-for-profit technology business incubator at IIT Madras offering 18 months of incubation, mentoring, investor introductions and seed support (IITM Startup Fund, government schemes) subject to availability; open to the IITM community, IIT alumni and strong external tech startups.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Deep tech"
    ],
    "cheque": null,
    "location": "india",
    "city": "Chennai",
    "applyUrl": "https://rtbi.in/incubationiitm/incubation/apply.html",
    "websiteUrl": "https://rtbi.in/incubationiitm/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Email the e-application form with a business plan to office@incubation.iitm.ac.in; screening and Incubation Committee approval follow.",
    "sourceUrl": "https://rtbi.in/incubationiitm/incubation.html",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iit-mandi-catalyst",
    "name": "IIT Mandi Catalyst",
    "type": "incubator",
    "summary": "DST-recognised technology business incubator of IIT Mandi that channels schemes such as NIDHI-PRAYAS, TIDE 2.0, Startup India Seed Fund and Him Startup Yojana, with stage caps from up to Rs 4 lakh (idea) to Rs 25-50 lakh (deployment), plus campus co-working.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Deep tech",
      "Agritech",
      "Healthcare",
      "Bio-innovation",
      "Sustainability"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "Up to Rs 4 lakh (idea to prototype), up to Rs 10 lakh (prototype), up to Rs 25-50 lakh (deployment), via various schemes"
    },
    "location": "india",
    "city": "Mandi",
    "applyUrl": "https://zfrmz.in/rdJP5JB7PyuBwnIAaWPa",
    "websiteUrl": "https://www.iitmandicatalyst.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply for incubation via the online form; scheme-specific funding is assessed separately.",
    "sourceUrl": "https://www.iitmandicatalyst.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iit-palakkad-technology-ihub-foundation",
    "name": "IIT Palakkad Technology IHub Foundation (IPTIF)",
    "type": "incubator",
    "summary": "IIT Palakkad's technology innovation hub runs IMPACT 3.0, an equity-based acceleration programme of up to Rs 50 lakh for deep-tech cyber-physical ventures from faculty, DPIIT startups and MSMEs, alongside EIR and social-innovation programmes.",
    "offers": "equity",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Intelligent collaborative systems",
      "Energy",
      "Safety",
      "Healthcare",
      "Automotive",
      "Agriculture",
      "Defence"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "IMPACT 3.0: up to Rs 50 lakh, equity-based"
    },
    "location": "india",
    "city": "Palakkad",
    "applyUrl": "https://iptif.tech/impact-3",
    "websiteUrl": "https://iptif.tech/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "IMPACT 3.0 calls closed in January 2026; watch the Entrepreneurship Development page for new calls.",
    "sourceUrl": "https://iptif.tech/impact-3",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iit-ropar-tbif",
    "name": "IIT Ropar Technology Business Incubator Foundation (TBIF)",
    "type": "incubator",
    "summary": "IIT Ropar's DST-recognised incubator offers lab infrastructure, IIT faculty mentoring, seed funding of up to Rs 50 lakh, investor connects and access to government funds such as Startup Punjab Seed Fund and TIDE 2.0.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Deep tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "Seed funding up to Rs 50 lakh"
    },
    "location": "india",
    "city": "Rupnagar",
    "applyUrl": "https://www.iitrpr.ac.in/tbif/about",
    "websiteUrl": "https://www.iitrpr.ac.in/tbif/about",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Use the Apply for Incubation button on the TBIF site; queries to tbioffice@iitrpr.ac.in.",
    "sourceUrl": "https://www.iitrpr.ac.in/tbif/about",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iit-tirupati-navavishkar-i-hub-foundation",
    "name": "IIT Tirupati Navavishkar I-Hub Foundation (IITTNiF)",
    "type": "incubator",
    "summary": "IIT Tirupati's DST technology innovation hub for positioning and precision technologies; its SARATHI policy provides EIR fellowships, grants or loans and acceleration funding up to Rs 50 lakh for GIS, remote sensing, GNSS and related startups.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "GIS",
      "Remote sensing",
      "GNSS / positioning",
      "Precision technologies"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "EIR Rs 30,000/month; grants or loans of Rs 5-7 lakh (loans up to Rs 25 lakh); acceleration funding up to Rs 50 lakh via equity or debentures"
    },
    "location": "india",
    "city": "Tirupati",
    "applyUrl": "https://iittnif.com/startups/",
    "websiteUrl": "https://iittnif.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "SARATHI admits via rolling admissions or open challenges; contact contact@iittnif.com for current windows.",
    "sourceUrl": "https://iittnif.com/wp-content/uploads/2026/09/SARATHI.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iiti-drishti-cps-foundation",
    "name": "IITI DRISHTI CPS Foundation (IIT Indore)",
    "type": "incubator",
    "summary": "IIT Indore's cyber-physical systems hub runs schemes including NIDHI PRAYAS grants up to Rs 10 lakh, a DST Seed Support Scheme averaging Rs 25 lakh (up to Rs 1 crore) and the TARANG accelerator with funding up to Rs 1 crore; some schemes require equity or revenue sharing.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Healthcare",
      "Edtech",
      "Industry 4.0",
      "Agritech",
      "Cyber-physical systems"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "PRAYAS grant up to Rs 10 lakh; Seed Support typically Rs 25 lakh, up to Rs 1 crore; TARANG up to Rs 1 crore"
    },
    "location": "india",
    "city": "Indore",
    "applyUrl": "https://drishticps.org/initiatives",
    "websiteUrl": "https://drishticps.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Each scheme has its own call and eligibility; check the initiatives page for open programmes.",
    "sourceUrl": "https://drishticps.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iitm-pravartak-technologies-foundation",
    "name": "IITM Pravartak Technologies Foundation",
    "type": "incubator",
    "summary": "IIT Madras technology innovation hub running startup schemes including EIR, PRAYAS and a Seed Support System of up to Rs 50 lakh for prototype-stage startups, with preference for sensors, networking, actuators and control systems.",
    "offers": null,
    "stages": [
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Sensors",
      "Networking",
      "Actuators",
      "Control systems"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "Seed Support System: up to Rs 50 lakh"
    },
    "location": "india",
    "city": "Chennai",
    "applyUrl": "https://iitmpravartak.org.in/call_for_proposal",
    "websiteUrl": "https://iitmpravartak.org.in/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Seed Support System registration is closed; proposals are taken during calls for proposals.",
    "sourceUrl": "https://iitmpravartak.org.in/call_for_proposal_detail/3",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ikn-innovation-foundation-imi-kolkata",
    "name": "IKN Innovation Foundation (NEEV, IMI Kolkata)",
    "type": "incubator",
    "summary": "IMI Kolkata's NEEV incubator runs kickstart, incubation and acceleration tracks for Eastern India ventures and is the business incubator for the MSME Innovative scheme, where shortlisted startups may receive up to Rs 15 lakh for prototypes.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1500000,
      "text": "Up to Rs 15 lakh from Ministry of MSME for shortlisted ideas"
    },
    "location": "india",
    "city": "Kolkata",
    "applyUrl": "https://incubation.imi-k.edu.in/incubation",
    "websiteUrl": "https://incubation.imi-k.edu.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Programme application links are on the incubation page; queries to incubation@imi-k.edu.in.",
    "sourceUrl": "https://incubation.imi-k.edu.in/incubation",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "incubation-centre-iit-patna",
    "name": "Incubation Centre IIT Patna (IC IITP)",
    "type": "incubator",
    "summary": "IIT Patna incubator for ESDM, medical electronics and ICT startups offering incubation or pre-incubation with seed funding of up to Rs 10 lakh, and hosting schemes such as NIDHI PRAYAS, SISF, BioNEST and GENESIS.",
    "offers": null,
    "stages": [],
    "sectors": [
      "ESDM",
      "Medical electronics",
      "ICT",
      "IoT",
      "Robotics",
      "Healthcare"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Seed funding up to Rs 10 lakh"
    },
    "location": "india",
    "city": "Patna",
    "applyUrl": "https://iciitp.com/index.php/apply/",
    "websiteUrl": "https://iciitp.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply via the online form; shortlisted applicants pitch to an expert panel.",
    "sourceUrl": "https://iciitp.com/index.php/apply/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "incubein-foundation-rtmnu",
    "name": "Incubein Foundation (RTMNU, Nagpur)",
    "type": "incubator",
    "summary": "Nagpur University's incubator offers pre-incubation, incubation and acceleration with co-working, mentoring, IP and compliance help and investor connections across manufacturing, healthcare, AI, agriculture, education and energy.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Manufacturing",
      "Healthcare",
      "AI & Robotics",
      "Agriculture",
      "Education",
      "Energy"
    ],
    "cheque": null,
    "location": "india",
    "city": "Nagpur",
    "applyUrl": "https://incubein.com/apply",
    "websiteUrl": "https://incubein.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Funding support is via investor connections; no direct cheque amount is published.",
    "sourceUrl": "https://incubein.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "iit-bhubaneswar-research-entrepreneurship-park",
    "name": "IIT Bhubaneswar Research and Entrepreneurship Park (REP)",
    "type": "incubator",
    "summary": "IIT Bhubaneswar's research park runs an incubation programme for early-stage startups offering office space, seed funding, technical support, mentoring and links to angel investors and VCs.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Bhubaneswar",
    "applyUrl": "https://rep.iitbbs.ac.in/incubation-program/",
    "websiteUrl": "https://rep.iitbbs.ac.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Submit an idea via the form linked on the site or contact office.rep@iitbbs.ac.in.",
    "sourceUrl": "https://rep.iitbbs.ac.in/incubation-program/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sine-iit-bombay",
    "name": "SINE IIT Bombay",
    "type": "incubator",
    "summary": "IIT Bombay's incubator offers up to three years of physical or virtual incubation for technology and science startups, with seed funding through SINE, help securing government grants and investor connects.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Technology",
      "Science"
    ],
    "cheque": null,
    "location": "india",
    "city": "Mumbai",
    "applyUrl": "https://sims.inc.sineiitb.org/incubation-registration-form/new",
    "websiteUrl": "https://www.sineiitb.org/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply via the incubation registration form; separate seed fund calls (e.g. EXIM Bank-SINE Seed Fund) open periodically.",
    "sourceUrl": "https://www.sineiitb.org/incubation/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "step-iit-kharagpur",
    "name": "STEP IIT Kharagpur (Science and Technology Entrepreneurs' Park)",
    "type": "incubator",
    "summary": "IIT Kharagpur's entrepreneurs' park offers incubation and prototype grants to Indian citizens and startups: up to 2 lakh for proof of concept/prototypes and up to 5 lakh for product development, with more possible for higher-TRL proposals.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Climate & Sustainability",
      "Renewable Energy",
      "Healthcare",
      "Education",
      "Agriculture",
      "Financial Inclusion",
      "Mobility",
      "Circular Economy",
      "Cybersecurity"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 500000,
      "text": "Up to Rs 2 lakh (Category I, proof of concept/prototype) or Rs 5 lakh (Category II, product development); higher-TRL proposals may get more"
    },
    "location": "india",
    "city": "Kharagpur",
    "applyUrl": "https://stepiitkgp.org/proposal",
    "websiteUrl": "https://stepiitkgp.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Grant proposals are submitted by email and hard copy per the published call; the last published call (2025) had a deadline of 24 March 2025, so check for a fresh call. Incubation applications via the site's Apply page.",
    "sourceUrl": "https://stepiitkgp.org/downloads/Call_for_Proposal2025.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "igdtuw-anveshan-foundation",
    "name": "IGDTUW Anveshan Foundation (Delhi)",
    "type": "incubator",
    "summary": "DST NIDHI-recognised business incubator promoted by Indira Gandhi Delhi Technical University for Women, focused on promoting women entrepreneurs, offering sector-agnostic incubation, mentoring, investor connects and pre-seed/seed funding of up to Rs 10 lakh.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Pre-seed and seed fund of up to Rs 10 lakh"
    },
    "location": "india",
    "city": "Delhi",
    "applyUrl": "https://www.anveshanfoundation.org/incubatee-form.php",
    "websiteUrl": "https://www.anveshanfoundation.org/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Site invites applications for its 11th batch of physical incubatees and for virtual incubatees via online forms; no deadline published.",
    "sourceUrl": "https://www.anveshanfoundation.org/facilities.php",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "infed-iim-nagpur",
    "name": "InFED (IIM Nagpur Foundation for Entrepreneurship Development)",
    "type": "incubator",
    "summary": "IIM Nagpur's sector-agnostic business incubator, with a focus on AgriTech, HealthTech, circular economy and tech startups, runs a three-year incubation programme and delivers Startup India Seed Fund support to DPIIT-recognised startups under two years old.",
    "offers": "mixed",
    "stages": [
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Sector-agnostic",
      "AgriTech",
      "HealthTech",
      "Circular Economy"
    ],
    "cheque": null,
    "location": "india",
    "city": "Nagpur",
    "applyUrl": "https://www.infed.in/incubation",
    "websiteUrl": "https://www.infed.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Seed fund applications go through the Startup India Seed Fund portal, which runs a year-round call; startups need at least 51% Indian promoter shareholding.",
    "sourceUrl": "https://www.infed.in/scheme/6752873d60d215c7c243c4d7",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "isb-i-venture",
    "name": "I-Venture @ ISB",
    "type": "incubator",
    "summary": "Indian School of Business's incubator runs pre-incubation, incubation and acceleration programmes, including Startup India Seed Fund support, sector cohorts and an Investment Readiness Accelerator, with introductions to its investor network.",
    "offers": null,
    "stages": [
      "idea",
      "seed",
      "series-a"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": null,
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://i-venture.org/",
    "websiteUrl": "https://i-venture.org/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Each programme has its own call; the Investment Readiness Accelerator 2.0 call closed on 31 March 2026. Check the homepage for currently open programmes.",
    "sourceUrl": "https://i-venture.org/investment-readiness-accelerator/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "itic-incubator-iit-hyderabad",
    "name": "iTIC Incubator (IIT Hyderabad)",
    "type": "incubator",
    "summary": "IIT Hyderabad's deeptech incubator offers Startup India Seed Fund support of up to Rs 10 lakh grant for proof of concept and prototypes and up to Rs 50 lakh via convertible instruments for market entry, for DPIIT-recognised startups under two years old.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "DeepTech",
      "Waste Management",
      "Water Management",
      "Financial Inclusion",
      "Energy",
      "Social Impact"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "Up to Rs 10 lakh grant (PoC/prototype/trials); up to Rs 50 lakh via convertible instruments (market entry/scaling)"
    },
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://itic.iith.ac.in/apply",
    "websiteUrl": "https://itic.iith.ac.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "SISFS applications accepted on an ongoing basis through the Startup India portal; iTIC incubation via its apply page. AISEA and BEL Seed Fund are legacy programmes and closed.",
    "sourceUrl": "https://itic.iith.ac.in/sisfs",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ride-incubator-jiit",
    "name": "RIDE Incubator (Jaypee Institute of Information Technology, Noida)",
    "type": "incubator",
    "summary": "Incubator run from JIIT Noida by Jaypee Edusphere that invests Rs 10-25 lakh in early-stage tech startups through compulsory convertible debentures, alongside co-working, labs, mentoring and a Demo Day with investors.",
    "offers": "equity",
    "stages": [
      "pre-seed",
      "seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": 1000000,
      "maxInr": 2500000,
      "text": "Rs 10-25 lakh via compulsory convertible debentures, converting to equity at the first external round"
    },
    "location": "india",
    "city": "Noida",
    "applyUrl": "https://rideincubator.com/",
    "websiteUrl": "https://rideincubator.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Site says applications are open on a rolling basis for a 12-month programme; contact contact@incubator-ride.com to apply.",
    "sourceUrl": "https://rideincubator.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "jecrc-incubation-centre",
    "name": "JECRC Incubation Centre (JECRC University, Jaipur)",
    "type": "incubator",
    "summary": "JECRC University's incubator in Jaipur runs incubation and accelerator programmes and channels government grants including SISFS, GENESIS and MeitY TIDE 2.0, whose grant gives Rs 7 lakh each to early-revenue startups in Tier-II/III cities.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Electronics",
      "IT",
      "DeepTech",
      "AI/ML",
      "IoT",
      "Blockchain"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 700000,
      "text": "TIDE 2.0 grant of Rs 7 lakh per startup (four winners); student cohort offers up to Rs 10 lakh from internal corpus"
    },
    "location": "india",
    "city": "Jaipur",
    "applyUrl": "https://jecrcincubation.com/tide-grant",
    "websiteUrl": "https://jecrcincubation.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "TIDE grant applications go via the Contact Us page; Incubation Program 8.0 is for current JECRC students only (deadline 14 Sep 2026). SISFS via the Startup India portal.",
    "sourceUrl": "https://jecrcincubation.com/tide-grant",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "jss-step-noida",
    "name": "JSS STEP Noida (JSS Academy of Technical Education)",
    "type": "incubator",
    "summary": "Technology business incubator run by JSS Academy of Technical Education, Noida, backing innovation-led tech ventures (mainly TRL 6+) with a case-by-case seed fund of up to Rs 20-25 lakh, investor match-making and mentoring.",
    "offers": null,
    "stages": [],
    "sectors": [
      "IoT",
      "AI",
      "Blockchain"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Seed fund of up to Rs 20-25 lakh, awarded on case merit"
    },
    "location": "india",
    "city": "Noida",
    "applyUrl": "https://jssaten.ac.in/pview/step",
    "websiteUrl": "https://jssaten.ac.in/pview/step",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No application process is described on the institute page; contact the Chief Executive at ceo@jssstepnoida.org.",
    "sourceUrl": "https://jssaten.ac.in/pview/step",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "karnavati-innovation-and-incubation-foundation",
    "name": "Karnavati Innovation and Incubation Foundation (KIIF), Karnavati University",
    "type": "incubator",
    "summary": "Karnavati University's business incubator offering incubation, mentoring, labs and co-working, and implementing the Startup India Seed Fund Scheme, with help accessing MeitY GENESIS, SSIP and Startup Gujarat support.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Electronics & Robotics",
      "AI/ML",
      "AR/VR",
      "Design Tech",
      "Cybersecurity",
      "Industrial Design",
      "IT/ITeS",
      "CleanTech",
      "FinTech",
      "HealthTech"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://karnavatiuniversity.edu.in/incubators/",
    "websiteUrl": "https://kiif.org",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the 'Apply for Incubation' form linked on the university's Incubators page; scheme-specific forms (GENESIS, SSIP, Startup Gujarat) are linked on kiif.org.",
    "sourceUrl": "https://kiif.org",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "kiit-tbi",
    "name": "KIIT Technology Business Incubator (KIIT-TBI)",
    "type": "incubator",
    "summary": "Incubator at KIIT that channels many government schemes to startups, including SISFS (grant up to Rs 20 lakh or debt up to Rs 50 lakh for DPIIT-recognised startups under two years old), BIRAC BIG, NIDHI, TIDE 2.0 and GENESIS.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Sector-agnostic",
      "Healthcare",
      "Agri Tech",
      "Industry 4.0",
      "Clean Tech",
      "AI/ML/VR",
      "Edutech",
      "Social Innovation",
      "Defence Innovation"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "SISFS: grant up to Rs 20 lakh, or debt/convertible debenture up to Rs 50 lakh"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://kiitincubator.in/sisfs-3/",
    "websiteUrl": "https://kiitincubator.in",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "SISFS applications are accepted through the year via the Startup India Seed Fund portal; other schemes and incubation via kiitincubator.in/incubate.",
    "sourceUrl": "https://kiitincubator.in/sisfs-3/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "kl-technology-incubators-foundation",
    "name": "KL Technology Incubators Foundation (KLTIF), KL University",
    "type": "incubator",
    "summary": "DST-supported incubator at KL Deemed to be University that funds startups through a KL Seed Fund, MeitY TIDE 2.0 (EiR and grant tracks), the Startup India Seed Fund Scheme, a scale-up fund and GENESIS.",
    "offers": "mixed",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.kluniversity.in/edcnew/default.aspx",
    "websiteUrl": "https://www.kltif.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "The KLTIF page has an Apply button; eligibility and intake timing are not published.",
    "sourceUrl": "https://www.kluniversity.in/edcnew/default.aspx",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "kle-ctie",
    "name": "KLE Centre for Technology Innovation & Entrepreneurship (KLE CTIE), KLE Technological University",
    "type": "incubator",
    "summary": "DST-recognised incubator at KLE Technological University, Hubballi, offering NIDHI seed support (Rs 10 lakh to 1 crore), SISFS (grant up to Rs 20 lakh, investment up to Rs 50 lakh) and TIDE 2.0 grants.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": 400000,
      "maxInr": 10000000,
      "text": "TIDE 2.0 EiR up to Rs 4 lakh, grants up to Rs 7 lakh, scale-up up to Rs 40 lakh; SISFS grant up to Rs 20 lakh / investment up to Rs 50 lakh; NIDHI SSS Rs 10 lakh to 1 crore"
    },
    "location": "india",
    "city": "Hubballi",
    "applyUrl": "https://klectie.com/funding",
    "websiteUrl": "https://klectie.com",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the 'Apply Now' option on the CTIE site or write to ctie@kletech.ac.in; HEX (ESDM) is awaiting its second programme announcement.",
    "sourceUrl": "https://klectie.com/funding",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "tbi-kec-kongu",
    "name": "Technology Business Incubator, Kongu Engineering College (TBI@KEC)",
    "type": "incubator",
    "summary": "Incubator at Kongu Engineering College offering resident incubatees a milestone-linked seed loan of up to Rs 25 lakh at 5% interest, plus schemes such as NIDHI PRAYAS, NIDHI EiR and the EDII-TN innovation voucher.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Seed fund loan up to Rs 25 lakh at 5% interest, released in instalments"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://tbi-kec.org/seedfund/",
    "websiteUrl": "https://tbi-kec.org",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Seed fund open to resident incubatees (3 months' residency) that are Indian private limited companies; the last printed seed-fund deadline was 26 May 2024, so confirm the current call.",
    "sourceUrl": "https://tbi-kec.org/seedfund/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "lvpei-bionest",
    "name": "LVPEI BioNEST (L V Prasad Eye Institute)",
    "type": "incubator",
    "summary": "BIRAC-funded incubator at L V Prasad Eye Institute focused on ophthalmology, vision sciences and wider healthcare, offering prototyping, clinical validation, regulatory guidance, mentoring and investor connections.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Ophthalmology",
      "MedTech",
      "HealthTech",
      "Assistive Technology",
      "Therapeutics",
      "Biopharma",
      "AI in healthcare"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.lvpei.org/services/innovation-product-development/incubation/",
    "websiteUrl": "https://www.lvpei.org",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply by email to incubation@lvpei.org via the 'Apply Now' button.",
    "sourceUrl": "https://www.lvpei.org/services/innovation-product-development/incubation/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "aic-muj",
    "name": "AIC-MUJ Incubation Foundation (Manipal University Jaipur)",
    "type": "incubator",
    "summary": "Atal Incubation Centre at Manipal University Jaipur offering a 12-18 month incubation for startups with a prototype or MVP, plus access to AIM seed funding (up to Rs 50 lakh) and SISFS.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "AIM Seed Fund up to Rs 50 lakh; SISFS listed as up to Rs 1 crore"
    },
    "location": "india",
    "city": "Jaipur",
    "applyUrl": "https://aicmuj.com/programs-services",
    "websiteUrl": "https://aicmuj.com",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Incubation requires a working prototype/MVP, a founding team and market validation; apply via the Apply Now option on the programmes page.",
    "sourceUrl": "https://aicmuj.com/programs-services",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "marwadi-university-muiir",
    "name": "Marwadi University Centre for Innovation, Incubation & Research (MUIIR)",
    "type": "incubator",
    "summary": "Marwadi University's innovation centre, a nodal centre for Gujarat's SSIP, NewGen IEDC and Startup Gujarat schemes, offering prototype support, IP help and links to angel investors and venture catalysts.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://emp.marwadiuniversity.ac.in:553/startup/new-formal-application.aspx",
    "websiteUrl": "https://www.marwadiuniversity.ac.in/muiir/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply through the startup application form linked from the MUIIR page; funding amounts and eligibility are not published.",
    "sourceUrl": "https://marwadiuniversity.ac.in/muiir",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "mu-ventures-masters-union",
    "name": "MU Ventures (Masters' Union)",
    "type": "vc",
    "summary": "Masters' Union's venture arm backing builders under 25 at idea and pre-seed stage; its live Dropout Fund writes Rs 15 lakh cheques to school, UG and PG dropouts, with Founders' and Creator funds announced.",
    "offers": null,
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": 1500000,
      "maxInr": 1500000,
      "text": "Dropout Fund: Rs 15 lakh; Founders' Fund (upcoming) Rs 15-20 lakh; Creator Fund (upcoming) Rs 10 lakh"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://ventures.mastersunion.org/apply",
    "websiteUrl": "https://ventures.mastersunion.org",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Only applicants under 25; applications reviewed on a rolling basis. Masters' Union students can also get a Founder Fellowship of Rs 50,000 a month for up to a year.",
    "sourceUrl": "https://ventures.mastersunion.org",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "emergent-ventures-mercatus",
    "name": "Emergent Ventures (Mercatus Center, George Mason University)",
    "type": "foundation",
    "summary": "Mercatus Center's fellowship and grant programme for people worldwide with ambitious ideas, including a dedicated India tranche; grant size is project-specific and profit-making projects are allowed.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "No typical grant range; amounts are project-specific, including very small grants"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://mercatus.tfaforms.net/5099527",
    "websiteUrl": "https://www.mercatus.org",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Applicants must be 13+; one application per person and project; AI-written applications are rejected.",
    "sourceUrl": "https://www.mercatus.org/emergent-ventures",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "mutbi-manipal",
    "name": "Manipal Universal Technology Business Incubator (MUTBI)",
    "type": "incubator",
    "summary": "MAHE's incubator in Manipal offers pre-incubation, 18-month incubation with possible seed funding after six months, and the Provenance idea programme with funding of up to Rs 10 lakh; incubatees pay rent and give MUTBI equity.",
    "offers": null,
    "stages": [
      "idea"
    ],
    "sectors": [
      "Medical devices",
      "Diagnostics",
      "AI & wearables",
      "IoT",
      "Blockchain",
      "Drug delivery",
      "Regenerative medicine",
      "Healthcare",
      "IT"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Provenance programme: up to Rs 10 lakh; incubation seed funding amount not published"
    },
    "location": "india",
    "city": "Manipal",
    "applyUrl": "https://www.manipal.edu/research/innovation-and-entrepreneurship/mutbi",
    "websiteUrl": "https://www.manipal.edu/research/innovation-and-entrepreneurship/mutbi",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Submit an executive summary, business plan and pitch deck for committee review; contact mutbi.mit@manipal.edu. No open call listed.",
    "sourceUrl": "https://www.manipal.edu/research/innovation-and-entrepreneurship/mutbi",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "navrachana-innovation-foundation",
    "name": "Navrachana Innovation Foundation (Navrachana University, Vadodara)",
    "type": "incubator",
    "summary": "Navrachana University's incubator supports design-led and impact ideas with mentoring, investor exposure and grant routes such as Gujarat's SSIP seed support and the MSME Innovative Scheme incubation component.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Design",
      "Sustainability",
      "Healthcare",
      "Agritech",
      "Circular economy",
      "Traditional knowledge systems",
      "Tech-based solutions",
      "Heritage conservation"
    ],
    "cheque": null,
    "location": "india",
    "city": "Vadodara",
    "applyUrl": "https://nuv.ac.in/innovation",
    "websiteUrl": "https://nuv.ac.in/innovation",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply through the Startup Form on the innovation page; review process and timelines not published.",
    "sourceUrl": "https://nuv.ac.in/innovation",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "newton-school-of-technology-startx",
    "name": "Newton School of Technology (StartX Seed Fund)",
    "type": "incubator",
    "summary": "NST's StartX fund, open only to students enrolled in its programme, offers pre-seed grants of up to Rs 10 lakh, development grants of up to Rs 50,000, mentoring and a pitch day for tech projects.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Pre-seed grant up to Rs 10 lakh; development grant up to Rs 50,000; total fund up to Rs 1 crore"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://www.newtonschool.co/nst-entrepreneurship",
    "websiteUrl": "https://www.newtonschool.co/nst-entrepreneurship",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Last registration date shown was 9 August 2026; NST students only, via ideation, prototype and MVP reviews.",
    "sourceUrl": "https://www.newtonschool.co/nst-entrepreneurship",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ftbi-nit-rourkela",
    "name": "Foundation for Technology & Business Incubation (FTBI), NIT Rourkela",
    "type": "incubator",
    "summary": "NIT Rourkela's incubator runs DST NIDHI-PRAYAS (up to Rs 10 lakh for physical tech prototypes), NIDHI-EIR, MeitY GENESIS for Tier 2/3 startups, grants and seed loans, plus incubation.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Manufacturing",
      "Agriculture",
      "Healthcare",
      "Clean-tech",
      "Energy",
      "Water",
      "IoT"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "NIDHI-PRAYAS: up to Rs 10 lakh per innovator/startup"
    },
    "location": "india",
    "city": "Rourkela",
    "applyUrl": "https://www.ftbi-nitrkl.org/join-ftbi",
    "websiteUrl": "https://www.ftbi-nitrkl.org/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Incubation: email a Form 2A business plan, pay Rs 300 application and Rs 2,000 admission fees, then an induction round. Check programme pages for open calls.",
    "sourceUrl": "https://www.ftbi-nitrkl.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nita-fiie-nit-agartala",
    "name": "NITA-FIIE (i-TBI, NIT Agartala)",
    "type": "incubator",
    "summary": "NIT Agartala's DST NIDHI-backed incubator in Tripura offers workspace, labs, mentoring and merit-based seed and grant support through NIDHI-PRAYAS and the Seed Support System for science and tech startups.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [
      "Science",
      "Engineering",
      "Technology"
    ],
    "cheque": null,
    "location": "india",
    "city": "Agartala",
    "applyUrl": "https://nitafiie.com/",
    "websiteUrl": "https://nitafiie.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No current call listed; contact nita-fiie@mail.nita.ac.in.",
    "sourceUrl": "https://nitafiie.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nmit-msme-business-incubator",
    "name": "NMIT MSME Business Incubator (Nitte Meenakshi Institute of Technology, Bengaluru)",
    "type": "incubator",
    "summary": "MSME-supported incubator at NMIT Bengaluru offering office space, mentoring, workshops, legal and admin help, and access to funding through its investor and funding-partner network.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://nitte.edu.in/nmit/msme-incubulation-center.php",
    "websiteUrl": "https://nitte.edu.in/nmit/msme-incubulation-center.php",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No application process published; contact the institute directly.",
    "sourceUrl": "https://nitte.edu.in/nmit/msme-incubulation-center.php",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nsut-iif",
    "name": "NSUT Innovation and Incubation Foundation (NSUT-IIF)",
    "type": "incubator",
    "summary": "NSUT's Delhi incubator offers two-year incubation with seed funding, mentoring and tech support, mainly for startups by NSUT students, alumni or faculty and other incubatees eligible under Delhi Government rules.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "New Delhi",
    "applyUrl": "https://nsutiif.in/apply",
    "websiteUrl": "https://nsutiif.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply page lists open calls (e.g. AI4Humanity 2026, Open Challenge Program 2.0, Startup India Seed Fund Scheme) without deadlines.",
    "sourceUrl": "https://nsutiif.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "psg-step",
    "name": "PSG-STEP (PSG College of Technology, Coimbatore)",
    "type": "incubator",
    "summary": "PSG-STEP, the technology incubator at PSG College of Technology, offers the DST NIDHI-PRAYAS grant of up to Rs 10 lakh for Indian innovators turning ideas into prototypes, alongside NIDHI-EIR support and incubation.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [
      "Manufacturing",
      "Agriculture",
      "Healthcare",
      "Clean-tech",
      "Energy",
      "Water",
      "IoT"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "NIDHI-PRAYAS prototype grant of up to Rs 10 lakh per innovator"
    },
    "location": "india",
    "city": "Coimbatore",
    "applyUrl": "https://psgstep.org/funding",
    "websiteUrl": "https://psgstep.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "PRAYAS excludes software-only projects and teaching academics; grantees must join PSG-STEP pre-incubation or incubation. Enquiries: step@psgtech.edu.",
    "sourceUrl": "https://psgstep.org/downloads/PRAYAS-Eligibility.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "pusa-krishi-icar-iari",
    "name": "Pusa Krishi, ICAR-IARI (ARISE & UPJA)",
    "type": "incubator",
    "summary": "Pusa Krishi, the agri-business incubator of ICAR-IARI, gives Indian agriculture and allied-sector startups grant-in-aid of up to Rs 5 lakh (ARISE, early stage) or up to Rs 25 lakh (UPJA, MVP stage) with incubation.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Agriculture",
      "Allied sectors"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "ARISE up to Rs 5 lakh; UPJA up to Rs 25 lakh grant-in-aid"
    },
    "location": "india",
    "city": "New Delhi",
    "applyUrl": "https://pusakrishi.in/programs_categories/upja/",
    "websiteUrl": "https://pusakrishi.in/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "2026-27 calls ran 17 April to 17 May 2026 and are closed; applications are free and taken directly from startups. Contact connect@pusakrishi.in for future rounds.",
    "sourceUrl": "https://pusakrishi.in/programs_categories/arise/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "rayat-bahra-university-incubation-cell",
    "name": "Rayat Bahra University (Incubation & Entrepreneurship Cell, BRIKC)",
    "type": "incubator",
    "summary": "The Incubation & Entrepreneurship Cell at Rayat Bahra University offers seed funding, mentorship and infrastructure to startup ideas from its own students, faculty and researchers.",
    "offers": null,
    "stages": [
      "idea"
    ],
    "sectors": [
      "Sustainable technologies",
      "Smart agriculture",
      "IoT",
      "EdTech"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://rbuchd.in/incubation",
    "websiteUrl": "https://rbuchd.in/incubation",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Submit ideas through the Idea Submission Form on the incubation page; open to RBU students, faculty and researchers. Funding amounts not published.",
    "sourceUrl": "https://rbuchd.in/incubation",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "rice-business-plan-competition",
    "name": "Rice University (Rice Business Plan Competition)",
    "type": "accelerator",
    "summary": "Rice Alliance at Rice University hosts the Rice Business Plan Competition in Houston, where collegiate student founders compete for over $1 million in cash, investment and prizes, with every team receiving a cash prize.",
    "offers": "mixed",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "More than USD 1 million in cash, investments and prizes across teams"
    },
    "location": "global",
    "city": "Houston",
    "applyUrl": "https://rbpc.rice.edu/",
    "websiteUrl": "https://alliance.rice.edu/",
    "applications": "cohort",
    "deadline": "2027-01-29",
    "cohortNote": "2027 applications open 9 November 2026 and close 29 January 2027; competition runs 8-10 April 2027. Student founders only.",
    "sourceUrl": "https://rbpc.rice.edu/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "runway-incubator-upes",
    "name": "Runway Incubator (UPES, Dehradun)",
    "type": "incubator",
    "summary": "Runway, the UPES incubator, supports sector-agnostic startups from anywhere in India from idea to early revenue with mentoring, grants and angel investment, with listed investments of Rs 10-15 lakh.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": 1000000,
      "maxInr": 1500000,
      "text": "Listed portfolio investments of Rs 10 lakh to Rs 15 lakh"
    },
    "location": "india",
    "city": "Dehradun",
    "applyUrl": "https://www.runwayincubator.com/apply",
    "websiteUrl": "https://www.runwayincubator.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply online choosing the grants or angel investment track; Runway says it responds within 15 days. Recent pre-incubation calls closed in September 2026.",
    "sourceUrl": "https://www.runwayincubator.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sandip-tbi",
    "name": "Sandip TBI (Nashik)",
    "type": "incubator",
    "summary": "Sandip TBI is a not-for-profit technology business incubator in Nashik offering incubation, acceleration and investment, and implementing the Startup India Seed Fund Scheme and MeitY TIDE 2.0 for startups.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Nashik",
    "applyUrl": "https://www.sandipincubator.org/",
    "websiteUrl": "https://www.sandipincubator.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Enquire via the Enquire Now form on the website; scheme amounts and eligibility are not published on the homepage.",
    "sourceUrl": "https://www.sandipincubator.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "savli-technology-and-business-incubator",
    "name": "Savli Technology and Business Incubator (STBI, Vadodara)",
    "type": "incubator",
    "summary": "STBI, run by Gujarat's Department of Science & Technology near Vadodara, invests up to Rs 30 lakh equity via BIRAC SEED Fund in its tech incubatees (under 5 years old, turnover under Rs 25 crore), prioritising biotech.",
    "offers": "equity",
    "stages": [
      "seed"
    ],
    "sectors": [
      "Biotech",
      "Biomedical"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 3000000,
      "text": "BIRAC SEED Fund support as equity of up to Rs 30 lakh per startup"
    },
    "location": "india",
    "city": "Vadodara",
    "applyUrl": "https://stbi.gujarat.gov.in/Index.aspx?MenuId=25&Redirect=4&Languages=1",
    "websiteUrl": "https://stbi.gujarat.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Must be an STBI incubatee at investment; apply via the online form on the SEED Support page. STBI also lists NIDHI Seed Support, NIDHI PRAYAS and a Growth Fund.",
    "sourceUrl": "https://stbi.gujarat.gov.in/Index.aspx?MenuId=25&Redirect=4&Languages=1",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "scaler-school-of-technology-innovation-lab",
    "name": "Scaler School of Technology (Innovation Lab, Bengaluru)",
    "type": "incubator",
    "summary": "Scaler School of Technology's Innovation Lab incubates deep-tech startups built by its own undergraduate students and says it provides funding support to them; amounts are not published.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Deep tech"
    ],
    "cheque": null,
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://www.scaler.com/school-of-technology/",
    "websiteUrl": "https://www.scaler.com/school-of-technology/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Only for enrolled SST undergraduate students; no public application process for outside founders.",
    "sourceUrl": "https://www.scaler.com/school-of-technology/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sscbs-innovation-incubation-foundation",
    "name": "SSCBS Innovation & Incubation Foundation (SIIF), University of Delhi",
    "type": "incubator",
    "summary": "Not-for-profit Section 8 incubator of Shaheed Sukhdev College of Business Studies, set up under the Delhi government incubation policy, offering mentoring, co-working and seed funding through the Startup India Seed Fund Scheme.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Delhi",
    "applyUrl": "https://www.siif.in/New_Proposals",
    "websiteUrl": "https://www.siif.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the New Proposals page, email or walk-in; shortlisted founders submit a pitch deck and face an internal panel. No open call or deadline listed.",
    "sourceUrl": "https://www.siif.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sharda-launchpad",
    "name": "Sharda Launchpad Federation (Sharda University)",
    "type": "incubator",
    "summary": "Section 8 incubator of Sharda University in Greater Noida running incubation programmes and listing funding routes such as a student innovation seed fund, a NIDHI i-TBI ignition grant and UP Startup Policy prototype grants.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Greater Noida",
    "applyUrl": "https://slp.accubate.app/ext/form/13493/1/apply",
    "websiteUrl": "https://launchpad.sharda.ac.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Join via the Accubate form linked from the site; no deadlines published for the listed funding schemes.",
    "sourceUrl": "https://launchpad.sharda.ac.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sies-incubation-centre",
    "name": "SIES Incubation Centre (SIES College of Management Studies)",
    "type": "incubator",
    "summary": "Incubation centre linked from SIES College of Management Studies, set up for the SIES student community, offering an incubation programme for idea and MVP stage startups with funding assistance and investor networking.",
    "offers": null,
    "stages": [
      "idea"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.siesincubationcentre.in/service",
    "websiteUrl": "https://www.siesincubationcentre.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply through the Apply Now form on the incubation page; process is review, pitch, then onboarding. Aimed at the SIES student community.",
    "sourceUrl": "https://www.siesincubationcentre.in/service",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "siic-iit-kanpur",
    "name": "SIIC IIT Kanpur (Startup Incubation & Innovation Centre)",
    "type": "incubator",
    "summary": "IIT Kanpur's startup incubator; registered incubatee companies can seek a seed loan after three months of incubation, and SIIC also processes DSIR PRISM prototype grants of up to Rs 50 lakh.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Deep tech"
    ],
    "cheque": {
      "minInr": 1500000,
      "maxInr": 2500000,
      "text": "Seed loan of Rs 15-25 lakh for registered incubated companies, subject to fund availability; PRISM prototype grant up to Rs 50 lakh"
    },
    "location": "india",
    "city": "Kanpur",
    "applyUrl": "https://www.siicincubator.com/",
    "websiteUrl": "https://www.siicincubator.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Seed loan applications only after three months of incubation at SIIC, per SIIC seed funding guidelines.",
    "sourceUrl": "https://iitk.ac.in/new/funding-options",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sri-indu-incubation-centre",
    "name": "Sri Indu College of Engineering and Technology Incubation Centre",
    "type": "incubator",
    "summary": "College incubation centre offering pre-incubation, an innovation lab, mentoring and financial support for approved ideas after expert committee review; applications are taken once per semester.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://sriindu.ac.in/incubation-centre/",
    "websiteUrl": "https://sriindu.ac.in/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Applications accepted once per semester; no online form published, contact the college.",
    "sourceUrl": "https://sriindu.ac.in/incubation-centre/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "srcas-innovation-centre",
    "name": "Sri Ramakrishna Innovation Centre (Sri Ramakrishna College of Arts and Science)",
    "type": "incubator",
    "summary": "College innovation centre with a pre-incubation policy whose stated aims include seed funding and workspace for students developing ideas into commercial products; aimed at the college's students.",
    "offers": null,
    "stages": [
      "idea"
    ],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.srcas.ac.in/resources/innovation-center/",
    "websiteUrl": "https://www.srcas.ac.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Pre-incubation application form linked on the innovation centre page; no seed fund amounts published.",
    "sourceUrl": "https://www.srcas.ac.in/resources/innovation-center/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sri-sairam-techno-incubator-foundation",
    "name": "Sri Sairam Techno Incubator Foundation (Chennai)",
    "type": "incubator",
    "summary": "Incubator on the Sairam campus in Chennai supporting students, faculty and external startups at idea, prototype or early-revenue stage with labs, mentoring and investor access, focused on defence, drones, robotics, healthcare and agritech.",
    "offers": null,
    "stages": [
      "idea"
    ],
    "sectors": [
      "Defence & aerospace",
      "Drones",
      "Robotics",
      "Healthcare",
      "Agriculture",
      "Waste management",
      "Additive manufacturing"
    ],
    "cheque": null,
    "location": "india",
    "city": "Chennai",
    "applyUrl": "https://www.sairamincubation.com/",
    "websiteUrl": "https://www.sairamincubation.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the Apply for incubation button on the site or incubation@sairam.edu.in; no open calls listed.",
    "sourceUrl": "https://www.sairamincubation.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "srm-dei-srmist",
    "name": "SRM Institute of Science and Technology (Directorate of Entrepreneurship and Innovation)",
    "type": "incubator",
    "summary": "SRM IST's entrepreneurship directorate incubates startups with workspace, mentoring and funding support, and runs the Startup India Seed Fund Scheme for early-stage concept validation, prototyping and market entry.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://srmdei.accubate.app/ext/form/23965/1/apply",
    "websiteUrl": "https://www.srmdei.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply through the online incubation form; no deadlines or seed amounts are published on the site.",
    "sourceUrl": "https://www.srmdei.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "srm-ap-hatchlab-research-centre",
    "name": "Hatchlab Research Centre (SRM University AP)",
    "type": "incubator",
    "summary": "SRM University AP's incubator implements MeitY GENESIS, offering pilot funding up to Rs 40 lakh and matching investment up to Rs 50 lakh to DPIIT startups in Tier-II/III cities, and has sanctioned Rs 5 lakh EiR grants.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Health-Tech",
      "AI/ML",
      "IoT",
      "Fintech",
      "Robotics",
      "Deep Tech",
      "Cybersecurity",
      "ICT",
      "Ed-Tech",
      "Blockchain",
      "Manufacturing"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "MeitY GENESIS: pilot funding up to Rs 40 lakh; matching investment up to Rs 50 lakh; EiR grants of Rs 5 lakh sanctioned"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://forms.gle/3zM5tMNR7E5FKFWT7",
    "websiteUrl": "https://www.srmap.edu.in/entrepreneurship/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "The last GENESIS call closed 31 Oct 2025 and was open only to DPIIT startups in Tier-II/III cities with a prototype or MVP; general incubation applications use the Apply Now form.",
    "sourceUrl": "https://www.srmap.edu.in/entrepreneurship/hatchlab-research-centre/schemes-funding/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ssu-innovation-tech-foundation",
    "name": "SSU Innovation Tech Foundation (Sri Sri University iTBI)",
    "type": "incubator",
    "summary": "Sri Sri University's DST-NIDHI inclusive TBI runs an 18-month incubation programme and a milestone-based, non-dilutive Startup Ignition Grant of up to Rs 10 lakh for technology and science-backed startups.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "DeepTech",
      "AI & Advanced Computing",
      "AgriTech & Bio-Innovations",
      "CleanTech, EV & Sustainability",
      "HealthTech & Diagnostics"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Startup Ignition Grant up to Rs 10 lakh, milestone-based"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://forms.gle/cTGivqucKd9LJgw38",
    "websiteUrl": "https://www.ssuinnovationtech.co.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Ignition Grant and incubation applications via the online form; no closing date listed. Grant subject to DST-NIDHI eligibility and committee approval.",
    "sourceUrl": "https://www.ssuinnovationtech.co.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "tbi-kiet",
    "name": "TBI-KIET (KIET Group of Institutions, Ghaziabad)",
    "type": "incubator",
    "summary": "KIET's technology business incubator supports first-generation tech founders in ICT, robotics and e-mobility with 12-24 month incubation, seed funding under NSTEDB and Startup India programmes, and investor connections.",
    "offers": null,
    "stages": [],
    "sectors": [
      "ICT",
      "Robotics",
      "E-mobility"
    ],
    "cheque": null,
    "location": "india",
    "city": "Ghaziabad",
    "applyUrl": "https://www.tbi-kiet.in/incubation",
    "websiteUrl": "https://www.tbi-kiet.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the incubation form on the site; shortlisted startups pitch. Also links to a MeitY GENESIS investment application. No amounts or deadlines published.",
    "sourceUrl": "https://www.tbi-kiet.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "tides-iit-roorkee",
    "name": "TIDES Business Incubator (IIT Roorkee)",
    "type": "incubator",
    "summary": "IIT Roorkee's incubator offers Startup India Seed Fund support of up to Rs 20 lakh as a grant for proof of concept and prototyping and up to Rs 50 lakh as investment for market entry, plus TIDE 2.0 support.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "SISFS: grant up to Rs 20 lakh; investment up to Rs 50 lakh"
    },
    "location": "india",
    "city": "Roorkee",
    "applyUrl": "https://tides.iitr.ac.in/programs/startup-india-seed-fund-scheme-(sisfs)",
    "websiteUrl": "https://tides.iitr.ac.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "SISFS is listed as a year-round scheme; needs a tech-based startup with at least 51% Indian promoter holding and under Rs 10 lakh prior government support.",
    "sourceUrl": "https://tides.iitr.ac.in/programs/startup-india-seed-fund-scheme-(sisfs)",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "tih-iit-bombay-aarohan",
    "name": "IIT Bombay Technology Innovation Hub (Aarohan 7.0)",
    "type": "incubator",
    "summary": "IIT Bombay's IoT innovation hub invests up to Rs 1 crore as equity or CCPS, released by milestones, in DPIIT-recognised IoT startups whose products are at TRL 6 or above, with mentoring and lab access.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "IoT",
      "Autonomous systems",
      "Agriculture",
      "Infrastructure",
      "Healthcare",
      "Animal husbandry & dairy"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Up to Rs 1 crore as equity or CCPS, milestone-based"
    },
    "location": "india",
    "city": "Mumbai",
    "applyUrl": "https://tihiitb.org/programs/innovation-entrepreneurship-development/aarohan-7/",
    "websiteUrl": "https://tihiitb.org/",
    "applications": "cohort",
    "deadline": "2026-11-22",
    "cohortNote": "Aarohan 7.0 is for deployment and commercialisation-stage startups, not idea stage; at least 51% Indian promoter holding required.",
    "sourceUrl": "https://tihiitb.org/programs/innovation-entrepreneurship-development/aarohan-7/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "tihan-iit-hyderabad",
    "name": "TiHAN (IIT Hyderabad)",
    "type": "incubator",
    "summary": "IIT Hyderabad's autonomous navigation hub funds startups with Rs 15 lakh over 12 months plus mentoring and infrastructure, for Indian startups in autonomous vehicles, drones and related mobility technologies.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Autonomous navigation",
      "Drones & UAVs",
      "Smart mobility",
      "Robotics",
      "IoT"
    ],
    "cheque": {
      "minInr": 1500000,
      "maxInr": 1500000,
      "text": "Rs 15 lakh over 12 months"
    },
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://tihan.iith.ac.in/callforproposalstartup.html",
    "websiteUrl": "https://tihan.iith.ac.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Rolling call; needs 51%+ Indian ownership, DPIIT registration and incubation in a government-supported tech park. Submit Annexure A via the linked form.",
    "sourceUrl": "https://tihan.iith.ac.in/callforproposalstartup.html",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "uttishthati-foundation-itbi-nit-hamirpur",
    "name": "Uttishthati Foundation i-TBI (NIT Hamirpur)",
    "type": "incubator",
    "summary": "DST-sponsored inclusive technology incubator at NIT Hamirpur, Himachal Pradesh, offering mentoring, prototyping space and an Ignition grant of up to Rs 10 lakh for startups in listed regional and tech focus areas.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [
      "AI",
      "Renewable energy",
      "Climate & environment",
      "Smart infrastructure",
      "Disaster management",
      "Hill agriculture",
      "Medicinal plants",
      "Supply chain & food processing"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Ignition grant up to Rs 10 lakh"
    },
    "location": "india",
    "city": "Hamirpur",
    "applyUrl": "https://nith.ac.in/uploads/topics/itbi-dst-uttishthati-foundation17262346778113.pdf",
    "websiteUrl": "https://nith.ac.in/ITBI/index.html",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Official call notice links to an online application form; no deadline is printed and the notice is undated, so confirm status with itbinith.uttishthati@gmail.com.",
    "sourceUrl": "https://nith.ac.in/uploads/topics/itbi-dst-uttishthati-foundation17262346778113.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "vel-tech-tbi",
    "name": "Vel Tech Technology Business Incubator (Chennai)",
    "type": "incubator",
    "summary": "DST NIDHI Centre of Excellence at Vel Tech in Avadi, Chennai, offering no-charge incubation and running NIDHI PRAYAS (up to Rs 10 lakh idea-to-prototype grants), Seed Support and Startup India Seed Fund schemes.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "AI/ML",
      "3D printing",
      "E-waste & plastic waste",
      "Manufacturing",
      "Biotechnology",
      "Automobile",
      "Renewable energy",
      "Agriculture",
      "Drones"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "NIDHI PRAYAS grant up to Rs 10 lakh per innovator; other seed schemes available"
    },
    "location": "india",
    "city": "Chennai",
    "applyUrl": "https://veltechtbi.com/nidhi-prayas/",
    "websiteUrl": "https://veltechtbi.com/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "NIDHI PRAYAS Year 5 call is closed; PRAYAS excludes pure software, e-commerce and app projects. Contact incubation@veltechtbi.com for incubation and seed fund intake.",
    "sourceUrl": "https://veltechtbi.com/nidhi-prayas/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "vjti-tbi-foundation",
    "name": "VJTI TBI Foundation (Mumbai)",
    "type": "incubator",
    "summary": "Technology business incubator at VJTI Mumbai offering low-fee workspace, labs, mentoring and investor connect for DPIIT-registered startups under 7 years old, preferably in clean-tech, energy, IoT, cloud and cybersecurity.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Clean-tech",
      "Energy",
      "IoT",
      "Cloud computing",
      "Cybersecurity"
    ],
    "cheque": null,
    "location": "india",
    "city": "Mumbai",
    "applyUrl": "https://vjti-tbi.in/apply.php",
    "websiteUrl": "https://vjti-tbi.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply page says it is currently not accepting incubation applications, though the homepage promotes a Cohort 8 form; no own seed fund is described.",
    "sourceUrl": "https://vjti-tbi.in/eligibility.php",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "wainganga-incubation-foundation",
    "name": "Wainganga Incubation Foundation (WCEM, Nagpur)",
    "type": "incubator",
    "summary": "Incubator at Wainganga College of Engineering and Management, Nagpur, offering incubation, acceleration and mentoring, with a venture fund and angel network that provide seed funding to early-stage tech startups.",
    "offers": null,
    "stages": [
      "seed"
    ],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Nagpur",
    "applyUrl": "https://wif.wcem.edu.in/startup",
    "websiteUrl": "https://wif.wcem.edu.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply through the online incubation form; funding amounts and terms are not published.",
    "sourceUrl": "https://wif.wcem.edu.in/investment",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "xceed-xlri-incubator",
    "name": "XCEED - XLRI Incubator (Jamshedpur)",
    "type": "incubator",
    "summary": "XLRI's startup incubator offering mentoring, legal and financial support, co-working in Jamshedpur, Delhi or virtually, and access to funding through VC and investor connects.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Jamshedpur",
    "applyUrl": "https://xceed.xlri.ac.in/",
    "websiteUrl": "https://xceed.xlri.ac.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the Join/Apply section on the site or email xceed@xlri.ac.in; no own seed fund amounts are published.",
    "sourceUrl": "https://xceed.xlri.ac.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "yenepoya-technology-incubator",
    "name": "Yenepoya Technology Incubator (Mangaluru)",
    "type": "incubator",
    "summary": "Healthcare-focused incubator at Yenepoya, Mangaluru, offering physical or virtual incubation and running BIRAC programmes, the Startup India Seed Fund Scheme and an MSME incubator scheme for health startups.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Healthcare",
      "Medical devices",
      "Pharma",
      "Biotech"
    ],
    "cheque": null,
    "location": "india",
    "city": "Mangaluru",
    "applyUrl": "https://ytincubator.com/startup-application.php",
    "websiteUrl": "https://ytincubator.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Online incubation application open to startups at any phase; scheme amounts and calls are not listed.",
    "sourceUrl": "https://ytincubator.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "100unicorns",
    "name": "100Unicorns",
    "type": "accelerator",
    "summary": "Accelerator programme backed by its own funds (Fund I of USD 100 million and Fund II of USD 150 million), offering mentorship, sector networks, a global Demo Day and access to growth capital.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.100unicorns.in/",
    "websiteUrl": "https://www.100unicorns.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply via the Apply Now form linked on the homepage; cheque size and terms are not published.",
    "sourceUrl": "https://www.100unicorns.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "alchemist-accelerator",
    "name": "Alchemist Accelerator",
    "type": "accelerator",
    "summary": "US-based enterprise-focused accelerator that invests USD 60,000 to USD 1 million in pre-seed and seed startups led by technical founders building enterprise infrastructure and technology.",
    "offers": "equity",
    "stages": [
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Enterprise",
      "AI",
      "Deep tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "USD 60,000 to USD 1 million"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.alchemist.vc/pitch",
    "websiteUrl": "https://www.alchemist.vc/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Pitch via the online form; a select group of founders joins each year.",
    "sourceUrl": "https://www.alchemist.vc/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "alliance-accelerator",
    "name": "Alliance (New York)",
    "type": "accelerator",
    "summary": "Crypto-focused accelerator investing USD 400,000 via SAFE at a USD 4 million post-money valuation, with a 10-week programme starting in New York; pre-product founders and non-crypto-native startups can apply.",
    "offers": "equity",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Crypto",
      "AI",
      "Fintech",
      "Stablecoins",
      "Payments"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "USD 400,000 SAFE at USD 4M post-money, plus 1:1 token side letter"
    },
    "location": "global",
    "city": "New York",
    "applyUrl": "https://alliance.xyz/apply",
    "websiteUrl": "https://alliance.xyz/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "ALL19 regular admission deadline listed as November 18 (year not printed); programme starts January 11, 2027. Three cohorts a year.",
    "sourceUrl": "https://alliance.xyz/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ewor",
    "name": "EWOR (Fellowship)",
    "type": "accelerator",
    "summary": "Virtual-first fellowship that invests in founders from any industry: Ideation Fellows may get up to EUR 300k and Traction Fellows get EUR 500k via capped and uncapped SAFEs, plus mentoring by experienced founders.",
    "offers": "equity",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Ideation: up to EUR 300k; Traction: EUR 500k (part at a capped SAFE, rest uncapped SAFE with MFN)"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://ewor.com/apply/",
    "websiteUrl": "https://www.ewor.com",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Applications reviewed on a rolling basis within application cycles; EWOR aims to respond within three weeks. Ideation investment carries a 3% equity tuition fee.",
    "sourceUrl": "https://www.ewor.com/faq",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "forum-ventures",
    "name": "Forum Ventures (Accelerator)",
    "type": "accelerator",
    "summary": "16-week accelerator for pre-seed B2B software startups that invests USD 100K for 7.5% equity on a post-money SAFE; companies must have raised under USD 500K and have or be near an MVP. Runs remotely.",
    "offers": "equity",
    "stages": [
      "pre-seed"
    ],
    "sectors": [
      "B2B software",
      "AI"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "USD 100K for 7.5% on a post-money SAFE"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.forumvc.com/accelerator",
    "websiteUrl": "https://www.forumvc.com",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Apply via the Pitch Us form; Forum replies within 2-4 weeks. Offices in Toronto, New York and San Francisco but works with founders remotely.",
    "sourceUrl": "https://www.forumvc.com/accelerator",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "invention-engine-ace",
    "name": "Invention Engine (ACE $100k)",
    "type": "accelerator",
    "summary": "Six-month accelerator in Delhi NCR for early-stage AI and deeptech startups, offering up to USD 100K in unrestricted seed funding, 120+ hours of 1:1 founder mentorship and global customer feedback.",
    "offers": "equity",
    "stages": [
      "seed"
    ],
    "sectors": [
      "AI",
      "Deeptech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to USD 100K seed funding"
    },
    "location": "india",
    "city": "Delhi NCR",
    "applyUrl": "https://www.inventionengine.in/ace-ai",
    "websiteUrl": "https://www.inventionengine.in",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Site invites applications for cohort 2026; process includes 1:1 sessions and a 1-week in-house evaluation before offers.",
    "sourceUrl": "https://www.inventionengine.in/ace-ai",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "katapult-ocean",
    "name": "Katapult Ocean",
    "type": "vc",
    "summary": "Ocean impact investor backing startups worldwide in transport, circularity, ocean data, energy, and food and water, with tickets of EUR 150,000 to EUR 4 million from seed to Series B.",
    "offers": "equity",
    "stages": [
      "seed",
      "series-a"
    ],
    "sectors": [
      "Ocean impact",
      "Transportation",
      "Circularity",
      "Ocean data",
      "Energy",
      "Food & water"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "EUR 150,000 to EUR 4 million"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://katapultocean.com",
    "websiteUrl": "https://katapultocean.com",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Pitch through the form linked from the homepage; no open-call deadline listed.",
    "sourceUrl": "https://katapultocean.com",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "marwari-catalysts",
    "name": "Marwari Catalysts",
    "type": "accelerator",
    "summary": "Accelerator, venture studio and SEBI-registered Category-I AIF focused on founders from India's Tier 2 and Tier 3 cities, investing alongside founders and giving introductions to angels and VCs.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Jodhpur",
    "applyUrl": "https://www.marwaricatalysts.com/pitch-to-us.php",
    "websiteUrl": "https://www.marwaricatalysts.com",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Pitch via the Pitch to Us page; offices in Jodhpur, Jaipur, Mumbai and Bengaluru. Amounts not published.",
    "sourceUrl": "https://www.marwaricatalysts.com",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nextunicorn-fund",
    "name": "NextUnicorn.Fund",
    "type": "accelerator",
    "summary": "Runs stage-based programmes for tech founders, from Idea 2 Unicorn and co-founder matching to an accelerator and a VC fund for scaling startups; amounts and terms are not published.",
    "offers": null,
    "stages": [
      "idea"
    ],
    "sectors": [
      "Technology"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://nextunicorn.fund/contactus",
    "websiteUrl": "https://nextunicorn.fund",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply for the Accelerator or VC Fund through the online funding form; listed address is in Dover, Delaware, USA.",
    "sourceUrl": "https://nextunicorn.fund",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "pharmstars",
    "name": "PharmStars (Accelerator)",
    "type": "accelerator",
    "summary": "10-week pharma-focused accelerator for digital health startups with a product or prototype; startups completing it receive a USD 100,000 SAFE, but the programme charges USD 35,000 tuition.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "Digital health",
      "Pharma"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "USD 100,000 SAFE on completion; up to USD 500,000 in later rounds"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.pharmstars.com/accelerator-terms",
    "websiteUrl": "https://www.pharmstars.com",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Fall 2026 applications closed July 12, 2026; next cohort dates not posted. Tuition USD 35,000; only startups in countries where SAFEs are legal.",
    "sourceUrl": "https://www.pharmstars.com/accelerator-terms",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "soma-fellows",
    "name": "Soma Capital (Soma Fellows)",
    "type": "vc",
    "summary": "Soma Capital's Fellows programme offers builders up to USD 2M uncapped funding plus office space in San Francisco or New York, customer introductions and AI lab credits.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to USD 2M uncapped"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://somacap.com/fellows",
    "websiteUrl": "https://somacap.com",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply through the form linked on the Fellows page; terms and deadlines not published.",
    "sourceUrl": "https://somacap.com/fellows",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sosv",
    "name": "SOSV (HAX, SOSV NY, SOSV SF)",
    "type": "vc",
    "summary": "Deep tech VC making pre-seed investments of up to USD 550K through HAX, SOSV NY and SOSV SF; founders must relocate to the US for 4-6 months and software, fintech and crypto are excluded.",
    "offers": "equity",
    "stages": [
      "pre-seed"
    ],
    "sectors": [
      "Deep tech",
      "Life sciences",
      "Robotics",
      "Climate",
      "Medtech",
      "Hard tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to USD 550K at pre-seed"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://sosv.com/apply",
    "websiteUrl": "https://sosv.com",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply per programme via sosv.com/apply; more than one founder required and no prior VC seed round.",
    "sourceUrl": "https://sosv.com/will-sosv-invest-in-your-company/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "spinlab-hhl-accelerator",
    "name": "SpinLab - The HHL Accelerator (Leipzig)",
    "type": "accelerator",
    "summary": "Equity-free, fee-free acceleration programme in Leipzig, Germany with coaching and workshops; accepted startups receive non-dilutive funding, and a founder is asked to be on site Tuesday to Thursday.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Homepage cites up to EUR 50,000 free funding; FAQ mentions EUR 6,000 via the City of Leipzig"
    },
    "location": "global",
    "city": "Leipzig",
    "applyUrl": "https://www.spinlab.co/faq",
    "websiteUrl": "https://www.spinlab.co",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Apply with pitch deck and form via the site's Apply Now buttons; shortlisted teams pitch live after the deadline.",
    "sourceUrl": "https://www.spinlab.co",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "techstars",
    "name": "Techstars",
    "type": "accelerator",
    "summary": "Global accelerator running three-month, mentorship-driven programmes for early-stage startups, connecting founders with capital, investors and partners; current focus verticals are health, finance, space & defense and critical infrastructure.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Health",
      "Finance",
      "Space & Defense",
      "Critical Infrastructure"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://apply.techstars.com/",
    "websiteUrl": "https://www.techstars.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via apply.techstars.com; the accelerators page does not publish investment amounts or terms.",
    "sourceUrl": "https://www.techstars.com/accelerators",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "100-plus-accelerator",
    "name": "100+ Accelerator (AB InBev and partners)",
    "type": "corporate",
    "summary": "Corporate accelerator co-sponsored by AB InBev, Coca-Cola, Colgate-Palmolive, Danone, Mondelez and Unilever that funds and tests startup pilots of up to US$100K, with mentoring and an investor Demo Day.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to US$100,000 per startup pilot"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.100accelerator.com/",
    "websiteUrl": "https://www.100accelerator.com/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Site states applications are now closed and under review; subscribe on the site for future rounds.",
    "sourceUrl": "https://www.100accelerator.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "accenture-ventures",
    "name": "Accenture Ventures",
    "type": "corporate",
    "summary": "Accenture's venture arm manages a US$250M fund with 70+ active venture investments and offers startups strategic market access to large enterprise clients and co-innovation through Project Spotlight.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.accenture.com/us-en/about/ventures-index",
    "websiteUrl": "https://www.accenture.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No public application process is listed; contact Accenture via the site's Contact Us link.",
    "sourceUrl": "https://www.accenture.com/us-en/about/ventures-index",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "alibaba-cloud-ai-catalyst",
    "name": "Alibaba Cloud (AI Catalyst Program)",
    "type": "corporate",
    "summary": "Alibaba Cloud's startup programme gives selected startups up to US$120k in cloud credits, up to 2B free Model Studio tokens, POC coupons and expert office hours, with particular interest in AI video, image and model-aggregator startups.",
    "offers": "credits",
    "stages": [],
    "sectors": [
      "AI"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to US$120k in cloud credits plus up to 2B Model Studio tokens"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.alibabacloud.com/startup",
    "websiteUrl": "https://www.alibabacloud.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Submit the online form; successful applicants are notified by email within 4-5 business days.",
    "sourceUrl": "https://www.alibabacloud.com/startup",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "amazon-global-selling-propel",
    "name": "Amazon India (Global Selling Propel Startup Accelerator)",
    "type": "corporate",
    "summary": "Amazon India's accelerator for D2C consumer-goods brands selling on Amazon with a working product, revenue and an Indian trademark application, offering mentoring and US$100,000 in equity-free grants to the top three at Demo Day.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "D2C",
      "Consumer goods"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "US$100,000 total equity-free grants shared by top three Demo Day winners"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://sell.amazon.in/grow-your-business/amazon-global-selling/propel",
    "websiteUrl": "https://sell.amazon.in/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Page states registrations are closed (last round closed 31 August 2025); contact ags-propel@amazon.com for future cohorts.",
    "sourceUrl": "https://sell.amazon.in/grow-your-business/amazon-global-selling/propel",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "arm-flexible-access-for-startups",
    "name": "Arm (Flexible Access for Startups)",
    "type": "corporate",
    "summary": "Arm gives early-stage silicon startups with under US$50M in funding and under US$5M annual revenue $0 upfront access to Arm IP, tools, training and support for SoC prototyping, with licence fees due only at manufacture.",
    "offers": "credits",
    "stages": [],
    "sectors": [
      "Semiconductors"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.arm.com/products/flexible-access/startup",
    "websiteUrl": "https://www.arm.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply via the 'Apply now' registration form on the programme page.",
    "sourceUrl": "https://www.arm.com/products/flexible-access/startup",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "bmw-i-ventures",
    "name": "BMW Group (BMW i Ventures)",
    "type": "corporate",
    "summary": "BMW Group's venture capital fund, with US$1.1Bn+ under management and 90+ portfolio companies, invests in automotive-related startups such as batteries, EV charging, manufacturing tech and AI; BMW Startup Garage separately buys pilots from startups.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "Automotive",
      "Mobility",
      "Manufacturing",
      "AI"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.bmwiventures.com/",
    "websiteUrl": "https://www.bmwiventures.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No public application form; contact via the site. Startup Garage (venture client, not investment) applications at bmwstartupgarage.com.",
    "sourceUrl": "https://www.bmwiventures.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "boeing-india-build",
    "name": "Boeing India (BUILD Programme)",
    "type": "corporate",
    "summary": "Boeing's annual India programme that takes graduates, researchers and idea or pre-seed startups through bootcamps and pitch rounds via partner incubators, with Rs 10 lakh grants possible for top teams in aerospace, tech, social impact and sustainability.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Aerospace & defence",
      "Space tech",
      "IoT",
      "Robotics",
      "AI/ML",
      "Digital aviation",
      "Supply chain",
      "Social impact",
      "Healthcare devices",
      "Education",
      "Sustainability"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "High-performing teams can win a grant of Rs 10 lakh; funding not guaranteed"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://www.boeing.co.in/boeing-in-india/build",
    "websiteUrl": "https://www.boeing.co.in/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "2026 applications ran 3 Feb to 4 Apr 2026 through regional partner incubators (FSID, IISc Bangalore for Karnataka); startups must have a proof of concept but no funding, product or customers. Watch for the next annual call.",
    "sourceUrl": "https://www.boeing.co.in/boeing-in-india/build",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "bpcl-ankur",
    "name": "BPCL (Project Ankur / Ankur Fund)",
    "type": "corporate",
    "summary": "Bharat Petroleum's startup initiative, which has given grants to startups and runs the BPCL Ankur Fund to make equity investments in early-stage startups, mainly in sectors linked to BPCL's businesses.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Energy & sectors related to BPCL businesses"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://startup.bpcl.in/",
    "websiteUrl": "https://www.bharatpetroleum.in/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "The startup portal says applications for the 'Elevate' cohort are closed and new cohorts under the BPCL Ankur Fund will be announced.",
    "sourceUrl": "https://www.bharatpetroleum.in/bharat-petroleum-for/project-ankur.aspx",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "capgemini-ventures",
    "name": "Capgemini Ventures",
    "type": "corporate",
    "summary": "Capgemini's open innovation arm, which makes minority investments in B2B startups worldwide through the ISAI Cap Venture Fund, invests in VC funds as an LP and builds joint go-to-market partnerships with startups.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "B2B"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.capgemini.com/in-en/about-us/who-we-are/innovation-ecosystem/capgemini-ventures/",
    "websiteUrl": "https://www.capgemini.com/in-en/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Startups submit the 'Collaborate with us' form on the page; the team says it replies within 5 working days.",
    "sourceUrl": "https://www.capgemini.com/in-en/about-us/who-we-are/innovation-ecosystem/capgemini-ventures/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "cisco-investments",
    "name": "Cisco Investments",
    "type": "corporate",
    "summary": "Cisco's corporate venture arm, with an office in Bangalore, investing in startups across networking, security, cloud, data centre, IoT, collaboration and emerging tech, and giving portfolio companies access to Cisco's sales and customers.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Silicon & optics",
      "Services & CX",
      "Collaboration",
      "Cloud",
      "IT ops",
      "Security",
      "Enterprise networking",
      "IoT",
      "Emerging tech",
      "Mass scale infrastructure",
      "Data centre networking"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.ciscoinvestments.com/contact-us",
    "websiteUrl": "https://www.ciscoinvestments.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "No formal pitch process is published; founders send a message through the contact page.",
    "sourceUrl": "https://www.ciscoinvestments.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gitlab-for-startups",
    "name": "GitLab for Startups",
    "type": "corporate",
    "summary": "GitLab gives new, externally funded startups a free one-year Ultimate licence for up to 20 seats at seed stage (up to $5M raised) or 50% off at Series A/B (up to $20M raised); self-funded startups are not eligible.",
    "offers": "credits",
    "stages": [
      "pre-seed",
      "seed",
      "series-a"
    ],
    "sectors": [],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://about.gitlab.com/solutions/startups/",
    "websiteUrl": "https://about.gitlab.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply via the form on the page with proof of external funding (investor/accelerator page or Crunchbase/PitchBook profile); new customers only.",
    "sourceUrl": "https://about.gitlab.com/solutions/startups/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "oil-india-startup-fund",
    "name": "Oil India Limited (OIL Start-up Fund)",
    "type": "corporate",
    "summary": "Oil India's Start-up Fund gives DPIIT-recognised, technology-led startups with at least 51% Indian promoter shareholding early-stage financial and technical support, delivered with incubation through partner IITs.",
    "offers": null,
    "stages": [
      "idea",
      "growth"
    ],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://oileservice.oilindia.in/oilsuf/",
    "websiteUrl": "https://www.oil-india.com/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply only via the online portal (no fee); applications accepted year-round and processed half-yearly. Postal or email applications are rejected. Enquiries: startup@oilindia.in.",
    "sourceUrl": "https://www.oil-india.com/start-fund",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "maruti-suzuki-innovation",
    "name": "Maruti Suzuki India (Maruti Suzuki Innovation)",
    "type": "corporate",
    "summary": "Maruti Suzuki's innovation programmes (Nurture, Incubation, Accelerator, Mobility Challenge) offer mentoring, a paid proof of concept for winners and go-to-market support; its MSI Fund takes minority stakes in startups after a successful paid PoC. Focus is automotive and mobility use cases.",
    "offers": "equity",
    "stages": [
      "idea",
      "seed",
      "series-a",
      "growth"
    ],
    "sectors": [
      "Automotive",
      "Mobility"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.marutisuzukiinnovation.com/apply-now/incubation",
    "websiteUrl": "https://www.marutisuzukiinnovation.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Separate free application forms for Nurture, Incubation and Accelerator; programmes take no equity. Nurture and Incubation are for domestic startups; Accelerator and Mobility Challenge also accept international ones. No current deadline published.",
    "sourceUrl": "https://www.marutisuzukiinnovation.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "payu-startup-program",
    "name": "PayU Startup Program",
    "type": "corporate",
    "summary": "PayU's free, non-dilutive startup programme for early-stage startups building in India offers up to Rs 1 crore in partner platform credits, mentorship and community, plus a 12-week InFINity Accelerator that may include optional investment.",
    "offers": "credits",
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Up to Rs 1 crore in partner platform credits (perks, not cash)"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://payu.in/startup/",
    "websiteUrl": "https://payu.in",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Sign up via the PayU onboarding portal from the startup page; no programme fee. Investment through the InFINity Accelerator is optional and depends on eligibility.",
    "sourceUrl": "https://payu.in/startup/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "relx-environmental-challenge",
    "name": "RELX (Environmental Challenge)",
    "type": "corporate",
    "summary": "RELX's annual Environmental Challenge gives two USD 75,000 awards to for-profit or non-profit projects on clean water or sanitation and on ocean health, with early-stage projects preferred.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Water & Sanitation",
      "Ocean"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Two awards of USD 75,000 each (2026 round)"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.relx.com/corporate-responsibility/engaging-others/relx-group-environmental-challenge",
    "websiteUrl": "https://www.relx.com",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "2026 applications are closed; the site says the 2027 round opens in spring 2027.",
    "sourceUrl": "https://www.relx.com/corporate-responsibility/engaging-others/relx-group-environmental-challenge",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "salesforce-ventures",
    "name": "Salesforce Ventures",
    "type": "corporate",
    "summary": "Salesforce Ventures, Salesforce's investment arm, invests in enterprise technology companies from seed through growth stage, offering capital along with access to its community and network.",
    "offers": "equity",
    "stages": [
      "seed",
      "series-a",
      "growth"
    ],
    "sectors": [
      "Enterprise technology"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://salesforceventures.com",
    "websiteUrl": "https://salesforceventures.com",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "No formal application; founders reach the team through the Contact Us link on the site.",
    "sourceUrl": "https://salesforceventures.com",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "samsung-next",
    "name": "Samsung Next (Samsung Electronics venture arm)",
    "type": "corporate",
    "summary": "Samsung Next, Samsung Electronics' venture arm, makes minority non-lead investments of USD 50K to 25M at all stages in AI, robotics, digital health, services such as blockchain and frontier tech.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "AI",
      "Robotics",
      "Digital Health & MedTech",
      "Blockchain & stablecoins",
      "Frontier tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "USD 50K to USD 25M, minority non-lead positions"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.samsungnext.com/contact",
    "websiteUrl": "https://www.samsungnext.com",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Pitch by email (pitch@samsungnext.com) via the contact page; site says it invests across all stages.",
    "sourceUrl": "https://www.samsungnext.com",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "apnic-foundation-isif-asia",
    "name": "APNIC Foundation (ISIF Asia Grants)",
    "type": "foundation",
    "summary": "ISIF Asia gives grants to organisations, including private companies and entrepreneurial initiatives, registered in the APNIC Foundation's Asia Pacific service region (which includes India), for Internet development projects. Individuals cannot apply.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Internet & digital development"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Three grant tiers: up to USD 20,000, up to USD 50,000 or up to USD 75,000"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://apnic.foundation/grants/isif-asia/",
    "websiteUrl": "https://apnic.foundation/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "The ISIF Asia 2026 call for concept notes has closed; the official page says the next round is expected in 2027. It runs in two stages: a concept note, then a full application by invitation.",
    "sourceUrl": "https://apnic.foundation/grants/isif-asia/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "dbs-foundation",
    "name": "DBS Foundation (DBS Foundation Grant)",
    "type": "foundation",
    "summary": "Gives grants of up to SGD 250,000 to for-profit social enterprises and SMEs in Singapore, Hong Kong, India, Indonesia or Taiwan with at least two years of measured social impact; Indian applicants must meet FCRA conditions.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Essential needs",
      "Financial inclusion"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to SGD 250,000 per grant"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.dbs.com/foundation/grants.html",
    "websiteUrl": "https://www.dbs.com/foundation/default.page",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "2026 cycle closed on 13 July 2026; results expected by December 2026. Online application only; watch the site for the next call.",
    "sourceUrl": "https://www.dbs.com/foundation/grants.html",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "deshpande-startups",
    "name": "Deshpande Startups",
    "type": "incubator",
    "summary": "Sector-agnostic incubator supporting entrepreneurs in Karnataka and Telangana, running a 12-month incubation for startups past prototyping with fundraising support and investor access, plus government seed fund schemes.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": null,
    "location": "india",
    "city": "Karnataka",
    "applyUrl": "https://deshpandestartups.org/incubation/",
    "websiteUrl": "https://deshpandestartups.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the pitching contest or send a deck to incubation@dfmail.org; incubation takes 2% equity. SISFS seed fund call currently shown as closed.",
    "sourceUrl": "https://deshpandestartups.org/incubation/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "draper-richards-kaplan-foundation",
    "name": "Draper Richards Kaplan Foundation",
    "type": "foundation",
    "summary": "Provides early-stage social enterprises in Africa, Europe, India and the US with up to $300,000 over three years as unrestricted grants or investment, for organisations directly serving underserved communities.",
    "offers": "mixed",
    "stages": [
      "seed",
      "series-a"
    ],
    "sectors": [
      "Social impact"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to USD 300,000 over three years, plus up to USD 500,000 in-kind support"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.drkfoundation.org/apply/",
    "websiteUrl": "https://www.drkfoundation.org/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Applications accepted year round online; initial review takes about 8-10 weeks. For-profits typically Seed to Series A, under USD 15M post-money.",
    "sourceUrl": "https://www.drkfoundation.org/apply/overview/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "earthna-prize",
    "name": "Earthna (Earthna Prize)",
    "type": "foundation",
    "summary": "Runs the Earthna Prize, a US$1 million pool shared by four winners, open to incorporated NGOs, community groups and private sector entities worldwide that preserve or apply traditional knowledge for sustainability.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Sustainability"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "US$1 million prize pool shared among four winners"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.earthna.qa/earthna-prize-2026",
    "websiteUrl": "https://www.earthna.qa/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "2026 round closed (deadline was 20 July 2026); no next call announced.",
    "sourceUrl": "https://www.earthna.qa/earthna-prize-2026",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gates-foundation",
    "name": "Gates Foundation",
    "type": "foundation",
    "summary": "Awards grants through published requests for proposals and Grand Challenges calls, mostly to US 501(c)(3) and other tax-exempt organisations its staff identify; there is no open general application.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.gatesfoundation.org/about/how-we-work/grant-opportunities",
    "websiteUrl": "https://www.gatesfoundation.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply only to specific RFPs via the submission portal; Grand Challenges calls are listed separately. No current open call confirmed.",
    "sourceUrl": "https://www.gatesfoundation.org/about/how-we-work/grant-opportunities",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "global-entrepreneurship-network",
    "name": "Global Entrepreneurship Network (GEN)",
    "type": "foundation",
    "summary": "Global network that links founders to investors, mentors and startup competitions, and runs a Small Business Grants Program whose past rounds mostly targeted specific US small-business groups.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.genglobal.org/sbgp",
    "websiteUrl": "https://www.genglobal.org",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "GEN's grants page says no grant applications are open and new programmes are coming soon. Competitions and Investor Connect are listed separately.",
    "sourceUrl": "https://www.genglobal.org/sbgp",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "imagine-h2o",
    "name": "Imagine H2O (Accelerator)",
    "type": "accelerator",
    "summary": "Zero-equity accelerator for early-stage water startups worldwide, open to firms incorporated within 10 years with under $5M revenue and under $10M equity raised; it also runs a pilot fund for deployments.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Water"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.imagineh2o.org/apply/",
    "websiteUrl": "https://www.imagineh2o.org",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "The site invites applications to the 2027 cohort through its portal. No deadline is printed.",
    "sourceUrl": "https://www.imagineh2o.org/accelerator/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "interledger-foundation",
    "name": "Interledger Foundation (Open Payments Accelerator)",
    "type": "foundation",
    "summary": "Foundation that funds open-payments work. Its Open Payments Accelerator gives early-stage fintech and developer-led teams building on Interledger or Open Payments a $50,000 grant over a four-month R&D programme.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Fintech",
      "Payments"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "USD 50,000 grant per accelerator team"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://interledger.org/grant/innovation/accelerator/",
    "websiteUrl": "https://interledger.org",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Applications for 2026 are closed. Subscribe to grant alerts or email programteam@interledger.org to hear about the next call.",
    "sourceUrl": "https://interledger.org/grant/innovation/accelerator/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "jagriti-enterprise-centre-purvanchal",
    "name": "Jagriti Enterprise Centre - Purvanchal (Deoria)",
    "type": "incubator",
    "summary": "Incubation centre run by Jagriti Sewa Sansthan for small enterprises in Tier 2 and 3 districts of Purvanchal, Uttar Pradesh, offering mentorship, market connections and access to finance.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Deoria",
    "applyUrl": "https://mis.jecp.in/apply",
    "websiteUrl": "https://www.jecp.in",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply through the online form. The site does not state whether a cohort is currently open.",
    "sourceUrl": "https://www.jecp.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "moonshot-platform",
    "name": "Moonshot Platform (Moonshot Awards)",
    "type": "foundation",
    "summary": "US non-profit whose annual Moonshot Awards give young changemakers aged roughly 15-30 equity-free grants or investment plus two years of acceleration for ventures that address a UN SDG.",
    "offers": "mixed",
    "stages": [
      "idea"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "USD 5,000 to 60,000 per winner (USD 10,000 for Idea, Start-up and Non-Profit awards)"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://moonshotplatform.org/awards",
    "websiteUrl": "https://moonshotplatform.org",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "The 2026 submission deadline was 12 July 2026. Join the waitlist for early access to the next round. Start-ups that have raised USD 250,000 or more are excluded.",
    "sourceUrl": "https://moonshotplatform.org/awards",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "social-alpha",
    "name": "Social Alpha",
    "type": "incubator",
    "summary": "Lab-to-market innovation platform that backs science- and technology-led startups with catalytic grants, seed investment, labs, field pilots and follow-on capital links, through accelerators such as Techtonic and the DST NIDHI seed fund.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Energy",
      "Materials",
      "Natural resources",
      "Food systems",
      "Agriculture",
      "Health"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.socialalpha.org/programs-accelerators/",
    "websiteUrl": "https://www.socialalpha.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Runs themed accelerators (Krishi Mangal, MUFG, FedEx, Namma Bengaluru Challenge '26); open status is listed per programme. NIDHI seed support (INR 10 crore corpus) is only for startups incubated with Social Alpha for at least three months.",
    "sourceUrl": "https://www.socialalpha.org/nidhi-sss/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sanchiconnect",
    "name": "SanchiConnect",
    "type": "accelerator",
    "summary": "Deeptech enablement network that runs VC-led accelerators with partners such as YourNest VC and Capital-A, giving pre-seed and early-growth deeptech startups investor access and, in some programmes, term-sheet-backed funding.",
    "offers": "equity",
    "stages": [
      "pre-seed"
    ],
    "sectors": [
      "Deeptech",
      "AI/ML",
      "Robotics",
      "EV",
      "Industrial IoT",
      "Enterprise SaaS",
      "Quantum",
      "Semiconductors",
      "Industry 4.0"
    ],
    "cheque": {
      "minInr": 10000000,
      "maxInr": 100000000,
      "text": "AIF-backed accelerator: Rs 1-10 crore equity per startup in up to two tranches; VELOCITY: US$500K-1M; MaXcel: Rs 3-4 crore"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://sanchiconnect.com/startup-accelerator-programs/",
    "websiteUrl": "https://sanchiconnect.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the online form on the accelerator page or through investor/corporate partner referrals; per-programme open status not stated.",
    "sourceUrl": "https://sanchiconnect.com/startup-accelerator-programs/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "remove-india-accelerator",
    "name": "remove (India Accelerator)",
    "type": "accelerator",
    "summary": "Non-profit, equity-free accelerator for carbon dioxide removal startups based in India with founders owning at least 70%; Leap-stage startups get a EUR 15,000 purchase agreement plus coaching over about eight months.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [
      "Carbon dioxide removal"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "EUR 15,000 purchase agreement for Leap-stage startups; no equity taken"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://remove.global/india-accelerator",
    "websiteUrl": "https://remove.global/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "2026 applications closed; 2027 call not yet open. Register interest on the India accelerator page to be notified.",
    "sourceUrl": "https://remove.global/india-accelerator",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "thiel-fellowship",
    "name": "Thiel Fellowship (Thiel Foundation)",
    "type": "foundation",
    "summary": "Two-year fellowship giving young builders aged 22 or under, with no university degree, a no-equity grant to pursue their venture; selected fellows must leave school to accept.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "US$250,000 over two years, no equity taken"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.thielfellowship.org/faq",
    "websiteUrl": "https://thielfellowship.org/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "No deadline; applications accepted year round via the online form linked from the official site. Individuals may apply without an incorporated company.",
    "sourceUrl": "https://www.thielfellowship.org/faq",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "tie-pune-angels",
    "name": "TiE Pune Angels (TiE Pune)",
    "type": "angel",
    "summary": "Angel investment group run by the TiE Pune chapter that gives entrepreneurs access to funding and mentoring from TiE Pune charter members and investors; TiE Pune also lists incubation and investing among its activities.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Pune",
    "applyUrl": "https://www.tiepune.org/tie-pune-angels/",
    "websiteUrl": "https://www.tiepune.org/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Startups apply through the Apply Now link on the TiE Pune Angels page; queries to members@tiepune.org. Ticket sizes and criteria are not published.",
    "sourceUrl": "https://www.tiepune.org/tie-pune-angels/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "toilet-board-coalition-accelerator",
    "name": "Toilet Board Coalition Accelerator",
    "type": "accelerator",
    "summary": "Free 12-month virtual accelerator for sanitation SMEs serving low-income customers in Asia, Africa or Latin America, offering coaching, corporate mentorship and investor forums; it does not invest directly.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Sanitation"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://toiletboard.org/accelerate/",
    "websiteUrl": "https://toiletboard.org/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Applications open for the 2027 cohort, starting January 2027; no closing date stated on the page. Funding access is via investor introductions, not direct investment.",
    "sourceUrl": "https://toiletboard.org/accelerate/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "unicef-venture-fund",
    "name": "UNICEF Venture Fund",
    "type": "foundation",
    "summary": "UNICEF fund giving equity-free funding and technical mentoring to for-profit companies registered in UNICEF programme countries that build open-source frontier tech with a working prototype benefiting vulnerable children.",
    "offers": "grant",
    "stages": [
      "seed"
    ],
    "sectors": [
      "Blockchain",
      "Climate",
      "Femtech",
      "Frontier tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Seed: up to US$100,000 (fiat and/or crypto); growth: up to US$400,000 for invited high-performing graduates"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.unicefventurefund.org/",
    "websiteUrl": "https://www.unicefventurefund.org/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Apply through thematic calls by submitting an online Expression of Interest; shortlisted firms submit a proposal and interview. Check the site for which calls are open.",
    "sourceUrl": "https://www.unicefventurefund.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "villgro",
    "name": "Villgro",
    "type": "incubator",
    "summary": "Indian social-enterprise incubator supporting startups in climate-smart agriculture, climate action, healthcare and inclusive livelihoods with incubation, market partnerships and seed or innovative financing.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Climate-Smart Agriculture",
      "Climate Action",
      "Healthcare",
      "Inclusive Livelihoods & Entrepreneurship"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://villgro.org/programs/",
    "websiteUrl": "https://villgro.org/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "General incubation application form on the site; several programmes (e.g. Startup India Seed Fund, MAP-Health, TVARAN 3.0) listed as open. Per-startup amounts not published.",
    "sourceUrl": "https://villgro.org/programs/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "watson-institute",
    "name": "Watson Institute",
    "type": "foundation",
    "summary": "Non-profit running fully funded fellowships with a venture development stipend, training and mentorship for impact entrepreneurs, mainly from disenfranchised backgrounds; currently open fellowships are US-based.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://watson.is/apply/",
    "websiteUrl": "https://www.watson.is/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Open now: Halloran, Truist Foundation and Wells Fargo Small Business fellowships (US locations only); global fellowships such as Flagship and Enlight are closed. Stipend amount not published.",
    "sourceUrl": "https://watson.is/apply/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "xprize",
    "name": "XPRIZE Foundation",
    "type": "foundation",
    "summary": "Runs large global prize competitions in which teams compete for prize purses on challenges such as water scarcity, healthspan, carbon removal, wildfire and quantum applications.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Health",
      "Water",
      "Climate",
      "Deep tech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Prize purses in US dollars, e.g. US$5 million (Quantum Applications) to US$119 million (Water Scarcity)"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.xprize.org/competitions?status=Active",
    "websiteUrl": "https://xprize.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Teams register via the XPRIZE Team Portal; the active-competitions page does not state which competitions are still accepting new teams or their deadlines.",
    "sourceUrl": "https://www.xprize.org/competitions?status=Active",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "bangalore-bioinnovation-centre",
    "name": "Bangalore Bioinnovation Centre (BBC)",
    "type": "incubator",
    "summary": "Government of Karnataka bio-innovation incubator in Bengaluru offering pre-incubation, incubation with lab space, acceleration, and access to seed schemes such as SISFS, DST NIDHI-SSS and Karnataka's Idea2PoC for incubated startups.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Health Tech",
      "Agri Tech",
      "Food Tech",
      "Climate Tech",
      "Industry 5.0"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Via schemes: SISFS up to Rs 50 lakh; DST NIDHI-SSS soft loan/equity Rs 20-100 lakh for incubated startups; Idea2PoC grant up to Rs 50 lakh"
    },
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://www.bioinnovationcentre.com/en/apply-for-incubation",
    "websiteUrl": "https://www.bioinnovationcentre.com",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply for incubation via the official page; it lists no eligibility criteria or deadlines, so contact info@bioinnovationcentre.com for details.",
    "sourceUrl": "https://www.bioinnovationcentre.com/en/funding",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "anusandhan-national-research-foundation",
    "name": "Anusandhan National Research Foundation (ANRF) - MAHA MedTech Mission",
    "type": "government",
    "summary": "Statutory national research funder whose MAHA MedTech Mission gives grants of Rs 5-25 crore per project to DPIIT startups, MSMEs and MedTech companies building indigenous medical devices and diagnostics at TRL 3 or above.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Medical devices",
      "In vitro diagnostics"
    ],
    "cheque": {
      "minInr": 50000000,
      "maxInr": 250000000,
      "text": "Rs 5-25 crore per project, up to Rs 50 crore in exceptional cases; no equity or benefit sharing"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://anrfonline.in/ANRF/maha_medTech?HomePage=New",
    "websiteUrl": "https://anrfonline.in",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "The full-proposal call ran 25 April to 15 May 2026; proposals are submitted through the anrfonline.in portal when a call is open.",
    "sourceUrl": "https://anrfonline.in/ANRF/maha_medTech?HomePage=New",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "birac-biotechnology-ignition-grant",
    "name": "BIRAC (Biotechnology Ignition Grant)",
    "type": "government",
    "summary": "BIRAC's Biotechnology Ignition Grant gives young biotech startups and innovators grant-in-aid of up to Rs 50 lakh over 18 months to take an idea with commercial potential to proof of concept.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [
      "Biotechnology"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "Grant-in-aid of up to Rs 50 lakh over 18 months"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://birac.nic.in/big.php",
    "websiteUrl": "https://birac.nic.in/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Calls are announced twice a year (1 January and 1 July) and usually stay open about 45 days; apply online via the BIRAC portal.",
    "sourceUrl": "https://birac.nic.in/big.php",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "idex-defence-innovation-organisation",
    "name": "Defence Innovation Organisation (iDEX)",
    "type": "government",
    "summary": "The Defence Innovation Organisation runs iDEX challenges (DISC, Open Challenge, ADITI) that give grant support to startups, MSMEs and individual innovators solving defence and aerospace problems; startups must be majority Indian-owned.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Defence",
      "Aerospace"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 250000000,
      "text": "Up to Rs 1.5 crore for DISC and Open Challenge winners; up to Rs 25 crore for ADITI winners"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://idex.gov.in/how_to_apply",
    "websiteUrl": "https://idex.gov.in/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Applications are made against problem statements in each challenge edition; the site lists DISC 14 and ADITI 4 as launched. Joint ventures and consortia cannot apply.",
    "sourceUrl": "https://idex.gov.in/faq",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "tamil-nadu-needs-scheme",
    "name": "Commissionerate of Industries and Commerce, Tamil Nadu (NEEDS)",
    "type": "government",
    "summary": "Tamil Nadu's NEEDS scheme gives first-generation entrepreneurs who have lived in the state for 3+ years a 25% capital subsidy on bank-financed projects, capped at Rs 25 lakh per the official FAQ; age limits apply.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "25% of eligible project cost, up to Rs 25 lakh (as stated in the official NEEDS FAQ)"
    },
    "location": "india",
    "city": "Tamil Nadu",
    "applyUrl": "https://www.msmeonline.tn.gov.in/needs/",
    "websiteUrl": "https://msmeonline.tn.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply online; age 21-35 for general category, up to 45 for special categories; EDP training and own contribution required before subsidy release.",
    "sourceUrl": "https://www.msmeonline.tn.gov.in/needs/pdf/faqs.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gujarat-shri-vajpayee-bankable-yojana",
    "name": "Cottage and Rural Industries Department, Gujarat (Shri Vajpayee Bankable Yojana)",
    "type": "government",
    "summary": "Gujarat's Shri Vajpayee Bankable Yojana helps people aged 18-65 in Gujarat start self-employment ventures with bank loans up to Rs 25 lakh plus a 20-40% subsidy, capped at Rs 3.75 lakh or Rs 5 lakh by category.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [
      "Industry",
      "Services",
      "Trade"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 500000,
      "text": "Subsidy of 20-40% on bank loans up to Rs 25 lakh; capped at Rs 3.75 lakh (general) or Rs 5 lakh (SC/ST, persons with disabilities)"
    },
    "location": "india",
    "city": "Gujarat",
    "applyUrl": "https://blp.gujarat.gov.in/",
    "websiteUrl": "https://cottage.gujarat.gov.in/Eng/HomeGuj",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply online at blp.gujarat.gov.in; contact the District Industries Centre for help.",
    "sourceUrl": "https://cottage.gujarat.gov.in/Eng/HomeGuj-5E25726C3B65-214079-282472242566-5E2572",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "delhi-khadi-village-industries-board-pmegp",
    "name": "Delhi Khadi & Village Industries Board (PMEGP)",
    "type": "government",
    "summary": "In Delhi, DKVIB implements PMEGP, a credit-linked margin-money subsidy of 15-35% of project cost for new micro enterprises, covering projects up to Rs 50 lakh in manufacturing and Rs 20 lakh in services.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Subsidy of 15-35% of project cost; new projects up to Rs 50 lakh (manufacturing) or Rs 20 lakh (business/service)"
    },
    "location": "india",
    "city": "Delhi",
    "applyUrl": "https://dkvib.delhi.gov.in/dkvib/pmegp-loan-scheme",
    "websiteUrl": "https://dkvib.delhi.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Online applications only via the KVIC PMEGP portal (Aadhaar required); bank finances 90-95% of project cost.",
    "sourceUrl": "https://dkvib.delhi.gov.in/dkvib/pmegp-loan-scheme",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "dsfdc-delhi",
    "name": "Delhi SC/ST/OBC/Minorities/Handicapped Financial and Development Corporation (DSFDC)",
    "type": "government",
    "summary": "DSFDC lends to Delhi residents from SC, ST, OBC and minority groups with family income under Rs 2 lakh, including Dilli Swarojgar Yojna loans of up to Rs 5 lakh at 6% a year for small businesses and self-employment.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 500000,
      "text": "Dilli Swarojgar Yojna: loans up to Rs 5 lakh at 6% p.a."
    },
    "location": "india",
    "city": "Delhi",
    "applyUrl": "https://dsfdc.delhi.gov.in/dsfdc/loan-schemes-and-application-forms",
    "websiteUrl": "https://dsfdc.delhi.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Application forms downloadable online and available at DSFDC branch offices and Rohini HQ; applicants must be 18-50 and Delhi residents for 5 years.",
    "sourceUrl": "https://dsfdc.delhi.gov.in/sites/default/files/dsfdc/generic_multiple_files/dsy_scheme_details_1.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "tamil-nadu-agri-marketing-agritech-startup-grant",
    "name": "Department of Agricultural Marketing & Agri Business, Tamil Nadu (Grant for Agri-tech Startups)",
    "type": "government",
    "summary": "Tamil Nadu's agri marketing department offers a grant (subsidy) for agri-tech startups under G.O. 166 of 2025; applicants need TANSIM or Startup India registration.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Agri-tech"
    ],
    "cheque": null,
    "location": "india",
    "city": "Tamil Nadu",
    "applyUrl": "https://agrimark.tn.gov.in/includes/downloads/Agri_startup.pdf",
    "websiteUrl": "https://agrimark.tn.gov.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply using the downloadable subsidy application form (business plan, financing plan and subsidy sought); grant amounts are not published on the site.",
    "sourceUrl": "https://agrimark.tn.gov.in/includes/downloads/Agri_startup.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "uttarakhand-animal-husbandry-nlm-entrepreneurship",
    "name": "Department of Animal Husbandry, Uttarakhand (National Livestock Mission - Entrepreneurship Development)",
    "type": "government",
    "summary": "Uttarakhand's animal husbandry department runs the National Livestock Mission entrepreneurship programme, which gives individuals, FPOs, SHGs and Section 8 companies incentives for poultry, sheep, goat, piggery and fodder ventures.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Poultry",
      "Sheep & goat",
      "Piggery",
      "Feed & fodder"
    ],
    "cheque": null,
    "location": "india",
    "city": "Uttarakhand",
    "applyUrl": "https://ahd.uk.gov.in/scheme/national-livestock-mission-entrepreneurship-development-program/",
    "websiteUrl": "https://ahd.uk.gov.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "The page says to apply through the Udyamimitra portal; subsidy amounts are in the NLM guidelines and not stated on the page.",
    "sourceUrl": "https://ahd.uk.gov.in/scheme/national-livestock-mission-entrepreneurship-development-program/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-haryana",
    "name": "Startup Haryana (Department of Industries & Commerce, Haryana)",
    "type": "government",
    "summary": "Haryana's Industries & Commerce department registers startups under the Haryana Startup Policy 2022 and offers them seed funding up to Rs 10 lakh, lease rental and cloud subsidies, patent cost and SGST reimbursement, and acceleration fee support; DPIIT recognition is required.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Seed funding up to Rs 10 lakh per Haryana-based startup; separate reimbursements such as patent costs up to Rs 25 lakh"
    },
    "location": "india",
    "city": "Haryana",
    "applyUrl": "https://startupharyana.gov.in/front/startup-registration",
    "websiteUrl": "https://startupharyana.gov.in",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Register on the Startup Haryana portal first, then apply for each benefit online; no fee, about 30 working days to process.",
    "sourceUrl": "https://startupharyana.gov.in/pages/fiscal-benefits",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "andhra-pradesh-industries-commerce-incentives",
    "name": "Department of Industries & Commerce, Government of Andhra Pradesh (Industrial Incentives)",
    "type": "government",
    "summary": "Andhra Pradesh's Industries & Commerce department accepts online applications from eligible new and existing industrial enterprises in the state for incentives such as seed capital assistance, investment subsidy, interest subsidy and patent registration reimbursement.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Andhra Pradesh",
    "applyUrl": "https://www.apindustries.gov.in/Incentives/Index.aspx",
    "websiteUrl": "https://www.apindustries.gov.in/APIndus/Default.aspx",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Applied under the AP Industrial Development Policy 4.0 (2024-29); MSME claims are sanctioned by the District Collector, with sanction due within 120 days of a complete application.",
    "sourceUrl": "https://www.apindustries.gov.in/Incentives/Index.aspx",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "tripura-swavalamban-scheme",
    "name": "Department of Industries & Commerce, Government of Tripura (Swavalamban)",
    "type": "government",
    "summary": "Tripura's Industries & Commerce department runs Swavalamban, a self-employment scheme giving people aged 18 to 50, SHGs, firms and cooperatives in Tripura bank loans up to Rs 1 crore with a 30% subsidy (35% for women), capped at Rs 1 lakh.",
    "offers": "mixed",
    "stages": [
      "idea"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Bank loan up to Rs 1 crore per project; subsidy 30% of project cost (35% for women), max Rs 1 lakh"
    },
    "location": "india",
    "city": "Tripura",
    "applyUrl": "https://swavalamban.tripura.gov.in",
    "websiteUrl": "https://industries.tripura.gov.in",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Online applications only, via the Swavalamban portal; one beneficiary per family. The separate Startup Tripura scheme was listed for 2019-2024 and its extension is not stated.",
    "sourceUrl": "https://industries.tripura.gov.in/swabalamban-guidelines-schemes",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "department-of-innovation-incubation-startups-assam",
    "name": "Department of Innovation, Incubation and Start-ups, Government of Assam (Assam Innovation & Startup Foundation)",
    "type": "government",
    "summary": "Assam government startup body (run via AISF) offering ideation grants up to Rs 10 lakh, prototype grants up to Rs 40 lakh, seed investment up to Rs 50 lakh and a venture fund; startups must be registered in Assam or employ 25% Assam workforce.",
    "offers": "mixed",
    "stages": [
      "idea",
      "pre-seed",
      "seed",
      "growth"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 100000000,
      "text": "Ideation grant up to Rs 10 lakh; prototype grant up to Rs 20 lakh (Rs 40 lakh deep tech); seed fund up to Rs 50 lakh; venture fund up to Rs 10 crore at scale-up"
    },
    "location": "india",
    "city": "Assam",
    "applyUrl": "https://startup.assam.gov.in/funds",
    "websiteUrl": "https://startup.assam.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Most schemes need a MASI ID registration first; ideation grants are routed through college/university EDCs in Assam; open calls are posted on the News page.",
    "sourceUrl": "https://startup.assam.gov.in/funds",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-himachal",
    "name": "Department of Industries, Government of Himachal Pradesh (Startup Himachal)",
    "type": "government",
    "summary": "Himachal Pradesh Industries Department scheme for innovation projects in the state, giving a Rs 25,000 per month sustenance allowance for one year, up to Rs 10 lakh marketing assistance and free incubation at host institutions.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Sustenance allowance Rs 25,000 per month for one year; marketing/commercialisation assistance up to Rs 10 lakh"
    },
    "location": "india",
    "city": "Himachal Pradesh",
    "applyUrl": "https://emerginghimachal.hp.gov.in/startup/",
    "websiteUrl": "https://emerginghimachal.hp.gov.in/startup/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply online on the Startup Himachal portal (no fee); projects need recommendation by a host institution and Empowered Committee approval.",
    "sourceUrl": "https://emerginghimachal.hp.gov.in/startup/assets/frontend/uploads/Startup_Official_policy.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "department-of-msme-madhya-pradesh-startup",
    "name": "Department of MSME, Government of Madhya Pradesh (MP Startup Policy)",
    "type": "government",
    "summary": "Madhya Pradesh MSME Department runs the MP Startup Policy and Implementation Scheme, under which startups and incubators in the state can apply for financial assistance through the MP Startup Centre.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Madhya Pradesh",
    "applyUrl": "https://www.mpmsme.gov.in/website/startup-policy,-guidelines-&-order",
    "websiteUrl": "https://www.mpmsme.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Policy booklet and application forms for startup assistance are on the MSME department's startup policy page; the 2025 scheme is administered via the MP Startup Centre.",
    "sourceUrl": "https://www.mpmsme.gov.in/website/startup-policy,-guidelines-&-order",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-uttarakhand",
    "name": "Startup Uttarakhand (Directorate of Industries, Government of Uttarakhand)",
    "type": "government",
    "summary": "Uttarakhand's state startup cell lists seed funding, monthly allowance and incubation support for recognised startups, and runs the Rs 200 crore Uttarakhand Venture Fund that invests in SEBI-registered AIFs.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Uttarakhand",
    "applyUrl": "https://startuputtarakhand.uk.gov.in/signup",
    "websiteUrl": "https://startuputtarakhand.uk.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Sign up on the portal for recognition and policy benefits; scheme guidelines (monthly allowance, startup incentives) are published as PDFs; programme calls such as the Grand Challenge are listed under events.",
    "sourceUrl": "https://startuputtarakhand.uk.gov.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "dst-nidhi",
    "name": "Department of Science & Technology (NIDHI)",
    "type": "government",
    "summary": "DST's NIDHI programmes back tech innovators and startups through host incubators, with PRAYAS 2.0 prototype grants and the sector-agnostic EIR fellowship of monthly support for graduate students pursuing a startup.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 4000000,
      "text": "PRAYAS 2.0: up to Rs 20 lakh per innovator (Rs 40 lakh at Advance PRAYAS Centres for deep tech); EIR: Rs 10,000-30,000 per month for up to 12 months"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://nidhi.dst.gov.in/nidhieir/",
    "websiteUrl": "https://nidhi.dst.gov.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Founders apply through NIDHI centres hosted at selected incubators (TBIs); the NIDHI site showed no open calls when checked. PRAYAS 2.0 queries go to the PMU at SINE, IIT Bombay.",
    "sourceUrl": "https://nidhi.dst.gov.in/prayas2-0/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "kerala-industries-entrepreneur-support-scheme",
    "name": "Directorate of Industries and Commerce, Kerala (Entrepreneur Support Scheme)",
    "type": "government",
    "summary": "Kerala's Industries Directorate subsidises fixed capital investment for Udyam-registered manufacturing MSMEs in Kerala, with higher rates for young, women, SC/ST and NRK entrepreneurs and an early start-up support tranche.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Manufacturing"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 4000000,
      "text": "15-25% of fixed capital investment (plus up to 10% extra for priority cases), capped at Rs 40 lakh per enterprise; start-up support up to Rs 3 lakh"
    },
    "location": "india",
    "city": "Kerala",
    "applyUrl": "https://industry.kerala.gov.in/index.php/schemes-mainmenu/entrepreneur-support-scheme-schemes",
    "websiteUrl": "https://industry.kerala.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply online (Rs 1,100 fee) with the District Industries Centre; investment support must be claimed within one year of starting commercial production. Service enterprises are excluded.",
    "sourceUrl": "https://industry.kerala.gov.in/index.php/schemes-mainmenu/entrepreneur-support-scheme-schemes",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "dahd-animal-husbandry-infrastructure-development-fund",
    "name": "Department of Animal Husbandry & Dairying (Animal Husbandry Infrastructure Development Fund)",
    "type": "government",
    "summary": "DAHD's AHIDF gives interest subvention on bank loans to individual entrepreneurs, private companies, MSMEs, FPOs and Section 8 companies setting up or upgrading dairy processing, packaging and value-added product units.",
    "offers": "debt",
    "stages": [],
    "sectors": [
      "Dairy processing",
      "Meat processing"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://ahidf.udyamimitra.in/",
    "websiteUrl": "https://ahidf.udyamimitra.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply online for a loan on the AHIDF portal; the Ministry screens the application, the lender approves the loan, then the Ministry approves interest subvention. dahd.gov.in itself returned 403, so facts come from the scheme portal.",
    "sourceUrl": "https://ahidf.udyamimitra.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "enterprise-singapore-slingshot",
    "name": "SLINGSHOT (Enterprise Singapore, SWITCH)",
    "type": "government",
    "summary": "Deep tech startup pitching competition held during Singapore's SWITCH week and credited to Enterprise Singapore; the 2026 edition offered over S$2M in grant prizes across five tech domains, with the Top 50 pitching live in Singapore.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Advanced Computing and Intelligence",
      "Digital Technologies and Security",
      "Advanced Manufacturing and Industrial Systems",
      "Environment, Energy and Sustainability",
      "Health and Biomedical"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Over S$2M in total grant prizes (2026 edition)"
    },
    "location": "global",
    "city": "Singapore",
    "applyUrl": "https://www.switchsg.org/slingshot/2026-edition",
    "websiteUrl": "https://www.switchsg.org/slingshot",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "2026 edition has already named its Top 50 finalists and pitched at SWITCH (27-29 Oct 2026); watch the SLINGSHOT page for the next edition. Eligibility rules are not stated on the page.",
    "sourceUrl": "https://www.switchsg.org/slingshot/2026-edition",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "eic-accelerator",
    "name": "European Innovation Council (EIC Accelerator)",
    "type": "government",
    "summary": "Horizon Europe programme giving grants of up to EUR 2.5M and equity or quasi-equity of EUR 1M-10M to breakthrough startups and SMEs; applicants must be, or set up/relocate as, an SME in an EU Member State or Associated Country.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Grant up to EUR 2.5M; equity or quasi-equity EUR 1M to EUR 10M; blended finance possible"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en",
    "websiteUrl": "https://eic.ec.europa.eu/",
    "applications": "rolling",
    "deadline": "2027-01-20",
    "cohortNote": "Short proposals accepted any time via the EU Funding & Tenders Portal; full-proposal batch cut-offs 20 Jan, 17 Mar, 1 Sep and 4 Nov 2027. Indian startups would need to establish or relocate an SME in the EU or an Associated Country.",
    "sourceUrl": "https://eic.ec.europa.eu/eic-funding-opportunities/eic-accelerator_en",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "fund-for-innovation-in-development",
    "name": "Fund for Innovation in Development (FID)",
    "type": "government",
    "summary": "Funds innovative projects tackling poverty and inequality through staged grants, then evaluates and helps scale them; legally constituted organisations can apply for projects run in ODA-eligible countries, while individuals cannot.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://fundinnovation.dev/en/",
    "websiteUrl": "https://fundinnovation.dev/en/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Call for projects is open all year via the online application form; grant amounts are not published on the site, and preparation grants are being overhauled with the next window planned for 2027.",
    "sourceUrl": "https://fundinnovation.dev/en/faq",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "goa-startup-promotion-cell",
    "name": "Startup Promotion Cell, Government of Goa (Goa Startup Policy)",
    "type": "government",
    "summary": "Goa government's startup policy offers startups registered or operating in Goa a one-time grant of up to Rs 10 lakh for a promising MVP, plus patent, salary, R&D and lease reimbursements and support for women-led startups.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "One-time MVP grant up to Rs 10 lakh; patent reimbursement up to Rs 2 lakh (national) / Rs 5 lakh (international); women-led startups up to Rs 10 lakh support plus Rs 22,000 monthly allowance"
    },
    "location": "india",
    "city": "Goa",
    "applyUrl": "https://goaonline.gov.in/Appln/Uil/DeptServices?__DocId=IFT&__ServiceId=IFT12",
    "websiteUrl": "https://www.goa.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Startups first register with the cell via Goa Online / startup.goa.gov.in; incentives are approved case by case by the Empowered Committee. The 2021 policy states a three-year term, so confirm current incentives with the cell.",
    "sourceUrl": "https://www.goa.gov.in/wp-content/uploads/2022/09/StartUp-Policy-2021-amended.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "maharashtra-state-innovation-society",
    "name": "Maharashtra State Innovation Society (Government of Maharashtra)",
    "type": "government",
    "summary": "Maharashtra's startup body runs Startup Week government work orders and Grand Challenges with prize and pilot money, plus reimbursements for IPR filing and quality testing for eligible startups.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1500000,
      "text": "Startup Week work orders up to Rs 15 lakh; Grand Challenge prize up to Rs 5 lakh and pilot up to Rs 15 lakh; IPR and testing reimbursements"
    },
    "location": "india",
    "city": "Maharashtra",
    "applyUrl": "https://msins.in/",
    "websiteUrl": "https://msins.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Programmes run as periodic calls announced on the MSInS site; no open call date confirmed.",
    "sourceUrl": "https://msins.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-manipur",
    "name": "Startup Manipur (Government of Manipur)",
    "type": "government",
    "summary": "Manipur's startup scheme for Manipur-domiciled founders offers idea-stage grants up to Rs 3 lakh, revenue-stage assistance up to Rs 100 lakh with a 30% grant, CMESS subsidies and a state venture fund.",
    "offers": "mixed",
    "stages": [
      "idea",
      "growth"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Idea stage grant up to Rs 3 lakh; revenue/stand-up stage assistance up to Rs 100 lakh including 30% grant"
    },
    "location": "india",
    "city": "Manipur",
    "applyUrl": "https://apply.startupmanipur.in/frontend/web/index.php",
    "websiteUrl": "https://startupmanipur.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Online application, document check, interview, bank review and bootcamp before funding. Stand Up stage targets SC, ST, OBC, women and minority founders.",
    "sourceUrl": "https://startupmanipur.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sikkim-startup-policy-2025",
    "name": "Sikkim Start-up Policy 2025 (Commerce & Industries Department, Government of Sikkim)",
    "type": "government",
    "summary": "Sikkim's 2025 startup policy, for startups 51% owned by people of Sikkim origin, provides an equity-free seed fund of up to Rs 10-15 lakh plus rental, patent and certification reimbursements.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1500000,
      "text": "Seed fund up to Rs 15 lakh for priority sectors (rural, eco-tourism, organic farming, etc.), up to Rs 10 lakh for others"
    },
    "location": "india",
    "city": "Sikkim",
    "applyUrl": "https://industries.sikkim.gov.in/visitors/schemedetails/53",
    "websiteUrl": "https://industries.sikkim.gov.in/visitors",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "The policy says a separate SOP will set seed-fund eligibility and the application process; recognition goes through the Sikkim SPARK portal.",
    "sourceUrl": "https://industries.sikkim.gov.in/visitors/schemedetails/53",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-telangana",
    "name": "Startup Telangana (Telangana Innovation Cell, Government of Telangana)",
    "type": "government",
    "summary": "Telangana's startup portal lists state incentives for Telangana startups, including SGST and patent reimbursements, performance grants up to Rs 10 lakh, T-Spark grants, rural-impact grants and the T-Fund co-investment fund.",
    "offers": "mixed",
    "stages": [
      "pre-seed",
      "seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Performance grant of 5% of turnover up to Rs 10 lakh; patent reimbursement up to Rs 2 lakh (India) or Rs 10 lakh (foreign)"
    },
    "location": "india",
    "city": "Telangana",
    "applyUrl": "https://startup.telangana.gov.in/funding-incentives/",
    "websiteUrl": "https://startup.telangana.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Claims are filed through the startup portal within set windows after the expense; some patent rules apply only to filings made 2017-2022.",
    "sourceUrl": "https://startup.telangana.gov.in/funding-incentives/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-up-mission",
    "name": "UP Startup Mission (Government of Uttar Pradesh)",
    "type": "government",
    "summary": "Uttar Pradesh's startup mission offers recognised UP startups a monthly sustenance allowance, prototype grants up to Rs 10 lakh, seed capital up to Rs 15 lakh and matching grants on funds raised.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1500000,
      "text": "Rs 20,000/month sustenance; prototype grant up to Rs 10 lakh; seed capital up to Rs 15 lakh; higher limits for deep tech; matching grant up to Rs 5 crore"
    },
    "location": "india",
    "city": "Uttar Pradesh",
    "applyUrl": "https://startupmission.up.gov.in/pages/apply-for-recognition",
    "websiteUrl": "https://startupmission.up.gov.in/en",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Register on StartInUP, then get recognised under UP Startup Policy 2026 to claim incentives.",
    "sourceUrl": "https://startupmission.up.gov.in/en",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-gujarat",
    "name": "Startup Gujarat (Government of Gujarat)",
    "type": "government",
    "summary": "Gujarat's state startup portal accepts applications from startups for Government of Gujarat seed support assistance and a sustenance allowance; amounts are not published on the portal.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Gujarat",
    "applyUrl": "https://startup.gujarat.gov.in/",
    "websiteUrl": "https://startup.gujarat.gov.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply through the Startup Gujarat portal; applications go through a nodal agency for recommendation.",
    "sourceUrl": "https://startup.gujarat.gov.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "i-hub-gujarat",
    "name": "Gujarat Student Startup and Innovation Hub (i-Hub)",
    "type": "incubator",
    "summary": "Gujarat government-backed innovation hub whose Startup Srujan seed support gives student and young innovators (up to age 35) Rs 2.5-10 lakh to take a prototype to product or market, alongside testing, pilot and IP grants and incubation.",
    "offers": "grant",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": 250000,
      "maxInr": 1000000,
      "text": "Startup Srujan seed support of Rs 2.5 lakh to Rs 10 lakh; testing/validation and pilot grants up to Rs 10 lakh each"
    },
    "location": "india",
    "city": "Gujarat",
    "applyUrl": "https://ihubgujarat.in/srujan",
    "websiteUrl": "https://ihubgujarat.in/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Homepage lists Startup Srujan Cohort 4 as open; apply via the Srujan page portal (register/login). Contact srujan@ihubgujarat.in.",
    "sourceUrl": "https://ihubgujarat.in/srujan",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gujarat-backward-class-development-corporation",
    "name": "Gujarat Backward Class Development Corporation (GBCDC)",
    "type": "government",
    "summary": "Gujarat state corporation giving direct self-employment loans (term loan, micro finance, women's schemes) and bank-loan interest subsidy to members of socially and educationally backward classes in Gujarat.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Gujarat",
    "applyUrl": "https://sje.gujarat.gov.in/gbcdc",
    "websiteUrl": "https://sje.gujarat.gov.in/gbcdc",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Self-employment and interest-subsidy schemes listed on the corporation page; online application portal linked there. Amounts not published on the pages read.",
    "sourceUrl": "https://sje.gujarat.gov.in/gbcdc",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gujarat-gopalak-vikas-nigam",
    "name": "Gujarat Gopalak Vikas Nigam",
    "type": "government",
    "summary": "Gujarat state corporation for the Rabari and Bharwad (herder) communities that offers finance under economic-upliftment schemes, with online loan applications linked from its official page.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Gujarat",
    "applyUrl": "https://sje.gujarat.gov.in/ggvn",
    "websiteUrl": "https://sje.gujarat.gov.in/ggvn",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply online through the portal linked on the corporation page; scheme amounts not published on the page read.",
    "sourceUrl": "https://sje.gujarat.gov.in/ggvn",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gujarat-minorities-finance-and-development-corporation",
    "name": "Gujarat Minorities Finance and Development Corporation",
    "type": "government",
    "summary": "Gujarat state corporation offering loans under economic-upliftment and education schemes to minority community members in Gujarat, with online loan applications.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Gujarat",
    "applyUrl": "https://sje.gujarat.gov.in/gmfdcl",
    "websiteUrl": "https://sje.gujarat.gov.in/gmfdcl",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Online loan applications via the portal linked on the corporation page; amounts not published on the page read.",
    "sourceUrl": "https://sje.gujarat.gov.in/gmfdcl",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gujarat-nomadic-and-denotified-tribes-development-corporation",
    "name": "Gujarat Nomadic and Denotified Tribes Development Corporation (GNDTDC)",
    "type": "government",
    "summary": "Gujarat state corporation offering term loans, micro-finance loans and women-only loan schemes for small businesses to members of nomadic and denotified tribes in Gujarat.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Gujarat",
    "applyUrl": "https://sje.gujarat.gov.in/gntdnt",
    "websiteUrl": "https://sje.gujarat.gov.in/gntdnt",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Scheme pages list eligible businesses and loan limits; contact the corporation for non-education loan applications.",
    "sourceUrl": "https://sje.gujarat.gov.in/gntdnt",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gujarat-safai-kamdar-vikas-nigam",
    "name": "Gujarat Safai Kamdar Vikas Nigam (GSKVN)",
    "type": "government",
    "summary": "Gujarat state corporation providing loans for self-employment and businesses to sanitation workers and their dependants in Gujarat, following NSKFDC lending policies.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Gujarat",
    "applyUrl": "https://sje.gujarat.gov.in/gskvn",
    "websiteUrl": "https://sje.gujarat.gov.in/gskvn",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Eligibility page and NSKFDC lending-policy PDF linked on the corporation page; contact the Gandhinagar office.",
    "sourceUrl": "https://sje.gujarat.gov.in/gskvn",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gujarat-scheduled-caste-development-corporation",
    "name": "Gujarat Scheduled Caste Development Corporation (GSCDC)",
    "type": "government",
    "summary": "Gujarat state corporation offering direct-loan and bankable economic-upliftment schemes for Scheduled Caste members in Gujarat, with online loan applications.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Gujarat",
    "applyUrl": "https://sje.gujarat.gov.in/gscdc",
    "websiteUrl": "https://sje.gujarat.gov.in/gscdc",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply online through the portal linked on the corporation page; amounts not published on the page read.",
    "sourceUrl": "https://sje.gujarat.gov.in/gscdc",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "gujarat-thakor-and-koli-vikas-nigam",
    "name": "Gujarat Thakor and Koli Vikas Nigam (GTKVN)",
    "type": "government",
    "summary": "Gujarat state corporation giving business/self-employment, transport-vehicle and education loans to Thakor and Koli community members in Gujarat; it reports Rs 80.65 crore in business loans in 2024-25.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Gujarat",
    "applyUrl": "https://sje.gujarat.gov.in/gtkvn",
    "websiteUrl": "https://sje.gujarat.gov.in/gtkvn",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Online loan applications via the portal linked on the corporation page; scheme limits in linked brochures.",
    "sourceUrl": "https://sje.gujarat.gov.in/gtkvn",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "hub71-access-programme",
    "name": "Hub71 (Access Programme, Abu Dhabi)",
    "type": "accelerator",
    "summary": "Abu Dhabi tech ecosystem whose 12-month Access Programme gives pre-seed to Series A startups AED 250,000 in support services plus AED 250,000 cash for equity via a SAFE; at least one founder must relocate to Abu Dhabi.",
    "offers": "mixed",
    "stages": [
      "pre-seed",
      "seed",
      "series-a"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "AED 250,000 cash for equity (SAFE) plus AED 250,000 in-kind services; high performers may get up to AED 250,000 more"
    },
    "location": "global",
    "city": "Abu Dhabi",
    "applyUrl": "https://www.hub71.com/program/access-programme",
    "websiteUrl": "https://www.hub71.com",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Applications open for Cohort 21; deadline stated as February 2027 with programme starting September 2027; late applicants are considered for the next cohort.",
    "sourceUrl": "https://www.hub71.com/program/access-programme",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "icar-circot-r-abi",
    "name": "ICAR-CIRCOT R-ABI (Mumbai)",
    "type": "incubator",
    "summary": "RKVY-RAFTAAR agri-business incubator at ICAR-CIRCOT, Mumbai, supporting agriculture and allied startups; its Ankur seed-stage programme offers grants of up to Rs 25 lakh to take MVPs to market.",
    "offers": "grant",
    "stages": [
      "seed"
    ],
    "sectors": [
      "Agriculture",
      "Cotton and allied sectors"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Ankur (SAIP) seed-stage grants up to Rs 25 lakh"
    },
    "location": "india",
    "city": "Mumbai",
    "applyUrl": "https://www.circotrabi.in/ankur",
    "websiteUrl": "https://www.circotrabi.in",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Runs Uday (orientation) and Ankur (incubation) cohorts; current call status not published, contact circotrabi@gmail.com.",
    "sourceUrl": "https://www.circotrabi.in/ankur",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ivri-pashu-vigyan-incubator",
    "name": "IVRI Pashu Vigyan Incubator (R-ABI, ICAR-IVRI Izatnagar)",
    "type": "incubator",
    "summary": "Animal science incubator at ICAR-IVRI running RKVY-RAFTAAR programmes: NAVODAYA orientation grants up to Rs 5 lakh and SAMRIDDHI incubation grants up to Rs 25 lakh for livestock, dairy, meat and feed startups.",
    "offers": "grant",
    "stages": [
      "idea",
      "seed"
    ],
    "sectors": [
      "Animal husbandry",
      "Dairy",
      "Meat processing",
      "Animal feed",
      "Cell culture"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "NAVODAYA up to Rs 5 lakh; SAMRIDDHI up to Rs 25 lakh (grant-in-aid)"
    },
    "location": "india",
    "city": "Bareilly",
    "applyUrl": "https://ivri.nic.in/Rabi/Default2.aspx",
    "websiteUrl": "https://ivri.nic.in",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "8th cohort applications for NAVODAYA and SAMRIDDHI are closed; contact ivrirabi@gmail.com for the next call.",
    "sourceUrl": "https://ivri.nic.in/Rabi/Default2.aspx",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ief-ccs-niam-agri-incubation",
    "name": "Innovation and Entrepreneurship Federation of CCS NIAM (NIAM Agri-Business Incubator, Jaipur)",
    "type": "incubator",
    "summary": "Agri-business incubator of CCS NIAM, Jaipur, running pre-seed and seed agripreneurship programmes with mentoring and access to grant-in-aid; it reports over 380 startups recommended for grants.",
    "offers": "grant",
    "stages": [
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Agriculture",
      "Agri fintech",
      "Animal husbandry",
      "Food processing",
      "Agritech",
      "Organic farming"
    ],
    "cheque": null,
    "location": "india",
    "city": "Jaipur",
    "applyUrl": "https://niam-nabi.com/",
    "websiteUrl": "https://niam-nabi.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Programmes apply via forms on the site; current cohort status unclear, KrishiGram 2.0 competition open until 31 December 2026; contact nabi@ccsniam.ac.in.",
    "sourceUrl": "https://niam-nabi.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "puducherry-startup-policy",
    "name": "Industries and Commerce Department, Puducherry (Startup Policy 2019)",
    "type": "government",
    "summary": "Puducherry's Startup Policy 2019 offers startup grants up to Rs 3 lakh for incubator-recommended projects and monthly allowances for founders, for startups operating in the Union Territory of Puducherry.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "ICT",
      "Biotechnology",
      "Healthcare",
      "IoT",
      "Robotics",
      "Electronics"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 300000,
      "text": "Startup grant up to Rs 3 lakh; monthly allowance Rs 10,000 per person (Rs 15,000 for women/SC/PH/transgender founders), up to 5 persons"
    },
    "location": "india",
    "city": "Puducherry",
    "applyUrl": "https://industry.py.gov.in/startup-policy-2019",
    "websiteUrl": "https://industry.py.gov.in",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Projects are routed through incubators and approved by the IEDC expert committee; the site gives no current application window.",
    "sourceUrl": "https://industry.py.gov.in/startup-policy-2019",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "innovations-for-defence-excellence-idex",
    "name": "Innovations for Defence Excellence (iDEX)",
    "type": "government",
    "summary": "Ministry of Defence initiative that runs challenges such as the Defence India Startup Challenge for Indian startups, MSMEs and individual innovators, backing selected defence tech ideas through SPARK prototype grants.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Defence"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://idex.gov.in/how-to-apply",
    "websiteUrl": "https://idex.gov.in/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Applications are made against published challenges (DISC, Open Challenge, Thematic Open Challenge, ADITI); check the challenges page for open calls.",
    "sourceUrl": "https://idex.gov.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "kdem-beyond-bengaluru-cluster-seed-fund",
    "name": "Karnataka Digital Economy Mission (Beyond Bengaluru Cluster Seed Fund)",
    "type": "government",
    "summary": "KDEM's SEBI-registered Category I venture capital fund provides risk capital to private limited startups incorporated in Karnataka and operating from districts outside Bengaluru, in IT, BT, ESDM, semiconductors, AVGC and allied tech.",
    "offers": null,
    "stages": [],
    "sectors": [
      "IT",
      "Biotech",
      "ESDM",
      "Semiconductors",
      "AVGC",
      "Emerging technologies"
    ],
    "cheque": null,
    "location": "india",
    "city": "Karnataka",
    "applyUrl": "https://karnatakadigital.in/beyond-bengaluru-cluster-seed-fund/",
    "websiteUrl": "https://karnatakadigital.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Rolling single common application form; screening, Cluster Level Advisory Committee review and Investment Committee decision. Startups must be outside Bengaluru (e.g. Mysuru, Mangaluru, Hubballi-Dharwad-Belagavi).",
    "sourceUrl": "https://karnatakadigital.in/beyond-bengaluru-cluster-seed-fund/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "karnataka-minorities-development-corporation-kmdc",
    "name": "Karnataka Minorities Development Corporation (KMDC)",
    "type": "government",
    "summary": "Karnataka state corporation offering minority-community residents aged 18 to 55 a direct business loan of up to Rs 20 lakh at 4% or 6% interest, secured against property, plus other self-employment subsidy schemes.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 2000000,
      "text": "Direct business loan up to Rs 20 lakh at 4% or 6% interest depending on family income"
    },
    "location": "india",
    "city": "Karnataka",
    "applyUrl": "https://kmdc.karnataka.gov.in/33/direct-business-loan-scheme/kn",
    "websiteUrl": "https://kmdc.karnataka.gov.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Open to Karnataka residents from minority communities (Muslim, Christian, Jain, Buddhist, Sikh, Parsi); apply via the KMDC online portal; property mortgage and CA-certified project report required.",
    "sourceUrl": "https://kmdc.karnataka.gov.in/33/direct-business-loan-scheme/kn",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "karnataka-state-financial-corporation",
    "name": "Karnataka State Financial Corporation (KSFC)",
    "type": "government",
    "summary": "Karnataka state lender giving term loans to micro, small and medium enterprises for new units and expansion, with schemes for women and SC/ST entrepreneurs and interest subvention options.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": 500000,
      "maxInr": 300000000,
      "text": "Term loans listed from Rs 5 lakh to Rs 30 crore"
    },
    "location": "india",
    "city": "Karnataka",
    "applyUrl": "https://ksfc.karnataka.gov.in/en",
    "websiteUrl": "https://ksfc.karnataka.gov.in/en",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply through the KSFC online loan portal linked from the homepage or at the nearest branch; real estate and construction excluded from the interest subvention scheme.",
    "sourceUrl": "https://ksfc.karnataka.gov.in/135/all-scheme-at-a-glance/kn",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "lidkar-karnataka",
    "name": "Dr. Babu Jagjivan Ram Leather Industries Development Corporation (LIDKAR)",
    "type": "government",
    "summary": "Karnataka corporation offering Scheduled Caste leather artisans subsidy-plus-bank-loan schemes to set up units, showrooms or small businesses, with subsidies of up to Rs 5 lakh per unit.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Leather"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 500000,
      "text": "Subsidies from Rs 50,000 up to Rs 5 lakh depending on scheme, balance as bank or corporation loan"
    },
    "location": "india",
    "city": "Karnataka",
    "applyUrl": "https://lidkar.com/?page_id=240",
    "websiteUrl": "https://www.lidkar.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply online via the Suvidha or Seva Sindhu portals; limited to SC leather artisans resident in Karnataka with income limits.",
    "sourceUrl": "https://lidkar.com/?page_id=240",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "kerala-startup-mission",
    "name": "Kerala Startup Mission (KSUM)",
    "type": "government",
    "summary": "Kerala government's startup agency offering grants from idea to scale-up stage (up to Rs 15 lakh), seed and scale-up loans (up to Rs 25 lakh), incubation, and access to central schemes like Startup India Seed Fund.",
    "offers": "mixed",
    "stages": [
      "idea",
      "growth"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "State grants up to Rs 15 lakh (Rs 12 lakh women/transgender productisation) and loans up to Rs 25 lakh; central schemes facilitated up to Rs 1 crore"
    },
    "location": "india",
    "city": "Kerala",
    "applyUrl": "https://startupmission.kerala.gov.in/schemes/early-stage-funding",
    "websiteUrl": "https://startupmission.kerala.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply per scheme via the KSUM grants and startups portals; some schemes (patent reimbursement, technology transfer, Nidhi Prayas) are marked coming soon.",
    "sourceUrl": "https://startupmission.kerala.gov.in/schemes/early-stage-funding",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "lidcom-maharashtra",
    "name": "Sant Rohidas Leather Industries & Charmakar Development Corporation (LIDCOM), Maharashtra",
    "type": "government",
    "summary": "Maharashtra government corporation for the leather sector running seed capital, 50% subsidy and loan schemes; its seed capital scheme covers 20% of project cost (Rs 50,000 to Rs 5 lakh) with loans at 4% interest.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Leather"
    ],
    "cheque": {
      "minInr": 50000,
      "maxInr": 500000,
      "text": "Seed capital of 20% of project cost, Rs 50,000 to Rs 5 lakh, plus subsidy up to Rs 10,000"
    },
    "location": "india",
    "city": "Maharashtra",
    "applyUrl": "https://lidcom.maharashtra.gov.in/scheme/%e0%a4%ac%e0%a5%80%e0%a4%9c-%e0%a4%ad%e0%a4%be%e0%a4%82%e0%a4%a1%e0%a4%b5%e0%a4%b2-%e0%a4%af%e0%a5%8b%e0%a4%9c%e0%a4%a8%e0%a4%be/",
    "websiteUrl": "https://lidcom.maharashtra.gov.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Official page says to contact the concerned department to apply; beneficiary criteria not stated online.",
    "sourceUrl": "https://lidcom.maharashtra.gov.in/scheme/%e0%a4%ac%e0%a5%80%e0%a4%9c-%e0%a4%ad%e0%a4%be%e0%a4%82%e0%a4%a1%e0%a4%b5%e0%a4%b2-%e0%a4%af%e0%a5%8b%e0%a4%9c%e0%a4%a8%e0%a4%be/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "msme-department-tamil-nadu",
    "name": "MSME Department, Government of Tamil Nadu (NEEDS, UYEGP, AABCS, TWEES)",
    "type": "government",
    "summary": "Tamil Nadu's MSME department runs subsidy-linked loan schemes for new entrepreneurs, including NEEDS for first-generation founders, UYEGP for unemployed youth, AABCS for SC/ST founders and TWEES for women; Tamil Nadu applicants only.",
    "offers": "mixed",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "UYEGP: loans up to Rs 15 lakh with state subsidy of 25% (max Rs 3.75 lakh); NEEDS projects Rs 10 lakh to Rs 5 crore; AABCS 35% capital subsidy plus 6% interest subvention; TWEES loans up to Rs 10 lakh with 20% subsidy"
    },
    "location": "india",
    "city": "Tamil Nadu",
    "applyUrl": "https://www.msmeonline.tn.gov.in/",
    "websiteUrl": "https://www.msmeonline.tn.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply online through the Entrepreneur registration/login on the MSME Online portal; each scheme has its own eligibility rules.",
    "sourceUrl": "https://www.msmeonline.tn.gov.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "mofpi-pmfme",
    "name": "Ministry of Food Processing Industries (PMFME Scheme)",
    "type": "government",
    "summary": "Under PMFME, MoFPI gives a 35% credit-linked capital subsidy (up to Rs 10 lakh per unit) to individuals, firms and companies setting up or upgrading micro food processing units, with bank loans covering the balance.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Food processing"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Credit-linked capital subsidy at 35% of eligible project cost, up to Rs 10 lakh per micro unit (up to Rs 3 crore for common infrastructure by FPOs/SHGs/cooperatives)"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://www.mofpi.gov.in/schemes/pmfme",
    "websiteUrl": "https://www.mofpi.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Applications are made through the online PMFME MIS portal; beneficiary must contribute at least 10% and secure a bank loan. District Resource Persons help with filing.",
    "sourceUrl": "https://www.mofpi.gov.in/schemes/pmfme",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "msme-innovative-incubation",
    "name": "Ministry of MSME (MSME Innovative - Incubation / Idea Hackathon)",
    "type": "government",
    "summary": "The Ministry of MSME's Innovative incubation scheme funds approved ideas with up to Rs 15 lakh each, routed through recognised Host Institutes that develop and nurture the idea into a prototype.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1500000,
      "text": "Up to Rs 15 lakh per approved idea, paid to the Host Institute"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://my.msme.gov.in/inc/",
    "websiteUrl": "https://my.msme.gov.in/inc/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Ideas are invited through MSME Idea Hackathon rounds via Host Institutes; the Hackathon 6.0 idea window has closed and entries are under evaluation.",
    "sourceUrl": "https://my.msme.gov.in/inc/AboutIncubation.aspx",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "mosje-asiim",
    "name": "Ministry of Social Justice and Empowerment (Ambedkar Social Innovation and Incubation Mission)",
    "type": "government",
    "summary": "ASIIM, run under the ministry's Venture Capital Fund for Scheduled Castes, offers SC and SC Divyang youth incubated at recognised TBIs equity funding of up to Rs 30 lakh over three years, with mentoring.",
    "offers": "equity",
    "stages": [
      "idea"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 3000000,
      "text": "Equity funding up to Rs 30 lakh over 3 years; successful ventures may later get up to Rs 15 crore from VCF-SC"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://www.vcfsc.in/asiim/eligibility.html",
    "websiteUrl": "https://www.vcfsc.in/asiim/index.html",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Limited to SC/SC Divyang founders identified by TBIs, AICs, STPIs or CSR sponsors. Online applications to the parent VCF-SC closed from 1 Aug 2026; ASIIM's own call status is not stated.",
    "sourceUrl": "https://www.vcfsc.in/asiim/index.html",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nabard-agrisure",
    "name": "NABARD (AgriSURE Fund)",
    "type": "government",
    "summary": "AgriSURE is a Rs 750 crore SEBI Category-II AIF sponsored by the Government of India and NABARD, managed by NABVENTURES, that backs agriculture and rural start-ups through AIFs and direct equity.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "Agritech",
      "Food processing",
      "Animal husbandry",
      "Fisheries",
      "Farm mechanisation",
      "Climate change"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 250000000,
      "text": "Ticket sizes of up to Rs 25 crore under two schemes"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://www.nabard.org/agrisure.aspx",
    "websiteUrl": "https://www.nabard.org",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No application form on the page; contact agrisure@nabard.org or the investment manager NABVENTURES (www.nabventures.in).",
    "sourceUrl": "https://www.nabard.org/agrisure.aspx",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "national-sc-st-hub",
    "name": "National SC-ST Hub (Ministry of MSME)",
    "type": "government",
    "summary": "Ministry of MSME hub for SC/ST-owned micro and small enterprises; its Special Credit Linked Capital Subsidy Scheme gives a 25% subsidy on bank-financed plant and machinery, capped at Rs 25 lakh, plus several cost reimbursement schemes.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Manufacturing",
      "Services"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "SCLCSS: 25% capital subsidy on new plant & machinery bought with a bank term loan, subsidy capped at Rs 25 lakh"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://www.scsthub.in/content/special-credit-linked-capital-subsidy-scheme",
    "websiteUrl": "https://www.scsthub.in",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Only SC/ST-owned micro and small enterprises (trading units excluded); apply for SCLCSS through the bank that sanctioned the term loan.",
    "sourceUrl": "https://www.scsthub.in/content/special-credit-linked-capital-subsidy-scheme",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nsfdc",
    "name": "National Scheduled Castes Finance and Development Corporation (NSFDC)",
    "type": "government",
    "summary": "Central PSU that gives concessional loans to Scheduled Caste persons for income-generating units, from micro-finance up to term loans of Rs 45 lakh, routed through state channelising agencies and partner lenders.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 4500000,
      "text": "Up to 90% of project cost; micro-finance up to Rs 1.25 lakh, term loans up to Rs 45 lakh per unit"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://pmsuraj.dosje.gov.in",
    "websiteUrl": "https://nsfdc.nic.in",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "For Scheduled Caste applicants only; apply online via the PM SURAJ portal; loans are disbursed through SCAs/channelising agencies, NBFC-MFIs and banks.",
    "sourceUrl": "https://nsfdc.nic.in/scheme",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nsic",
    "name": "National Small Industries Corporation (NSIC)",
    "type": "government",
    "summary": "Central government corporation that finances raw material purchases for MSMEs against a bank guarantee for up to 180 days, and also offers credit facilitation through banks, bill discounting and incubation via its technical centres.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.nsic.co.in/Schemes/RawMaterialAgainstBG",
    "websiteUrl": "https://www.nsic.co.in",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "For MSMEs; submit the Raw Material Assistance form with documents at the nearest NSIC branch office.",
    "sourceUrl": "https://www.nsic.co.in/Schemes/RawMaterialAgainstBG",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nttm-great",
    "name": "National Technical Textiles Mission (GREAT scheme)",
    "type": "government",
    "summary": "Ministry of Textiles mission whose GREAT scheme gives equity-free, milestone-based grants to technical textiles startups (under 5 years old) and individual innovators, delivered through recognised incubators.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Technical textiles"
    ],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://nttm.texmin.gov.in/StartupRegistration/StartupUserRegistration",
    "websiteUrl": "https://nttm.texmin.gov.in",
    "applications": "rolling",
    "deadline": "2027-12-31",
    "cohortNote": "Apply via the NTTM portal with an incubator (IIT, NIT, TRA, DST or Atal incubators etc.); startup must co-invest at least 10% of the sanctioned amount; support given only once.",
    "sourceUrl": "https://nttm.texmin.gov.in/pdf/WhatsNew/Approved_GREAT_startup_FAQs-F.pdf",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nedfi",
    "name": "North Eastern Development Finance Corporation (NEDFi)",
    "type": "government",
    "summary": "Development finance institution exclusively for North East India, offering term loans for new and existing businesses, women entrepreneurs and working capital, plus equity via its North East Venture Fund.",
    "offers": "mixed",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Guwahati",
    "applyUrl": "https://www.nedfi.com/loan-apply-form/",
    "websiteUrl": "https://www.nedfi.com",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "North East India businesses only; loans via the online loan application form; North East Venture Fund details at nedfiventure.com.",
    "sourceUrl": "https://www.nedfi.com",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "nerve-coe-nagpur",
    "name": "NERVE CoE (STPI Nagpur)",
    "type": "incubator",
    "summary": "STPI, MeitY and Maharashtra government centre of entrepreneurship in Nagpur for AI startups in agriculture, healthcare, environment and mining, offering GPU access, mentoring and seed funding up to Rs 50 lakh.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "AgriTech",
      "HealthTech",
      "Environment",
      "Mining",
      "AI"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "Seed funding support up to Rs 50 lakh"
    },
    "location": "india",
    "city": "Nagpur",
    "applyUrl": "https://nerve.stpi.in/open-challenge-program",
    "websiteUrl": "https://nerve.stpi.in",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Selection via Open Challenge Program; the listed OCP ran 5 June to 15 July 2026. DPIIT-eligible startups; 18-month support period.",
    "sourceUrl": "https://nerve.stpi.in/offerings",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "octane-coe-aizawl",
    "name": "OctaNE CoE Aizawl (STPI, Gaming & Entertainment)",
    "type": "incubator",
    "summary": "One of STPI's eight internetworked North East centres of entrepreneurship; the Aizawl centre focuses on gaming and entertainment and offers incubation, mentoring, cloud subsidy and seed capital assistance.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Gaming",
      "Entertainment"
    ],
    "cheque": null,
    "location": "india",
    "city": "Aizawl",
    "applyUrl": "https://octane.stpi.in/ocp.asp",
    "websiteUrl": "https://octane.stpi.in",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Intake via OctaNE Open Challenge Programs on the Sayuj portal (OCP 9.0 results posted); no current open call confirmed.",
    "sourceUrl": "https://octane.stpi.in",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "mizoram-startup-mission",
    "name": "Mizoram Startup Mission (Planning & Programme Implementation Department, Government of Mizoram)",
    "type": "government",
    "summary": "State society under Mizoram's Planning & Programme Implementation Department; its Startup Ignition Fund invests up to Rs 25 lakh via equity or debentures in DPIIT-recognised startups registered and operating in Mizoram.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "IT",
      "Agriculture",
      "Renewable energy"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Startup Ignition Fund: up to Rs 25 lakh per startup (equity, convertible or non-convertible debentures)"
    },
    "location": "india",
    "city": "Mizoram",
    "applyUrl": "https://startupmizoram.com/page/75",
    "websiteUrl": "https://startupmizoram.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Mizoram-registered startups only; submit a business plan and proposal; application windows are set by the MSUM Executive Committee. Other schemes include Mizoram Rahbi seed grant competition and R&D and Marketing Support Fund.",
    "sourceUrl": "https://startupmizoram.com/page/75",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "prime-meghalaya",
    "name": "PRIME Meghalaya (Government of Meghalaya)",
    "type": "government",
    "summary": "Government of Meghalaya entrepreneurship programme for entrepreneurs from Meghalaya, offering incubation plus Kick Start grants up to Rs 10 lakh, InnoVenture grants up to Rs 35 lakh and zero-interest scale-up loans up to Rs 75 lakh.",
    "offers": "mixed",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 7500000,
      "text": "Small Support Grant up to Rs 3 lakh; Kick Start Grant up to Rs 10 lakh; InnoVenture Grant up to Rs 35 lakh; Scale-up Innovation Loan (zero interest) up to Rs 75 lakh"
    },
    "location": "india",
    "city": "Meghalaya",
    "applyUrl": "https://primemeghalaya.com/register",
    "websiteUrl": "https://primemeghalaya.com",
    "applications": "rolling",
    "deadline": "2026-11-12",
    "cohortNote": "Register on the PRIME portal and approach the district PRIME Hub; deadline shown is for the CM's Innovation Contest. Meghalaya entrepreneurs only.",
    "sourceUrl": "https://primemeghalaya.com/funding-schemes",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "punjab-agri-business-incubator-pau",
    "name": "Punjab Agri Business Incubator (PABI), Punjab Agricultural University",
    "type": "incubator",
    "summary": "RKVY-RAFTAAR agribusiness incubator at Punjab Agricultural University, Ludhiana, giving agri startups grant-in-aid up to Rs 5 lakh for prototypes (Uddam) and up to Rs 25 lakh plus mentoring for market-ready ventures (Udaan).",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [
      "Agriculture",
      "Agribusiness"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Uddam: grant-in-aid up to Rs 5 lakh; Udaan: grant-in-aid up to Rs 25 lakh"
    },
    "location": "india",
    "city": "Ludhiana",
    "applyUrl": "https://www.pau.edu/sdc/index.php?_act=manageDepartment&DO=viewDepartment&intLinkID=&intSubID=7",
    "websiteUrl": "https://www.pau.edu",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Applications for cohort VIII accepted via the online form linked on the PABI page.",
    "sourceUrl": "https://www.pau.edu/sdc/index.php?_act=manageDepartment&DO=viewDepartment&intLinkID=&intSubID=7",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sidbi-fund-of-funds-for-startups",
    "name": "Small Industries Development Bank of India (SIDBI) - Fund of Funds for Startups",
    "type": "government",
    "summary": "SIDBI manages the Rs 10,000 crore Fund of Funds for Startups, which commits capital to SEBI-registered AIFs that invest in startups; founders access the money through those funds, not by applying directly.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://www.sidbivcf.in/en/funds/ffs",
    "websiteUrl": "https://www.sidbi.in",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Applications are from AIF fund managers via vcfapplication.sidbi.in; startups raise from FFS-backed AIFs. SIDBI also offers general MSME loans.",
    "sourceUrl": "https://www.sidbivcf.in/en/funds/ffs",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "stpi-smartagri-coe-bhilai",
    "name": "SmartAgri CoE (STPI, Bhilai)",
    "type": "incubator",
    "summary": "STPI's agritech Centre of Entrepreneurship in Bhilai offers selected early-stage agritech startups incubation, mentoring and seed funding of up to Rs 35 lakh for up to 3% equity, plus access to angel and VC networks.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "Agritech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 3500000,
      "text": "Seed funding up to Rs 35 lakh; selected startups offer up to 3% equity to STPI/STPINEXT"
    },
    "location": "india",
    "city": "Bhilai",
    "applyUrl": "https://smartagri.stpi.in/ocp",
    "websiteUrl": "https://smartagri.stpi.in/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Applications are through the Open Challenge Program (OCP); OCP-1 ran 05-Jun-2026 to 15-Jul-2026. Entities must be under 10 years old with turnover up to Rs 100 crore.",
    "sourceUrl": "https://smartagri.stpi.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "software-technology-parks-of-india-stpi",
    "name": "Software Technology Parks of India (STPI) - NGIS",
    "type": "government",
    "summary": "STPI's Next Generation Incubation Scheme gives software product and embedded-electronics startups in 12 Tier-II locations seed funding of up to Rs 25 lakh, plus pre-incubation stipends, cloud credits and mentoring.",
    "offers": "mixed",
    "stages": [
      "idea",
      "seed"
    ],
    "sectors": [
      "Software products",
      "Embedded electronics"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 2500000,
      "text": "Seed funding up to Rs 25 lakh per startup; pre-incubation stipend of Rs 10,000 per month for up to six months"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://ngis.stpi.in/",
    "websiteUrl": "https://stpi.in/en",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Startups apply through periodic challenge calls (Chunauti / LEAP AHEAD) on the NGIS site. Focus locations: Agartala, Bhilai, Bhopal, Bhubaneswar, Dehradun, Guwahati, Jaipur, Lucknow, Prayagraj, Mohali, Patna, Vijayawada.",
    "sourceUrl": "https://stpi.in/en/about-ngis",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "stpi-coe-ea-bengaluru",
    "name": "STPI CoE for Efficiency Augmentation (Bengaluru)",
    "type": "incubator",
    "summary": "STPI's Bengaluru Centre of Excellence for Efficiency Augmentation supports Industry 4.0 and IoT efficiency startups with lab access, free mentoring, market help and seed funding of up to Rs 10 lakh after due diligence.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Industry 4.0",
      "Smart manufacturing",
      "IoT",
      "Home and office automation",
      "Smart energy",
      "Smart water"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 1000000,
      "text": "Seed funding up to Rs 10 lakh per startup, decided by an investment committee"
    },
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://ea.stpi.in/",
    "websiteUrl": "https://ea.stpi.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Applications go through the CoE-EA Open Challenge Program (OCP 2.0), linked from the homepage.",
    "sourceUrl": "https://ea.stpi.in/index.php/the-program",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-karnataka",
    "name": "Startup Karnataka (ELEVATE)",
    "type": "government",
    "summary": "Karnataka's Department of Electronics, IT & BT gives grant-in-aid under ELEVATE: up to Rs 1 crore for DeepTech startups (ELEVATE NxT, winners must be registered in Karnataka) and up to Rs 50 lakh under ELEVATE Minorities.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "DeepTech",
      "Quantum",
      "Energy & Climate",
      "Generative AI",
      "Cybersecurity",
      "Fintech",
      "Space",
      "AgriTech",
      "Health/Bio",
      "Semiconductors",
      "Robotics"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "Up to Rs 1 crore milestone-based grant (ELEVATE NxT); up to Rs 50 lakh one-time grant (ELEVATE Minorities)"
    },
    "location": "india",
    "city": "Karnataka",
    "applyUrl": "https://eitbt.karnataka.gov.in/startup/public/163/elevate-nxt-2026-and-elevate-minorities-2026/en",
    "websiteUrl": "https://eitbt.karnataka.gov.in/startup/public/en",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply online through the department's portal. ELEVATE NxT accepts startups from anywhere in India, but winners from outside Karnataka must move their registered office there within four months.",
    "sourceUrl": "https://eitbt.karnataka.gov.in/startup/public/163/elevate-nxt-2026-and-elevate-minorities-2026/en",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-odisha",
    "name": "Startup Odisha",
    "type": "government",
    "summary": "Startups recognised by Odisha can claim a monthly allowance of Rs 20,000 for a year and up to Rs 15 lakh for product development and marketing, with higher limits for women, SC/ST/SEBC and PH-led startups.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": 1500000,
      "text": "Rs 20,000/month allowance for one year; product development and marketing assistance up to Rs 15 lakh (Rs 16 lakh for women/SC/ST/SEBC/PH-led)"
    },
    "location": "india",
    "city": "Odisha",
    "applyUrl": "https://startupodisha.gov.in/startup-incentives/",
    "websiteUrl": "https://startupodisha.gov.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "First get Startup Odisha recognition online, then apply online for monetary benefits; each benefit has its own conditions, such as funding raised, a patent or revenue run rate.",
    "sourceUrl": "https://startupodisha.gov.in/startup-incentives/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "itnt-hub-tamil-nadu",
    "name": "Tamil Nadu Technology Hub (iTNT Hub)",
    "type": "government",
    "summary": "Tamil Nadu government deep-tech hub in Chennai running pre-incubation, incubation, acceleration and a venture studio, with access to funding opportunities, a Foundation Fund, seed funding via its tech transfer centre and investor connections.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Deep tech"
    ],
    "cheque": null,
    "location": "india",
    "city": "Chennai",
    "applyUrl": "https://itnthub.tn.gov.in/innovation-portal/registrations/startup/",
    "websiteUrl": "https://itnthub.tn.gov.in",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Startups register on the iTNT Innovation Portal; pre-incubation calls are announced on the homepage.",
    "sourceUrl": "https://itnthub.tn.gov.in",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "technology-development-board",
    "name": "Technology Development Board (TDB)",
    "type": "government",
    "summary": "Central government board funding Indian companies that commercialise indigenous technology through 5% simple-interest loans, equity of up to 25% of project cost and, in exceptional cases, grants; it has run calls for DPIIT-recognised startups above TRL 6.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 35000000,
      "text": "Startup call: up to 70% of project cost for projects up to Rs 5 crore (about Rs 3.5 crore); 50% cap with matching funds above that"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://tdb.gov.in/call-proposal-empowering-tech-startups",
    "websiteUrl": "https://tdb.gov.in",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Applications go through the e-Techcom portal; the last startup call closed 10 April 2025, so check tdb.gov.in for a new call. No processing fees.",
    "sourceUrl": "https://tdb.gov.in/modes-funding",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "uk-government-start-up-loans",
    "name": "UK Government (Start Up Loans)",
    "type": "government",
    "summary": "Government-backed unsecured personal loans of GBP 500 to 25,000 at a fixed 7.5% for UK residents aged 18+ starting or running a UK-based business trading for under 5 years, with free business plan help and mentoring.",
    "offers": "debt",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "GBP 500 to 25,000 personal loan at 7.5% fixed, repaid over 1 to 5 years"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.gov.uk/apply-start-up-loan",
    "websiteUrl": "https://www.gov.uk",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "UK residents and UK-based businesses only; credit check required. No application or early repayment fee.",
    "sourceUrl": "https://www.gov.uk/apply-start-up-loan",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "we-hub-telangana",
    "name": "WE Hub (Telangana)",
    "type": "government",
    "summary": "Telangana government's nodal body for women entrepreneurs in Hyderabad, running pre-incubation, incubation and acceleration programmes for women-led businesses, with access to seed funding, angels, VCs and credit linkage.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://wehub.telangana.gov.in/sie/",
    "websiteUrl": "https://wehub.telangana.gov.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Women-owned businesses only (51%+ stake for incubation/acceleration). No online application or dates published; contact info@wehub.org.in.",
    "sourceUrl": "https://wehub.telangana.gov.in/sie/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ciba-agnel-charities",
    "name": "CIBA - Centre for Incubation & Business Acceleration (Agnel Charities, Goa & Navi Mumbai)",
    "type": "incubator",
    "summary": "Technology business incubator with centres in Goa and Vashi, Navi Mumbai, offering incubation for prototype/MVP-stage tech startups and a NIDHI seed programme giving go-to-market startups Rs 10-40 lakh in funding support.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Technology"
    ],
    "cheque": {
      "minInr": 1000000,
      "maxInr": 4000000,
      "text": "NIDHI SSP seed support of Rs 10-40 lakh for go-to-market stage startups"
    },
    "location": "india",
    "city": "Navi Mumbai",
    "applyUrl": "https://cibamumbai.org.in/",
    "websiteUrl": "https://www.ciba.org.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Incubation selection every two months via the Apply for Incubation form; NIDHI SSP runs in rounds (check site for the next one). Contact incubation@ciba.org.in.",
    "sourceUrl": "https://cibamumbai.org.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ai-house-ai2-incubator",
    "name": "AI House (formerly AI2 Incubator, Seattle)",
    "type": "incubator",
    "summary": "Seattle-based AI startup hub (the AI2 Incubator domain now redirects here) that incubates companies from the start and provides pre-seed capital to applied AI founders.",
    "offers": null,
    "stages": [
      "pre-seed"
    ],
    "sectors": [
      "Applied AI"
    ],
    "cheque": null,
    "location": "global",
    "city": "Seattle",
    "applyUrl": "https://apply.aihouse.vc/apply",
    "websiteUrl": "https://aihouse.vc/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply online to the Incubator or Capital track; based in Seattle, USA.",
    "sourceUrl": "https://aihouse.vc/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "icreate-ahmedabad",
    "name": "iCreate (Ahmedabad)",
    "type": "incubator",
    "summary": "Ahmedabad-based incubator running programmes from idea to scale-up, including the Spark-up Idea Fund of up to Rs 50,000 for student teams from any college, and NIDHI-SSS and Startup India Seed Fund support for incubatees.",
    "offers": "grant",
    "stages": [
      "idea"
    ],
    "sectors": [
      "Electric Vehicles",
      "Renewable Energy",
      "Industry 4.0",
      "Fintech",
      "Healthtech",
      "Agritech",
      "Edtech",
      "Watertech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 50000,
      "text": "Spark-up Idea Fund: up to Rs 50,000 for student ideas; other scheme amounts not published"
    },
    "location": "india",
    "city": "Ahmedabad",
    "applyUrl": "https://www.icreate.org.in/program_listing/spark-up-idea-fund/",
    "websiteUrl": "https://www.icreate.org.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Each programme has its own Apply Now form; no deadlines published. Spark-up Idea Fund is for students only.",
    "sourceUrl": "https://www.icreate.org.in/program_listing/spark-up-idea-fund/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ikp-knowledge-park-hyderabad",
    "name": "IKP Knowledge Park (Hyderabad, BIRAC BIG partner)",
    "type": "incubator",
    "summary": "Hyderabad science park and incubator that manages the BIRAC Biotechnology Ignition Grant of up to Rs 50 lakh for biotech startups under five years old and innovators building proof of concept, plus other grant and acceleration programmes.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Healthcare",
      "Medical devices",
      "Diagnostics",
      "Industrial biotechnology",
      "Clean energy",
      "Agriculture",
      "Digital solutions"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 5000000,
      "text": "Biotechnology Ignition Grant: up to Rs 50 lakh grant-in-aid"
    },
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://ikpknowledgepark.com/biotechnology-ignition-grant/",
    "websiteUrl": "https://www.ikpknowledgepark.com/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "BIG calls open for 45 days from 1 January and 1 July each year; contact teambig@ikpknowledgepark.com.",
    "sourceUrl": "https://ikpknowledgepark.com/biotechnology-ignition-grant/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "electropreneur-park-delhi",
    "name": "Electropreneur Park (Delhi)",
    "type": "incubator",
    "summary": "MeitY-funded ESDM incubator in Delhi run by STPI with IESA and Delhi University, offering labs, mentoring and, for selected early electronics startups, seed fund support and investment access.",
    "offers": null,
    "stages": [
      "idea"
    ],
    "sectors": [
      "ESDM",
      "Medtech",
      "Edtech",
      "Automotive electronics",
      "Strategic electronics",
      "EV",
      "Defence",
      "Drones"
    ],
    "cheque": null,
    "location": "india",
    "city": "Delhi",
    "applyUrl": "https://stpi.in/en/events/open-challenge-program-20-electropreneur-park-delhi",
    "websiteUrl": "https://electropreneurpark.in/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Startups are taken in through Open Challenge Programme calls; the latest published call (OCP 2.0) ran 3-28 December 2025.",
    "sourceUrl": "https://stpi.in/en/events/open-challenge-program-20-electropreneur-park-delhi",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ipu-innovation-incubation-foundation",
    "name": "IPU Innovation & Incubation Foundation (GGSIPU, Delhi)",
    "type": "incubator",
    "summary": "Incubator of Guru Gobind Singh Indraprastha University in Delhi for startups from the university community, offering access to seed funding, grants and investor connections plus mentoring and office space.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Delhi",
    "applyUrl": "https://ipu-iif.org/",
    "websiteUrl": "https://ipu-iif.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the incubation form linked on the site; the university also issues periodic calls under its Innovation and Incubation Fund.",
    "sourceUrl": "https://ipu-iif.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ipec-tbi-ghaziabad",
    "name": "IPEC-TBI (Inderprastha Engineering College, Ghaziabad)",
    "type": "incubator",
    "summary": "MSME-approved business incubator at Inderprastha Engineering College, Ghaziabad, offering incubation and mentoring; its incubatees and students have received MSME, MeitY EiR and AKTU grants through the cell.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Ghaziabad",
    "applyUrl": "https://www.ipec.org.in/innovation/about-ipec-tbi/",
    "websiteUrl": "https://www.ipec.org.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No application process published; contact the college (numbers on the IPEC-TBI page).",
    "sourceUrl": "https://www.ipec.org.in/innovation/funded-projects/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "itel-foundation",
    "name": "ITEL Foundation (Chennai)",
    "type": "incubator",
    "summary": "Chennai non-profit that incubates deep-tech startups with mentoring, resources and investor access; selected incubatees may receive a grant at the Incubation Committee's discretion, subject to eligibility.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Deep tech"
    ],
    "cheque": null,
    "location": "india",
    "city": "Chennai",
    "applyUrl": "https://itelfoundation.in/incubatees.html",
    "websiteUrl": "https://itelfoundation.in",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the 'Apply Now' screening link on the incubation page; grant amount and terms are not published.",
    "sourceUrl": "https://itelfoundation.in/incubatees.html",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "kpriet-ciied",
    "name": "KPR Institute of Engineering and Technology (CIIED / KInC, Coimbatore)",
    "type": "incubator",
    "summary": "KPRIET's Centre for Innovation, Incubation and Entrepreneurship Development in Coimbatore offers pre-incubation and incubation for students, faculty and entrepreneurs, with seed loans subject to available funds.",
    "offers": "debt",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Coimbatore",
    "applyUrl": "https://kpriet.ac.in/student-services/ciied",
    "websiteUrl": "https://kpriet.ac.in",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No published application process; contact the CIIED coordinators listed on the page. Seed loan amounts are not stated.",
    "sourceUrl": "https://kpriet.ac.in/student-services/ciied",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "magic-marathwada",
    "name": "Marathwada Accelerator for Growth & Incubation Council (MAGIC)",
    "type": "incubator",
    "summary": "Chhatrapati Sambhajinagar incubator offering mentoring, co-working and product support, plus access to seed funds and CSR grants, including the MSInS Seed Fund, Startup India Seed Fund Scheme and iDEX.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Chhatrapati Sambhajinagar",
    "applyUrl": "https://www.magicincubation.com/",
    "websiteUrl": "https://www.magicincubation.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply for incubation via the site's apply section or contact@magicincubation.com; funding amounts and eligibility are not published.",
    "sourceUrl": "https://www.magicincubation.com/programs-sisfs.php",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "pedalstart",
    "name": "PedalStart",
    "type": "accelerator",
    "summary": "Accelerator with offices in Gurugram, Bengaluru and Hyderabad that backs idea and pre-seed founders with a stated $150K cheque and helps them reach their next raise in 3 to 6 months.",
    "offers": "equity",
    "stages": [
      "idea",
      "pre-seed",
      "seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "USD 150K per startup"
    },
    "location": "india",
    "city": "Bengaluru",
    "applyUrl": "https://www.pedalstart.com/",
    "websiteUrl": "https://www.pedalstart.com/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Apply via the 'Apply Now' button on the homepage; queries to connect@pedalstart.com.",
    "sourceUrl": "https://www.pedalstart.com/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sreenidhi-ascend",
    "name": "Sreenidhi Ascend (Sreenidhi Institute of Science and Technology, Hyderabad)",
    "type": "incubator",
    "summary": "Campus incubation centre of Sreenidhi Institute running pre-incubation, 12-month incubation and acceleration programmes, and channelling central and state schemes and grant funding to its incubatees.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://sreenidhiascend.org/",
    "websiteUrl": "https://sreenidhiascend.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Each programme has an Apply button on the site; eligibility and funding amounts are not published. Contact info@sreenidhiascend.org.",
    "sourceUrl": "https://sreenidhiascend.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "venture-center-pune",
    "name": "Venture Center (Pune)",
    "type": "incubator",
    "summary": "Pune incubator for science- and technology-led startups that makes equity seed investments of about Rs 20 to 100 lakh and runs schemes such as BIRAC SEED/LEAP, NIDHI-SSS and the Startup India Seed Fund.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Deep tech",
      "Life sciences",
      "Engineering",
      "Materials",
      "Agriculture",
      "Clean energy"
    ],
    "cheque": {
      "minInr": 2000000,
      "maxInr": 10000000,
      "text": "Direct equity of roughly Rs 20-100 lakh; scheme support up to Rs 100 lakh (e.g. SISFS up to Rs 20 lakh grant plus Rs 50 lakh CCDs)"
    },
    "location": "india",
    "city": "Pune",
    "applyUrl": "https://www.venturecenter.co.in/incubation-support",
    "websiteUrl": "https://www.venturecenter.co.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply via the 'Incubate with us' form or weekly open house; seed fund queries to funding@venturecenter.co.in. Some older funds (NSTEDB, TDB) are fully invested.",
    "sourceUrl": "https://www.venturecenter.co.in/funding/seed-investments",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "1752vc",
    "name": "1752vc (Accelerate)",
    "type": "accelerator",
    "summary": "Remote-first, sector-agnostic accelerator that invests $100K at up to a $3.5M valuation cap in early-stage startups with traction, admitting only 10-20 companies a year on a rolling basis.",
    "offers": "equity",
    "stages": [
      "pre-seed",
      "seed"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "USD 100K at a valuation cap of up to USD 3.5M"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.1752.vc/accelerate",
    "websiteUrl": "https://www.1752.vc/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Rolling admissions with no fixed start dates; apply through the online portal linked on the Accelerate page.",
    "sourceUrl": "https://www.1752.vc/accelerate",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "500-global",
    "name": "500 Global (Flagship Accelerator)",
    "type": "accelerator",
    "summary": "Global VC firm whose San Francisco Flagship Accelerator offers early-stage founders up to $50K upfront with potential for up to $1M more; founders must be in, or move to, the US within six months.",
    "offers": "equity",
    "stages": [
      "idea",
      "pre-seed"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Up to USD 50K immediately, potential for up to USD 1M more"
    },
    "location": "global",
    "city": "San Francisco",
    "applyUrl": "https://500.co/founders/flagship",
    "websiteUrl": "https://500.co/",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Page lists dates of Nov 30, 2026 to Apr 9, 2027 without clarifying if they are the application window; apply via the link on the Flagship page.",
    "sourceUrl": "https://500.co/founders/flagship",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "a16z-speedrun",
    "name": "Andreessen Horowitz (a16z speedrun)",
    "type": "vc",
    "summary": "a16z backs technology companies from seed to growth across AI, bio, consumer, crypto, enterprise, fintech and games; its speedrun residency in San Francisco invests up to $1M per startup plus credits.",
    "offers": "equity",
    "stages": [
      "seed",
      "growth"
    ],
    "sectors": [
      "AI",
      "Bio & Healthcare",
      "Consumer",
      "Crypto",
      "Enterprise",
      "Fintech",
      "Games",
      "Infrastructure"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "speedrun invests up to USD 1M, plus USD 10M+ in credits"
    },
    "location": "global",
    "city": "San Francisco",
    "applyUrl": "https://speedrun.a16z.com/apply",
    "websiteUrl": "https://a16z.com",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "speedrun reviews applications year-round; those sent after 1 Nov 2026 go to the residency after SR008 (SR008 runs Feb to Apr 2027 in San Francisco).",
    "sourceUrl": "https://a16z.com/speedrun/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "awe-funds",
    "name": "AWE Funds (AWE Early Growth Fund I)",
    "type": "vc",
    "summary": "AWE Early Growth Fund I is a SEBI Category II AIF investing pre-Series A to Series A in revenue-generating, gender-smart companies, mainly in India, across climate, healthcare, future of work and fintech.",
    "offers": "equity",
    "stages": [
      "series-a"
    ],
    "sectors": [
      "Sustainability & Climate Tech",
      "Healthcare",
      "Future of Work & Skilling",
      "Fintech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Initial cheques of USD 500K to 1M, up to USD 3M per company with follow-ons"
    },
    "location": "india",
    "city": null,
    "applyUrl": "https://www.awefunds.com/our-funds",
    "websiteUrl": "https://www.awefunds.com",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Submit summary details via the Apply form on the Our Funds page or email an executive summary/deck; receipt is confirmed within 10-15 business days.",
    "sourceUrl": "https://www.awefunds.com/our-funds",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "idbi-capital-mitdf",
    "name": "IDBI Capital (Maharashtra Innovation & Technological Development Fund)",
    "type": "vc",
    "summary": "MITDF, a SEBI Category I venture AIF managed by IDBI Capital, takes equity in early-stage innovative startups and MSMEs incorporated in Maharashtra that meet Startup India criteria; women founders are encouraged.",
    "offers": "equity",
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 100000000,
      "text": "Up to Rs 10 crore per round or 10% of committed corpus, whichever is lower"
    },
    "location": "india",
    "city": "Maharashtra",
    "applyUrl": "https://idbicapital.com/Maharashtra-Innovation-And-Technological-Development-Fund.html",
    "websiteUrl": "https://idbicapital.com",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Submit the online application with business plan and team details; shortlisted startups present to the Investment Committee. Maharashtra-incorporated companies only.",
    "sourceUrl": "https://idbicapital.com/Maharashtra-Innovation-And-Technological-Development-Fund.html",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "osv-fellowship",
    "name": "O'Shaughnessy Ventures (OSV Fellowship)",
    "type": "vc",
    "summary": "O'Shaughnessy Ventures makes early-stage investments and runs a one-year fellowship giving $100,000 to researchers, builders and creatives with no ownership taken, plus several $10K grants a year.",
    "offers": "mixed",
    "stages": [
      "idea"
    ],
    "sectors": [],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Fellowship of USD 100,000; additional USD 10K grants"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.osv.llc/fellowships",
    "websiteUrl": "https://www.osv.llc",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "The 2026 fellowship round closed on 30 April 2026; watch the fellowships page for the next call.",
    "sourceUrl": "https://www.osv.llc/fellowships",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "pegasus-tech-ventures",
    "name": "Pegasus Tech Ventures",
    "type": "vc",
    "summary": "Silicon Valley venture capital firm that invests in early- and growth-stage technology companies, largely through a VC-as-a-Service model run with corporate partners; it also runs the Startup World Cup pitch competition.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.pegasustechventures.com",
    "websiteUrl": "https://www.pegasustechventures.com",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "No public pitch form; the site offers a 'Join Now' email submission that the team reviews. No cheque sizes published.",
    "sourceUrl": "https://www.pegasustechventures.com",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "tie-delhi-ncr-venture-studio",
    "name": "TiE Delhi-NCR (Venture Studio)",
    "type": "accelerator",
    "summary": "TiE Delhi-NCR's Venture Studio is a 10-week, sector-agnostic programme for up to 50 early-stage founders, with sessions with partner funds and a demo day with investors; no direct funding is stated.",
    "offers": null,
    "stages": [],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": null,
    "location": "india",
    "city": "Delhi NCR",
    "applyUrl": "https://delhi.tie.org/venture-studio-cohort3/",
    "websiteUrl": "https://delhi.tie.org",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Cohort 3 applications via the 'Apply Now' F6S link on the page; no dates or fees published, though a testimonial calls it a paid programme. Provides investor access, not investment.",
    "sourceUrl": "https://delhi.tie.org/venture-studio-cohort3/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "ethaum-venture-partners",
    "name": "EthAum Venture Partners",
    "type": "vc",
    "summary": "Fund-plus-accelerator whose Revenue Scaler programme helps post-revenue B2B deep tech startups expand globally, with funding of up to USD 500K and up to USD 2M alongside partner funds.",
    "offers": null,
    "stages": [],
    "sectors": [
      "FinTech/InsurTech",
      "Robotics",
      "MedTech",
      "AR/VR/XR",
      "Healthcare",
      "Internet of Things",
      "Gen/Agentic AI"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "Funding up to USD 500K; investment opportunity up to USD 2M with partner funds"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://www.ethaum.com",
    "websiteUrl": "https://www.ethaum.com",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Current call is a healthcare-focused fund and Revenue Scaler; apply via the Apply button on the homepage. Requires strong customer validation.",
    "sourceUrl": "https://www.ethaum.com",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "founder-institute",
    "name": "Founder Institute",
    "type": "accelerator",
    "summary": "Global pre-seed accelerator running cohort programmes (including Mumbai and Hyderabad) that end in a Funding Day, with funding access via its Venture Network and Founder Capital fund; founders pledge 2.5% equity.",
    "offers": null,
    "stages": [
      "idea"
    ],
    "sectors": [],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://fi.co",
    "websiteUrl": "https://fi.co",
    "applications": "cohort",
    "deadline": null,
    "cohortNote": "Applications open for Spring 2027 cohorts in Mumbai and Hyderabad plus online; Mumbai entrance fee USD 299 (refundable before kickoff).",
    "sourceUrl": "https://fi.co",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "qatar-development-bank",
    "name": "Qatar Development Bank (QDB)",
    "type": "government",
    "summary": "Qatar's state development bank offering financing, guarantees, co-investment and advisory to entrepreneurs and SMEs; project financing is for Qatari nationals with companies headquartered in Qatar.",
    "offers": "mixed",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.qdb.qa/en/data/ossform",
    "websiteUrl": "https://www.qdb.qa",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply through the online QDB services form; non-Qatari entrepreneurs need a 51% active Qatari partner.",
    "sourceUrl": "https://www.qdb.qa/en/about/faq",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "sbi-startup",
    "name": "State Bank of India (SBI Startup)",
    "type": "corporate",
    "summary": "SBI's startup section points founders to SME loans, government credit schemes, structured equity/debt advisory via SBI Caps and early-stage investment via SBI Caps Ventures, with dedicated startup branches.",
    "offers": "mixed",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://sbi.bank.in/web/business/sbi-startup/connect-form",
    "websiteUrl": "https://sbi.bank.in/web/business/sme/sme-loans",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Startups register interest through the SBI StartUp Connect Form (OTP-verified); the solutions page was last updated in 2023, so confirm terms with a startup branch.",
    "sourceUrl": "https://sbi.bank.in/web/business/sbi-startup/sbi-startup-solutions",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "the-earthshot-prize",
    "name": "The Earthshot Prize",
    "type": "foundation",
    "summary": "Global environmental prize where each of five annual winners receives £1 million to scale their solution; candidates are identified through a worldwide network of Official Nominators rather than open applications.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Climate",
      "Environment"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": null,
      "text": "£1 million per winner (five winners a year)"
    },
    "location": "global",
    "city": null,
    "applyUrl": "https://earthshotprize.org/nominators/",
    "websiteUrl": "https://earthshotprize.org/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Nomination-only via Official Nominators; some nominators accept open calls. 2026 awards held in Mumbai on 17 November 2026.",
    "sourceUrl": "https://earthshotprize.org/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "zayed-sustainability-prize",
    "name": "Zayed Sustainability Prize",
    "type": "foundation",
    "summary": "UAE global prize for SMEs and non-profits with sustainability solutions in Health, Food, Energy, Water and Climate Action, plus a Global High Schools category; entrants apply through the Prize Portal.",
    "offers": "grant",
    "stages": [],
    "sectors": [
      "Health",
      "Food",
      "Energy",
      "Water",
      "Climate Action"
    ],
    "cheque": null,
    "location": "global",
    "city": null,
    "applyUrl": "https://www.zayedsustainabilityprize.com/en/how-to-apply",
    "websiteUrl": "https://www.zayedsustainabilityprize.com/",
    "applications": "closed",
    "deadline": null,
    "cohortNote": "Current cycle's submissions ran January to June 2026; finalists named September 2026 and awards in January 2027. Watch for the next call.",
    "sourceUrl": "https://www.zayedsustainabilityprize.com/en/how-to-apply",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "t-hub-hyderabad",
    "name": "T-Hub",
    "type": "accelerator",
    "summary": "T-Hub runs sector and corporate startup programmes; some offer grants or investor access, such as Kotak BizLabs (grants up to Rs 30 lakh for DPIIT-registered, revenue-generating startups) and Business Finland.",
    "offers": "grant",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": null,
    "applyUrl": "https://t-hub.co/kotak-bizlabs-s3",
    "websiteUrl": "https://t-hub.co",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Each programme has its own call. The Kotak BizLabs Season 3 final application date was 6 October 2026, and its page links to an online application form.",
    "sourceUrl": "https://t-hub.co/kotak-bizlabs-s3",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "fitt-iit-delhi",
    "name": "FITT, IIT Delhi",
    "type": "incubator",
    "summary": "IIT Delhi's Foundation for Innovation and Technology Transfer incubates startups with mentoring, co-working, NIDHI CoE and BioNEST infrastructure, and channels funding via government schemes such as NIDHI-SSS, SISFS, TIDE 2.0 and SAMRIDH plus corporate programmes.",
    "offers": null,
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "New Delhi",
    "applyUrl": "https://accubate.fitt-iitd.in/ext/form/3403/1/apply",
    "websiteUrl": "https://fitt-iitd.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Incubation applications through FITT's online form; scheme-specific amounts and eligibility are not stated on the homepage.",
    "sourceUrl": "https://fitt-iitd.in/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "pieds-bits-pilani-mookerji-innovation-fund",
    "name": "PIEDS, BITS Pilani (Mookerji Innovation Fund)",
    "type": "incubator",
    "summary": "PIEDS at BITS Pilani runs the Mookerji Innovation Fund, making equity investments of Rs 5-50 lakh in startups with at least one BITSian founder (current students or alumni within 5 years), plus mentorship and a bootcamp.",
    "offers": "equity",
    "stages": [
      "idea"
    ],
    "sectors": [
      "Sector-agnostic"
    ],
    "cheque": {
      "minInr": 500000,
      "maxInr": 5000000,
      "text": "Equity investment of Rs 5 lakh to Rs 50 lakh per startup"
    },
    "location": "india",
    "city": "Pilani",
    "applyUrl": "https://www.bits-pilani.ac.in/mifund/",
    "websiteUrl": "https://www.bits-pilani.ac.in/mifund/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Apply via the online form linked on the fund page; open to BITS Pilani students and alumni who graduated in the last 5 years; incorporation may be needed before investment.",
    "sourceUrl": "https://www.bits-pilani.ac.in/mifund/",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "a-idea-icar-naarm",
    "name": "a-IDEA, ICAR-NAARM (Hyderabad)",
    "type": "incubator",
    "summary": "ICAR-NAARM's Hyderabad incubator for farm, food and agribusiness startups, with incubation and acceleration plus seed funding of up to ₹1 crore (SIDBI SEED) and BIRAC BIG grants of up to ₹50 lakh.",
    "offers": "mixed",
    "stages": [],
    "sectors": [
      "Agriculture",
      "Post-harvest technology",
      "Food technology",
      "Supply & value chain",
      "Agri-fintech",
      "Aquaculture",
      "Animal husbandry",
      "Farm machinery",
      "Agri-biotech"
    ],
    "cheque": {
      "minInr": null,
      "maxInr": 10000000,
      "text": "SIDBI SEED support up to Rs 1 crore; BIRAC BIG grant up to Rs 50 lakh"
    },
    "location": "india",
    "city": "Hyderabad",
    "applyUrl": "https://aidea.naarm.org.in/seed-fund",
    "websiteUrl": "https://aidea.naarm.org.in/",
    "applications": "unknown",
    "deadline": null,
    "cohortNote": "Seed fund applications only via the official a-IDEA portal for a-IDEA incubated (or incubation-ready) DPIIT-recognised Pvt Ltd startups under 10 years old; Krishiboot 10.0 incubation call closed 28 Oct 2026.",
    "sourceUrl": "https://aidea.naarm.org.in/seed-fund",
    "lastChecked": "2026-11-09"
  },
  {
    "slug": "startup-bengal",
    "name": "Startup Bengal (Government of West Bengal)",
    "type": "government",
    "summary": "West Bengal government startup portal linking founders to a Kick Starter Fund network of angels and VCs, the WB MSME Venture Capital Fund for equity investment, and state MSME and IT incentive applications.",
    "offers": "equity",
    "stages": [],
    "sectors": [],
    "cheque": null,
    "location": "india",
    "city": "West Bengal",
    "applyUrl": "https://www.startupbengal.in/",
    "websiteUrl": "https://www.startupbengal.in/",
    "applications": "rolling",
    "deadline": null,
    "cohortNote": "Register as a startup on the portal; VC fund proposals go through a staged evaluation by the fund's investment manager and committee. Register on the portal homepage; the direct registration link returned an error when checked.",
    "sourceUrl": "https://www.startupbengal.in/",
    "lastChecked": "2026-11-09"
  }
];

export function getFunder(slug: string): Funder | undefined {
  return FUNDERS.find((f) => f.slug === slug);
}
