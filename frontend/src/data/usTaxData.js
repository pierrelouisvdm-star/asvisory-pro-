// US Federal Tax Data, versioned by tax year.
// 2025 figures: Rev. Proc. 2024-40 (returns filed in 2026 for income earned in 2025).
// All 50 State Tax Rates included (state data is not year-versioned here; see US_STATE_TAX_DATA).
//
// To add a new tax year: add an entry to US_TAX_YEAR_DATA below and bump
// CURRENT_US_TAX_YEAR. No calculator needs to change — existing calculators
// either call getUSTaxYearConfig()/getUSTaxYearConfig(year) directly, or use
// the flat US_* constants further down, which always point at the current year.
//
// 2026 figures: IRS Rev. Proc. 2025-32 (irs.gov/newsroom/irs-releases-tax-
// inflation-adjustments-for-tax-year-2026-including-amendments-from-the-one-
// big-beautiful-bill), IR-2025-111 (401k/IRA limits), Rev. Proc. 2025-19
// (HSA/HDHP limits), and the SSA 2026 COLA fact sheet (ssa.gov/news/en/cola/
// factsheets/2026.html). The One Big Beautiful Bill Act (OBBBA) made the
// TCJA brackets permanent and raised the estate exemption to $15M; it also
// adds new senior/tips/overtime deductions for 2025-2028 that are NOT yet
// reflected here or in any calculator — only bracket/limit-style figures are
// centralized in this file today, not new deduction types. See the PR that
// introduced this comment for the follow-up to add those as real calculator
// inputs rather than silently baking assumptions into the brackets.
//
// 2027 figures: IRS Rev. Proc. 2026-35 (irs.gov/newsroom/irs-releases-tax-
// inflation-adjustments-for-tax-year-2027-taxpayers-continue-to-benefit-from-
// the-working-families-tax-cuts) for brackets, standard deduction, capital
// gains breakpoints, AMT, and estate/gift exclusions; Notice 2026-66 for
// 401(k)/IRA/SIMPLE contribution and phase-out limits; Rev. Proc. 2026-24 for
// HSA/HDHP limits; and the SSA 2027 COLA fact sheet (ssa.gov/news/en/cola/
// factsheets/2027.html, 3.6% COLA, $192,300 wage base) for Social Security.
// Every bracket/standard-deduction/capital-gains/AMT/estate/retirement-limit
// figure below was cross-checked against the primary IRS PDF text (Rev. Proc.
// 2026-35 and Notice 2026-66, extracted with pdftotext) rather than taken on
// a secondary source's word; the HSA and Social Security figures were
// confirmed against Rev. Proc. 2026-24's own text and at least two
// independent outlets reporting the SSA's own released numbers, since the
// SSA's own fact-sheet page blocked automated fetching. CURRENT_US_TAX_YEAR
// deliberately stays 2026 — that's the year whose return is actually being
// filed right now — so 2027 is available as a forward-looking planning year
// via getUSTaxYearConfig(2027), not a silent default switch.

export const CURRENT_US_TAX_YEAR = 2026;

