import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, ExternalLink, ArrowLeft } from 'lucide-react';
import { useJurisdiction } from '@/context/JurisdictionContext';
import { Disclaimer } from '@/components/calculators/Disclaimer';
import SEOHead from '@/components/SEOHead';

// Every US figure cited here was cross-checked directly against the primary
// IRS PDF text (not just a secondary summary) when the 2026 and 2027 tax
// years were added to frontend/src/data/usTaxData.js — see that file's own
// header comment for the full verification note.
const US_SOURCES = [
  {
    topic: 'Federal tax brackets, standard deduction, capital gains brackets, AMT, estate & gift exclusions (2026)',
    citation: 'IRS Rev. Proc. 2025-32',
    url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-big-beautiful-bill',
  },
  {
    topic: 'Federal tax brackets, standard deduction, capital gains brackets, AMT, estate & gift exclusions (2027)',
    citation: 'IRS Rev. Proc. 2026-35',
    url: 'https://www.irs.gov/newsroom/irs-releases-tax-inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-the-working-families-tax-cuts',
  },
  {
    topic: '401(k), IRA, SIMPLE and Roth contribution & phase-out limits (2026)',
    citation: 'IRS IR-2025-111',
    url: 'https://www.irs.gov/newsroom/401k-limit-increases-to-24500-for-2026-ira-limit-increases-to-7500',
  },
  {
    topic: '401(k), IRA, SIMPLE and Roth contribution & phase-out limits (2027)',
    citation: 'IRS Notice 2026-66',
    url: 'https://www.irs.gov/pub/irs-drop/n-26-66.pdf',
  },
  {
    topic: 'HSA and HDHP contribution limits (2026)',
    citation: 'IRS Rev. Proc. 2025-19',
    url: 'https://www.irs.gov/pub/irs-drop/rp-25-19.pdf',
  },
  {
    topic: 'HSA and HDHP contribution limits (2027)',
    citation: 'IRS Rev. Proc. 2026-24',
    url: 'https://www.irs.gov/pub/irs-drop/rp-26-24.pdf',
  },
  {
    topic: 'Social Security wage base, COLA and maximum benefit (2026)',
    citation: 'SSA 2026 COLA Fact Sheet',
    url: 'https://www.ssa.gov/news/en/cola/factsheets/2026.html',
  },
  {
    topic: 'Social Security wage base, COLA and maximum benefit (2027)',
    citation: 'SSA 2027 COLA Fact Sheet',
    url: 'https://www.ssa.gov/news/en/cola/factsheets/2027.html',
  },
  {
    topic: 'State income tax rates, all 50 states + DC',
    citation: 'Each state\u2019s own revenue department, current published rates',
    url: null,
  },
];

const MethodologyPage = () => {
  const { isUS } = useJurisdiction();

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <SEOHead
        title="How we calculate your taxes, sources & methodology"
        description="Every tax bracket, deduction and contribution limit in AdvisoryPro is sourced from a specific, cited IRS revenue procedure or government publication, not an internal estimate."
        path="/methodology"
      />
      <div className="max-w-3xl mx-auto space-y-6">
        <Link to="/welcome" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 rounded-xl">
            <BookOpen className="h-7 w-7 text-emerald-500" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Data sources &amp; methodology</h1>
        </div>

        <p className="text-muted-foreground leading-relaxed">
          We're not a certified financial planning body and we don't claim to be one —
          AdvisoryPro is financial software, not a licensed advisory firm, and nothing here
          is an accreditation. What we can show you is exactly where every number in our tax
          calculators comes from, so you can verify it yourself instead of taking our word for it.
        </p>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">United States figures</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Federal bracket thresholds, the standard deduction, capital gains breakpoints,
              AMT exemptions, estate/gift exclusions, retirement account limits, HSA limits and
              Social Security figures are all taken directly from the IRS's or SSA's own
              published documents for the relevant tax year — not estimated or projected by us.
              We keep 2026 (the year whose return is actually being filed right now) as the
              default, and add a tax year ahead (2027) once its own figures have been published
              and verified, so you can plan forward without it ever being the default used for
              an actual filing.
            </p>
            <ul className="space-y-3">
              {US_SOURCES.map((source, i) => (
                <li key={i} className="text-sm border-b border-border last:border-0 pb-3 last:pb-0">
                  <p className="text-foreground">{source.topic}</p>
                  {source.url ? (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-500 hover:text-emerald-400 transition-colors"
                    >
                      {source.citation}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="text-muted-foreground">{source.citation}</span>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">South Africa figures</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Income tax brackets, rebates, medical aid tax credits, retirement annuity
              deduction limits and TFSA/CGT figures are based on SARS's published tax tables
              for the stated tax year (the 2026/2027 tax year runs from 1 March 2026). As with
              the US figures, these are published government rates, not our own estimates —
              if you spot one that looks out of date, we'd genuinely like to know so we can
              check and fix it.
            </p>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-lg">What this doesn't mean</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Sourcing our figures from the IRS and SARS means our calculators use the same
              numbers a tax professional would start from — it doesn't mean the output is
              personalized tax advice, and it isn't a substitute for a real CPA, tax attorney
              or {isUS ? 'tax practitioner' : 'registered tax practitioner'} who knows your
              full situation. See the disclaimer below for the full picture.
            </p>
          </CardContent>
        </Card>

        <Disclaimer />
      </div>
    </div>
  );
};

export default MethodologyPage;
