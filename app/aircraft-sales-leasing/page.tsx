import Image from 'next/image';
import Link from 'next/link';
import { Check, Mail, MessageCircle, Minus, Phone, Plus } from 'lucide-react';

import Navbar from '@/components/layout/Navbar';
import DeskServiceBoard from '@/components/sales-leasing/DeskServiceBoard';
import DeskTrackRecord from '@/components/sales-leasing/DeskTrackRecord';
import SalesLeasingEnquiry from '@/components/sales-leasing/SalesLeasingEnquiry';
import { SOLID_HOVER } from '@/components/sales-leasing/hover';
import Eyebrow from '@/components/shared/Eyebrow';
import { SERVICES_DATA } from '@/lib/constants';
import { findAircraftHref } from '@/lib/sales-leasing-enquiry';
import {
  AIRCRAFT_DESK,
  DESK_FAQ,
  DESK_PEOPLE,
  HERO_TICKS,
  LEASE_COMPARISON,
  LOCAL_CAPABILITIES,
  PROCESS_STEPS,
  deskChannels,
  telHref,
  whatsappHref,
} from '@/lib/sales-leasing-page';

/**
 * /aircraft-sales-leasing — the aircraft desk's own page, built from the
 * sales team's brief. Copy and contact details live in
 * `lib/sales-leasing-page.ts`.
 *
 * The page borrows the site's flight-desk language (the top ops bar's mono
 * marks, LOS / DNMM, the green live dot) so it reads as EAN while looking
 * like no other page on it: the track record as a timeline, the services as
 * a departures board, "How it works" as a dashed flight
 * path that lands in Lagos, and the dry-lease question drawn as a table. Each
 * section has its own shape, so none reads as a row of identical boxes.
 *
 * A Server Component with no GSAP, like /charter. The one piece of client
 * code is the questionnaire in the hero card, and it arrives as finished
 * HTML, so nothing waits on the bundle to paint. Every other way into the
 * questions (the services, the people's button) opens the full page,
 * /find-aircraft. The flight path draws itself with a CSS scroll timeline
 * (globals.css, `.ean-flightpath`) and the FAQ opens with native `<details>`,
 * so neither needs script. That is what keeps this page on a GTmetrix A
 * (AGENTS.md §8).
 *
 * Section grounds (AGENTS.md §5, no more than two paper sections running):
 * photo, paper strip, paper, photo, paper, paper. Picture first: the two
 * photo bands are full bleed, and the page uses no blue band.
 *
 * Metadata and the breadcrumb schema live in the sibling `layout.tsx`.
 */

const WRAP = 'max-w-ean mx-auto px-6.5';
const SECTION_PAD = 'py-18 sm:py-24';
const H2 = 'mt-3 mb-4 font-display text-[clamp(28px,3.4vw,40px)] font-medium leading-[1.12] tracking-[-0.02em]';
const LEDE = 'max-w-140 font-ui text-base leading-relaxed text-ean-slate';
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ean-gold';

// GoldButton's geometry on an anchor. GoldButton itself is a <button>, which
// cannot sit inside a link, and these only jump to the card at the top.
const BUTTON =
  'inline-flex items-center justify-center gap-2 border px-7 py-3.5 font-ui text-[12.5px] font-semibold uppercase tracking-[0.08em]';
const BUTTON_SOLID = `${BUTTON} ${FOCUS} ${SOLID_HOVER} border-ean-gold bg-ean-gold text-ean-text-dark hover:border-ean-gold-light hover:bg-ean-gold-light`;

// A contact line on a portrait. White ring, because the page's blue one
// disappears against the dark fade. On a touch screen each line is a full
// 44px tall, a comfortable thumb target; with a mouse it stays compact.
const PHOTO_LINK =
  'group/btn flex items-center justify-between gap-3 py-1 text-ean-muted-dark transition-colors duration-300 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white pointer-coarse:min-h-11';

// A link inside a line of small text: the padding makes the tap area about
// 40px tall, and the matching negative margin keeps the line from growing.
const INLINE_LINK = 'inline-block -my-3 py-3';