export const US_TAX_YEAR_DATA = {
  2025: {
    federalBrackets: {
      single: [
        { min: 0, max: 11925, rate: 0.10 },
        { min: 11925, max: 48475, rate: 0.12 },
        { min: 48475, max: 103350, rate: 0.22 },
        { min: 103350, max: 197300, rate: 0.24 },
        { min: 197300, max: 250525, rate: 0.32 },
        { min: 250525, max: 626350, rate: 0.35 },
        { min: 626350, max: Infinity, rate: 0.37 },
      ],
      marriedJoint: [
        { min: 0, max: 23850, rate: 0.10 },
        { min: 23850, max: 96950, rate: 0.12 },
        { min: 96950, max: 206700, rate: 0.22 },
        { min: 206700, max: 394600, rate: 0.24 },
        { min: 394600, max: 501050, rate: 0.32 },
        { min: 501050, max: 751600, rate: 0.35 },
        { min: 751600, max: Infinity, rate: 0.37 },
      ],
      marriedSeparate: [
        { min: 0, max: 11925, rate: 0.10 },
        { min: 11925, max: 48475, rate: 0.12 },
        { min: 48475, max: 103350, rate: 0.22 },
        { min: 103350, max: 197300, rate: 0.24 },
        { min: 197300, max: 250525, rate: 0.32 },
        { min: 250525, max: 375800, rate: 0.35 },
        { min: 375800, max: Infinity, rate: 0.37 },
      ],
      headOfHousehold: [
        { min: 0, max: 17000, rate: 0.10 },
        { min: 17000, max: 64850, rate: 0.12 },
        { min: 64850, max: 103350, rate: 0.22 },
        { min: 103350, max: 197300, rate: 0.24 },
        { min: 197300, max: 250500, rate: 0.32 },
        { min: 250500, max: 626350, rate: 0.35 },
        { min: 626350, max: Infinity, rate: 0.37 },
      ],
    },

    standardDeductions: {
      single: 15750,
      marriedJoint: 31500,
      marriedSeparate: 15750,
      headOfHousehold: 23625,
    },

    // Long-term Capital Gains Tax Brackets (held >= 1 year)
    capitalGainsBrackets: {
      single: [
        { min: 0, max: 48350, rate: 0.00 },
        { min: 48350, max: 533400, rate: 0.15 },
        { min: 533400, max: Infinity, rate: 0.20 },
      ],
      marriedJoint: [
        { min: 0, max: 96700, rate: 0.00 },
        { min: 96700, max: 600050, rate: 0.15 },
        { min: 600050, max: Infinity, rate: 0.20 },
      ],
      marriedSeparate: [
        { min: 0, max: 48350, rate: 0.00 },
        { min: 48350, max: 300000, rate: 0.15 },
        { min: 300000, max: Infinity, rate: 0.20 },
      ],
      headOfHousehold: [
        { min: 0, max: 64750, rate: 0.00 },
        { min: 64750, max: 566700, rate: 0.15 },
        { min: 566700, max: Infinity, rate: 0.20 },
      ],
    },

    // Net Investment Income Tax (NIIT) thresholds
    niitThresholds: {
      single: 200000,
      marriedJoint: 250000,
      marriedSeparate: 125000,
      headOfHousehold: 200000,
      rate: 0.038, // 3.8%
    },

    retirementLimits: {
      traditional401k: {
        employeeLimit: 23500,
        catchUp50Plus: 7500,
        catchUp6063: 11250, // SECURE 2.0: special catch-up for ages 60-63
        totalWithEmployer: 70000,
      },
      rothIRA: {
        annualLimit: 7000,
        catchUp50Plus: 1000,
        incomePhaseOut: {
          single: { start: 150000, end: 165000 },
          marriedJoint: { start: 236000, end: 246000 },
        },
      },
      traditionalIRA: {
        annualLimit: 7000,
        catchUp50Plus: 1000,
        // Deductibility phases out when the taxpayer (or spouse) is covered
        // by a workplace retirement plan. IRS Rev. Proc. 2024-40.
        deductionPhaseOut: {
          single: { start: 79000, end: 89000 },
          marriedJointCoveredSpouse: { start: 126000, end: 146000 },
          marriedJointNonCoveredSpouse: { start: 236000, end: 246000 },
          marriedSeparate: { start: 0, end: 10000 },
        },
      },
      sepIRA: {
        maxContribution: 70000,
        percentOfCompensation: 0.25,
      },
      hsa: {
        individual: 4300,
        family: 8550,
        catchUp55Plus: 1000,
      },
      plan529: {
        giftTaxExclusion: 19000,
        fiveYearFrontLoad: 95000,
      },
    },

    socialSecurity: {
      maxTaxableEarnings: 176100,
      taxRate: 0.062, // 6.2% employee portion
      cola: 0.025, // 2.5% cost of living adjustment for 2025
      maxBenefitAtFRA: 4018, // per month (2025)
      fullRetirementAge: {
        1943: { years: 66, months: 0 },
        1954: { years: 66, months: 0 },
        1955: { years: 66, months: 2 },
        1956: { years: 66, months: 4 },
        1957: { years: 66, months: 6 },
        1958: { years: 66, months: 8 },
        1959: { years: 66, months: 10 },
        1960: { years: 67, months: 0 },
      },
      earlyReductionPerYear: 0.0667, // ~6.67% per year before FRA
      delayedCreditPerYear: 0.08, // 8% per year after FRA (up to 70)
    },

    estateTax: {
      exemptionIndividual: 13990000,
      exemptionMarried: 27980000,
      topRate: 0.40,
      giftAnnualExclusion: 19000,
    },

    amt: {
      exemption: { single: 88100, marriedJoint: 137000, marriedSeparate: 68550 },
      phaseOutStart: { single: 626350, marriedJoint: 1252700, marriedSeparate: 626350 },
      rateLow: 0.26,
      rateHigh: 0.28,
      rateBreakpoint: 232600, // 26% up to here, 28% above
    },

    // IRS Uniform Lifetime Table for RMDs (2022 SECURE 2.0 update)
    rmdUniformLifetimeTable: {
      72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1,
      80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4,
      88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9,
      96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8, 100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2,
      104: 4.9, 105: 4.6, 106: 4.3, 107: 4.1, 108: 3.9, 109: 3.7, 110: 3.5, 111: 3.4,
      112: 3.3, 113: 3.1, 114: 2.9, 115: 2.8, 116: 2.7, 117: 2.5, 118: 2.3, 119: 2.0, 120: 2.0,
    },
    rmdStartAge: 73,
  },

  2026: {
    federalBrackets: {
      single: [
        { min: 0, max: 12400, rate: 0.10 },
        { min: 12400, max: 50400, rate: 0.12 },
        { min: 50400, max: 105700, rate: 0.22 },
        { min: 105700, max: 201775, rate: 0.24 },
        { min: 201775, max: 256225, rate: 0.32 },
        { min: 256225, max: 640600, rate: 0.35 },
        { min: 640600, max: Infinity, rate: 0.37 },
      ],
      marriedJoint: [
        { min: 0, max: 24800, rate: 0.10 },
        { min: 24800, max: 100800, rate: 0.12 },
        { min: 100800, max: 211400, rate: 0.22 },
        { min: 211400, max: 403550, rate: 0.24 },
        { min: 403550, max: 512450, rate: 0.32 },
        { min: 512450, max: 768700, rate: 0.35 },
        { min: 768700, max: Infinity, rate: 0.37 },
      ],
      marriedSeparate: [
        { min: 0, max: 12400, rate: 0.10 },
        { min: 12400, max: 50400, rate: 0.12 },
        { min: 50400, max: 105700, rate: 0.22 },
        { min: 105700, max: 201775, rate: 0.24 },
        { min: 201775, max: 256225, rate: 0.32 },
        { min: 256225, max: 384350, rate: 0.35 },
        { min: 384350, max: Infinity, rate: 0.37 },
      ],
      headOfHousehold: [
        { min: 0, max: 17700, rate: 0.10 },
        { min: 17700, max: 67450, rate: 0.12 },
        { min: 67450, max: 105700, rate: 0.22 },
        { min: 105700, max: 201750, rate: 0.24 },
        { min: 201750, max: 256200, rate: 0.32 },
        { min: 256200, max: 640600, rate: 0.35 },
        { min: 640600, max: Infinity, rate: 0.37 },
      ],
    },

    standardDeductions: {
      single: 16100,
      marriedJoint: 32200,
      marriedSeparate: 16100,
      headOfHousehold: 24150,
    },

    capitalGainsBrackets: {
      single: [
        { min: 0, max: 49450, rate: 0.00 },
        { min: 49450, max: 545500, rate: 0.15 },
        { min: 545500, max: Infinity, rate: 0.20 },
      ],
      marriedJoint: [
        { min: 0, max: 98900, rate: 0.00 },
        { min: 98900, max: 613700, rate: 0.15 },
        { min: 613700, max: Infinity, rate: 0.20 },
      ],
      marriedSeparate: [
        { min: 0, max: 49450, rate: 0.00 },
        { min: 49450, max: 306850, rate: 0.15 },
        { min: 306850, max: Infinity, rate: 0.20 },
      ],
      headOfHousehold: [
        { min: 0, max: 66200, rate: 0.00 },
        { min: 66200, max: 579600, rate: 0.15 },
        { min: 579600, max: Infinity, rate: 0.20 },
      ],
    },

    // NIIT thresholds are fixed by statute (not inflation-indexed) and are
    // unchanged from 2025.
    niitThresholds: {
      single: 200000,
      marriedJoint: 250000,
      marriedSeparate: 125000,
      headOfHousehold: 200000,
      rate: 0.038,
    },

    retirementLimits: {
      traditional401k: {
        employeeLimit: 24500,
        catchUp50Plus: 8000,
        catchUp6063: 11250, // SECURE 2.0: special catch-up for ages 60-63
        totalWithEmployer: 72000,
      },
      rothIRA: {
        annualLimit: 7500,
        catchUp50Plus: 1100,
        incomePhaseOut: {
          single: { start: 153000, end: 168000 },
          marriedJoint: { start: 242000, end: 252000 },
        },
      },
      traditionalIRA: {
        annualLimit: 7500,
        catchUp50Plus: 1100,
        deductionPhaseOut: {
          single: { start: 81000, end: 91000 },
          marriedJointCoveredSpouse: { start: 129000, end: 149000 },
          marriedJointNonCoveredSpouse: { start: 242000, end: 252000 },
          marriedSeparate: { start: 0, end: 10000 },
        },
      },
      sepIRA: {
        maxContribution: 72000,
        percentOfCompensation: 0.25,
      },
      hsa: {
        individual: 4400,
        family: 8750,
        catchUp55Plus: 1000,
      },
      plan529: {
        giftTaxExclusion: 19000, // unchanged from 2025
        fiveYearFrontLoad: 95000, // unchanged from 2025
      },
    },

    socialSecurity: {
      maxTaxableEarnings: 184500,
      taxRate: 0.062,
      cola: 0.028, // 2.8% cost of living adjustment for 2026
      maxBenefitAtFRA: 4152, // per month, for someone reaching FRA in 2026
      fullRetirementAge: {
        1943: { years: 66, months: 0 },
        1954: { years: 66, months: 0 },
        1955: { years: 66, months: 2 },
        1956: { years: 66, months: 4 },
        1957: { years: 66, months: 6 },
        1958: { years: 66, months: 8 },
        1959: { years: 66, months: 10 },
        1960: { years: 67, months: 0 },
      },
      earlyReductionPerYear: 0.0667,
      delayedCreditPerYear: 0.08,
    },

    // OBBBA raised the estate/gift basic exclusion to $15M per individual
    // (from a scheduled TCJA-sunset drop to roughly $7M).
    estateTax: {
      exemptionIndividual: 15000000,
      exemptionMarried: 30000000,
      topRate: 0.40,
      giftAnnualExclusion: 19000,
    },

    // marriedSeparate exemption/phase-out are derived (half of marriedJoint,
    // same as single, respectively), matching the historical 2025 pattern —
    // not individually confirmed against Rev. Proc. 2025-32.
    amt: {
      exemption: { single: 90100, marriedJoint: 140200, marriedSeparate: 70100 },
      phaseOutStart: { single: 500000, marriedJoint: 1000000, marriedSeparate: 500000 },
      rateLow: 0.26,
      rateHigh: 0.28,
      rateBreakpoint: 244500, // 26% up to here, 28% above ($122,250 for MFS)
    },

    // IRS Uniform Lifetime Table for RMDs — unchanged from 2025.
    rmdUniformLifetimeTable: {
      72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1,
      80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4,
      88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9,
      96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8, 100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2,
      104: 4.9, 105: 4.6, 106: 4.3, 107: 4.1, 108: 3.9, 109: 3.7, 110: 3.5, 111: 3.4,
      112: 3.3, 113: 3.1, 114: 2.9, 115: 2.8, 116: 2.7, 117: 2.5, 118: 2.3, 119: 2.0, 120: 2.0,
    },
    rmdStartAge: 73,
  },

  // 2027: Rev. Proc. 2026-35 (brackets/std. deduction/cap gains/AMT/estate),
  // Notice 2026-66 (401k/IRA/SIMPLE limits), Rev. Proc. 2026-24 (HSA/HDHP),
  // SSA 2027 COLA fact sheet (Social Security). See the file header comment
  // for the full verification note. A forward-looking planning year — 2026
  // stays CURRENT_US_TAX_YEAR for actual filing.
  2027: {
    federalBrackets: {
      single: [
        { min: 0, max: 12800, rate: 0.10 },
        { min: 12800, max: 52025, rate: 0.12 },
        { min: 52025, max: 109125, rate: 0.22 },
        { min: 109125, max: 208325, rate: 0.24 },
        { min: 208325, max: 264550, rate: 0.32 },
        { min: 264550, max: 661375, rate: 0.35 },
        { min: 661375, max: Infinity, rate: 0.37 },
      ],
      marriedJoint: [
        { min: 0, max: 25600, rate: 0.10 },
        { min: 25600, max: 104050, rate: 0.12 },
        { min: 104050, max: 218250, rate: 0.22 },
        { min: 218250, max: 416650, rate: 0.24 },
        { min: 416650, max: 529100, rate: 0.32 },
        { min: 529100, max: 793650, rate: 0.35 },
        { min: 793650, max: Infinity, rate: 0.37 },
      ],
      marriedSeparate: [
        { min: 0, max: 12800, rate: 0.10 },
        { min: 12800, max: 52025, rate: 0.12 },
        { min: 52025, max: 109125, rate: 0.22 },
        { min: 109125, max: 208325, rate: 0.24 },
        { min: 208325, max: 264550, rate: 0.32 },
        { min: 264550, max: 396825, rate: 0.35 },
        { min: 396825, max: Infinity, rate: 0.37 },
      ],
      headOfHousehold: [
        { min: 0, max: 18250, rate: 0.10 },
        { min: 18250, max: 69650, rate: 0.12 },
        { min: 69650, max: 109100, rate: 0.22 },
        { min: 109100, max: 208300, rate: 0.24 },
        { min: 208300, max: 264550, rate: 0.32 },
        { min: 264550, max: 661350, rate: 0.35 },
        { min: 661350, max: Infinity, rate: 0.37 },
      ],
    },

    standardDeductions: {
      single: 16600,
      marriedJoint: 33200,
      marriedSeparate: 16600,
      headOfHousehold: 24925,
    },

    // "Maximum Zero Rate Amount" / "Maximum 15% Rate Amount" from Rev. Proc.
    // 2026-35 §3.03 — "All Other Individuals" maps to single here.
    capitalGainsBrackets: {
      single: [
        { min: 0, max: 51050, rate: 0.00 },
        { min: 51050, max: 563200, rate: 0.15 },
        { min: 563200, max: Infinity, rate: 0.20 },
      ],
      marriedJoint: [
        { min: 0, max: 102100, rate: 0.00 },
        { min: 102100, max: 633600, rate: 0.15 },
        { min: 633600, max: Infinity, rate: 0.20 },
      ],
      marriedSeparate: [
        { min: 0, max: 51050, rate: 0.00 },
        { min: 51050, max: 316800, rate: 0.15 },
        { min: 316800, max: Infinity, rate: 0.20 },
      ],
      headOfHousehold: [
        { min: 0, max: 68350, rate: 0.00 },
        { min: 68350, max: 598400, rate: 0.15 },
        { min: 598400, max: Infinity, rate: 0.20 },
      ],
    },

    // NIIT thresholds are fixed by statute (not inflation-indexed) and are
    // unchanged from 2026.
    niitThresholds: {
      single: 200000,
      marriedJoint: 250000,
      marriedSeparate: 125000,
      headOfHousehold: 200000,
      rate: 0.038,
    },

    retirementLimits: {
      traditional401k: {
        employeeLimit: 25500,
        catchUp50Plus: 8500,
        catchUp6063: 11750, // SECURE 2.0: special catch-up for ages 60-63
        totalWithEmployer: 75000,
      },
      rothIRA: {
        annualLimit: 7500, // unchanged from 2026
        catchUp50Plus: 1100, // unchanged from 2026
        incomePhaseOut: {
          single: { start: 158000, end: 173000 },
          marriedJoint: { start: 250000, end: 260000 },
        },
      },
      traditionalIRA: {
        annualLimit: 7500,
        catchUp50Plus: 1100,
        deductionPhaseOut: {
          single: { start: 83000, end: 93000 },
          marriedJointCoveredSpouse: { start: 133000, end: 153000 },
          marriedJointNonCoveredSpouse: { start: 250000, end: 260000 },
          marriedSeparate: { start: 0, end: 10000 },
        },
      },
      sepIRA: {
        maxContribution: 75000,
        percentOfCompensation: 0.25,
      },
      hsa: {
        individual: 4500,
        family: 9000,
        catchUp55Plus: 1000, // unchanged, fixed by statute
      },
      plan529: {
        giftTaxExclusion: 20000,
        fiveYearFrontLoad: 100000,
      },
    },

    socialSecurity: {
      maxTaxableEarnings: 192300,
      taxRate: 0.062,
      cola: 0.036, // 3.6% cost of living adjustment for 2027
      maxBenefitAtFRA: 4188, // per month, for someone reaching FRA in 2027
      fullRetirementAge: {
        1943: { years: 66, months: 0 },
        1954: { years: 66, months: 0 },
        1955: { years: 66, months: 2 },
        1956: { years: 66, months: 4 },
        1957: { years: 66, months: 6 },
        1958: { years: 66, months: 8 },
        1959: { years: 66, months: 10 },
        1960: { years: 67, months: 0 },
      },
      earlyReductionPerYear: 0.0667,
      delayedCreditPerYear: 0.08,
    },

    // Basic exclusion amount for decedents dying in 2027, Rev. Proc. 2026-35
    // §3.44. marriedSeparate exemption/phase-out below are derived (half of
    // marriedJoint, same as single, respectively), matching the historical
    // pattern — not individually itemized by the revenue procedure.
    estateTax: {
      exemptionIndividual: 15480000,
      exemptionMarried: 30960000,
      topRate: 0.40,
      giftAnnualExclusion: 20000,
    },
    amt: {
      exemption: { single: 93000, marriedJoint: 144700, marriedSeparate: 72350 },
      phaseOutStart: { single: 515950, marriedJoint: 1031900, marriedSeparate: 515950 },
      rateLow: 0.26,
      rateHigh: 0.28,
      rateBreakpoint: 252500, // 26% up to here, 28% above ($126,250 for MFS)
    },

    // IRS Uniform Lifetime Table for RMDs — unchanged from 2026.
    rmdUniformLifetimeTable: {
      72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1,
      80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0, 86: 15.2, 87: 14.4,
      88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9,
      96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8, 100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2,
      104: 4.9, 105: 4.6, 106: 4.3, 107: 4.1, 108: 3.9, 109: 3.7, 110: 3.5, 111: 3.4,
      112: 3.3, 113: 3.1, 114: 2.9, 115: 2.8, 116: 2.7, 117: 2.5, 118: 2.3, 119: 2.0, 120: 2.0,
    },
    rmdStartAge: 73,
  },
};

