import React, { useEffect, useState } from "react";
import { useUI } from "@/utils/ui";
import { clearAnalyticsCookies, loadAnalytics } from "@/utils/analytics";
import {
  OPEN_SETTINGS_EVENT,
  readConsent,
  saveConsent,
} from "@/utils/consent";

const PRIVACY_POLICY_URL =
  "https://www.sczg.unizg.hr/wp-content/uploads/2024/12/Zastita-osobnih-podataka.pdf";

const CookieConsent = () => {
  const ui = useUI();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const consent = readConsent();
    if (consent?.analytics) loadAnalytics();
    // Without consent no _ga cookie may remain, e.g. one gtag.js managed to
    // rewrite while the page reloaded after the visitor withdrew consent.
    else clearAnalyticsCookies();
    if (!consent) setOpen(true);

    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_SETTINGS_EVENT, reopen);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, reopen);
  }, []);

  const choose = (analytics: boolean) => {
    const previous = readConsent();
    saveConsent(analytics);
    setOpen(false);

    if (analytics) {
      loadAnalytics();
    } else if (previous?.analytics) {
      // gtag.js cannot be unloaded once running: delete its cookies and
      // reload so the page continues without it.
      clearAnalyticsCookies();
      window.location.reload();
    }
  };

  if (!open) return null;

  // Accept and reject look the same on purpose: refusing must be as easy and
  // as visible as accepting.
  const button =
    "flex-1 rounded-md bg-primary px-4 py-2 font-medium text-white hover:bg-primary/90 active:bg-primary/80";

  return (
    <div
      role="region"
      aria-label={ui("cookies.title")}
      className="fixed bottom-4 left-4 right-4 z-[60] rounded-lg bg-white p-5 text-sm text-text shadow-2xl md:left-auto md:max-w-md"
    >
      <h2 className="mb-2 text-base font-semibold">{ui("cookies.title")}</h2>
      <p>{ui("cookies.text")}</p>
      <a
        href={PRIVACY_POLICY_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-block text-primary underline"
      >
        {ui("cookies.policy")}
      </a>
      <div className="mt-4 flex gap-3">
        <button className={button} onClick={() => choose(true)}>
          {ui("cookies.accept")}
        </button>
        <button className={button} onClick={() => choose(false)}>
          {ui("cookies.reject")}
        </button>
      </div>
    </div>
  );
};

export default CookieConsent;
