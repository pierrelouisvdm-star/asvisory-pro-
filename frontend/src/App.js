import React, { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LandingPage } from "@/pages/LandingPage";
import { ClientsPage } from "@/pages/ClientsPage";
import { ClientProfilePage } from "@/pages/ClientProfilePage";
import { PortfolioTrackerPage } from "@/pages/PortfolioTrackerPage";
import { Dashboard } from "@/pages/Dashboard";
import { FutureValueCalculator } from "@/pages/FutureValueCalculator";
import { CompoundInterestCalculator } from "@/pages/CompoundInterestCalculator";
import { BondCalculator } from "@/pages/BondCalculator";
import { CarFinanceCalculator } from "@/pages/CarFinanceCalculator";
import { LifeInsuranceCalculator } from "@/pages/LifeInsuranceCalculator";
import { IncomeDisabilityCalculator } from "@/pages/IncomeDisabilityCalculator";
import { RetirementCalculator } from "@/pages/RetirementCalculator";
import { TaxCalculator } from "@/pages/TaxCalculator";
import { EstatePlanningCalculator } from "@/pages/EstatePlanningCalculator";
import { EmergencyFundCalculator } from "@/pages/EmergencyFundCalculator";
import { DebtPayoffCalculator } from "@/pages/DebtPayoffCalculator";
import { EducationSavingsCalculator } from "@/pages/EducationSavingsCalculator";
import { BudgetPlanner } from "@/pages/BudgetPlanner";
import { NetWorthTracker } from "@/pages/NetWorthTracker";
import { RiskProfileQuiz } from "@/pages/RiskProfileQuiz";
import { AuthPage } from "@/pages/AuthPage";
import { CashFlowProjector } from "@/pages/CashFlowProjector";
import { MonteCarloSimulator } from "@/pages/MonteCarloSimulator";
import { LoanComparisonTool } from "@/pages/LoanComparisonTool";
import { PricingPage } from "@/pages/PricingPage";
import { PaymentSuccessPage } from "@/pages/PaymentSuccessPage";
import { SubscriptionSuccessPage } from "@/pages/SubscriptionSuccessPage";
import { AnalyticsDashboard } from "@/pages/AnalyticsDashboard";
import { LivingAnnuityCalculator } from "@/pages/LivingAnnuityCalculator";
import { RetirementTaxCalculator } from "@/pages/RetirementTaxCalculator";
import TaxDirectiveSimulator from "@/pages/TaxDirectiveSimulator";
import FinancialLiteracyQuiz from "@/pages/FinancialLiteracyQuiz";
import SecurityPage from "@/pages/SecurityPage";
import CommunityPage from "@/pages/CommunityPage";
import AccountPage from "@/pages/AccountPage";
import TaxPlanningHub from "@/pages/TaxPlanningHub";
import FeeComparisonCalculator from "@/pages/FeeComparisonCalculator";
import FundExplorer from "@/pages/FundExplorer";
import TFSACalculator from "@/pages/TFSACalculator";
import IncomeExpenseTracker from "@/pages/IncomeExpenseTracker";
import TaxCalculatorUS from "@/pages/calculators/TaxCalculatorUS";
import Calculator401k from "@/pages/calculators/Calculator401k";
import RothIRACalculator from "@/pages/calculators/RothIRACalculator";
import SocialSecurityCalculator from "@/pages/calculators/SocialSecurityCalculator";
import HSACalculator from "@/pages/calculators/HSACalculator";
import Calculator529 from "@/pages/calculators/Calculator529";
import FIRECalculator from "@/pages/calculators/FIRECalculator";
import StudentLoanCalculator from "@/pages/calculators/StudentLoanCalculator";
import SelfEmployedTaxCalculator from "@/pages/calculators/SelfEmployedTaxCalculator";
import CapitalGainsTaxCalculator from "@/pages/calculators/CapitalGainsTaxCalculator";
import RMDCalculator from "@/pages/calculators/RMDCalculator";
import RothConversionCalculator from "@/pages/calculators/RothConversionCalculator";
import PaycheckCalculator from "@/pages/calculators/PaycheckCalculator";
import MedicareIRMAA from "@/pages/calculators/MedicareIRMAA";
import W4Optimizer from "@/pages/calculators/W4Optimizer";
import HomeAffordabilityCalculator from "@/pages/calculators/HomeAffordabilityCalculator";
import RentVsBuyCalculator from "@/pages/calculators/RentVsBuyCalculator";
import RSUCalculator from "@/pages/calculators/RSUCalculator";
import ACASubsidyCalculator from "@/pages/calculators/ACASubsidyCalculator";
import MegaBackdoorRothCalculator from "@/pages/calculators/MegaBackdoorRothCalculator";
import FreelancerRateCalculator from "@/pages/calculators/FreelancerRateCalculator";
import DCAvsLumpSumCalculator from "@/pages/calculators/DCAvsLumpSumCalculator";
import AMTCalculator from "@/pages/calculators/AMTCalculator";
import FinancialIndependenceScore from "@/pages/calculators/FinancialIndependenceScore";
import USTaxCalendar from "@/pages/calculators/USTaxCalendar";
import SavingsComparisonCalculator from "@/pages/calculators/SavingsComparisonCalculator";
import TaxSavingsFinder from "@/pages/calculators/TaxSavingsFinder";
import TaxComparison2025 from "@/pages/calculators/TaxComparison2025";
import PublicToolsPage from "@/pages/PublicToolsPage";
import MethodologyPage from "@/pages/MethodologyPage";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import RefundPolicy from "@/pages/RefundPolicy";
import NotFoundPage from "@/pages/NotFoundPage";
import { RequestPasswordResetPage } from "@/pages/RequestPasswordResetPage";
import { ResetPasswordPage } from "@/pages/ResetPasswordPage";
import { Toaster } from "@/components/ui/sonner";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { SubscriptionProvider } from "@/context/SubscriptionContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { JurisdictionProvider, useJurisdiction } from "@/context/JurisdictionContext";
import { CalculatorGate } from "@/components/FeatureGate";
import { ProtectedRoute, AdminRoute, JurisdictionRoute } from "@/components/ProtectedRoute";
import { AIAdvisorButton } from "@/components/AIAdvisorChat";
import { InstallPrompt } from "@/components/InstallPrompt";
import { JurisdictionGate } from "@/components/JurisdictionGate";
import { HelmetProvider } from "react-helmet-async";

