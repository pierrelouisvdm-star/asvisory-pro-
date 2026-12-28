import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSubscription } from '@/context/SubscriptionContext';
import { useJurisdiction } from '@/context/JurisdictionContext';
import { couponApi, paymentsApi, subscriptionApi } from '@/services/api';
import { openPaddleCheckout, onPaddleEvent } from '@/services/paddle';
import { trackPurchase } from '@/services/analytics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Check, Crown, Gift, Loader2, CreditCard, Mail,
  Calculator, Users, FileText, BarChart3, Target, Calendar, PieChart,
  Receipt, Wallet, Bot, Flame, DollarSign, Globe
} from 'lucide-react';
import { toast } from 'sonner';
import SEOHead from '@/components/SEOHead';

const PREMIUM_FEATURES = [
  { icon: Calculator, label: 'All 20 Financial Calculators' },
  { icon: Receipt, label: 'Tax Planning Hub (2026/27)' },
  { icon: Wallet, label: 'Income & Expense Tracker' },
  { icon: FileText, label: 'PDF Report Generation' },
  { icon: Bot, label: 'AI Financial Assistant' },
];

const US_PREMIUM_FEATURES = [
  { icon: Calculator, label: 'All 30+ US Financial Calculators' },
  { icon: Receipt, label: 'US Tax Suite (Federal + All 50 States)' },
  { icon: Flame, label: 'FIRE, RMD, Roth Conversion, Paycheck' },
  { icon: DollarSign, label: 'RSU, AMT & Capital Gains Tax' },
  { icon: Wallet, label: 'Home Affordability & Rent vs Buy' },
  { icon: FileText, label: 'PDF Report Generation' },
  { icon: Bot, label: 'AI Financial Assistant' },
];

const PREMIUM_PRICE = 299;
const ANNUAL_PRICE = 2499;
const ANNUAL_SAVINGS = (PREMIUM_PRICE * 12) - ANNUAL_PRICE; // R2499 vs R3588 = R1089 savings

const PREMIUM_PRICE_USD = 19.99;
const ANNUAL_PRICE_USD = 199.99;
const ANNUAL_SAVINGS_USD = Math.round((PREMIUM_PRICE_USD * 12) - ANNUAL_PRICE_USD); // $199.99 vs $239.88 = ~$40 savings