// Returns the full config bundle for a tax year, falling back to the current
// year if the requested year isn't configured yet.
export const getUSTaxYearConfig = (year = CURRENT_US_TAX_YEAR) => {
  return US_TAX_YEAR_DATA[year] || US_TAX_YEAR_DATA[CURRENT_US_TAX_YEAR];
};

// --- Flat exports for the current tax year -----------------------------
// Kept for existing calculators that import these directly. They always
// resolve against CURRENT_US_TAX_YEAR, so bumping that constant (once a new
// year is added to US_TAX_YEAR_DATA above) updates every consumer at once.

export const US_FEDERAL_TAX_BRACKETS_2024 = getUSTaxYearConfig().federalBrackets;
export const US_STANDARD_DEDUCTIONS_2024 = getUSTaxYearConfig().standardDeductions;
export const US_CAPITAL_GAINS_BRACKETS_2024 = getUSTaxYearConfig().capitalGainsBrackets;
export const US_NIIT_THRESHOLDS = getUSTaxYearConfig().niitThresholds;
export const US_RETIREMENT_LIMITS_2024 = getUSTaxYearConfig().retirementLimits;
export const US_SOCIAL_SECURITY_2024 = getUSTaxYearConfig().socialSecurity;
export const US_ESTATE_TAX_2024 = getUSTaxYearConfig().estateTax;
export const US_RMD_UNIFORM_LIFETIME_TABLE = getUSTaxYearConfig().rmdUniformLifetimeTable;
export const US_RMD_START_AGE = getUSTaxYearConfig().rmdStartAge;
export const US_AMT_2024 = getUSTaxYearConfig().amt;

