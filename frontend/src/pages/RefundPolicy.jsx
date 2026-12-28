import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Undo2, ArrowLeft } from 'lucide-react';
import SEOHead from '@/components/SEOHead';

const EFFECTIVE_DATE = '28 December 2026';

const Section = ({ title, children }) => (
  <Card className="bg-card border-border">
    <CardHeader>
      <CardTitle className="text-lg">{title}</CardTitle>
    </CardHeader>
    <CardContent className="space-y-3 text-sm text-muted-foreground leading-relaxed">
      {children}
    </CardContent>
  </Card>
);

const RefundPolicy = () => {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <SEOHead
        title="Refund Policy"
        description="AdvisoryPro's 7-day money-back guarantee on annual Premium plans: who's eligible, how to request a refund, and what happens to your account afterwards."
        path="/refund-policy"
      />
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to="/welcome" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <Undo2 className="h-7 w-7 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Refund Policy</h1>
            <p className="text-sm text-muted-foreground">Effective {EFFECTIVE_DATE}</p>
          </div>
        </div>

        <Section title="7-day money-back guarantee">
          <p>
            If you upgrade to Premium on an <strong>annual</strong> billing plan and decide it isn't
            for you, you can request a full refund within <strong>7 days</strong> of your first annual
            payment — no questions asked.
          </p>
        </Section>

        <Section title="What's eligible">
          <ul className="list-disc pl-5 space-y-1">
            <li>Your <strong>first-ever</strong> annual Premium charge on your account — not a renewal of an existing annual plan.</li>
            <li>Requested within <strong>7 calendar days</strong> of that charge.</li>
            <li>Available <strong>once per account</strong>, even if you later resubscribe.</li>
          </ul>
        </Section>

        <Section title="What's not eligible">
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Monthly plans.</strong> Monthly Premium subscriptions can be cancelled at any time, but the current billing period is not refundable — you keep access until the end of the period you've already paid for.</li>
            <li><strong>Renewals.</strong> Once your subscription has renewed past the first charge, that renewal is outside the guarantee.</li>
            <li><strong>A second refund.</strong> The guarantee is a one-time offer per account.</li>
          </ul>
        </Section>

        <Section title="How to request a refund">
          <p>
            Request a refund instantly and self-serve from Account &amp; Billing — look for the
            money-back guarantee banner while you're still within the 7-day window, and click
            "Request Refund". This works the same way whether you paid via Stripe, Paddle, or
            Paystack. If anything goes wrong with the self-service flow, email{' '}
            <a href="mailto:support@advisorypro.co.za" className="text-emerald-500 hover:text-emerald-400">support@advisorypro.co.za</a>{' '}
            and we'll process it manually.
          </p>
        </Section>

        <Section title="What happens next">
          <p>
            Once a refund is processed, your account moves back to the Free plan immediately and the
            refunded amount is returned to your original payment method — this can take a few extra
            business days to appear, depending on your bank or card issuer. If you were a founding
            member, refunding releases your locked-in price and founder number back to the pool, so a
            future resubscription (after the 7-day window) would be at the then-current standard price.
          </p>
        </Section>

        <Section title="Cancelling without a refund">
          <p>
            Outside the refund window, you can still cancel your subscription at any time so it
            doesn't renew — email{' '}
            <a href="mailto:support@advisorypro.co.za" className="text-emerald-500 hover:text-emerald-400">support@advisorypro.co.za</a>{' '}
            and we'll cancel it for you. You'll keep Premium access until the end of the period you've
            already paid for, with no further charges after that.
          </p>
        </Section>

        <Section title="Questions">
          <p>
            Reach us anytime at{' '}
            <a href="mailto:support@advisorypro.co.za" className="text-emerald-500 hover:text-emerald-400">support@advisorypro.co.za</a>.
          </p>
        </Section>
      </div>
    </div>
  );
};

export default RefundPolicy;
