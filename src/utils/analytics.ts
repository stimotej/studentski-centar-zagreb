/**
 * Google Analytics 4, loaded only after the visitor consents.
 *
 * Analytics cookies need prior consent (Croatian Electronic Communications
 * Act, art. 43(4), implementing ePrivacy art. 5(3)). Rather than load gtag.js
 * up front with consent defaults — which still sends cookieless pings carrying
 * the visitor's IP before they choose — nothing from Google is requested at
 * all until `loadAnalytics()` runs, which only the cookie banner calls.
 */

export const GA_ID = "G-XGK7MS7XH4";

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

let loaded = false;

export function loadAnalytics() {
  // Production builds only, so local development never reaches the live
  // Analytics property. The banner itself still works in development.
  if (loaded || process.env.NODE_ENV !== "production") return;
  loaded = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js reads the arguments object itself, not an array.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  // Consent covers analytics only; advertising features stay off.
  window.gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, {
    // Keep the cookie on this host. GA's default ("auto") would put it on
    // .unizg.hr, shared with every other University of Zagreb site.
    cookie_domain: window.location.hostname,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

/**
 * Delete GA's cookies (`_ga`, `_ga_<id>`) after consent is withdrawn.
 *
 * If gtag.js is running it is switched off first: otherwise it rewrites its
 * session cookie as the page unloads, right after the delete.
 */
export function clearAnalyticsCookies() {
  if (loaded) {
    (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] =
      true;
    window.gtag("consent", "update", { analytics_storage: "denied" });
  }
  const host = window.location.hostname;
  document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((name) => name.startsWith("_ga"))
    .forEach((name) => {
      for (const domain of ["", `; domain=${host}`, `; domain=.${host}`]) {
        document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
      }
    });
}
