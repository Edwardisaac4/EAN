// =============================================================================
// Contact form → /find-aircraft handoff
// =============================================================================
// Ticking "Aircraft Sales & Leasing" on /contact sends the visitor on to the
// questionnaire. What they already typed there (name, email, phone, company)
// is carried across so the quiz's contact screen arrives filled in, and their
// message travels with the answers so the sales team still reads it.
//
// sessionStorage, not the URL: details in a query string would land in Google
// Analytics page views and in server logs. sessionStorage is scoped to the
// tab and gone when it closes. Every access is wrapped, because storage can
// throw in a private window or with site data blocked; the quiz then simply
// starts with empty boxes.

import { CONTACT_NOTE_MAX_LENGTH, type ContactDetails } from '@/lib/sales-leasing-enquiry';

const HANDOFF_KEY = 'ean:sales-leasing-handoff';
/** Generous for a name, email, phone or company; only stops a tampered value. */
const DETAIL_MAX_LENGTH = 254;

type HandoffDetails = Pick<ContactDetails, 'fullName' | 'email' | 'phone' | 'company'>;

export interface SalesLeasingHandoff extends HandoffDetails {
  /** /contact's message box. Not a contact field: the quiz sends it as the enquiry's note. */
  message: string;
}

export function saveSalesLeasingHandoff(handoff: SalesLeasingHandoff): void {
  try {
    window.sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(handoff));
  } catch {
    // Storage unavailable: the visitor retypes on the last screen.
  }
}

/**
 * The contact boxes to prefill, and the message to send on. Safe to call
 * during render on the server, where both come back empty.
 */
export function readSalesLeasingHandoff(): { details: Partial<HandoffDetails>; message: string } {
  const empty = { details: {}, message: '' };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.sessionStorage.getItem(HANDOFF_KEY);
    if (!raw) return empty;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return empty;
    const record = parsed as Record<string, unknown>;
    const pick = (key: keyof SalesLeasingHandoff, maxLength = DETAIL_MAX_LENGTH) =>
      typeof record[key] === 'string' ? (record[key] as string).slice(0, maxLength) : '';
    return {
      details: {
        fullName: pick('fullName'),
        email: pick('email'),
        phone: pick('phone'),
        company: pick('company'),
      },
      message: pick('message', CONTACT_NOTE_MAX_LENGTH).trim(),
    };
  } catch {
    return empty;
  }
}

export function clearSalesLeasingHandoff(): void {
  try {
    window.sessionStorage.removeItem(HANDOFF_KEY);
  } catch {
    // Nothing to clear.
  }
}
