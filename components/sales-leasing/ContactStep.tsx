'use client';

import React, { useId } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Eyebrow from '@/components/shared/Eyebrow';
import GoldButton from '@/components/shared/GoldButton';
import HoneypotField from '@/components/shared/HoneypotField';
import { ARROW_BACK, ARROW_FORWARD, SMALL_TAP, SOLID_HOVER, TEXT_HOVER } from '@/components/sales-leasing/hover';
import { CARD_RESTING, CARD_SELECTED, FIELD, LABEL, OptionCard } from '@/components/sales-leasing/OptionCard';
import {
  CONTACT_FIELDS,
  CONTACT_METHODS,
  PROOF_OF_FUNDS_TEXT,
  type ContactDetails,
  type ContactErrors,
  type ContactFieldId,
  type ContactMethod,
} from '@/lib/sales-leasing-enquiry';

/** DOM id for a contact field — also how the parent focuses the first field with an error. */
export function contactInputId(id: ContactFieldId | 'contactMethod'): string {
  return `enquiry-contact-${id}`;
}

interface ContactStepProps {
  details: ContactDetails;
  errors: ContactErrors;
  honeypot: string;
  isSubmitting: boolean;
  /** Why the last send failed, in words the visitor can act on; empty when it has not. */
  submitError: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onFieldChange: (id: ContactFieldId, value: string) => void;
  onMethodChange: (method: ContactMethod) => void;
  onProofChange: (hasAccepted: boolean) => void;
  onHoneypotChange: (value: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  /** The hero card's density. Widths there come from the card, not the window. */
  isCompact?: boolean;
}

/**
 * The last screen of every path, and the only one with typing — the guide's
 * rule is taps first, typing last, after the visitor has invested in the
 * questions.
 *
 * The proof-of-funds box is optional. Ticking it earns a point in the score;
 * making it required would hand every lead the same point and tell the sales
 * team nothing.
 */
export default function ContactStep({
  details,
  errors,
  honeypot,
  isSubmitting,
  submitError,
  headingRef,
  onFieldChange,
  onMethodChange,
  onProofChange,
  onHoneypotChange,
  onSubmit,
  onBack,
  isCompact = false,
}: ContactStepProps) {
  const methodName = useId();
  const methodErrorId = `${contactInputId('contactMethod')}-error`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  // Two sets of spacing: the full page's, and the hero card's, where the whole
  // screen has to sit in a box a little under 500px wide. The card's field grid
  // answers to the card's own width (`@sm`, a container query), not the window's.
  const space = isCompact
    ? { form: 'mt-5', heading: 'mt-2 text-[22px] font-medium leading-tight tracking-[-0.02em]', fields: 'mt-5 gap-x-3 gap-y-3.5 @sm:grid-cols-2', block: 'mt-5', footer: 'mt-6 pt-4' }
    : { form: 'mt-8 sm:mt-9', heading: 'mt-3 text-[28px] sm:text-[36px] leading-[1.15]', fields: 'mt-7 gap-x-5 gap-y-5 min-[640px]:grid-cols-2', block: 'mt-7', footer: 'mt-10 pt-6' };

  return (
    <form onSubmit={handleSubmit} noValidate className={`ean-enter-up relative ${space.form}`}>
      <Eyebrow as="p">Your details</Eyebrow>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className={`font-display text-ean-text-light outline-none ${space.heading}`}
      >
        How should our team reach you?
      </h2>
      <p className="mt-2.5 font-ui text-sm font-light text-ean-slate">
        Your answers go straight to our sales and leasing team, who will come back to you directly.
      </p>

      <div className={`grid grid-cols-1 ${space.fields}`}>
        {CONTACT_FIELDS.map((field) => {
          const id = contactInputId(field.id);
          const error = errors[field.id];
          return (
            <div key={field.id}>
              <label htmlFor={id} className={LABEL}>
                {field.label}
                {!field.isRequired && (
                  <span className="normal-case tracking-normal text-ean-slate"> (optional)</span>
                )}
              </label>
              <input
                id={id}
                name={field.id}
                type={field.type}
                autoComplete={field.autoComplete}
                maxLength={field.maxLength}
                placeholder={field.placeholder || undefined}
                value={details[field.id]}
                onChange={(e) => onFieldChange(field.id, e.target.value)}
                aria-required={field.isRequired || undefined}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                className={`${FIELD} ${error ? 'border-ean-error' : 'border-ean-border-dark'}`}
              />
              {error && (
                <span id={`${id}-error`} className="mt-1.5 block font-ui text-xs text-ean-error">
                  {error}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <fieldset
        id={contactInputId('contactMethod')}
        aria-describedby={errors.contactMethod ? methodErrorId : undefined}
        className={space.block}
      >
        <legend className={LABEL}>How would you like us to contact you?</legend>
        <div className={`grid grid-cols-3 ${isCompact ? 'gap-2' : 'gap-3'}`}>
          {CONTACT_METHODS.map((method) => (
            <OptionCard
              key={method.id}
              type="radio"
              name={methodName}
              option={method}
              isSelected={details.contactMethod === method.id}
              onSelect={() => onMethodChange(method.id)}
              isCompact={isCompact}
            />
          ))}
        </div>
        {errors.contactMethod && (
          <span id={methodErrorId} className="mt-1.5 block font-ui text-xs text-ean-error">
            {errors.contactMethod}
          </span>
        )}
      </fieldset>

      <label
        className={`${space.block} flex cursor-pointer items-start border transition-colors duration-200 has-focus-visible:ring-2 has-focus-visible:ring-ean-gold/40 ${
          isCompact ? 'gap-3 px-3.5 py-3' : 'gap-3.5 px-4.5 py-4'
        } ${details.hasAcceptedProofOfFunds ? CARD_SELECTED : CARD_RESTING}`}
      >
        <input
          type="checkbox"
          checked={details.hasAcceptedProofOfFunds}
          onChange={(e) => onProofChange(e.target.checked)}
          className="mt-0.5 h-4.5 w-4.5 shrink-0 cursor-pointer accent-ean-gold"
        />
        <span className={`font-ui leading-relaxed text-ean-text-light ${isCompact ? 'text-[13px]' : 'text-[14px]'}`}>
          {PROOF_OF_FUNDS_TEXT}
        </span>
      </label>

      <p className={`${isCompact ? 'mt-4' : 'mt-6'} max-w-[70ch] border-l-2 border-ean-gold pl-3.5 font-ui text-xs font-light leading-relaxed text-ean-slate`}>
        Enquiries are handled confidentially by our sales and leasing team. Your details are never
        published or shared. See our{' '}
        <Link href="/privacy-policy" className="text-ean-gold underline underline-offset-2 hover:text-ean-gold-light">
          Privacy Policy
        </Link>
        .
      </p>

      <HoneypotField value={honeypot} onChange={onHoneypotChange} />

      {submitError && (
        <p
          role="alert"
          className={`${isCompact ? 'mt-5' : 'mt-8'} border border-ean-error/40 bg-ean-error/5 px-4 py-3 font-ui text-sm text-ean-error`}
        >
          {submitError}
        </p>
      )}

      <div className={`flex items-center justify-between gap-4 border-t border-ean-border-light ${space.footer}`}>
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className={`inline-flex cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ean-slate transition-colors duration-200 hover:text-ean-gold disabled:cursor-not-allowed disabled:opacity-50 ${SMALL_TAP} ${TEXT_HOVER}`}
        >
          <ArrowLeft className={`h-3.5 w-3.5 ${ARROW_BACK}`} aria-hidden />
          Back
        </button>
        <GoldButton
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting || undefined}
          className={`${SOLID_HOVER} disabled:cursor-wait disabled:opacity-70`}
        >
          <span>{isSubmitting ? 'Sending…' : 'Send enquiry'}</span>
          {!isSubmitting && <ArrowRight className={`h-4 w-4 ${ARROW_FORWARD}`} aria-hidden />}
        </GoldButton>
      </div>
    </form>
  );
}