// Wrap a calculator with feature gate
const GatedCalculator = ({ path, children }) => (
  <CalculatorGate path={path}>{children}</CalculatorGate>
);

// Show landing page for non-authenticated users, dashboard for authenticated
const AuthenticatedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-slate-500">Loading...</div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <LandingPage />;
  }
  
  return children;
};

// Forces the jurisdiction toggle to US on arrival (and persists it, same as
// the manual toggle does) rather than showing whatever jurisdiction a
// previous visit left in localStorage — used both by the dedicated /us,
// /usa landing links and by the free, unauthenticated calculators below.
// Those calculators' own content is hardcoded for US tax law regardless of
// jurisdiction state, but the shared Header/nav around them reads isUS to
// decide what to show (SA-only nav items, currency, etc.) — without this,
// a visitor landing cold via a Google search (no stored preference, so the
// default is 'ZA') would see South-Africa-flavored chrome around a US-only
// calculator.
const ForceUSJurisdiction = ({ children }) => {
  const { jurisdiction, switchJurisdiction, jurisdictionChosen, markJurisdictionChosen } = useJurisdiction();

  useEffect(() => {
    if (jurisdiction !== 'US') {
      switchJurisdiction('US');
    }
    // Also mark the jurisdiction gate as already-answered — a visitor who
    // arrived via one of these direct links shouldn't still get asked
    // "Where are you based?" on top of the page we just forced to US for
    // them.
    if (!jurisdictionChosen) {
      markJurisdictionChosen();
    }
  }, [jurisdiction, switchJurisdiction, jurisdictionChosen, markJurisdictionChosen]);

  return children;
};

