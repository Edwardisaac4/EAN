/**
 * Hover effects for the Aircraft Sales & Leasing page and its enquiry card.
 *
 * Solid buttons keep their colour shift. On top of that they rise 2px and cast
 * a soft blue glow, then press back down while clicked, and their arrow slides
 * forward. The `!` on the transition beats GoldButton's own `transition-colors`,
 * which would otherwise make the lift and glow jump instead of ease. Visitors
 * who ask their device for less motion keep the colour and glow without the
 * movement. A disabled button does not react.
 */
export const SOLID_HOVER =
  'group/btn transition-[color,background-color,border-color,box-shadow,translate]! duration-300 hover:shadow-lg hover:shadow-ean-gold/30 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 active:shadow-md aria-disabled:hover:translate-y-0 aria-disabled:hover:shadow-none disabled:hover:translate-y-0 disabled:hover:shadow-none';

/** The arrow inside a solid button or text button: slides the way it points. */
export const ARROW_FORWARD = 'transition-transform duration-300 motion-safe:group-hover/btn:translate-x-1';
export const ARROW_BACK = 'transition-transform duration-300 motion-safe:group-hover/btn:-translate-x-1';

/**
 * Small mono text buttons (Back, Start a new enquiry): an underline fades in
 * under the words as the colour changes.
 */
export const TEXT_HOVER = 'group/btn underline decoration-transparent underline-offset-4 hover:decoration-current';

/**
 * The same small text buttons, made a comfortable thumb target: the padding
 * takes the tap area from 17px to 45px tall, and the matching negative margin
 * stops it pushing anything around it.
 */
export const SMALL_TAP = '-my-3.5 py-3.5';