/** The icon at the end of a contact line, which grows a touch with the hover. */
const PHOTO_ICON = 'size-4 shrink-0 transition-transform duration-300 motion-safe:group-hover/btn:scale-115';

/** A cell of the dry-lease table: what the lessor supplies is ticked in blue. */
function LeaseCell({ value, isTinted }: { value: string; isTinted?: boolean }) {
  const isLessor = value.startsWith('Lessor');
  return (
    <td className={`px-2 py-3.5 font-ui text-[13.5px] min-[360px]:px-3 sm:px-5 sm:text-sm ${isTinted ? 'bg-ean-blue-tint' : ''}`}>
      {isLessor ? (
        <span className="inline-flex items-center gap-2 font-semibold text-ean-gold">
          <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={2.5} />
          {value}
        </span>
      ) : (
        <span className="text-ean-text-light">{value}</span>
      )}
    </td>
  );
}

export default function AircraftSalesLeasingPage() {
  const { email, phone, whatsapp } = AIRCRAFT_DESK;
  const service = SERVICES_DATA.find((s) => s.slug === 'aircraft-sales-leasing');
  if (!service) throw new Error('aircraft-sales-leasing: no aircraft-sales-leasing entry in SERVICES_DATA');

  return (
    <>
      <Navbar hasPhotoHero />

      <main className="flex-1 flex flex-col bg-ean-black text-ean-text-light">
        {/* 1. HERO + THE FIRST QUESTION */}
        <section className="relative overflow-hidden bg-ean-black-pure text-white">
          <Image
            src="/images/pricing-hero-hangar.jpg"
            alt="A business jet parked in a lit hangar, its doors open to the evening apron"
            fill
            priority
            quality={70}
            sizes="100vw"
            // Mirrored, so the jet's nose and cockpit sit on the left, clear of
            // the request card; unflipped, the card covered them. /pricing shows
            // the same file the right way round.
            className="object-cover object-[60%_75%] -scale-x-100"
          />
          {/*
           * The brief's scrim: dark behind the copy on the left, opening up
           * towards the aircraft. On a phone the copy runs the full width, so a
           * flat layer underneath keeps the right-hand end of each line legible.
           */}
          <div className="absolute inset-0 bg-black/55 lg:bg-transparent" />
          <div className="absolute inset-0 bg-linear-to-r from-black/90 via-black/70 to-black/35" />

          {/*
           * Top-aligned, not centred: the card grows and shrinks from one
           * question to the next, and centring would make the headline beside
           * it drift up and down with every tap.
           */}
          {/*
           * Phone spacing is tighter than the rest: there the card sits under
           * the copy, and every line saved lifts the first answers further up
           * the opening screen.
           */}
          <div className={`relative z-10 ${WRAP} grid gap-8 pt-28 pb-12 sm:gap-10 sm:pt-30 lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-14 lg:pb-12`}>
            <div className="lg:pt-6">
              {/* White at the call site: the shared Eyebrow is brand blue, unreadable on the scrim. */}
              <Eyebrow as="p" className="text-white/70">
                Aircraft sales &nbsp;·&nbsp; Leasing &nbsp;·&nbsp; ACMI
              </Eyebrow>
              <h1 className="mt-4 font-display text-[clamp(32px,4.2vw,50px)] font-medium leading-[1.1] tracking-[-0.02em] text-white sm:mt-5">
                Aircraft sales, leasing and ACMI for Nigeria and West&nbsp;Africa.
              </h1>
              <p className="mt-4 max-w-118 font-ui text-base font-light leading-relaxed text-white/80 sm:mt-5 sm:text-[17px]">
                A dedicated desk at EAN Jet Center, Lagos. Tell us the aircraft you need, or the
                aircraft you want placed.
              </p>
              <ul className="mt-5 flex flex-col gap-1 font-ui text-[13px] text-white/80 sm:mt-7 sm:flex-row sm:flex-wrap sm:gap-x-7 sm:gap-y-2">
                {HERO_TICKS.map((tick) => (
                  <li key={tick} className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="size-1.25 shrink-0 rounded-full bg-ean-muted-dark" />
                    {tick}
                  </li>
                ))}
              </ul>
            </div>

            {/*
             * The whole questionnaire, one screen at a time, inside the card:
             * the brief's five answers first, then the same questions as
             * /find-aircraft, the contact screen and the thank-you. Every
             * "Start a request" on the page scrolls back here.
             */}
            <div
              id="request"
              className="scroll-mt-28 bg-ean-white p-6 text-ean-text-light shadow-[0_30px_60px_-20px_rgba(0,0,0,0.45)] sm:p-7.5"
            >
              <SalesLeasingEnquiry variant="card" service={{ slug: service.slug, name: service.name }} />
              <p className="mt-5 border-t border-ean-border-light pt-4 text-center font-ui text-xs text-ean-slate">
                Prefer to write?{' '}
                <a href={`mailto:${email}`} className={`${INLINE_LINK} text-ean-text-light underline underline-offset-2 hover:text-ean-gold ${FOCUS}`}>
                  {email}
                </a>
                {whatsapp && (
                  <>
                    {' '}or{' '}
                    <a
                      href={whatsappHref(whatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${INLINE_LINK} text-ean-text-light underline underline-offset-2 hover:text-ean-gold ${FOCUS}`}
                    >
                      WhatsApp the desk
                    </a>
                  </>
                )}
              </p>
            </div>
          </div>
        </section>

        {/*
         * 2. TRACK RECORD — a timeline, oldest first, ending on today with the
         * ops bar's green live dot (DeskTrackRecord). It replaces a full
         * section of text boxes.
         */}
        <section aria-labelledby="record-heading" className="border-b border-ean-border-light bg-ean-white">
          <h2 id="record-heading" className="sr-only">
            Track record
          </h2>
          <div className={WRAP}>
            <DeskTrackRecord />
          </div>
        </section>

        {/* 3. SERVICES — a departures board, one row per service, everything in view (DeskServiceBoard) */}
        <section aria-labelledby="services-heading" className={`bg-ean-navy-mid ${SECTION_PAD}`}>
          <div className={WRAP}>
            <Eyebrow as="p">What we do</Eyebrow>
            <h2 id="services-heading" className={H2}>
              Our services.
            </h2>
            <DeskServiceBoard />
          </div>
        </section>

        {/*
         * 4. HOW IT WORKS — on the ramp photograph, picture first. The four
         * steps are stops on a dashed flight path that lands at Lagos
         * (LOS / DNMM), and the block at the foot is what happens there. The
         * brief had these as two sections that said the last step twice; here
         * the last stop is short and the foot block carries the detail.
         *
         * Desktop: the photograph fills the section. The scrim is dark where
         * the words are (the route over the sky at the top, the ground work
         * over the tarmac at the foot) and opens in between, where the gap
         * leaves the jet's nose and the marshaller's raised wands in clear
         * view.
         *
         * Below 1024px the steps stack and the section is three times taller
         * than it is wide; a 16:9 photograph stretched over that shows a
         * blurred slice of one arm. So there the photograph opens the section
         * whole, at its own shape, and fades into black behind the heading;
         * the steps follow on that black. Literal black, not a token: it is
         * the photograph's fade carried on (AGENTS.md §5, type on photography).
         */}
        <section
          aria-labelledby="route-heading"
          className="relative overflow-hidden bg-black pb-18 text-white sm:pb-24 lg:pt-24"
        >
          <div className="relative aspect-4/3 sm:aspect-2/1 lg:absolute lg:inset-0 lg:aspect-auto">
            <Image
              src="/images/safety.jpg"
              alt="A marshaller with raised wands guiding a business jet in on the apron"
              fill
              quality={70}
              sizes="100vw"
              className="object-cover object-[50%_40%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-b from-transparent from-30% via-black/60 via-70% to-black lg:hidden"
            />
          </div>
          <div
            aria-hidden="true"
            // Reaches full dark by 80%, not the foot: the ground lines on the
            // right sit over the marshaller's high-visibility vest.
            className="absolute inset-0 hidden bg-linear-to-b from-black/85 from-15% via-black/40 via-50% to-black/90 to-80% lg:block"
          />

          {/* Pulled up over the photograph's fade on phones and tablets. */}
          <div className={`relative z-10 -mt-16 sm:-mt-20 lg:mt-0 ${WRAP}`}>
            {/* White at the call site: the shared Eyebrow is brand blue, unreadable on the scrim. */}
            <Eyebrow as="p" className="text-white/70">
              How it works
            </Eyebrow>
            <h2 id="route-heading" className={`${H2} text-white`}>
              From your request to Lagos.
            </h2>

            <div className="relative mt-12 lg:mt-14">
              {/*
               * The path: down the left edge on phones, through the stops on
               * desktop (first stop to last: the stops sit at 0, 25, 50 and
               * 75% with no gap, dots 14px wide, so their centres are 7px in).
               * On phones it runs on to the foot of the last stop.
               */}
              <div
                aria-hidden="true"
                className="ean-flightpath absolute top-2.75 bottom-0 left-1.5 border-l-2 border-dashed border-white/50 lg:top-1.5 lg:right-[calc(25%-7px)] lg:bottom-auto lg:left-1.75 lg:border-t-2 lg:border-l-0"
              />
              <ol className="relative grid gap-9 lg:grid-cols-4 lg:gap-0">
                {PROCESS_STEPS.map((step, index) => {
                  const isLagos = index === PROCESS_STEPS.length - 1;
                  return (
                    <li key={step.title} className="relative pl-10 lg:pt-10 lg:pr-8 lg:pl-0">
                      {/* Filled, so the dashed line stops at each dot rather
                          than running through it. */}
                      <span
                        aria-hidden="true"
                        className={`absolute top-1 left-0 size-3.5 rounded-full lg:top-0 ${isLagos ? 'bg-white ring-4 ring-white/25' : 'border-2 border-white/80 bg-black'}`}
                      />
                      <p
                        className={`font-mono text-[11px] uppercase tracking-[0.14em] ${isLagos ? 'text-white' : 'text-white/60'}`}
                      >
                        {step.mark}
                      </p>
                      <h3 className="mt-2.5 mb-2 font-display text-lg font-medium leading-snug text-white">
                        {step.title}
                      </h3>
                      <p className="font-ui text-sm leading-relaxed text-white/75">{step.body}</p>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/*
             * Where the route lands: the ground work at Lagos. The tall top
             * margin on desktop is the window onto the photograph.
             */}
            <div className="mt-14 lg:mt-44">
              <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-end lg:gap-14">
                <div>
                  <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-white/70">
                    <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-white" />
                    LOS / DNMM &nbsp;·&nbsp; EAN Jet Center
                  </p>
                  <h3 className="mt-4 font-display text-[clamp(24px,2.6vw,32px)] font-medium leading-tight text-white">
                    On the ground in Lagos, EAN does the rest.
                  </h3>
                  <p className="mt-3 max-w-110 font-ui text-[15px] leading-relaxed text-white/75">
                    Regulatory approval, importation, maintenance and ground handling for aircraft
                    entering service in Nigeria.
                  </p>
                </div>
                <ul className="grid gap-x-8 sm:grid-cols-2">
                  {LOCAL_CAPABILITIES.map((capability) => (
                    <li key={capability.title} className="border-t border-white/20 py-4">
                      <h4 className="font-display text-base font-medium text-white">{capability.title}</h4>
                      <p className="mt-1 font-ui text-[13.5px] leading-relaxed text-white/70">{capability.body}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/*
         * 5. LEASING EXPLAINED — the brief's first question as a table you can
         * read at a glance, with the other four questions beside it.
         */}
        <section aria-labelledby="faq-heading" className={`bg-ean-black ${SECTION_PAD}`}>
          <div className={WRAP}>
            <Eyebrow as="p">Leasing explained</Eyebrow>
            <h2 id="faq-heading" className={H2}>
              Dry lease or ACMI?
            </h2>

            <div className="mt-10 grid items-start gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
              <div>
                <div className="border border-ean-border-dark">
                  <table className="w-full border-collapse text-left">
                    <caption className="sr-only">Who supplies what under a dry lease and under ACMI</caption>
                    <thead>
                      <tr className="border-b border-ean-border-dark">
                        <td className="w-[28%] px-2 py-4 min-[360px]:px-3 sm:px-5" />
                        {LEASE_COMPARISON.columns.map((column, index) => (
                          <th
                            key={column.name}
                            scope="col"
                            className={`px-2 py-4 align-bottom min-[360px]:px-3 sm:px-5 ${index === 1 ? 'bg-ean-blue-tint' : ''}`}
                          >
                            <span className="block font-display text-base font-medium leading-tight sm:text-lg">
                              {column.name}
                            </span>
                            <span className="mt-1 block font-ui text-xs font-normal leading-snug text-ean-slate">
                              {column.detail}
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {LEASE_COMPARISON.rows.map((row) => (
                        <tr key={row.item} className="border-b border-ean-border-light last:border-b-0">
                          <th
                            scope="row"
                            className="px-2 py-3.5 font-mono text-[10.5px] font-normal uppercase tracking-[0.12em] text-ean-slate min-[360px]:px-3 sm:px-5 sm:text-[11px]"
                          >
                            {row.item}
                          </th>
                          <LeaseCell value={row.dry} />
                          <LeaseCell value={row.wet} isTinted />
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-3 font-ui text-[13px] text-ean-slate">{LEASE_COMPARISON.note}</p>
              </div>

              {/*
               * Native <details>, not the contact page's animated accordion. It
               * opens without a single line of script, and keyboard and screen
               * reader support come built in. The trade is that it snaps open
               * rather than sliding.
               */}
              <div className="border-t border-ean-text-light">
                {DESK_FAQ.map((item) => (
                  <details key={item.question} className="group border-b border-ean-border-light">
                    <summary
                      className={`group/q flex cursor-pointer list-none items-center justify-between gap-5 py-5 font-ui text-[16px] font-medium transition-colors duration-200 hover:text-ean-gold [&::-webkit-details-marker]:hidden ${FOCUS}`}
                    >
                      {item.question}
                      <Plus
                        aria-hidden="true"
                        className="size-5 shrink-0 text-ean-gold transition-transform duration-300 group-open:hidden motion-safe:group-hover/q:rotate-90"
                      />
                      <Minus aria-hidden="true" className="hidden size-5 shrink-0 text-ean-gold group-open:block" />
                    </summary>
                    <p className="pr-10 pb-5 font-ui text-[15px] leading-relaxed text-ean-slate">{item.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/*
         * 6. PEOPLE — and the page's ending. The brief closed on a separate
         * blue call-to-action band that repeated the hero; here the last thing
         * on the page is the two people who answer, with the button beside
         * them. The brief's partners strip is folded in underneath.
         */}
        <section aria-labelledby="people-heading" className={`bg-ean-navy ${SECTION_PAD}`}>
          <div className={WRAP}>
            <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-14">
              <div>
                <Eyebrow as="p">The people</Eyebrow>
                <h2 id="people-heading" className={H2}>
                  Your contacts at the aircraft desk.
                </h2>
                <p className={LEDE}>
                  Reach the desk by {deskChannels()}. Every request receives a reply within 24 hours.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <Link href={findAircraftHref()} className={BUTTON_SOLID}>
                    Start a request
                  </Link>
                  <p className="font-mono text-[12px] text-ean-slate">EAN Jet Center, MMIA, Lagos</p>
                </div>
              </div>
              {/* Cards in the /team directory's style: the portrait fills the
                  card, and the role, name and blue line sit on a dark fade at
                  its foot. Where /team has "View Full Bio", these have the
                  desk's contact lines. Hover is CSS only, as on /team, minus
                  the bio reveal: there is no bio here to show. */}
              <ul className="grid gap-6 min-[520px]:grid-cols-2">
                {DESK_PEOPLE.map((person) => {
                  const line = person.phone ?? phone;
                  return (
                    <li
                      key={person.name}
                      // Shorter on a phone, where the two cards stack: at
                      // 5:7 each was most of a screen. 4:5 still clears the
                      // face above the name block.
                      className="group relative flex aspect-4/5 flex-col justify-end overflow-hidden min-[520px]:aspect-5/7 border border-ean-border-dark bg-ean-surface transition-[border-color,box-shadow] duration-500 hover:border-ean-gold hover:shadow-2xl hover:shadow-ean-gold/40"
                    >
                      <Image
                        src={person.image}
                        alt={`Portrait of ${person.name}, ${person.role}`}
                        fill
                        quality={80}
                        sizes="(min-width: 1024px) 320px, (min-width: 520px) 50vw, 100vw"
                        className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      {/* Darker and taller than /team's fade: Josephine's
                          houndstooth jacket broke up the role line under it. */}
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-t from-black/90 from-25% via-black/30 via-55% to-transparent"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute top-6 right-6 size-2 rounded-full bg-white/30 transition-colors duration-300 group-hover:bg-ean-muted-dark"
                      />

                      <div className="relative space-y-2.5 p-6">
                        <p className="font-ui text-[11px] font-semibold uppercase tracking-[0.25em] text-ean-muted-dark">
                          {person.role}
                        </p>
                        <h3 className="font-display text-2xl font-light leading-tight text-white">{person.name}</h3>
                        <div
                          aria-hidden="true"
                          className="h-0.5 w-8 bg-ean-muted-dark transition-[width] duration-500 ease-out group-hover:w-full"
                        />
                        <ul className="border-t border-white/15 pt-2 font-ui text-[13px] font-semibold">
                          {line && (
                            <li>
                              <a href={telHref(line)} className={PHOTO_LINK}>
                                {line}
                                <Phone aria-hidden="true" className={PHOTO_ICON} />
                              </a>
                            </li>
                          )}
                          <li>
                            <a href={`mailto:${email}`} className={PHOTO_LINK}>
                              {email}
                              <Mail aria-hidden="true" className={PHOTO_ICON} />
                            </a>
                          </li>
                          {whatsapp && (
                            <li>
                              <a
                                href={whatsappHref(whatsapp)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={PHOTO_LINK}
                              >
                                WhatsApp
                                <MessageCircle aria-hidden="true" className={PHOTO_ICON} />
                              </a>
                            </li>
                          )}
                        </ul>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Partner names and logos only once each agreement is signed. */}
            <div className="mt-14 grid items-center gap-3 border-t border-ean-border-dark pt-10 lg:grid-cols-[1fr_2fr] lg:gap-10">
              <Eyebrow as="p">Who we work with</Eyebrow>
              <div>
                <p className="max-w-140 font-ui text-lg leading-snug">
                  Supply relationships with international lessors and aircraft trading houses in
                  Ireland, North America and Africa.
                </p>
                <p className="mt-1.5 font-ui text-[12.5px] text-ean-slate">Names shared under NDA.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* The brief's phone-only WhatsApp button. Appears once the desk has a number. */}
      {whatsapp && (
        <a
          href={whatsappHref(whatsapp)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp the aircraft desk"
          className="fixed right-4 bottom-4 z-50 inline-flex items-center gap-2 rounded-full bg-ean-live px-4.5 py-3.25 font-ui text-[13px] font-semibold text-ean-text-dark shadow-[0_8px_24px_rgba(0,0,0,0.25)] lg:hidden"
        >
          <MessageCircle aria-hidden="true" className="size-4.5" />
          WhatsApp the desk
        </a>
      )}
    </>
  );
}