// Direct link that opens the US version of the landing page automatically,
// then renders the same LandingPage, which already branches its whole
// copy/pricing/screenshots on isUS.
const USLandingPage = () => (
  <ForceUSJurisdiction>
    <LandingPage />
  </ForceUSJurisdiction>
);

// Layout wrapper to conditionally show header/footer
const AppLayout = ({ children }) => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const isPublicPage = ['/', '/auth', '/pricing'].includes(location.pathname) || location.pathname.startsWith('/subscription');
  const isPasswordResetPage = location.pathname === '/request-password-reset' || location.pathname === '/reset-password';
  // /us and /usa are dedicated marketing entry points (LandingPage already
  // renders its own full nav/footer) — the shared dashboard Header/Footer
  // would just duplicate that chrome on top of it.
  const isDedicatedLandingPage = location.pathname === '/us' || location.pathname === '/usa';
  const hideLayout = location.pathname === '/auth' || isPasswordResetPage || isDedicatedLandingPage || (location.pathname === '/' && !isAuthenticated);
  // Legal/policy pages apply the same regardless of jurisdiction — don't
  // force a "Where are you based?" choice before someone (e.g. a payment
  // processor reviewer) can read them.
  const isLegalPage = ['/privacy', '/terms', '/refund-policy'].includes(location.pathname);

  return (
    <>
      {!isLegalPage && <JurisdictionGate />}
      {!hideLayout && <Header />}
      <main className="flex-1">
        {children}
      </main>
      {!hideLayout && <Footer />}
      {isAuthenticated && <AIAdvisorButton />}
      <InstallPrompt />
    </>
  );
};