// All 50 State Tax Data
export const US_STATE_TAX_DATA = {
  // No State Income Tax (9 states)
  AK: { name: 'Alaska', abbr: 'AK', hasStateTax: false, type: 'none', brackets: [] },
  FL: { name: 'Florida', abbr: 'FL', hasStateTax: false, type: 'none', brackets: [] },
  NV: { name: 'Nevada', abbr: 'NV', hasStateTax: false, type: 'none', brackets: [] },
  NH: { name: 'New Hampshire', abbr: 'NH', hasStateTax: false, type: 'none', brackets: [], note: 'Only taxes interest/dividends' },
  SD: { name: 'South Dakota', abbr: 'SD', hasStateTax: false, type: 'none', brackets: [] },
  TN: { name: 'Tennessee', abbr: 'TN', hasStateTax: false, type: 'none', brackets: [], note: 'Only taxes interest/dividends' },
  TX: { name: 'Texas', abbr: 'TX', hasStateTax: false, type: 'none', brackets: [] },
  WA: { name: 'Washington', abbr: 'WA', hasStateTax: false, type: 'none', brackets: [] },
  WY: { name: 'Wyoming', abbr: 'WY', hasStateTax: false, type: 'none', brackets: [] },
  
  // Flat Tax States
  AZ: { name: 'Arizona', abbr: 'AZ', hasStateTax: true, type: 'flat', rate: 0.025, brackets: [] },
  CO: { name: 'Colorado', abbr: 'CO', hasStateTax: true, type: 'flat', rate: 0.044, brackets: [] },
  GA: { name: 'Georgia', abbr: 'GA', hasStateTax: true, type: 'flat', rate: 0.0549, brackets: [] },
  IL: { name: 'Illinois', abbr: 'IL', hasStateTax: true, type: 'flat', rate: 0.0495, brackets: [] },
  IN: { name: 'Indiana', abbr: 'IN', hasStateTax: true, type: 'flat', rate: 0.0305, brackets: [] },
  KY: { name: 'Kentucky', abbr: 'KY', hasStateTax: true, type: 'flat', rate: 0.04, brackets: [] },
  MA: { name: 'Massachusetts', abbr: 'MA', hasStateTax: true, type: 'flat', rate: 0.05, brackets: [] },
  MI: { name: 'Michigan', abbr: 'MI', hasStateTax: true, type: 'flat', rate: 0.0425, brackets: [] },
  NC: { name: 'North Carolina', abbr: 'NC', hasStateTax: true, type: 'flat', rate: 0.0475, brackets: [] },
  ND: { name: 'North Dakota', abbr: 'ND', hasStateTax: true, type: 'flat', rate: 0.025, brackets: [] },
  PA: { name: 'Pennsylvania', abbr: 'PA', hasStateTax: true, type: 'flat', rate: 0.0307, brackets: [] },
  UT: { name: 'Utah', abbr: 'UT', hasStateTax: true, type: 'flat', rate: 0.0465, brackets: [] },
  
  // Progressive Tax States
  AL: {
    name: 'Alabama', abbr: 'AL', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 500, rate: 0.02 },
      { min: 500, max: 3000, rate: 0.04 },
      { min: 3000, max: Infinity, rate: 0.05 },
    ],
  },
  AR: {
    name: 'Arkansas', abbr: 'AR', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 4300, rate: 0.02 },
      { min: 4300, max: 8500, rate: 0.04 },
      { min: 8500, max: Infinity, rate: 0.044 },
    ],
  },
  CA: {
    name: 'California', abbr: 'CA', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 10412, rate: 0.01 },
      { min: 10412, max: 24684, rate: 0.02 },
      { min: 24684, max: 38959, rate: 0.04 },
      { min: 38959, max: 54081, rate: 0.06 },
      { min: 54081, max: 68350, rate: 0.08 },
      { min: 68350, max: 349137, rate: 0.093 },
      { min: 349137, max: 418961, rate: 0.103 },
      { min: 418961, max: 698271, rate: 0.113 },
      { min: 698271, max: 1000000, rate: 0.123 },
      { min: 1000000, max: Infinity, rate: 0.133 },
    ],
    note: 'Additional 1% mental health tax over $1M',
  },
  CT: {
    name: 'Connecticut', abbr: 'CT', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 10000, rate: 0.03 },
      { min: 10000, max: 50000, rate: 0.05 },
      { min: 50000, max: 100000, rate: 0.055 },
      { min: 100000, max: 200000, rate: 0.06 },
      { min: 200000, max: 250000, rate: 0.065 },
      { min: 250000, max: 500000, rate: 0.069 },
      { min: 500000, max: Infinity, rate: 0.0699 },
    ],
  },
  DE: {
    name: 'Delaware', abbr: 'DE', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 2000, rate: 0.022 },
      { min: 2000, max: 5000, rate: 0.039 },
      { min: 5000, max: 10000, rate: 0.048 },
      { min: 10000, max: 20000, rate: 0.052 },
      { min: 20000, max: 25000, rate: 0.0555 },
      { min: 25000, max: 60000, rate: 0.066 },
      { min: 60000, max: Infinity, rate: 0.066 },
    ],
  },
  HI: {
    name: 'Hawaii', abbr: 'HI', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 2400, rate: 0.014 },
      { min: 2400, max: 4800, rate: 0.032 },
      { min: 4800, max: 9600, rate: 0.055 },
      { min: 9600, max: 14400, rate: 0.064 },
      { min: 14400, max: 19200, rate: 0.068 },
      { min: 19200, max: 24000, rate: 0.072 },
      { min: 24000, max: 36000, rate: 0.076 },
      { min: 36000, max: 48000, rate: 0.079 },
      { min: 48000, max: 150000, rate: 0.0825 },
      { min: 150000, max: 175000, rate: 0.09 },
      { min: 175000, max: 200000, rate: 0.10 },
      { min: 200000, max: Infinity, rate: 0.11 },
    ],
  },
  ID: {
    name: 'Idaho', abbr: 'ID', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 1662, rate: 0.01 },
      { min: 1662, max: 4489, rate: 0.058 },
      { min: 4489, max: Infinity, rate: 0.058 },
    ],
  },
  IA: {
    name: 'Iowa', abbr: 'IA', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 6210, rate: 0.044 },
      { min: 6210, max: 31050, rate: 0.0482 },
      { min: 31050, max: 62100, rate: 0.057 },
      { min: 62100, max: Infinity, rate: 0.057 },
    ],
  },
  KS: {
    name: 'Kansas', abbr: 'KS', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 15000, rate: 0.031 },
      { min: 15000, max: 30000, rate: 0.0525 },
      { min: 30000, max: Infinity, rate: 0.057 },
    ],
  },
  LA: {
    name: 'Louisiana', abbr: 'LA', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 12500, rate: 0.0185 },
      { min: 12500, max: 50000, rate: 0.035 },
      { min: 50000, max: Infinity, rate: 0.0425 },
    ],
  },
  ME: {
    name: 'Maine', abbr: 'ME', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 24500, rate: 0.058 },
      { min: 24500, max: 58050, rate: 0.0675 },
      { min: 58050, max: Infinity, rate: 0.0715 },
    ],
  },
  MD: {
    name: 'Maryland', abbr: 'MD', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 1000, rate: 0.02 },
      { min: 1000, max: 2000, rate: 0.03 },
      { min: 2000, max: 3000, rate: 0.04 },
      { min: 3000, max: 100000, rate: 0.0475 },
      { min: 100000, max: 125000, rate: 0.05 },
      { min: 125000, max: 150000, rate: 0.0525 },
      { min: 150000, max: 250000, rate: 0.055 },
      { min: 250000, max: Infinity, rate: 0.0575 },
    ],
  },
  MN: {
    name: 'Minnesota', abbr: 'MN', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 30070, rate: 0.0535 },
      { min: 30070, max: 98760, rate: 0.068 },
      { min: 98760, max: 183340, rate: 0.0785 },
      { min: 183340, max: Infinity, rate: 0.0985 },
    ],
  },
  MS: {
    name: 'Mississippi', abbr: 'MS', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 10000, rate: 0.047 },
      { min: 10000, max: Infinity, rate: 0.05 },
    ],
  },
  MO: {
    name: 'Missouri', abbr: 'MO', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 1207, rate: 0.02 },
      { min: 1207, max: 2414, rate: 0.025 },
      { min: 2414, max: 3621, rate: 0.03 },
      { min: 3621, max: 4828, rate: 0.035 },
      { min: 4828, max: 6035, rate: 0.04 },
      { min: 6035, max: 7242, rate: 0.045 },
      { min: 7242, max: 8449, rate: 0.05 },
      { min: 8449, max: Infinity, rate: 0.048 },
    ],
  },
  MT: {
    name: 'Montana', abbr: 'MT', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 3600, rate: 0.01 },
      { min: 3600, max: 6300, rate: 0.02 },
      { min: 6300, max: 9700, rate: 0.03 },
      { min: 9700, max: 13000, rate: 0.04 },
      { min: 13000, max: 16800, rate: 0.05 },
      { min: 16800, max: 20500, rate: 0.059 },
      { min: 20500, max: Infinity, rate: 0.059 },
    ],
  },
  NE: {
    name: 'Nebraska', abbr: 'NE', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 3700, rate: 0.0246 },
      { min: 3700, max: 22170, rate: 0.0351 },
      { min: 22170, max: 35730, rate: 0.0501 },
      { min: 35730, max: Infinity, rate: 0.0584 },
    ],
  },
  NJ: {
    name: 'New Jersey', abbr: 'NJ', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 20000, rate: 0.014 },
      { min: 20000, max: 35000, rate: 0.0175 },
      { min: 35000, max: 40000, rate: 0.035 },
      { min: 40000, max: 75000, rate: 0.05525 },
      { min: 75000, max: 500000, rate: 0.0637 },
      { min: 500000, max: 1000000, rate: 0.0897 },
      { min: 1000000, max: Infinity, rate: 0.1075 },
    ],
  },
  NM: {
    name: 'New Mexico', abbr: 'NM', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 5500, rate: 0.017 },
      { min: 5500, max: 11000, rate: 0.032 },
      { min: 11000, max: 16000, rate: 0.047 },
      { min: 16000, max: 210000, rate: 0.049 },
      { min: 210000, max: Infinity, rate: 0.059 },
    ],
  },
  NY: {
    name: 'New York', abbr: 'NY', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 8500, rate: 0.04 },
      { min: 8500, max: 11700, rate: 0.045 },
      { min: 11700, max: 13900, rate: 0.0525 },
      { min: 13900, max: 80650, rate: 0.0585 },
      { min: 80650, max: 215400, rate: 0.0625 },
      { min: 215400, max: 1077550, rate: 0.0685 },
      { min: 1077550, max: 5000000, rate: 0.0965 },
      { min: 5000000, max: 25000000, rate: 0.103 },
      { min: 25000000, max: Infinity, rate: 0.109 },
    ],
    note: 'NYC residents pay additional city tax',
  },
  OH: {
    name: 'Ohio', abbr: 'OH', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 26050, rate: 0 },
      { min: 26050, max: 100000, rate: 0.028 },
      { min: 100000, max: Infinity, rate: 0.035 },
    ],
  },
  OK: {
    name: 'Oklahoma', abbr: 'OK', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 1000, rate: 0.0025 },
      { min: 1000, max: 2500, rate: 0.0075 },
      { min: 2500, max: 3750, rate: 0.0175 },
      { min: 3750, max: 4900, rate: 0.0275 },
      { min: 4900, max: 7200, rate: 0.0375 },
      { min: 7200, max: Infinity, rate: 0.0475 },
    ],
  },
  OR: {
    name: 'Oregon', abbr: 'OR', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 4050, rate: 0.0475 },
      { min: 4050, max: 10200, rate: 0.0675 },
      { min: 10200, max: 125000, rate: 0.0875 },
      { min: 125000, max: Infinity, rate: 0.099 },
    ],
  },
  RI: {
    name: 'Rhode Island', abbr: 'RI', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 73450, rate: 0.0375 },
      { min: 73450, max: 166950, rate: 0.0475 },
      { min: 166950, max: Infinity, rate: 0.0599 },
    ],
  },
  SC: {
    name: 'South Carolina', abbr: 'SC', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 3200, rate: 0 },
      { min: 3200, max: 16040, rate: 0.03 },
      { min: 16040, max: Infinity, rate: 0.064 },
    ],
  },
  VT: {
    name: 'Vermont', abbr: 'VT', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 45400, rate: 0.0335 },
      { min: 45400, max: 110050, rate: 0.066 },
      { min: 110050, max: 229500, rate: 0.076 },
      { min: 229500, max: Infinity, rate: 0.0875 },
    ],
  },
  VA: {
    name: 'Virginia', abbr: 'VA', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 3000, rate: 0.02 },
      { min: 3000, max: 5000, rate: 0.03 },
      { min: 5000, max: 17000, rate: 0.05 },
      { min: 17000, max: Infinity, rate: 0.0575 },
    ],
  },
  WV: {
    name: 'West Virginia', abbr: 'WV', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 10000, rate: 0.0236 },
      { min: 10000, max: 25000, rate: 0.0315 },
      { min: 25000, max: 40000, rate: 0.0354 },
      { min: 40000, max: 60000, rate: 0.0472 },
      { min: 60000, max: Infinity, rate: 0.0512 },
    ],
  },
  WI: {
    name: 'Wisconsin', abbr: 'WI', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 14320, rate: 0.0354 },
      { min: 14320, max: 28640, rate: 0.0465 },
      { min: 28640, max: 315310, rate: 0.053 },
      { min: 315310, max: Infinity, rate: 0.0765 },
    ],
  },
  DC: {
    name: 'District of Columbia', abbr: 'DC', hasStateTax: true, type: 'progressive',
    brackets: [
      { min: 0, max: 10000, rate: 0.04 },
      { min: 10000, max: 40000, rate: 0.06 },
      { min: 40000, max: 60000, rate: 0.065 },
      { min: 60000, max: 250000, rate: 0.085 },
      { min: 250000, max: 500000, rate: 0.0925 },
      { min: 500000, max: 1000000, rate: 0.0975 },
      { min: 1000000, max: Infinity, rate: 0.1075 },
    ],
  },
};