export const PricingPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { subscription, refreshSubscription } = useSubscription();
  const isAlreadyPremium = isAuthenticated && subscription.tier === 'premium';
  const { isUS } = useJurisdiction();
  
  // Billing period toggle
  const [billingPeriod, setBillingPeriod] = useState('annual'); // 'monthly' or 'annual'
  
  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  
  // Paystack / Stripe state
  const [paymentLoading, setPaymentLoading] = useState(false);

  // Founding-member promo (first 200 subscribers per jurisdiction, either
  // billing cycle, 400 total) — $14.99/mo or R224/mo, or $149/R1499 annual.
  const [foundingStatus, setFoundingStatus] = useState(null);
  useEffect(() => {
    subscriptionApi.getFoundingStatus().then(setFoundingStatus).catch(() => {});
  }, []);
  const founding = foundingStatus?.[isUS ? 'usd' : 'zar'];
  const isFoundingActive = founding?.remaining > 0;
  const foundingPrice = billingPeriod === 'annual' ? founding?.annual_price : founding?.monthly_price;

  const handleRedeemCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    if (!isAuthenticated) {
      toast.error('Please sign in to redeem a coupon');
      navigate('/auth?redirect=/pricing');
      return;
    }

    setCouponLoading(true);
    try {
      const result = await couponApi.redeem(couponCode.trim());
      toast.success(result.message);
      setCouponCode('');
      await refreshSubscription();
      navigate('/');
    } catch (error) {
      toast.error(error.message || 'Invalid coupon code');
    } finally {
      setCouponLoading(false);
    }
  };

  // US customers pay via Stripe (a real recurring subscription); SA
  // customers pay via Paystack. These used to both funnel through Paystack
  // regardless of jurisdiction, including sending it a USD amount it isn't
  // set up to actually process for this account — fixed so each jurisdiction
  // reaches the processor that's actually configured and tested for it.
  const handlePayment = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to make a payment');
      navigate('/auth?redirect=/pricing');
      return;
    }

    setPaymentLoading(true);

    try {
      if (isUS) {
        const result = await subscriptionApi.createCheckout('premium', billingPeriod, 'US');
        window.location.href = result.checkout_url;
      } else {
        const result = await paymentsApi.initializePaystack(billingPeriod, 'ZA');
        window.location.href = result.authorization_url;
      }
    } catch (error) {
      toast.error(error.message || 'Failed to start payment');
      setPaymentLoading(false);
    }
  };

  // Paddle: a manually-built alternative to Stripe for US checkout (not the
  // default — offered as a secondary option). Unlike Stripe/Paystack's
  // redirect flow, Paddle's overlay checkout opens in a modal and reports
  // completion via a client-side event, so there's no success-page redirect
  // to land on; activation itself happens server-side via Paddle's webhook
  // once the payment actually clears, same as the other two processors.
  const [paddleLoading, setPaddleLoading] = useState(false);
  // The event listener below is registered once (mount-only effect) but
  // needs the CURRENT billingPeriod at checkout-completion time, not
  // whatever it was on mount — kept fresh via a ref instead of a stale
  // closure, same fix as the analogous Paddle.js listener bug elsewhere.
  const billingPeriodRef = React.useRef(billingPeriod);
  billingPeriodRef.current = billingPeriod;

  useEffect(() => {
    const unsubscribe = onPaddleEvent((event) => {
      if (event?.name === 'checkout.completed') {
        toast.success("Payment received! Activating your subscription...");
        setPaddleLoading(false);
        const txnId = event?.data?.transaction_id;
        const total = event?.data?.totals?.total;
        const trackedKey = `ga_tracked_purchase_${txnId}`;
        if (txnId && total != null && !sessionStorage.getItem(trackedKey)) {
          trackPurchase({
            transactionId: txnId,
            value: parseFloat(total),
            currency: event?.data?.currency_code,
            billingCycle: billingPeriodRef.current,
            paymentMethod: 'paddle',
          });
          sessionStorage.setItem(trackedKey, 'true');
        }
        setTimeout(() => {
          refreshSubscription();
        }, 2000);
      } else if (event?.name === 'checkout.closed' || event?.name === 'checkout.error') {
        setPaddleLoading(false);
      }
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePaddlePayment = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to make a payment');
      navigate('/auth?redirect=/pricing');
      return;
    }

    setPaddleLoading(true);
    try {
      const result = await paymentsApi.createPaddleCheckout(billingPeriod);
      await openPaddleCheckout(result.transaction_id);
    } catch (error) {
      toast.error(error.message || 'Failed to start Paddle checkout');
      setPaddleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950" data-testid="pricing-page">
      <SEOHead
        title={isUS ? "AdvisoryPro Pricing, $19.99/month or $199.99/year" : "AdvisoryPro Pricing"}
        description={isUS
          ? "Professional financial planning tools. $19.99/month or $199.99/year. All 30+ US calculators. Advisor-level tools, without the advisor."
          : "Professional financial planning tools. R299/month or R2499/year. 20+ South African calculators. Advisor-level tools, without the advisor."}
        path="/pricing"
        keywords="financial calculator pricing, AdvisoryPro pricing, financial tools subscription, tax calculator subscription"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <Badge className="mb-4 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
            <Crown className="h-3 w-3 mr-1" />
            Simple Pricing
          </Badge>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
            Choose Your Plan
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto">
            Start free with essential calculators, or unlock everything with Premium.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <button
            onClick={() => setBillingPeriod('monthly')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              billingPeriod === 'monthly'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingPeriod('annual')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors relative ${
              billingPeriod === 'annual'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Annual
            <span className="absolute -top-2 -right-2 bg-amber-500 text-xs text-black px-1.5 py-0.5 rounded-full font-bold">
              {isUS ? `Save $${ANNUAL_SAVINGS_USD}` : `Save R${ANNUAL_SAVINGS}`}
            </span>
          </button>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          
          {/* Free Tier */}
          <Card className="border-slate-700 bg-gradient-to-b from-navy-900 to-navy-950">
            <CardHeader className="text-center pt-8 pb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-700 mx-auto mb-4">
                <Calculator className="h-8 w-8 text-slate-300" />
              </div>
              <CardTitle className="text-2xl text-white">Free Plan</CardTitle>
              <div className="mt-4">
                <span className="text-5xl font-bold text-white">{isUS ? '$0' : 'R0'}</span>
                <span className="text-slate-400 ml-2">/forever</span>
              </div>
              <p className="text-slate-400 text-sm mt-2">Get started today</p>
            </CardHeader>

            <CardContent className="pb-8">
              <div className="space-y-3 mb-8">
                {(isUS ? [
                  { label: 'FI Score Quiz', included: true },
                  { label: 'US Tax Calendar', included: true },
                  { label: 'Mortgage Calculator', included: true },
                  { label: 'Compound Interest Calculator', included: true },
                  { label: 'FIRE Calculator', included: true },
                  { label: 'Paycheck Calculator', included: true },
                  { label: '24+ Premium US Calculators', included: false },
                  { label: 'PDF Reports', included: false },
                  { label: 'AI Financial Assistant', included: false },
                ] : [
                  { label: 'TFSA Calculator', included: true },
                  { label: 'Bond/Mortgage Calculator', included: true },
                  { label: 'Future Value Calculator', included: true },
                  { label: 'Compound Interest Calculator', included: true },
                  { label: 'Emergency Fund Calculator', included: true },
                  { label: '14+ Premium Calculators', included: false },
                  { label: 'PDF Reports', included: false },
                ]).map(({ label, included }) => (
                  <div key={label} className="flex items-center gap-3 p-2">
                    <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${included ? 'bg-emerald-500/20' : 'bg-slate-700/50'}`}>
                      <Check className={`h-3 w-3 ${included ? 'text-emerald-500' : 'text-slate-500'}`} />
                    </div>
                    <span className={`text-sm ${included ? 'text-slate-300' : 'text-slate-500'}`}>{label}</span>
                  </div>
                ))}
              </div>

              <Button 
                variant="outline"
                className="w-full h-12 border-slate-600 text-slate-300 hover:bg-slate-800"
                onClick={() => navigate(isAuthenticated ? '/dashboard' : '/auth')}
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Get Started Free'}
              </Button>
            </CardContent>
          </Card>

          {/* Premium Tier */}
          <Card className="border-emerald-500/50 bg-gradient-to-b from-navy-900 to-navy-950 overflow-hidden relative">
            <div className="absolute top-0 right-0 bg-emerald-500 text-white text-xs font-bold px-4 py-1 rounded-bl-lg">
              {isUS ? 'BEST VALUE' : 'RECOMMENDED'}
            </div>
            
            <CardHeader className="text-center pt-8 pb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 mx-auto mb-4">
                <Crown className="h-8 w-8 text-emerald-600" />
              </div>
              <CardTitle className="text-2xl text-white">Premium Plan</CardTitle>
              <div className="mt-4">
                {isFoundingActive && (
                  <>
                    <div className="inline-block bg-amber-500/10 border border-amber-500/30 rounded-lg px-3 py-1 text-xs font-semibold text-amber-400 mb-2">
                      🔥 Founding Member Pricing • Price locked in forever + priority support
                    </div>
                    <p className="text-xs text-slate-500 mb-2">
                      Limited to the first 200 members. Price reverts to {
                        billingPeriod === 'annual'
                          ? (isUS ? `$${ANNUAL_PRICE_USD}/year` : `R${ANNUAL_PRICE.toLocaleString()}/year`)
                          : (isUS ? `$${PREMIUM_PRICE_USD}/month` : `R${PREMIUM_PRICE}/month`)
                      } once filled.
                    </p>
                  </>
                )}
                {isUS ? (
                  <>
                    {billingPeriod === 'annual' ? (
                      <>
                        {isFoundingActive ? (
                          <>
                            <span className="text-2xl text-slate-500 line-through mr-2">${ANNUAL_PRICE_USD}</span>
                            <span className="text-5xl font-bold text-white">${foundingPrice}</span>
                            <span className="text-slate-400 ml-2">/year</span>
                          </>
                        ) : (
                          <>
                            <span className="text-5xl font-bold text-white">${ANNUAL_PRICE_USD}</span>
                            <span className="text-slate-400 ml-2">/year</span>
                          </>
                        )}
                        <p className="text-emerald-400 text-sm mt-2">
                          Only ${((isFoundingActive ? foundingPrice : ANNUAL_PRICE_USD) / 12).toFixed(2)}/month • Save ${isFoundingActive ? (PREMIUM_PRICE_USD * 12 - foundingPrice) : ANNUAL_SAVINGS_USD}
                        </p>
                        <p className="text-slate-500 text-xs mt-1">7-day money-back guarantee</p>
                      </>
                    ) : (
                      <>
                        {isFoundingActive ? (
                          <>
                            <span className="text-2xl text-slate-500 line-through mr-2">${PREMIUM_PRICE_USD}</span>
                            <span className="text-5xl font-bold text-white">${foundingPrice}</span>
                            <span className="text-slate-400 ml-2">/month</span>
                          </>
                        ) : (
                          <>
                            <span className="text-5xl font-bold text-white">${PREMIUM_PRICE_USD}</span>
                            <span className="text-slate-400 ml-2">/month</span>
                          </>
                        )}
                        <p className="text-emerald-400 text-sm mt-2">Cancel anytime</p>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    {billingPeriod === 'annual' ? (
                      <>
                        {isFoundingActive ? (
                          <>
                            <span className="text-2xl text-slate-500 line-through mr-2">R{ANNUAL_PRICE}</span>
                            <span className="text-5xl font-bold text-white">R{foundingPrice}</span>
                            <span className="text-slate-400 ml-2">/year</span>
                          </>
                        ) : (
                          <>
                            <span className="text-5xl font-bold text-white">R{ANNUAL_PRICE}</span>
                            <span className="text-slate-400 ml-2">/year</span>
                          </>
                        )}
                        <p className="text-emerald-400 text-sm mt-2">
                          Only R{Math.round((isFoundingActive ? foundingPrice : ANNUAL_PRICE) / 12)}/month • Save R{isFoundingActive ? (PREMIUM_PRICE * 12 - foundingPrice) : ANNUAL_SAVINGS}
                        </p>
                        <p className="text-slate-500 text-xs mt-1">7-day money-back guarantee</p>
                      </>
                    ) : (
                      <>
                        {isFoundingActive ? (
                          <>
                            <span className="text-2xl text-slate-500 line-through mr-2">R{PREMIUM_PRICE}</span>
                            <span className="text-5xl font-bold text-white">R{foundingPrice}</span>
                            <span className="text-slate-400 ml-2">/month</span>
                          </>
                        ) : (
                          <>
                            <span className="text-5xl font-bold text-white">R{PREMIUM_PRICE}</span>
                            <span className="text-slate-400 ml-2">/month</span>
                          </>
                        )}
                        <p className="text-emerald-400 text-sm mt-2">Cancel anytime</p>
                      </>
                    )}
                  </>
                )}
                {isFoundingActive && (
                  <p className="text-xs text-amber-400/90 mt-2">
                    Locked in forever, every renewal, every future release • Priority support direct from the founder &amp; team • A seat in the private Founding Advisor Network
                  </p>
                )}
              </div>
            </CardHeader>

            <CardContent className="pb-8">
              {/* Features Grid */}
              <div className="space-y-3 mb-8">
                {(isUS ? US_PREMIUM_FEATURES : PREMIUM_FEATURES)
                  .concat([{ icon: Globe, label: 'Founders Network + your permanent member number' }])
                  .concat(isFoundingActive ? [{ icon: Globe, label: 'Founding Advisor Network access', founding: true }] : [])
                  .map(({ icon: Icon, label, founding }) => (
                  <div key={label} className="flex items-center gap-3 p-2">
                    <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${founding ? 'bg-amber-500/20' : 'bg-emerald-500/20'}`}>
                      <Check className={`h-3 w-3 ${founding ? 'text-amber-400' : 'text-emerald-500'}`} />
                    </div>
                    <span className={`text-sm ${founding ? 'text-amber-300 font-medium' : 'text-slate-300'}`}>{label}</span>
                  </div>
                ))}
              </div>

              {/* Payment Button */}
              {isAlreadyPremium ? (
                <>
                  <Button
                    className="w-full h-12 text-lg bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => navigate('/account')}
                    data-testid="already-premium-btn"
                  >
                    <Check className="h-5 w-5 mr-2" />
                    You're Already Subscribed
                  </Button>
                  <p className="text-center text-xs text-slate-500 mt-3">
                    View your plan details in My Account
                  </p>
                </>
              ) : (
                <>
                  <Button
                    className="w-full h-12 text-lg btn-premium"
                    onClick={handlePayment}
                    disabled={paymentLoading}
                    data-testid={isUS ? 'stripe-payment-btn' : 'paystack-payment-btn'}
                  >
                    {paymentLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin mr-2" />
                    ) : (
                      <CreditCard className="h-5 w-5 mr-2" />
                    )}
                    {isUS
                      ? (billingPeriod === 'annual' ? `Get Annual Access, $${isFoundingActive ? foundingPrice : ANNUAL_PRICE_USD}` : `Get Monthly Access, $${isFoundingActive ? foundingPrice : PREMIUM_PRICE_USD}/mo`)
                      : 'Subscribe with Paystack'}
                  </Button>
                  <p className="text-center text-xs text-slate-500 mt-3">
                    {isUS ? 'Secure payment via Stripe • Cards & more' : 'Secure payment via Paystack • Cards, EFT & more'}
                  </p>
                  {isUS && (
                    <button
                      type="button"
                      onClick={handlePaddlePayment}
                      disabled={paddleLoading}
                      data-testid="paddle-payment-btn"
                      className="w-full text-center text-xs text-slate-500 hover:text-slate-300 underline mt-2 disabled:opacity-50"
                    >
                      {paddleLoading ? 'Opening Paddle checkout...' : 'Or pay with Paddle instead'}
                    </button>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Coupon Section */}
        <Card className="border-dashed border-2 border-emerald-500/30 bg-emerald-950/20 max-w-md mx-auto">
          <CardContent className="pt-6 pb-6">
            <div className="flex items-center gap-2 mb-3">
              <Gift className="h-5 w-5 text-emerald-500" />
              <span className="font-medium text-white">Have a coupon code?</span>
            </div>
            <form onSubmit={handleRedeemCoupon} className="flex gap-2">
              <Input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter code (e.g. ADVPRO-XXXXX)"
                className="flex-1 uppercase bg-navy-800 border-navy-700"
                data-testid="coupon-input"
              />
              <Button 
                type="submit" 
                disabled={couponLoading || !couponCode.trim()}
                className="bg-emerald-600 hover:bg-emerald-700"
                data-testid="redeem-coupon-btn"
              >
                {couponLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Redeem'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Bulk Licensing */}
        <div className="mt-8 text-center">
          <Card className="inline-block border-navy-700 bg-navy-900/50">
            <CardContent className="py-4 px-6">
              <div className="flex items-center gap-3 text-slate-400">
                <Users className="h-5 w-5" />
                <span className="text-sm">
                  Need licenses for your team?{' '}
                  <a 
                    href="mailto:bulk@advisorypro.co.za?subject=Bulk%20Licensing%20Inquiry" 
                    className="text-emerald-400 hover:text-emerald-300 underline"
                  >
                    Contact us for bulk licensing
                  </a>
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contact Info */}
        <div className="mt-12 text-center space-y-2">
          <p className="text-slate-400 text-sm">
            Questions about payment or features?
          </p>
          <div className="flex items-center justify-center gap-6 text-sm text-slate-500">
            <a href="mailto:support@advisorypro.co.za" className="flex items-center gap-2 hover:text-emerald-400">
              <Mail className="h-4 w-4" />
              support@advisorypro.co.za
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
