// Paddle.js loader — lazily injects the CDN script and initializes it once,
// so pages that never touch Paddle checkout don't pay for it. Verified
// against developer.paddle.com: Paddle.Environment.set() must run before
// Paddle.Initialize(), and Initialize() can only be called once per page.
let paddleReadyPromise = null;
const eventListeners = [];

// Register a callback for Paddle.js checkout events (e.g. "checkout.completed").
// Paddle only accepts one eventCallback, set once at Initialize() time, so this
// lets multiple components subscribe without fighting over that single slot.
export function onPaddleEvent(callback) {
  eventListeners.push(callback);
  return () => {
    const i = eventListeners.indexOf(callback);
    if (i !== -1) eventListeners.splice(i, 1);
  };
}

export function loadPaddle() {
  if (paddleReadyPromise) return paddleReadyPromise;

  const token = process.env.REACT_APP_PADDLE_CLIENT_TOKEN;
  if (!token) {
    return Promise.reject(new Error('Paddle is not configured (REACT_APP_PADDLE_CLIENT_TOKEN missing)'));
  }

  paddleReadyPromise = new Promise((resolve, reject) => {
    if (window.Paddle) {
      resolve(window.Paddle);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
    script.async = true;
    script.onload = () => {
      const environment = process.env.REACT_APP_PADDLE_ENVIRONMENT || 'sandbox';
      if (environment === 'sandbox') {
        window.Paddle.Environment.set('sandbox');
      }
      window.Paddle.Initialize({
        token,
        eventCallback: (event) => {
          eventListeners.forEach((cb) => cb(event));
        },
      });
      resolve(window.Paddle);
    };
    script.onerror = () => reject(new Error('Failed to load Paddle.js'));
    document.head.appendChild(script);
  });

  return paddleReadyPromise;
}

// Opens the Paddle overlay checkout for a transaction already created
// server-side (POST /api/payments/paddle/checkout) — per Paddle's own docs,
// transactionId replaces the items array for a pre-created transaction.
export async function openPaddleCheckout(transactionId) {
  const Paddle = await loadPaddle();
  Paddle.Checkout.open({ transactionId });
}