// Helper function to get state list sorted by name
export const getStateList = () => {
  return Object.values(US_STATE_TAX_DATA)
    .sort((a, b) => a.name.localeCompare(b.name));
};

// Helper function to calculate federal tax
export const calculateFederalTax = (income, filingStatus, useStandardDeduction = true) => {
  const brackets = US_FEDERAL_TAX_BRACKETS_2024[filingStatus];
  const standardDeduction = useStandardDeduction ? US_STANDARD_DEDUCTIONS_2024[filingStatus] : 0;
  const taxableIncome = Math.max(0, income - standardDeduction);
  
  let tax = 0;
  let remainingIncome = taxableIncome;
  
  for (const bracket of brackets) {
    if (remainingIncome <= 0) break;
    
    const taxableInBracket = Math.min(remainingIncome, bracket.max - bracket.min);
    tax += taxableInBracket * bracket.rate;
    remainingIncome -= taxableInBracket;
  }
  
  return {
    grossIncome: income,
    standardDeduction,
    taxableIncome,
    federalTax: tax,
    effectiveRate: income > 0 ? (tax / income) * 100 : 0,
    marginalRate: getMarginalRate(taxableIncome, brackets) * 100,
  };
};

// Helper to get marginal rate
export const getMarginalRate = (taxableIncome, brackets) => {
  for (const bracket of brackets) {
    if (taxableIncome <= bracket.max) {
      return bracket.rate;
    }
  }
  return brackets[brackets.length - 1].rate;
};

// Helper function to calculate state tax
export const calculateStateTax = (income, stateCode, filingStatus = 'single') => {
  const state = US_STATE_TAX_DATA[stateCode];
  
  if (!state || !state.hasStateTax) {
    return { stateTax: 0, effectiveRate: 0 };
  }
  
  let tax = 0;
  
  if (state.type === 'flat') {
    tax = income * state.rate;
  } else if (state.type === 'progressive') {
    let remainingIncome = income;
    
    for (const bracket of state.brackets) {
      if (remainingIncome <= 0) break;
      
      const taxableInBracket = Math.min(remainingIncome, bracket.max - bracket.min);
      tax += taxableInBracket * bracket.rate;
      remainingIncome -= taxableInBracket;
    }
  }
  
  return {
    stateName: state.name,
    stateTax: tax,
    effectiveRate: income > 0 ? (tax / income) * 100 : 0,
  };
};
