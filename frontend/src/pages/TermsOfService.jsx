import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Scale, ArrowLeft } from 'lucide-react';
import { FullDisclaimer } from '@/components/calculators/Disclaimer';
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

const TermsOfService = () => {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <SEOHead
        title="Terms of Service"
        description="The terms that govern your use of AdvisoryPro, including subscriptions, billing, cancellation, and our financial-advice disclaimer."
        path="/terms"
      />
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to="/welcome" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <Scale className="h-7 w-7 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Terms of Service</h1>
            <p className="text-sm text-muted-foreground">Effective {EFFECTIVE_DATE}</p>
          </div>
        </div>

        <Section title="1. Acceptance of these terms">
          <p>
            By creating an account or using AdvisoryPro, you agree to these Terms of Service. If you
            don't agree, please don't use the service. AdvisoryPro is operated by{' '}
            <strong>[Legal entity name to be added here before these terms are published for real]</strong>.
          </p>
        </Section>

        <Section title="2. What AdvisoryPro is">
          <p>
            AdvisoryPro is financial calculator and planning software for individuals and financial
            advisors, serving both South African (ZA) and United States (US) users with
            jurisdiction-specific tax rules, calculators, and an AI financial assistant.
          </p>
        </Section>

        <Section title="3. Not financial, tax or legal advice">
          <FullDisclaimer />
        </Section>

        <Section title="4. Your account">
          <ul className="list-disc pl-5 space-y-1">
            <li>You must provide accurate information when registering and keep your password secure.</li>
            <li>You're responsible for all activity that happens under your account.</li>
            <li>You must be at least 18 years old to create an account.</li>
            <li>Tell us promptly if you suspect unauthorized access to your account.</li>
          </ul>
        </Section>

        <Section title="5. Subscriptions and billing">
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Free plan.</strong> A limited set of features is available at no cost.</li>
            <li><strong>Premium plan.</strong> Paid monthly or annually, billed in advance, and renews automatically at the end of each period until cancelled.</li>
            <li><strong>Founding member pricing</strong>, where offered, is limited to the first 200 subscribers per currency per cycle and, once claimed, stays locked in for as long as your subscription remains active and uninterrupted.</li>
            <li><strong>Payment processing</strong> is handled by Stripe, Paddle, or Paystack depending on your plan and jurisdiction — we never see or store your full card details.</li>
            <li><strong>Cancelling</strong> stops future renewals; you keep Premium access until the end of the period you've already paid for. Email <a href="mailto:support@advisorypro.co.za" className="text-emerald-500 hover:text-emerald-400">support@advisorypro.co.za</a> to cancel.</li>
            <li><strong>Refunds</strong> are covered separately in our <Link to="/refund-policy" className="text-emerald-500 hover:text-emerald-400">Refund Policy</Link>.</li>
          </ul>
        </Section>

        <Section title="6. Acceptable use">
          <p>You agree not to:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Use AdvisoryPro for any unlawful purpose, or to violate any applicable law or regulation.</li>
            <li>Attempt to gain unauthorized access to our systems or other users' accounts or data.</li>
            <li>Reverse-engineer, scrape, or resell the service without our written permission.</li>
            <li>Upload content that infringes someone else's rights or that you don't have the right to share.</li>
          </ul>
        </Section>

        <Section title="7. Intellectual property">
          <p>
            AdvisoryPro, its calculators, design, and underlying software are our property or
            licensed to us. You retain ownership of the financial data and content you enter — we
            only use it to provide the service to you, as described in our{' '}
            <Link to="/privacy" className="text-emerald-500 hover:text-emerald-400">Privacy Policy</Link>.
          </p>
        </Section>

        <Section title="8. Limitation of liability">
          <p>
            To the fullest extent permitted by law, AdvisoryPro and its owners and affiliates are not
            liable for any indirect, incidental, or consequential damages, or for any financial loss
            arising from decisions made using our calculators or AI assistant. See our disclaimer
            above — AdvisoryPro is software, not a substitute for professional advice.
          </p>
        </Section>

        <Section title="9. Termination">
          <p>
            We may suspend or terminate your account if you breach these terms. You can stop using
            AdvisoryPro and cancel your subscription at any time.
          </p>
        </Section>

        <Section title="10. Governing law">
          <p>
            <strong>
              [The governing law and jurisdiction for these terms should be confirmed with a
              qualified lawyer before this page is published for real, given AdvisoryPro serves both
              South African and US customers.]
            </strong>
          </p>
        </Section>

        <Section title="11. Changes to these terms">
          <p>
            We may update these terms from time to time. If we make material changes, we'll update
            the effective date above and, where appropriate, notify you by email.
          </p>
        </Section>

        <Section title="12. Contact">
          <p>
            Questions about these terms? Email{' '}
            <a href="mailto:support@advisorypro.co.za" className="text-emerald-500 hover:text-emerald-400">support@advisorypro.co.za</a>.
          </p>
        </Section>
      </div>
    </div>
  );
};

export default TermsOfService;
