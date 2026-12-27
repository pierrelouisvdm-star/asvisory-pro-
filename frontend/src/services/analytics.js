// Thin wrapper over window.gtag (loaded unconditionally in public/index.html,
// see that file's comment) for the two conversion events marketing actually
// cares about: a new signup, and a paid subscription actually completing.
// Automatic page_view/session_start events (and the UTM/channel attribution
// that rides on them) are handled by gtag itself — nothing to do here for
// those. Every call below is a safe no-op if gtag never loaded (GA not
// configured, or blocked by the visitor's browser) — never throws.

function track(eventName, params) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, params);
}

export function trackSignUp(method = 'email') {
  track('sign_up', { method });
}

export function trackPurchase({ transactionId, value, currency, billingCycle, paymentMethod }) {
  track('purchase', {
    transaction_id: transactionId,
    value,
    currency: (currency || 'usd').toUpperCase(),
    items: [{
      item_id: `premium_${billingCycle}`,
      item_name: `AdvisoryPro Premium (${billingCycle})`,
      price: value,
      quantity: 1,
    }],
    payment_method: paymentMethod,
  });
}
