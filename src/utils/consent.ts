/**
 * The visitor's cookie choice, kept in localStorage under `sczg_consent`.
 *
 * Remembering the choice is itself strictly necessary, so it needs no consent,
 * but it must be listed in the cookie policy. A choice older than 12 months is
 * treated as missing and the banner asks again.
 */

const STORAGE_KEY = "sczg_consent";
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

/** Fired by the footer's "Cookie settings" link to reopen the banner. */
export const OPEN_SETTINGS_EVENT = "sczg:cookie-settings";

export interface Consent {
  analytics: boolean;
  at: string;
}

export function readConsent(): Consent | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const consent = JSON.parse(raw) as Consent;
    if (typeof consent.analytics !== "boolean") return null;
    if (Date.now() - new Date(consent.at).getTime() > MAX_AGE_MS) return null;
    return consent;
  } catch {
    return null;
  }
}

export function saveConsent(analytics: boolean) {
  try {
    const consent: Consent = { analytics, at: new Date().toISOString() };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
  } catch {
    // Storage blocked (private mode, disabled site data): the choice holds
    // for this page view only and the banner asks again next time.
  }
}

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}
