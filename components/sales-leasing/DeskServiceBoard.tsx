import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import { findAircraftHref } from '@/lib/sales-leasing-enquiry';
import { DESK_SERVICES } from '@/lib/sales-leasing-page';

/**
 * The services on /aircraft-sales-leasing as a departures board: one row per
 * service, every name and sentence in plain view, in the mono-and-rule
 * language of the site's ops bar. Nothing is revealed on hover (the team
 * turned down every version that did). A row fills with the brand blue and
 * its type turns white, the way a board lights the flight now boarding.
 *
 * Each row is one link to the full-page enquiry, /find-aircraft, opened past
 * its first question where the service has an exact answer
 * (`findAircraftHref`); the rest open it at the start.
 *
 * A Server Component: plain links, no script, and no photographs until the
 * desk has its own.
 */

/**
 * One grid for the column heads and every row, so the columns line up:
 * number, service, sentence, action. Below 1024px a row is the number, the
 * service with its sentence under it, and the arrow.
 */
const GRID =
  'grid grid-cols-[2rem_minmax(0,1fr)_auto] items-start gap-x-3 px-4 lg:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1.5fr)_7.5rem] lg:items-center lg:gap-x-6';

const ROW = `${GRID} border-b border-ean-border-dark py-5 lg:py-6`;

const NUMBER = 'pt-2 font-mono text-[11px] text-ean-slate lg:pt-0';
const TITLE =
  'block font-display text-[clamp(20px,2vw,26px)] font-medium leading-snug tracking-[-0.01em] text-ean-text-light';
const SENTENCE = 'mt-1 block font-ui text-[15px] leading-relaxed text-ean-slate lg:mt-0';
const ACTION = 'font-ui text-[12px] font-semibold uppercase tracking-[0.1em]';

/**
 * The lit state, on hover and on keyboard focus alike: the row fills with the
 * blue and its type takes the two tokens for type on the blue, white and lilac.
 */
const LIT_ROW =
  'group/row transition-colors duration-200 hover:bg-ean-gold focus-visible:bg-ean-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ean-gold';
const LIT_INK =
  'transition-colors duration-200 group-hover/row:text-ean-text-dark group-focus-visible/row:text-ean-text-dark';
const LIT_MUTED =
  'transition-colors duration-200 group-hover/row:text-ean-muted-dark group-focus-visible/row:text-ean-muted-dark';

export default function DeskServiceBoard() {
  return (
    // The board runs 16px past the text on either side, so a lit row has room
    // around its words while the words keep the heading's left edge.
    <div className="-mx-4 mt-10">
      {/* The column heads, on desktop. Decorative: each row reads in full without them. */}
      <div
        aria-hidden="true"
        className={`${GRID} hidden border-b border-ean-text-light pb-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ean-slate lg:grid`}
      >
        <span>No.</span>
        <span>Service</span>
        <span>What we do</span>
      </div>

      <ol className="border-t border-ean-text-light lg:border-t-0">
        {DESK_SERVICES.map((service, index) => {
          const number = String(index + 1).padStart(2, '0');

          return (
            <li key={service.title}>
              <Link href={findAircraftHref(service.pick)} className={`${ROW} ${LIT_ROW}`}>
                <span aria-hidden="true" className={`${NUMBER} ${LIT_MUTED}`}>
                  {number}
                </span>
                <span className="min-w-0 lg:contents">
                  <span className={`${TITLE} ${LIT_INK}`}>{service.title}</span>
                  <span className={`${SENTENCE} ${LIT_MUTED}`}>{service.body}</span>
                </span>
                <span className={`flex items-center justify-end gap-2 pt-1.5 text-ean-gold lg:pt-0 ${ACTION} ${LIT_INK}`}>
                  {/* The word on desktop; on a phone the arrow alone, at the row's right edge. */}
                  <span className="hidden lg:inline">Start</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 shrink-0 transition-transform duration-300 motion-safe:group-hover/row:translate-x-1 lg:size-4"
                  />
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
