/**
 * Analytics is off unless an id is configured. GTM takes precedence: with a
 * container, GA4 and other tags live in Tag Manager and the site only pushes
 * events to the dataLayer. With just a GA4 id, gtag.js is loaded directly.
 * Ids are format-checked because they end up inside an inline script.
 */
const gtm = process.env.NEXT_PUBLIC_GTM_ID ?? "";
const ga = process.env.NEXT_PUBLIC_GA_ID ?? "";

export const GTM_ID = /^GTM-[A-Z0-9]{4,12}$/.test(gtm) ? gtm : "";
export const GA_ID = /^G-[A-Z0-9]{4,12}$/.test(ga) ? ga : "";
export const ANALYTICS_ENABLED = Boolean(GTM_ID || GA_ID);

/** Runs before any tag: every Consent Mode v2 signal starts as denied. */
export const CONSENT_DEFAULTS_SCRIPT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});`;