function App() {
  return (
    <HelmetProvider>
    <ThemeProvider>
      <AuthProvider>
        <JurisdictionProvider>
          <CurrencyProvider>
            <SubscriptionProvider>
              <div className="min-h-screen flex flex-col bg-background">
                <BrowserRouter>
                  <AppLayout>
                    <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<AuthenticatedRoute><Dashboard /></AuthenticatedRoute>} />
                    <Route path="/auth" element={<AuthPage />} />
                    <Route path="/request-password-reset" element={<RequestPasswordResetPage />} />
                    <Route path="/reset-password" element={<ResetPasswordPage />} />
                    <Route path="/welcome" element={<LandingPage />} />
                    {/* Direct link for US marketing/ads — always opens the US
                        version of the landing page, regardless of whatever
                        jurisdiction a previous visit left saved. */}
                    <Route path="/us" element={<USLandingPage />} />
                    <Route path="/usa" element={<USLandingPage />} />
                  
                    {/* Pricing - accessible to all but shows different content */}
                  <Route path="/pricing" element={<PricingPage />} />
                  <Route path="/payment/success" element={<PaymentSuccessPage />} />
                  <Route path="/subscription/success" element={<SubscriptionSuccessPage />} />
                  
                  {/* Protected Routes - require authentication */}
                  
                  {/* Advanced Tools - require auth */}
                  <Route path="/cash-flow" element={<ProtectedRoute><CashFlowProjector /></ProtectedRoute>} />
                  <Route path="/monte-carlo" element={<ProtectedRoute><MonteCarloSimulator /></ProtectedRoute>} />
                  <Route path="/loan-comparison" element={<ProtectedRoute><LoanComparisonTool /></ProtectedRoute>} />
                  
                  {/* FREE Calculators (require auth but available to all tiers) */}
                  <Route path="/future-value" element={<ProtectedRoute><FutureValueCalculator /></ProtectedRoute>} />
                  <Route path="/compound-interest" element={<ProtectedRoute><CompoundInterestCalculator /></ProtectedRoute>} />
                  <Route path="/bond" element={<ProtectedRoute><JurisdictionRoute require="SA"><BondCalculator /></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/car-finance" element={<ProtectedRoute><JurisdictionRoute require="SA"><CarFinanceCalculator /></JurisdictionRoute></ProtectedRoute>} />
                  
                  {/* PAID Calculators (Standard+) */}
                  <Route path="/life-insurance" element={<ProtectedRoute><GatedCalculator path="/life-insurance"><LifeInsuranceCalculator /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/income-disability" element={<ProtectedRoute><GatedCalculator path="/income-disability"><IncomeDisabilityCalculator /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/retirement" element={<ProtectedRoute><GatedCalculator path="/retirement"><RetirementCalculator /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/living-annuity" element={<ProtectedRoute><JurisdictionRoute require="SA"><GatedCalculator path="/living-annuity"><LivingAnnuityCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/retirement-tax" element={<ProtectedRoute><JurisdictionRoute require="SA"><GatedCalculator path="/retirement-tax"><RetirementTaxCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/tax-directive" element={<ProtectedRoute><JurisdictionRoute require="SA"><GatedCalculator path="/tax-directive"><TaxDirectiveSimulator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/tax-planning" element={<ProtectedRoute><JurisdictionRoute require="SA"><GatedCalculator path="/tax-planning"><TaxPlanningHub /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/tax-calculator" element={<ProtectedRoute><JurisdictionRoute require="SA"><GatedCalculator path="/tax-calculator"><TaxCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/estate-planning" element={<ProtectedRoute><JurisdictionRoute require="SA"><GatedCalculator path="/estate-planning"><EstatePlanningCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/emergency-fund" element={<ProtectedRoute><GatedCalculator path="/emergency-fund"><EmergencyFundCalculator /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/debt-payoff" element={<ProtectedRoute><GatedCalculator path="/debt-payoff"><DebtPayoffCalculator /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/education-savings" element={<ProtectedRoute><GatedCalculator path="/education-savings"><EducationSavingsCalculator /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/budget-planner" element={<ProtectedRoute><GatedCalculator path="/budget-planner"><BudgetPlanner /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/net-worth" element={<ProtectedRoute><GatedCalculator path="/net-worth"><NetWorthTracker /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/risk-profile" element={<ProtectedRoute><GatedCalculator path="/risk-profile"><RiskProfileQuiz /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/financial-literacy" element={<ProtectedRoute><GatedCalculator path="/financial-literacy"><FinancialLiteracyQuiz /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/security" element={<ProtectedRoute><SecurityPage /></ProtectedRoute>} />
                  <Route path="/community" element={<ProtectedRoute><CommunityPage /></ProtectedRoute>} />
                  <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
                  <Route path="/analytics" element={<AdminRoute><AnalyticsDashboard /></AdminRoute>} />
                  <Route path="/fee-comparison" element={<ProtectedRoute><GatedCalculator path="/fee-comparison"><FeeComparisonCalculator /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/funds" element={<ProtectedRoute><GatedCalculator path="/funds"><FundExplorer /></GatedCalculator></ProtectedRoute>} />
                  <Route path="/tfsa-calculator" element={<ProtectedRoute><JurisdictionRoute require="SA"><GatedCalculator path="/tfsa-calculator"><TFSACalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/income-expense-tracker" element={<ProtectedRoute><IncomeExpenseTracker /></ProtectedRoute>} />
                  <Route path="/clients" element={<ProtectedRoute><ClientsPage /></ProtectedRoute>} />
                  <Route path="/clients/:clientId" element={<ProtectedRoute><ClientProfilePage /></ProtectedRoute>} />
                  <Route path="/clients/:clientId/portfolio" element={<ProtectedRoute><PortfolioTrackerPage /></ProtectedRoute>} />

                  {/* US Calculators */}
                  <Route path="/us/tax-calculator" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/tax-calculator"><TaxCalculatorUS /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/401k-calculator" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/401k-calculator"><Calculator401k /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/roth-ira" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/roth-ira"><RothIRACalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/social-security" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/social-security"><SocialSecurityCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/hsa" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/hsa"><HSACalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/529" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/529"><Calculator529 /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  {/* Deliberately public, no login required — fire-calculator and
                      paycheck (below) are the two calculators already configured as
                      free-tier in FREE_CALCULATORS (SubscriptionContext.jsx); they were
                      previously unreachable by anyone not already logged in, including
                      Googlebot, defeating the point of having them as a marketing/SEO
                      funnel. ForceUSJurisdiction replaces the old JurisdictionRoute
                      guard (redundant once jurisdiction is always forced to US) and
                      also fixes the shared Header's chrome for a cold arrival. */}
                  <Route path="/us/fire-calculator" element={<ForceUSJurisdiction><GatedCalculator path="/us/fire-calculator"><FIRECalculator /></GatedCalculator></ForceUSJurisdiction>} />
                  <Route path="/us/student-loan" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/student-loan"><StudentLoanCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/self-employed" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/self-employed"><SelfEmployedTaxCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  {/* US Calculators, Batch 2 */}
                  <Route path="/us/capital-gains" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/capital-gains"><CapitalGainsTaxCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/rmd" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/rmd"><RMDCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/roth-conversion" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/roth-conversion"><RothConversionCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/paycheck" element={<ForceUSJurisdiction><GatedCalculator path="/us/paycheck"><PaycheckCalculator /></GatedCalculator></ForceUSJurisdiction>} />
                  {/* US Calculators, Tier 1 */}
                  <Route path="/us/irmaa" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/irmaa"><MedicareIRMAA /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/w4-optimizer" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/w4-optimizer"><W4Optimizer /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/home-affordability" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/home-affordability"><HomeAffordabilityCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/rent-vs-buy" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/rent-vs-buy"><RentVsBuyCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/rsu-calculator" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/rsu-calculator"><RSUCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  {/* US Calculators, Tier 2 */}
                  <Route path="/us/aca-subsidy" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/aca-subsidy"><ACASubsidyCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/mega-backdoor-roth" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/mega-backdoor-roth"><MegaBackdoorRothCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/freelancer-rate" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/freelancer-rate"><FreelancerRateCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/dca-vs-lump-sum" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/dca-vs-lump-sum"><DCAvsLumpSumCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/amt-calculator" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/amt-calculator"><AMTCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  {/* US Calculators, Tier 3 */}
                  <Route path="/us/fi-score" element={<ProtectedRoute><JurisdictionRoute require="US"><FinancialIndependenceScore /></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/tax-calendar" element={<ProtectedRoute><JurisdictionRoute require="US"><USTaxCalendar /></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/savings-comparison" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/savings-comparison"><SavingsComparisonCalculator /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  {/* Growth & Viral Tools */}
                  <Route path="/us/tax-savings-finder" element={<ProtectedRoute><JurisdictionRoute require="US"><GatedCalculator path="/us/tax-savings-finder"><TaxSavingsFinder /></GatedCalculator></JurisdictionRoute></ProtectedRoute>} />
                  <Route path="/us/tax-comparison-2025" element={<ProtectedRoute><JurisdictionRoute require="US"><TaxComparison2025 /></JurisdictionRoute></ProtectedRoute>} />
                  {/* Public landing page, no login required */}
                  <Route path="/tools" element={<JurisdictionRoute require="US"><PublicToolsPage /></JurisdictionRoute>} />
                  {/* Public, no login required, no jurisdiction gate — works for both SA and US visitors */}
                  <Route path="/methodology" element={<MethodologyPage />} />
                  <Route path="/privacy" element={<PrivacyPolicy />} />
                  <Route path="/terms" element={<TermsOfService />} />
                  <Route path="/refund-policy" element={<RefundPolicy />} />
                  {/* Catch-all: must stay last so it never shadows a real route above it */}
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </AppLayout>
              <Toaster position="top-right" />
            </BrowserRouter>
          </div>
        </SubscriptionProvider>
      </CurrencyProvider>
      </JurisdictionProvider>
    </AuthProvider>
    </ThemeProvider>
    </HelmetProvider>
  );
}

export default App;
