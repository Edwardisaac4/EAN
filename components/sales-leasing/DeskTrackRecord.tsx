import { TRACK_RECORD } from '@/lib/sales-leasing-page';

/**
 * The track record under the hero of /aircraft-sales-leasing, drawn as a
 * timeline: one stop per entry, oldest first, joined by a hairline and ending
 * on the desk's work today, whose stop is the ops bar's green live dot.
 *
 * From 1024px the stops run across in one row of seven: the mark above the
 * line, the sentence below, so sentences of different lengths hang from one
 * shared line instead of leaving a ragged row. Narrower, the line turns and
 * runs down the left, with each mark beside its sentence (under 360px, above
 * it, so the smallest phones keep a readable line length).
 *
 * A Server Component; the line and the dots are decoration, hidden from
 * screen readers, which read the list as it is.
 */

const MARK =
  'font-display text-[17px] font-medium leading-tight tracking-[-0.01em] lg:text-[clamp(18px,1.65vw,21px)]';
const BODY = 'font-ui text-[14px] leading-snug text-ean-slate-deep lg:text-[13.5px]';

/** A past stop is an open ring; the live one is filled green with a soft halo. */
function dotClass(isLive: boolean): string {
  return isLive
    ? 'bg-ean-live ring-4 ring-ean-live/15'
    : 'border-2 border-ean-gold bg-ean-white';
}

export default function DeskTrackRecord() {
  const lastIndex = TRACK_RECORD.length - 1;

  return (
    <ol className="grid gap-y-5 py-8 lg:grid-cols-7 lg:gap-x-4 lg:py-9">
      {TRACK_RECORD.map((item, index) => {
        const isLast = index === lastIndex;
        const dot = `size-2.5 rounded-full ${dotClass(item.isLive)}`;

        return (
          <li
            key={item.mark}
            className="relative pl-7 min-[360px]:grid min-[360px]:grid-cols-[5.75rem_minmax(0,1fr)] min-[360px]:items-baseline min-[360px]:gap-x-4 lg:block lg:pl-0"
          >
            {/* Below 1024px: the line runs down the left, from this stop to the next. */}
            {!isLast && (
              <span aria-hidden="true" className="absolute top-3 -bottom-7 left-[4.5px] w-px bg-ean-border-dark lg:hidden" />
            )}
            <span aria-hidden="true" className={`absolute top-1.75 left-0 lg:hidden ${dot}`} />

            <p className={`${MARK} ${item.isLive ? 'text-ean-gold' : 'text-ean-text-light'}`}>{item.mark}</p>

            {/* From 1024px: the line runs across, under the mark, on to the next stop. */}
            <span aria-hidden="true" className="relative my-3.5 hidden h-2.5 lg:block">
              {!isLast && <span className="absolute top-1/2 left-0 -right-4 h-px bg-ean-border-dark" />}
              <span className={`absolute top-0 left-0 ${dot}`} />
            </span>

            <p className={`mt-1 min-[360px]:mt-0 ${BODY}`}>{item.body}</p>
          </li>
        );
      })}
    </ol>
  );
}
