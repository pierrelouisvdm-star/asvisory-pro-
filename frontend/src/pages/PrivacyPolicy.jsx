import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, ArrowLeft } from 'lucide-react';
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

const PrivacyPolicy = () => {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <SEOHead
        title="Privacy Policy"
        description="How AdvisoryPro collects, uses and protects your personal and financial data, including what we share with Stripe, Paddle, Paystack, OpenAI and other service providers."
        path="/privacy"
      />
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to="/welcome" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <Shield className="h-7 w-7 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Privacy Policy</h1>
            <p className="text-sm text-muted-foreground">Effective {EFFECTIVE_DATE}</p>
          </div>
        </div>

        <p className="text-muted-foreground leading-relaxed">
          This policy explains what personal and financial information AdvisoryPro collects, why,
          and who it's shared with. It applies to everyone who uses AdvisoryPro, whether you're
          based in South Africa, the United States, or elsewhere.
        </p>

        <Section title="1. Who we are">
          <p>
            AdvisoryPro ("we", "us", "our") is operated by{' '}
            <strong>[Legal entity name to be added here before this policy is published for real]</strong>.
            If you have questions about this policy or your data, contact us at{' '}
            <a href="mailto:privacy@advisorypro.co.za" className="text-emerald-500 hover:text-emerald-400">
              privacy@advisorypro.co.za
            </a>.
          </p>
        </Section>

        <Section title="2. Information we collect">
          <p><strong>Account information.</strong> When you register, we collect your email address, your name, an optional company name, and a password — which we never store in plain text; we store a one-way cryptographic hash of it instead, never the password itself.</p>
          <p><strong>Financial data you enter.</strong> Most of AdvisoryPro's calculators (tax, retirement, FIRE, paycheck, and similar tools) run entirely in your browser — the numbers you type in are never sent to our servers at all unless you explicitly create an account and save a result. If you use the income/expense tracker, the transactions, amounts, categories and dates you enter are stored on our servers so your data persists across sessions.</p>
          <p><strong>Receipts you upload.</strong> If you upload a receipt image to the income/expense tracker, the image is stored on our servers and is also sent to OpenAI's API to automatically extract the amount, merchant and category (see "Third parties" below).</p>
          <p><strong>Voice input.</strong> If you use voice entry to describe a transaction or receipt, the audio is sent to OpenAI's API for transcription.</p>
          <p><strong>AI assistant conversations.</strong> If you use the AI financial assistant, your messages (and relevant account context needed to answer your question) are sent to OpenAI's API to generate a response.</p>
          <p><strong>Payment information.</strong> When you subscribe, your card or payment details are entered directly into a page hosted by our payment processor (Stripe, Paddle, or Paystack, depending on your plan) — we never see or store your full card number. We do receive and store the outcome of the payment (amount, currency, date, a reference ID, and your subscription status).</p>
          <p><strong>Usage data.</strong> We use Google Analytics to understand aggregate usage (which pages are visited, sign-ups, conversions). This is anonymized/pseudonymous and is not linked to your name or email in our own systems.</p>
          <p><strong>Cookies and local storage.</strong> We use your browser's local storage to keep you signed in and to remember your jurisdiction (South Africa or United States) preference. Google Analytics sets its own standard analytics cookies.</p>
        </Section>

        <Section title="3. How we use your information">
          <ul className="list-disc pl-5 space-y-1">
            <li>To create and manage your account and provide the features you use.</li>
            <li>To process payments and manage your subscription, including renewals.</li>
            <li>To extract data from receipts and transcribe voice input, so you don't have to type it manually.</li>
            <li>To power the AI financial assistant's responses to your questions.</li>
            <li>To send you transactional emails (welcome, password reset, payment and refund confirmations).</li>
            <li>To understand aggregate usage so we can improve the product.</li>
            <li>To detect and prevent fraud or abuse of the service.</li>
          </ul>
        </Section>

        <Section title="4. Who we share data with">
          <p>We don't sell your personal data. We share it only with the service providers that help us run AdvisoryPro, each only for the purpose described:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Stripe, Paddle and Paystack</strong> — payment processing. Each handles your card details directly; we only receive the result of the transaction.</li>
            <li><strong>OpenAI</strong> — receipt OCR (image analysis), voice transcription, and the AI financial assistant. Content sent to OpenAI for these features is used to generate that specific response; it is not used by us to train any model.</li>
            <li><strong>Resend</strong> — our email delivery provider, used to send account and transactional emails.</li>
            <li><strong>Google Analytics</strong> — aggregate, anonymized usage analytics.</li>
          </ul>
          <p>We may also disclose information if required to do so by law, or to protect the rights, property or safety of AdvisoryPro, our users, or others.</p>
        </Section>

        <Section title="5. Data retention">
          <p>
            We keep your account and financial data for as long as your account is active. Uploaded
            receipt images are kept on our servers until you delete the associated transaction or close
            your account. We don't currently offer a self-service "delete my account" button — to
            close your account and have your data deleted, email{' '}
            <a href="mailto:privacy@advisorypro.co.za" className="text-emerald-500 hover:text-emerald-400">privacy@advisorypro.co.za</a>{' '}
            and we'll action it manually.
          </p>
        </Section>

        <Section title="6. Your rights">
          <p>
            Depending on where you live, you may have the right to access, correct, export or delete
            your personal data, or to object to or restrict certain processing. To exercise any of
            these rights, email{' '}
            <a href="mailto:privacy@advisorypro.co.za" className="text-emerald-500 hover:text-emerald-400">privacy@advisorypro.co.za</a>{' '}
            — we'll respond and action genuine requests as quickly as we reasonably can.
          </p>
        </Section>

        <Section title="7. Security">
          <p>
            We use industry-standard measures to protect your data, including encrypted connections
            (HTTPS) between your browser and our servers, and one-way hashing of passwords. Card
            payment data is handled entirely by our PCI-compliant payment processors and never
            touches our own servers. No method of transmission or storage is 100% secure, and we
            can't guarantee absolute security.
          </p>
        </Section>

        <Section title="8. Children">
          <p>
            AdvisoryPro is not directed at, and should not be used by, anyone under the age of 18.
            We do not knowingly collect personal information from children.
          </p>
        </Section>

        <Section title="9. Changes to this policy">
          <p>
            We may update this policy from time to time. If we make material changes, we'll update
            the effective date above and, where appropriate, notify you by email.
          </p>
        </Section>

        <Section title="10. Contact">
          <p>
            Questions about this policy or your data? Email{' '}
            <a href="mailto:privacy@advisorypro.co.za" className="text-emerald-500 hover:text-emerald-400">privacy@advisorypro.co.za</a>.
          </p>
        </Section>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
