import React from 'react';
import { Helmet } from 'react-helmet-async';

// Deliberately a dedicated site-URL env var, NOT derived from
// REACT_APP_BACKEND_URL (the API's own origin, e.g. https://api.advisorypro.co.za).
// Canonical/og/twitter URLs across the whole site were previously built from
// the API subdomain, which isn't where this frontend is actually served —
// every canonical tag pointed at the wrong host.
const SITE_URL = (process.env.REACT_APP_SITE_URL || 'https://advisorypro.co.za').replace(/\/$/, '');
const SITE_NAME = 'AdvisoryPro';

const DEFAULTS = {
  title: 'AdvisoryPro, Every Financial Calculator. One Intelligent Platform.',
  description: '30+ professional financial calculators for Americans. 2026 IRS brackets, FIRE planning, RSU taxes, home affordability, paycheck calculator, Medicare IRMAA, AMT. Free to start.',
  keywords: '2026 tax calculator, FIRE calculator, paycheck calculator, home affordability calculator, financial independence, RSU tax calculator, capital gains tax 2026',
};

export default function SEOHead({
  title,
  description,
  path = '/',
  keywords,
  type = 'website',
  noIndex = false,
  jsonLd = null,
  // Optional array of { lang, path } for hreflang alternates, e.g.
  // [{ lang: 'en-ZA', path: '/' }, { lang: 'en-US', path: '/us' }].
  // Every page in a translated/localized cluster must list the SAME full
  // set (itself included) per Google's hreflang spec, or the annotations
  // are ignored.
  hreflangs = null,
}) {
  const fullTitle = title ? `${title} | AdvisoryPro` : DEFAULTS.title;
  const metaDesc = description || DEFAULTS.description;
  const metaKeywords = keywords || DEFAULTS.keywords;
  const canonicalUrl = `${SITE_URL}${path}`;

  return (
    <Helmet>
      {/* Core */}
      <title>{fullTitle}</title>
      <meta name="description" content={metaDesc} />
      <meta name="keywords" content={metaKeywords} />
      <link rel="canonical" href={canonicalUrl} />
      {noIndex && <meta name="robots" content="noindex,nofollow" />}
      {hreflangs && hreflangs.map(({ lang, path: hrefPath }) => (
        <link key={lang} rel="alternate" hrefLang={lang} href={`${SITE_URL}${hrefPath}`} />
      ))}

      {/* Open Graph */}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={metaDesc} />
      <meta property="og:url" content={canonicalUrl} />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@AdvisoryPro" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={metaDesc} />

      {/* JSON-LD Structured Data */}
      {jsonLd && (
        <script type="application/ld+json">
          {JSON.stringify(jsonLd)}
        </script>
      )}
    </Helmet>
  );
}
