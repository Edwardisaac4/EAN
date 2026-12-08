// =============================================================================
// /aircraft-sales-leasing — page copy and the aircraft desk's contact details
// =============================================================================
// The page is built from the team's brief (an HTML mockup, December 2026). The
// copy lives here rather than in the page so a wording change from the sales
// team is a data edit, and so the page file stays about layout.
//
// The Airbus Helicopters distributorship appears here, and on no other service
// page, as a dated entry in the track record (2021–24), at the team's request
// of 8 December 2026. EAN no longer sells it, so it is history, never a
// service: keep it out of the services, the questionnaire and the emails.

import type { RequestLink } from '@/lib/sales-leasing-enquiry';

/**
 * The aircraft desk. A number left `null` hides every place that would show
 * it, the WhatsApp button included, so the page never prints a placeholder
 * like "+234 (0) desk line". Fill these in and they appear everywhere at once.
 */
export const AIRCRAFT_DESK = {
  email: 'aircraft@ean.aero',
  /** The desk line, as it should be read: "+234 (0) 805 000 0000". */
  phone: null as string | null,
  /** International format, digits only, e.g. "2348050000000". */
  whatsapp: null as string | null,
} as const;

/** `tel:` wants the digits and the plus, nothing else. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, '')}`;
}

export function whatsappHref(digits: string): string {
  return `https://wa.me/${digits}?text=${encodeURIComponent('Hello EAN aircraft desk, ')}`;
}

/**
 * "phone, email or WhatsApp" with only the channels that exist, so the
 * sentence stays true while numbers are still to come.
 */
export function deskChannels(): string {
  const channels = [
    AIRCRAFT_DESK.phone && 'phone',
    'email',
    AIRCRAFT_DESK.whatsapp && 'WhatsApp',
  ].filter((c): c is string => Boolean(c));
  if (channels.length === 1) return channels[0];
  return `${channels.slice(0, -1).join(', ')} or ${channels[channels.length - 1]}`;
}

// -----------------------------------------------------------------------------
// Hero
// -----------------------------------------------------------------------------

export const HERO_TICKS = [
  'We reply within 24 hours',
  'At Lagos airport since 2011',
  'Maintenance on site',
] as const;

// The hero card's questionnaire, and its first question's five answers, live
// with the rest of the questions in `lib/sales-leasing-enquiry.ts`
// (REQUEST_QUESTION).

// -----------------------------------------------------------------------------
// Track record
// -----------------------------------------------------------------------------

/**
 * The timeline under the hero (`DeskTrackRecord`): a mark and a line each,
 * oldest first, ending on what the desk is doing now (`isLive` gives that
 * entry the ops bar's green dot). The Gulfstream mark is a name
 * rather than years until Vivian confirms the dates.
 */
export const TRACK_RECORD = [
  { mark: '2011', body: 'Nigeria’s first fully integrated FBO opens at Lagos airport', isLive: false },
  { mark: 'NCAA', body: 'Approved maintenance organisation at the EAN hangar', isLive: false },
  { mark: '2014–15', body: 'Bombardier business jet sales into Nigeria', isLive: false },
  { mark: 'Gulfstream', body: 'Former sales representative for Nigeria', isLive: false },
  { mark: '2021–24', body: 'Airbus Helicopters distributor for Nigeria', isLive: false },
  { mark: '2026', body: 'The aircraft sales and leasing desk opens', isLive: false },
  { mark: 'Now', body: 'Sourcing aircraft for 2 Nigerian start-up airlines', isLive: true },
] as const;

// -----------------------------------------------------------------------------
// Services, process, local capability
// -----------------------------------------------------------------------------

/** One row of the page's service board (`DeskServiceBoard`). */
export interface DeskService {
  title: string;
  body: string;
  /**
   * Where the service's row opens /find-aircraft (`findAircraftHref`): an
   * answer when the match is exact, `choose` for the five-answer first
   * question. "Lease management" is no single answer, so its row opens the
   * page at the start.
   */
  pick?: RequestLink;
}

/**
 * The brief's five services, in board order: the four leasing lines, then
 * sales. Every name and sentence is in plain view: the team turned down both
 * photo versions that revealed text on hover, and the desk has no photography
 * for most services yet. The brief's "who it is for" lines were dropped on
 * 3 December 2026.
 */
export const DESK_SERVICES: readonly DeskService[] = [
  {
    title: 'Dry lease placement',
    body: 'We find the aircraft and the lessor, and carry the deal to delivery.',
    pick: 'dry-lease',
  },
  {
    title: 'ACMI narrowbody',
    body: 'Aircraft with crew, maintenance and insurance, by the block hour.',
    pick: 'wet-lease',
  },
  {
    title: 'ACMI widebody',
    body: 'Seasonal long-haul lift, contracted months ahead.',
    pick: 'wet-lease',
  },
  {
    title: 'Lease management',
    body: 'Records, asset checks and redelivery support on the ground.',
  },
  {
    // Like Lease management, it opens the full page at the start (the team's
    // call, 8 December 2026).
    title: 'Aircraft sales',
    body: 'Commercial aircraft and business jets. We act for the buyer or the seller.',
  },
];

