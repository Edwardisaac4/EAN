'use client';

import React, { Suspense, useEffect, useId, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { sendGAEvent } from '@next/third-parties/google';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Eyebrow from '@/components/shared/Eyebrow';
import GoldButton from '@/components/shared/GoldButton';
import ContactStep, { contactInputId } from '@/components/sales-leasing/ContactStep';
import { ARROW_BACK, ARROW_FORWARD, SMALL_TAP, SOLID_HOVER, TEXT_HOVER } from '@/components/sales-leasing/hover';
import { CARD_RESTING, CARD_SELECTED, FIELD, LABEL, OptionCard } from '@/components/sales-leasing/OptionCard';
import { LAGOS_HQ } from '@/lib/constants';
import { getTrackingContext } from '@/lib/lead-tracking';
import { clearSalesLeasingHandoff, readSalesLeasingHandoff } from '@/lib/sales-leasing-handoff';
import { AIRCRAFT_DESK } from '@/lib/sales-leasing-page';
import {
  BRANCH_LABELS,
  BUDGET_QUESTIONS,
  CHOOSE_REQUEST,
  CONTACT_FIELDS,
  DESK_ONLY_REQUESTS,
  EMPTY_CONTACT_DETAILS,
  FUNDING_QUESTION,
  INTENT_QUESTION,
  LEASING_PROFILE_QUESTION,
  MONTH_ASAP,
  REQUEST_QUESTION,
  ROLE_QUESTION,
  SALES_LEASING_FORM_ID,
  SALES_TYPE_QUESTION,
  TIMELINE_QUESTION,
  answeredPath,
  answersForRequest,
  buildEnquiryPath,
  formatMonth,
  isAnswerValid,
  branchOfQuestion,
  requestFromLink,
  resolveBranches,
  validateContactDetails,
  withRequest,
  type ChoiceQuestion,
  type ContactDetails,
  type ContactErrors,
  type ContactFieldId,
  type ContactMethod,
  type EnquiryAnswerValue,
  type EnquiryAnswers,
  type EnquiryOption,
  type EnquiryQuestion,
  type MonthQuestion,
  type RequestLink,
  type RequestType,
  type SalesLeasingSubmission,
  type TextQuestion,
} from '@/lib/sales-leasing-enquiry';

type AnswerState = Record<string, EnquiryAnswerValue>;

/** The service page the thank-you screen links back to. */
interface ServiceLink {
  slug: string;
  name: string;
}

interface SalesLeasingEnquiryProps {
  /** From the SERVICES_DATA record the page already reads, so the link and its words stay in step. */
  service: ServiceLink;
  /**
   * `page` is /find-aircraft, a column of its own. `card` is the hero card on
   * /aircraft-sales-leasing: it opens on REQUEST_QUESTION in place of the
   * buy-or-lease question, and sets every screen tighter to fit a box a
   * little under 500px wide. The page opens on REQUEST_QUESTION too when its
   * link says `?request=choose`.
   */
  variant?: 'page' | 'card';
}

interface EnquiryProps extends SalesLeasingEnquiryProps {
  /** The request a /find-aircraft link opened the page on, or `choose`, if any. */
  startsOn: RequestLink | null;
}

interface ChoiceAnswerProps {
  question: ChoiceQuestion;
  value: EnquiryAnswerValue | undefined;
  onChange: (next: EnquiryAnswerValue) => void;
  /** A single-choice answer was tapped: move on without waiting for Continue. */
  onTapAnswer: () => void;
  isCompact: boolean;
}

interface TextAnswerProps {
  question: TextQuestion;
  value: string;
  onChange: (next: string) => void;
}

interface MonthAnswerProps {
  question: MonthQuestion;
  value: string;
  onChange: (next: string) => void;
  isCompact: boolean;
}

interface ThankYouProps {
  fullName: string;
  contactMethod: ContactMethod | '';
  leadCode: string;
  /** Where "back" leads. The card leaves it out: the visitor is already on the desk's page. */
  service?: ServiceLink;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onRestart: () => void;
  isCompact: boolean;
}

interface DeskHandoffProps {
  request: string;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onBack: () => void;
  isCompact: boolean;
}

/** How far ahead the month picker reaches. Two years covers any lease being planned today. */
const MONTHS_AHEAD = 24;

/** Longest label that still fits half a phone's width without wrapping awkwardly. */
const COMPACT_LABEL_MAX = 16;

/**
 * Below this distance from the top of the window the progress bar is under the
 * fixed navbar. The container's scroll margin (96–104px) is where it lands instead.
 */
const NAVBAR_CLEARANCE = 80;

/** The questions every path ends on, whichever branch it took. */
const FINAL_QUESTIONS: readonly EnquiryQuestion[] = [
  ROLE_QUESTION,
  FUNDING_QUESTION,
  TIMELINE_QUESTION,
  ...Object.values(BUDGET_QUESTIONS).filter((q): q is ChoiceQuestion => q !== undefined),
];

/** Contact fields in screen order, then the method — the order errors are focused in. */
const CONTACT_ERROR_ORDER: readonly (ContactFieldId | 'contactMethod')[] = [
  ...CONTACT_FIELDS.map((f) => f.id),
  'contactMethod',
];

/** Ends the thank-you sentence: "…will contact you by WhatsApp." */
const METHOD_PHRASES: Record<ContactMethod, string> = {
  phone: 'phone',
  whatsapp: 'WhatsApp',
  email: 'email',
};

const SEND_FAILED_MESSAGE = `We could not send your enquiry. Please try again, or call us on ${LAGOS_HQ.phone}.`;
const NETWORK_FAILED_MESSAGE = `We could not reach our server, so your enquiry was not sent. Please check your connection and try again, or call us on ${LAGOS_HQ.phone}.`;

/** Heading and spacing for each density. The card keeps every screen in a box under 500px wide. */
const DENSITY = {
  page: {
    screen: 'mt-8 sm:mt-9',
    heading: 'mt-3 text-[28px] sm:text-[36px] leading-[1.15]',
    answers: 'mt-6',
    footer: 'mt-10 pt-6',
  },
  card: {
    screen: 'mt-5',
    heading: 'mt-2 text-[22px] font-medium leading-tight tracking-[-0.02em]',
    answers: 'mt-4',
    footer: 'mt-6 pt-4',
  },
} as const;

/** The small line above each question, so the visitor always knows which route they are on. */
function stageLabel(question: EnquiryQuestion, answers: EnquiryAnswers): string {
  // The card's first screen says "Pick one to begin" in the progress row already.
  if (question === REQUEST_QUESTION) return '';
  if (question === INTENT_QUESTION) return 'Getting started';
  if (question === SALES_TYPE_QUESTION) return 'Aircraft sales';
  if (question === LEASING_PROFILE_QUESTION) return 'Aircraft leasing';
  if (FINAL_QUESTIONS.includes(question)) return 'Almost done';
  // Name the route the question belongs to, which matters once a buyer has
  // picked several aircraft types and moves from one set to the next.
  const branch = branchOfQuestion(question);
  if (branch) return BRANCH_LABELS[branch];
  const [first] = resolveBranches(answers);
  return first ? BRANCH_LABELS[first] : '';
}

/** The continue label: "Skip" says plainly that an optional question can be passed. */
function continueLabel(question: EnquiryQuestion, value: EnquiryAnswerValue | undefined): string {
  if (question.isOptional && !isAnswerValid(question, value)) return 'Skip';
  return 'Continue';
}

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex cursor-pointer items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ean-slate transition-colors duration-200 hover:text-ean-gold ${SMALL_TAP} ${TEXT_HOVER}`}
    >
      <ArrowLeft className={`h-3.5 w-3.5 ${ARROW_BACK}`} aria-hidden />
      Back
    </button>
  );
}

// -----------------------------------------------------------------------------
// Answer inputs
// -----------------------------------------------------------------------------

function ChoiceAnswer({ question, value, onChange, onTapAnswer, isCompact }: ChoiceAnswerProps) {
  const name = useId();
  // A radio is clicked by arrow keys as well as by a tap. Only a tap moves on:
  // a keyboard user arrowing through the answers must not be thrown to the
  // next screen by the first press, so they keep Continue (or Enter).
  const isPointerRef = useRef(false);
  const selected = typeof value === 'string' ? [value] : (value ?? []);

  const handleToggle = (option: EnquiryOption) => {
    if (question.kind === 'single') {
      onChange(option.id);
      return;
    }
    if (selected.includes(option.id)) {
      onChange(selected.filter((id) => id !== option.id));
      return;
    }
    // "None" clears the rest; picking anything else clears "None".
    const exclusiveIds = question.options.filter((o) => o.isExclusive).map((o) => o.id);
    onChange(
      option.isExclusive
        ? [option.id]
        : [...selected.filter((id) => !exclusiveIds.includes(id)), option.id],
    );
  };

  // Short answers ("1–4", "Yes") sit two to a row even on a phone, which keeps
  // Continue on screen; anything with a second line needs the full width there.
  const isShortAnswers = question.options.every(
    (o) => !o.detail && o.label.length <= COMPACT_LABEL_MAX,
  );
  // In the card the second column answers to the card's width (`@sm`, a
  // container query) rather than the window's: on a laptop the window is wide
  // but the card is not.
  const columns = question.isStacked
    ? 'grid-cols-1'
    : isShortAnswers
      ? 'grid-cols-2'
      : isCompact
        ? 'grid-cols-1 @sm:grid-cols-2'
        : 'grid-cols-1 min-[460px]:grid-cols-2';

  return (
    <fieldset
      onPointerDown={() => {
        isPointerRef.current = true;
      }}
      onKeyDown={() => {
        isPointerRef.current = false;
      }}
      aria-labelledby={`enquiry-q-${question.id}`}
      aria-describedby={question.helper || question.isOptional ? `enquiry-help-${question.id}` : undefined}
      className={`grid ${isCompact ? 'gap-1.5' : 'gap-3'} ${columns}`}
    >
      {question.options.map((option) => (
        <OptionCard
          key={option.id}
          type={question.kind === 'single' ? 'radio' : 'checkbox'}
          name={name}
          option={option}
          isSelected={selected.includes(option.id)}
          onSelect={() => handleToggle(option)}
          isCompact={isCompact}
          onInputClick={
            question.kind === 'single'
              ? () => {
                  if (!isPointerRef.current) return;
                  isPointerRef.current = false;
                  onTapAnswer();
                }
              : undefined
          }
        />
      ))}
    </fieldset>
  );
}

function TextAnswer({ question, value, onChange }: TextAnswerProps) {
  return (
    <input
      type="text"
      aria-labelledby={`enquiry-q-${question.id}`}
      aria-describedby={question.helper || question.isOptional ? `enquiry-help-${question.id}` : undefined}
      placeholder={question.placeholder}
      maxLength={question.maxLength}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`${FIELD} border-ean-border-dark`}
    />
  );
}

/**
 * "As soon as possible" as a card, or a month from a list. A list rather than
 * `<input type="month">`, which desktop Safari and Firefox render as a bare
 * text box. Built from the visitor's own clock: this question is never the
 * first screen, so it only ever renders in the browser, never into the
 * prerendered HTML where it would freeze the months at build time.
 */
function MonthAnswer({ question, value, onChange, isCompact }: MonthAnswerProps) {
  const name = useId();
  const selectId = useId();
  const [months] = useState(() => {
    const now = new Date();
    return Array.from({ length: MONTHS_AHEAD }, (_, i) => {
      const d = new Date(Date.UTC(now.getFullYear(), now.getMonth() + i, 1));
      const iso = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
      return { value: iso, label: formatMonth(iso) };
    });
  });
  const isMonth = value !== '' && value !== MONTH_ASAP;

  return (
    <div className={`grid grid-cols-1 ${isCompact ? 'gap-1.5 @sm:grid-cols-2' : 'gap-3 min-[460px]:grid-cols-2'}`}>
      <OptionCard
        type="radio"
        name={name}
        option={{ id: MONTH_ASAP, label: question.asapLabel }}
        isSelected={value === MONTH_ASAP}
        onSelect={() => onChange(MONTH_ASAP)}
        isCompact={isCompact}
      />
      <div
        className={`flex flex-col justify-center border transition-colors duration-200 ${
          isCompact ? 'px-3.5 py-2.5' : 'px-4.5 py-4'
        } ${isMonth ? CARD_SELECTED : CARD_RESTING}`}
      >
        <label htmlFor={selectId} className={LABEL}>
          Or pick a month
        </label>
        <select
          id={selectId}
          value={isMonth ? value : ''}
          onChange={(e) => onChange(e.target.value)}
          className={`${FIELD} border-ean-border-dark cursor-pointer`}
        >
          <option value="" disabled>
            Select a month
          </option>
          {months.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// After the lead is saved
// -----------------------------------------------------------------------------

/**
 * No response time is promised here. Timing claims are held until Operations
 * confirms them (C50, as on /charter), and the guide's 24-hour target for a Hot
 * lead is the team's own goal, not something to publish to every visitor.
 */
function ThankYou({ fullName, contactMethod, leadCode, service, headingRef, onRestart, isCompact }: ThankYouProps) {
  const firstName = fullName.trim().split(/\s+/)[0];
  const density = DENSITY[isCompact ? 'card' : 'page'];

  return (
    <div className={`ean-enter-up ${density.screen}`}>
      <Eyebrow as="p">Enquiry received</Eyebrow>
      <h2
        ref={headingRef}
        tabIndex={-1}
        className={`font-display text-ean-text-light outline-none ${density.heading}`}
      >
        Thank you{firstName ? `, ${firstName}` : ''}.
      </h2>
      <p className="mt-4 max-w-[60ch] font-ui text-[15px] font-light leading-relaxed text-ean-text-light">
        Our sales and leasing team has your answers
        {contactMethod ? ` and will contact you by ${METHOD_PHRASES[contactMethod]}` : ' and will be in touch'}.
      </p>
      {leadCode && (
        <p className="mt-3 font-ui text-sm font-light text-ean-slate">
          Your reference is <span className="font-medium text-ean-text-light">{leadCode}</span>.
        </p>
      )}
      <p className="mt-3 max-w-[60ch] font-ui text-sm font-light leading-relaxed text-ean-slate">
        If it can&rsquo;t wait, call us on{' '}
        <a
          href={`tel:${LAGOS_HQ.phone.replace(/[^\d+]/g, '')}`}
          className="text-ean-gold underline underline-offset-2 hover:text-ean-gold-light"
        >
          {LAGOS_HQ.phone}
        </a>
        .
      </p>

      <div className={`flex flex-wrap items-center justify-between gap-4 border-t border-ean-border-light ${density.footer}`}>
        {service ? (
          <Link
            href={`/services/${service.slug}`}
            className={`inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ean-slate transition-colors duration-200 hover:text-ean-gold ${SMALL_TAP} ${TEXT_HOVER}`}
          >
            <ArrowLeft className={`h-3.5 w-3.5 ${ARROW_BACK}`} aria-hidden />
            {service.name}
          </Link>
        ) : (
          <span />
        )}
        <button
          type="button"
          onClick={onRestart}
          className={`cursor-pointer font-mono text-[11px] uppercase tracking-[0.16em] text-ean-gold transition-colors duration-200 hover:text-ean-gold-light ${SMALL_TAP} ${TEXT_HOVER}`}
        >
          Start a new enquiry
        </button>
      </div>
    </div>
  );
}

/**
 * Where Sell and Place lead, in the card or on /find-aircraft (from a Sales
 * link on the service page), until their own questions are agreed with the
 * sales team. Nothing is sent from here: the lead route needs an
 * aircraft-wanted path to score, and these visitors are offering one. The
 * email opens with its subject set, so the desk can sort it at a glance.
 */
function DeskHandoff({ request, headingRef, onBack, isCompact }: DeskHandoffProps) {
  const isPlacing = request === 'place';
  const subject = isPlacing ? 'Place my aircraft' : 'Sell my aircraft';
  const density = DENSITY[isCompact ? 'card' : 'page'];

  return (
    <div className={`ean-enter-step ${density.screen}`}>
      <Eyebrow as="p">{isPlacing ? 'Placing an aircraft' : 'Selling an aircraft'}</Eyebrow>
      <h2 ref={headingRef} tabIndex={-1} className={`font-display text-ean-text-light outline-none ${density.heading}`}>
        Tell the desk about your aircraft
      </h2>
      <p className="mt-2.5 font-ui text-sm font-light leading-relaxed text-ean-slate">
        Send the type and year, its hours, where it is now and when it is available. The aircraft
        desk replies within 24 hours.
      </p>
      <a
        href={`mailto:${AIRCRAFT_DESK.email}?subject=${encodeURIComponent(subject)}`}
        className={`mt-5 inline-flex items-center justify-center gap-2 border border-ean-gold bg-ean-gold px-7 py-3.5 font-ui text-[12.5px] font-semibold uppercase tracking-[0.08em] text-ean-text-dark hover:border-ean-gold-light hover:bg-ean-gold-light ${SOLID_HOVER}`}
      >
        <span>Email the desk</span>
        <ArrowRight className={`h-4 w-4 ${ARROW_FORWARD}`} aria-hidden />
      </a>

      <div className={`flex items-center border-t border-ean-border-light ${density.footer}`}>
        <BackButton onClick={onBack} />
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// The enquiry
// -----------------------------------------------------------------------------

/**
 * The Aircraft Sales & Leasing enquiry — one question per screen, from the
 * guide in `lib/sales-leasing-enquiry.ts`, ending on the contact screen.
 *
 * Every screen is a small form, so Enter moves on from a text answer the same
 * way Continue does, and a keyboard user gets native radio behaviour (arrow
 * keys within a question) without any of it being rebuilt here.
 *
 * Answers are kept when the visitor goes back and changes a fork. The path is
 * rebuilt from the answers on every render, and only answers that are valid
 * for a question on the current path are ever shown or counted — so an answer
 * left behind by a path no longer taken simply stops mattering, while the
 * shared final questions (role, funding, timing) survive the switch.
 *
 * `startsOn` is the request a /find-aircraft link carried. Buy and the two
 * leases preset what they settle and open on the question after buy-or-lease,
 * which Back still reaches; Sell and Place open on the desk's email screen.
 * `choose` opens the full page the way the card opens, on REQUEST_QUESTION.
 */
function Enquiry({ service, variant = 'page', startsOn }: EnquiryProps) {
  const isCard = variant === 'card';
  const density = DENSITY[variant];
  // The card's order of questions: REQUEST_QUESTION first, in place of
  // buy-or-lease. Separate from `isCard`, which is only the card's size.
  const asksRequest = isCard || startsOn === CHOOSE_REQUEST;
  const linkRequest = startsOn === CHOOSE_REQUEST ? null : startsOn;
  const isDeskStart = linkRequest !== null && DESK_ONLY_REQUESTS.includes(linkRequest);
  const [answers, setAnswers] = useState<AnswerState>(() => (linkRequest ? answersForRequest(linkRequest) : {}));
  const [stepIndex, setStepIndex] = useState(linkRequest && !isDeskStart ? 1 : 0);
  // The full page has no first question of its own for Sell or Place, so the
  // link's request is held here until the visitor goes back from the desk screen.
  const [pageDeskRequest, setPageDeskRequest] = useState<RequestType | null>(isDeskStart ? linkRequest : null);
  const [hasTriedEmpty, setHasTriedEmpty] = useState(false);
  // Prefilled from /contact when the visitor came via its Sales & Leasing tick
  // box. Safe as an initializer: the contact screen is never the first one
  // rendered, so the server's empty boxes and the client's filled ones are
  // never compared during hydration.
  const [contact, setContact] = useState<ContactDetails>(() => ({
    ...EMPTY_CONTACT_DETAILS,
    ...readSalesLeasingHandoff().details,
  }));
  // Their /contact message, sent with the answers. Never rendered, so the same
  // hydration reasoning holds.
  const [note, setNote] = useState(() => readSalesLeasingHandoff().message);
  const [contactErrors, setContactErrors] = useState<ContactErrors>({});
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [leadCode, setLeadCode] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Focus and scroll follow the visitor only once they have started — never on
  // page load, where stealing focus would jump a screen reader past the header.
  const hasStartedRef = useRef(false);

  const request = asksRequest ? answers[REQUEST_QUESTION.id] : pageDeskRequest;
  // Sell and Place: the desk's email address, after the first screen of the
  // five answers, or straight away when a link named them.
  const isDeskOnly = typeof request === 'string' && DESK_ONLY_REQUESTS.includes(request);

  const path = useMemo(() => {
    if (isDeskOnly) return asksRequest ? [REQUEST_QUESTION] : [];
    const full = buildEnquiryPath(answers);
    if (!asksRequest) return full;
    // REQUEST_QUESTION is asked in place of buy-or-lease, and whatever its
    // answer already settled (the lease type, for a lease) is left out. Those
    // answers stay in `answers`, so they are still sent.
    const settled = typeof request === 'string' ? answersForRequest(request) : {};
    return [REQUEST_QUESTION, ...full.filter((q) => q !== INTENT_QUESTION && !(q.id in settled))];
  }, [answers, asksRequest, isDeskOnly, request]);
  // +1 for the contact screen that ends every path.
  const totalSteps = path.length + 1;
  const question: EnquiryQuestion | undefined = path[stepIndex];
  const isDeskHandoff = !question && isDeskOnly;
  const isContactStep = !question && !hasSubmitted && !isDeskOnly;
  const value = question ? answers[question.id] : undefined;
  const canContinue = question ? question.isOptional || isAnswerValid(question, value) : false;
  // A pick-one answer moves on when tapped, so it needs no visible button
  // (it keeps a hidden one; see the form). The rest do: several answers need
  // a "done", typed and month answers have nothing to tap, and an optional
  // pick-one question needs its Skip.
  const hasContinueButton = question ? question.kind !== 'single' || !!question.isOptional : false;
  const percent = hasSubmitted ? 100 : Math.round((stepIndex / totalSteps) * 100);
  const screenKey = hasSubmitted ? 'submitted' : String(stepIndex);

  useEffect(() => {
    if (!hasStartedRef.current) return;

    // Stop any scroll still running from the last tap. A card that sits half
    // below the fold makes the browser start a smooth scroll to it (the root
    // layout sets `scroll-smooth`), and once that card is swapped out for the
    // next question the scroll carries on — measured at over 300px, which
    // parked the progress bar under the navbar.
    window.scrollTo({ top: window.scrollY, behavior: 'instant' });
    headingRef.current?.focus({ preventScroll: true });

    // On a phone, Continue sits at the bottom of a tall screen; without this the
    // next question would open already scrolled past its own title. The fixed
    // navbar is about 70px once collapsed, so anything above that line is hidden.
    const container = containerRef.current;
    // Instant, not smooth: the screen is already changing, and a glide back up
    // was one more beat between the tap and a readable question. 'instant'
    // rather than 'auto', which would inherit the root's `scroll-smooth`.
    if (container && container.getBoundingClientRect().top < NAVBAR_CLEARANCE) {
      container.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [screenKey]);

  const setAnswer = (questionId: string, next: EnquiryAnswerValue) => {
    setHasTriedEmpty(false);
    setAnswers((current) =>
      questionId === REQUEST_QUESTION.id && typeof next === 'string'
        ? withRequest(current, next)
        : { ...current, [questionId]: next },
    );
  };

  const goTo = (index: number) => {
    hasStartedRef.current = true;
    setHasTriedEmpty(false);
    setStepIndex(index);
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canContinue) {
      setHasTriedEmpty(true);
      return;
    }
    goTo(stepIndex + 1);
  };

  /** Clears a field's message as soon as the visitor starts fixing it. */
  const clearContactError = (id: ContactFieldId | 'contactMethod') => {
    if (!contactErrors[id]) return;
    setContactErrors((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  };

  const handleContactSubmit = async () => {
    if (isSubmitting) return;

    const errors = validateContactDetails(contact);
    setContactErrors(errors);
    setSubmitError('');

    const firstInvalid = CONTACT_ERROR_ORDER.find((id) => errors[id]);
    if (firstInvalid) {
      // The method is a group of radios; focus its first option rather than the fieldset.
      const target =
        firstInvalid === 'contactMethod'
          ? document.querySelector<HTMLInputElement>(`#${contactInputId('contactMethod')} input`)
          : document.getElementById(contactInputId(firstInvalid));
      target?.focus();
      return;
    }

    setIsSubmitting(true);

    try {
      // Only answers to questions on this visitor's path. Answers left behind
      // by a fork they went back and changed stay on this screen, not in the lead.
      const pathAnswers = Object.fromEntries(
        answeredPath(answers).map(({ question, value: answer }) => [question.id, answer]),
      );

      const submission: SalesLeasingSubmission = {
        answers: pathAnswers,
        contact,
        note,
        tracking: getTrackingContext(SALES_LEASING_FORM_ID),
        website: honeypot,
      };

      const response = await fetch('/api/sales-leasing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission),
      });
      const data = await response.json().catch(() => null);

      // Only the server saying the lead was saved counts as sent. Answers and
      // details stay as they are, so a retry is one tap.
      if (!response.ok || !data?.success) {
        setSubmitError(typeof data?.error === 'string' ? data.error : SEND_FAILED_MESSAGE);
        setIsSubmitting(false);
        return;
      }

      sendGAEvent('event', 'generate_lead', {
        category: 'Sales & Leasing',
        service: resolveBranches(answers).join(', ') || 'sales-leasing',
        value: 1,
      });

      setLeadCode(typeof data.leadCode === 'string' ? data.leadCode : '');
      clearSalesLeasingHandoff();
      setIsSubmitting(false);
      hasStartedRef.current = true;
      setHasSubmitted(true);
    } catch {
      setSubmitError(NETWORK_FAILED_MESSAGE);
      setIsSubmitting(false);
    }
  };

  const handleRestart = () => {
    setAnswers({});
    setContact(EMPTY_CONTACT_DETAILS);
    // Already sent with the first enquiry; a second one starts without it.
    setNote('');
    setContactErrors({});
    setSubmitError('');
    setLeadCode('');
    setHasSubmitted(false);
    goTo(0);
  };

  // The five-answer first screen and the desk hand-off are not steps of a count:
  // "Question 1 of 13" over five taps would read as a long form before it starts.
  const isUncounted = isDeskHandoff || question === REQUEST_QUESTION;
  const progressLabel = question === REQUEST_QUESTION
    ? 'Pick one to begin'
    : isDeskHandoff
      ? 'Over to the desk'
      : question
        ? `Question ${stepIndex + 1} of ${totalSteps}`
        : hasSubmitted
          ? 'Complete'
          : `Last step · ${totalSteps} of ${totalSteps}`;
  const stage = question ? stageLabel(question, answers) : '';

  return (
    // The scroll margin is the page section's top padding plus the collapsed
    // navbar, so the section's edge — not a sliver of the header photo above
    // it — meets the bar. `@container` lets the card's grids answer to the
    // card's width rather than the window's.
    <div ref={containerRef} className={`scroll-mt-24 sm:scroll-mt-26 ${isCard ? '@container' : ''}`}>
      {/* Progress */}
      <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.14em] text-ean-gold">
        <span>{progressLabel}</span>
        {!isUncounted && <span>{percent}%</span>}
      </div>
      {!isUncounted && (
        <div
          role="progressbar"
          aria-label="Enquiry progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="relative mt-3 h-0.5 bg-ean-surface"
        >
          <div
            className="absolute inset-y-0 left-0 bg-ean-gold transition-[width] duration-500 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}

      {question ? (
        <form
          key={`${stepIndex}-${question.id}`}
          onSubmit={handleContinue}
          onKeyDown={(e) => {
            // With no visible Continue on a pick-one screen, Enter on an answer
            // is the keyboard's quickest way on. Only from an answer: Enter on Back must still
            // press Back.
            if (e.key !== 'Enter' || hasContinueButton || !(e.target instanceof HTMLInputElement)) return;
            handleContinue(e);
          }}
          noValidate
          className={`ean-enter-step ${isUncounted ? 'mt-3' : density.screen}`}
        >
          {stage && <Eyebrow as="p">{stage}</Eyebrow>}
          <h2
            ref={headingRef}
            id={`enquiry-q-${question.id}`}
            tabIndex={-1}
            className={`font-display text-ean-text-light outline-none ${density.heading}`}
          >
            {question.title}
          </h2>
          {(question.helper || question.isOptional) && (
            <p
              id={`enquiry-help-${question.id}`}
              className="mt-2.5 font-ui text-sm font-light text-ean-slate"
            >
              {[question.helper, question.isOptional ? 'Optional.' : null].filter(Boolean).join(' ')}
            </p>
          )}

          <div className={density.answers}>
            {question.kind === 'text' ? (
              <TextAnswer
                question={question}
                value={typeof value === 'string' ? value : ''}
                onChange={(next) => setAnswer(question.id, next)}
              />
            ) : question.kind === 'month' ? (
              <MonthAnswer
                question={question}
                value={typeof value === 'string' ? value : ''}
                onChange={(next) => setAnswer(question.id, next)}
                isCompact={isCard}
              />
            ) : (
              <ChoiceAnswer
                question={question}
                value={value}
                onChange={(next) => setAnswer(question.id, next)}
                // Straight away, in the same tap that records the answer: any
                // pause here read as the site lagging. Safe because the click is
                // the gesture's last event, so nothing lands on the next screen.
                onTapAnswer={() => goTo(stepIndex + 1)}
                isCompact={isCard}
              />
            )}
          </div>

          {hasTriedEmpty && (
            <p role="alert" className="mt-4 font-ui text-sm text-ean-error">
              Pick an answer to continue.
            </p>
          )}

          {!hasContinueButton && (
            // Out of sight, not removed. A screen reader or voice control can
            // choose an answer without the tap that moves on, and a keyboard
            // user has no other visible way forward: this stays in the tab
            // order and the reading order, and shows itself on keyboard focus.
            <div className="sr-only focus-within:not-sr-only">
              <div className="mt-6">
                <GoldButton
                  type="submit"
                  aria-disabled={!canContinue}
                  className={`${SOLID_HOVER} ${canContinue ? '' : 'opacity-50'}`}
                >
                  <span>Continue</span>
                  <ArrowRight className={`h-4 w-4 ${ARROW_FORWARD}`} aria-hidden />
                </GoldButton>
              </div>
            </div>
          )}

          {(stepIndex > 0 || hasContinueButton) && (
            <div className={`flex items-center justify-between gap-4 border-t border-ean-border-light ${density.footer}`}>
              {stepIndex > 0 ? (
                <BackButton onClick={() => goTo(stepIndex - 1)} />
              ) : (
                <span />
              )}
              {hasContinueButton && (
                <GoldButton
                  type="submit"
                  aria-disabled={!canContinue}
                  className={`${SOLID_HOVER} ${canContinue ? '' : 'opacity-50'}`}
                >
                  <span>{continueLabel(question, value)}</span>
                  <ArrowRight className={`h-4 w-4 ${ARROW_FORWARD}`} aria-hidden />
                </GoldButton>
              )}
            </div>
          )}
        </form>
      ) : isDeskHandoff && typeof request === 'string' ? (
        <DeskHandoff
          request={request}
          headingRef={headingRef}
          // On the full page, Back leaves Sell behind for the buy-or-lease question.
          onBack={() => {
            setPageDeskRequest(null);
            goTo(0);
          }}
          isCompact={isCard}
        />
      ) : isContactStep ? (
        <ContactStep
          details={contact}
          errors={contactErrors}
          honeypot={honeypot}
          isSubmitting={isSubmitting}
          submitError={submitError}
          headingRef={headingRef}
          onFieldChange={(id, next) => {
            setContact((current) => ({ ...current, [id]: next }));
            clearContactError(id);
          }}
          onMethodChange={(method) => {
            setContact((current) => ({ ...current, contactMethod: method }));
            clearContactError('contactMethod');
          }}
          onProofChange={(hasAccepted) =>
            setContact((current) => ({ ...current, hasAcceptedProofOfFunds: hasAccepted }))
          }
          onHoneypotChange={setHoneypot}
          onSubmit={handleContactSubmit}
          onBack={() => goTo(path.length - 1)}
          isCompact={isCard}
        />
      ) : (
        <ThankYou
          fullName={contact.fullName}
          contactMethod={contact.contactMethod}
          leadCode={leadCode}
          service={isCard ? undefined : service}
          headingRef={headingRef}
          onRestart={handleRestart}
          isCompact={isCard}
        />
      )}
    </div>
  );
}

/** The full page, reading the request its link carried. */
function EnquiryFromLink(props: SalesLeasingEnquiryProps) {
  const startsOn = requestFromLink(useSearchParams());
  // Keyed, so a link to the same page with another request starts it afresh.
  return <Enquiry key={startsOn ?? 'start'} {...props} startsOn={startsOn} />;
}

/**
 * The Aircraft Sales & Leasing enquiry. On /find-aircraft it opens wherever
 * the visitor's link said (`?request=…`, see `findAircraftHref`).
 *
 * /find-aircraft is prerendered, and the server has no query string, so the
 * part that reads it sits in a Suspense boundary (Next's documented pattern
 * for `useSearchParams`). The fallback is the enquiry on its first question,
 * which is what the prerendered HTML carries, so the page is complete without
 * script (AGENTS.md §8). Once the page is running, the boundary swaps in the
 * enquiry opened where the link said; with no request, the two look the same.
 */
export default function SalesLeasingEnquiry(props: SalesLeasingEnquiryProps) {
  if (props.variant === 'card') return <Enquiry {...props} startsOn={null} />;
  return (
    <Suspense fallback={<Enquiry {...props} startsOn={null} />}>
      <EnquiryFromLink {...props} />
    </Suspense>
  );
}
