// REAL, APPROVED community content for the public site.
//
// Everything here is shown to visitors as fact, so only add entries that are true
// and that the people involved have agreed to (name, photo and quote consent).
// Sections that depend on an empty list stay hidden on the live site.
//
// Photos: put files in public/assets/community/ and reference them as
// "/assets/community/<file>.webp" (square, at least 400×400, WebP or JPG).

export interface Organizer {
  name: string;
  role: string; // e.g. "Founder, Acme Labs · Circle co-organizer"
  photo: string;
  bio: string; // one or two sentences, first person or third person
  linkedinUrl?: string;
}

export interface MemberVoice {
  quote: string; // exact words the member approved
  name: string;
  company: string; // e.g. "Co-founder, Acme Labs"
  photo?: string;
}

export interface CommunityStat {
  value: string; // e.g. "450+"
  label: string; // e.g. "founders in the WhatsApp community"
}

export interface CommunityPhoto {
  src: string;
  alt: string; // describe what is happening, e.g. "Founders at the March breakfast in HSR Layout"
  caption?: string;
}

/** A member's company, shown in the "Founders building at" logo strip. */
export interface MemberCompany {
  name: string;
  logo: string; // "/assets/community/logos/<file>.svg" — use only with the company's written permission
  url?: string;
}

export interface CommunityContact {
  email?: string;
  whatsappUrl?: string; // invite link or wa.me link
  linkedinUrl?: string;
  instagramUrl?: string;
}

export const organizers: Organizer[] = [];

export const memberVoices: MemberVoice[] = [];

/** Real numbers only. Leave empty rather than estimate. */
export const communityStats: CommunityStat[] = [];

/** Real photos from Founders Circle gatherings, shared with consent. */
export const communityPhotos: CommunityPhoto[] = [];

/** Member companies whose founders agreed to show their logo. Hidden while empty. */
export const memberCompanies: MemberCompany[] = [];

export const contact: CommunityContact = {};

export function hasContact(c: CommunityContact = contact): boolean {
  return Boolean(c.email || c.whatsappUrl || c.linkedinUrl || c.instagramUrl);
}
