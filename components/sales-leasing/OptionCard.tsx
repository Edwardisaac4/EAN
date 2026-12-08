import React from 'react';
import { Check } from 'lucide-react';
import type { EnquiryOption } from '@/lib/sales-leasing-enquiry';

interface OptionCardProps {
  type: 'radio' | 'checkbox';
  name: string;
  option: EnquiryOption;
  isSelected: boolean;
  onSelect: () => void;
  /**
   * Fires on every click of the input, including a re-click of the answer
   * already chosen, which `onChange` never reports. Arrow keys also click a
   * radio, so a caller acting on this must tell a tap from a key itself.
   */
  onInputClick?: () => void;
  /**
   * The hero card's density: a shorter card, with the detail running on after
   * the label rather than on a line of its own. It still wraps under the label
   * when the two do not fit side by side.
   */
  isCompact?: boolean;
}

/** Field label — the charter form's mono eyebrow style, so the two forms read as one family. */
export const LABEL = 'block font-mono text-[10.5px] tracking-[0.14em] uppercase text-ean-gold mb-2';

/**
 * Text input and select chrome. No border colour here: callers add either
 * `border-ean-border-dark` or `border-ean-error`, because two border-colour
 * utilities on one element resolve by stylesheet order, not class order.
 *
 * 16px text, not 15: Safari on iPhone and iPad zooms the whole page in when a
 * field under 16px is tapped, and leaves it zoomed after the field is done.
 */
export const FIELD =
  'w-full bg-ean-white border text-ean-text-light px-3.25 py-2.75 font-ui text-base rounded-sm placeholder:text-ean-slate focus:outline-none focus:border-ean-blue focus:ring-1 focus:ring-ean-blue/30 transition-colors duration-200';

/** Selected and resting chrome for anything card-shaped in the enquiry. */
export const CARD_SELECTED = 'border-ean-gold bg-ean-gold/5';
export const CARD_RESTING = 'border-ean-border-dark bg-ean-navy';

/**
 * A native radio or checkbox, visually hidden inside a card-sized label. The
 * whole card is the target, which is what makes it comfortable on a phone, and
 * the input underneath keeps arrow-key and screen-reader behaviour native.
 */
export function OptionCard({ type, name, option, isSelected, onSelect, onInputClick, isCompact = false }: OptionCardProps) {
  const iconPosition = isCompact ? 'right-3 top-3' : 'right-3.5 top-3.5';

  return (
    <label
      className={`relative flex cursor-pointer border transition-[color,background-color,border-color,box-shadow] duration-200 has-focus-visible:ring-2 has-focus-visible:ring-ean-gold/40 ${
        isCompact ? 'min-h-11 items-center px-3.5 py-2.5' : 'min-h-17 flex-col justify-center px-4.5 py-4'
      } ${isSelected ? CARD_SELECTED : `${CARD_RESTING} hover:border-ean-gold/60 hover:shadow-md hover:shadow-ean-gold/10`}`}
    >
      <input
        type={type}
        name={name}
        value={option.id}
        checked={isSelected}
        onChange={onSelect}
        onClick={onInputClick}
        className="sr-only"
      />
      {isCompact ? (
        <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 pr-6">
          <span className="font-ui text-[14.5px] font-medium leading-snug text-ean-text-light">
            {option.label}
          </span>
          {option.detail && (
            <span className="font-ui text-[12.5px] font-light leading-snug text-ean-slate">
              {option.detail}
            </span>
          )}
        </span>
      ) : (
        <>
          <span className="pr-7 font-ui text-[15px] font-medium leading-snug text-ean-text-light">
            {option.label}
          </span>
          {option.detail && (
            <span className="mt-1 pr-7 font-ui text-[13px] font-light leading-snug text-ean-slate">
              {option.detail}
            </span>
          )}
        </>
      )}
      {/*
        Pick-several questions show a tick box on every card, empty until
        chosen, so the visitor can see before tapping that more than one
        answer is allowed. Pick-one cards show only a tick once chosen.
        The empty box is slate, not the brand grey: a border that is the
        only sign of a control needs 3:1, and the grey measures 2.96:1.
      */}
      {type === 'checkbox' ? (
        <span
          aria-hidden
          className={`absolute ${iconPosition} flex h-4.5 w-4.5 items-center justify-center rounded-[3px] border ${
            isSelected ? 'border-ean-gold bg-ean-gold text-ean-text-dark' : 'border-ean-slate bg-ean-white'
          }`}
        >
          {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
        </span>
      ) : (
        isSelected && <Check className={`absolute ${iconPosition} h-4 w-4 text-ean-gold`} aria-hidden />
      )}
    </label>
  );
}