/**
 * The four stops on the page's flight path. `mark` is the mono label over each
 * stop; the last is Lagos in the ops bar's own form ("LOS / DNMM"). The last
 * stop's body is short on purpose: the photo panel under the route spells out
 * the ground work (LOCAL_CAPABILITIES), so it is not said twice.
 */
export const PROCESS_STEPS = [
  // The brief said "by form, email or WhatsApp". There is no form now, and the
  // WhatsApp number is still to come, so this names no channel it can't keep.
  { mark: '01', title: 'You tell us the need', body: 'Aircraft type, dates and base. Answer a few questions on this page, or write to the desk.' },
  { mark: '02', title: 'We approach the supplier', body: 'Your requirement goes to the lessor or owner best suited to it.' },
  { mark: '03', title: 'You get options with terms', body: 'A short list with aircraft, rate, term and delivery date.' },
  { mark: '04 · LOS / DNMM', title: 'We carry it to delivery', body: 'Into service at Murtala Muhammed International Airport, Lagos.' },
] as const;

export const LOCAL_CAPABILITIES = [
  { title: 'NCAA process', body: 'Validation and inspection with the Nigerian Civil Aviation Authority.' },
  { title: 'Import and customs', body: 'Importation and customs clearance for aircraft and helicopters.' },
  { title: 'Maintenance on site', body: 'NCAA approved maintenance organisation at the EAN hangar.' },
  { title: 'Ground handling', body: 'Ramp and ground services at Murtala Muhammed International Airport.' },
] as const;

// -----------------------------------------------------------------------------
// FAQ
// -----------------------------------------------------------------------------

/**
 * The brief's first question, "What is the difference between a dry lease and
 * a wet lease?", drawn as a table instead of a paragraph. Every cell comes
 * from the team's own answer: "A dry lease gives you the aircraft only. You
 * provide the crew, maintenance and insurance and fly it on your own AOC. A
 * wet lease, or ACMI, comes with all four and flies on the lessor's AOC. You
 * pay by the block hour."
 */
export const LEASE_COMPARISON = {
  columns: [
    { name: 'Dry lease', detail: 'The aircraft only' },
    { name: 'ACMI / wet lease', detail: 'Aircraft, crew, maintenance, insurance' },
  ],
  rows: [
    { item: 'Aircraft', dry: 'Lessor', wet: 'Lessor' },
    { item: 'Crew', dry: 'You', wet: 'Lessor' },
    { item: 'Maintenance', dry: 'You', wet: 'Lessor' },
    { item: 'Insurance', dry: 'You', wet: 'Lessor' },
    { item: 'Flies on', dry: 'Your AOC', wet: 'Lessor’s AOC' },
  ],
  note: 'ACMI is paid by the block hour.',
} as const;

/**
 * Drafts in the brief, waiting on the Head of Sales to confirm or rewrite
 * them. The third was reworded from "the form above asks for exactly these",
 * because the page now starts the questionnaire rather than a two-step form.
 * The brief's first question is LEASE_COMPARISON, above.
 */
export const DESK_FAQ = [
  {
    question: 'What does ACMI cover, and what do I still pay for?',
    answer:
      'ACMI stands for aircraft, crew, maintenance and insurance, all supplied by the lessor. You normally pay separately for fuel, airport and navigation charges, handling, catering and crew accommodation away from base.',
  },
  {
    question: 'How long does it take to bring an aircraft into Nigeria?',
    answer:
      'It depends on the aircraft, its records and the type of lease. We give you a timeline with the options in step three, covering inspection, NCAA validation, import and customs.',
  },
  {
    question: 'What do you need from me to start?',
    answer:
      'The aircraft type, or the seats and range you need, how many, when you need it and where it will be based. The questions at the top of this page walk you through it, most of them a single tap. We ask for anything further once we have options for you.',
  },
  {
    question: 'Who pays EAN, and when?',
    answer:
      'We agree our fee with you in writing before we approach suppliers on your behalf. Ask the desk and we will explain how it works for your request.',
  },
] as const;

// -----------------------------------------------------------------------------
// People
// -----------------------------------------------------------------------------

/**
 * The two contacts the brief names. Portraits are the ones on /team. Roles are
 * the brief's, which describe each person's part on this desk; /team lists
 * Josephine as Head, Marketing.
 */
export const DESK_PEOPLE = [
  {
    name: 'Boyede Oyegbami',
    role: 'Head of Sales',
    image: '/images/leadership/boyede-nbac.jpg',
    /** A direct line, when there is one; otherwise the desk line is shown. */
    phone: null as string | null,
  },
  {
    name: 'Josephine Kolawole',
    role: 'Aircraft Desk',
    image: '/images/leadership/Josephine Kolawole Head Marketing.jpg',
    phone: null as string | null,
  },
] as const;
