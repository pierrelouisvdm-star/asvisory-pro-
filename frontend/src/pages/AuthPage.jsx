import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSubscription } from '@/context/SubscriptionContext';
import { useJurisdiction } from '@/context/JurisdictionContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Calculator, Mail, Lock, User, Building2, ArrowRight, AlertCircle,
  Check, Crown, Ticket, Sparkles, Users, FileText, TrendingUp, Bot, Flame, DollarSign, Globe
} from 'lucide-react';
import { toast } from 'sonner';
import { couponApi, subscriptionApi } from '@/services/api';
import { trackSignUp } from '@/services/analytics';
import { AdvisoryProLogo } from '@/components/AdvisoryProLogo';

const SA_TIERS = [
  {
    name: 'Free',
    price: 'R0',
    period: '/forever',
    description: 'Get started today',
    features: [
      'TFSA Calculator',
      'Bond/Mortgage Calculator',
      'Future Value Calculator',
      'Compound Interest Calculator',
      'Emergency Fund Calculator',
    ],
    highlight: false,
  },
  {
    name: 'Premium',
    price: 'R299',
    annualPrice: 'R2,499',
    period: '/month',
    annualPeriod: '/year',
    annualSavings: 'Save R1,089',
    description: 'Full professional suite',
    features: [
      'All 20 Financial Calculators',
      'Tax Planning Hub (2026/27)',
      'Income & Expense Tracker',
      'PDF Reports & AI Assistant',
      'Founders Network + your permanent member number',
    ],
    highlight: true,
  },
];

const US_TIERS = [
  {
    name: 'Free',
    price: '$0',
    period: '/forever',
    description: 'Start exploring today',
    features: [
      'FI Score Quiz',
      'US Tax Calendar 2025-2026',
      'Mortgage Calculator',
      'Compound Interest Calculator',
      'FIRE Calculator',
      'Paycheck Calculator',
    ],
    highlight: false,
  },
  {
    name: 'Premium',
    price: '$19.99',
    annualPrice: '$199.99',
    period: '/month',
    annualPeriod: '/year',
    annualSavings: 'Save $40',
    description: 'Advisor-level tools, without the advisor',
    features: [
      'All 30+ US Financial Calculators',
      'US Tax Suite (Federal + All 50 States)',
      'FIRE, RMD, Roth Conversion, Paycheck',
      'RSU, AMT & Capital Gains Tax',
      'Home Affordability & Rent vs Buy',
      'PDF Reports & AI Assistant',
      'Founders Network + your permanent member number',
    ],
    highlight: true,
  },
];

export const AuthPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, register, isAuthenticated } = useAuth();
  const { refreshSubscription } = useSubscription();
  const { isUS } = useJurisdiction();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Only allow redirecting to a same-site path (never an absolute/external URL)
  const redirectParam = searchParams.get('redirect');
  const redirectTo = redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')
    ? redirectParam
    : '/';

  // Which plan the user wants — selectable below, defaults based on how they arrived
  const [selectedPlan, setSelectedPlan] = useState(redirectTo === '/pricing' ? 'premium' : 'free');

  const tiers = isUS ? US_TIERS : SA_TIERS;

  const [foundingStatus, setFoundingStatus] = useState(null);
  useEffect(() => {
    subscriptionApi.getFoundingStatus().then(setFoundingStatus).catch(() => {});
  }, []);
  const founding = foundingStatus?.[isUS ? 'usd' : 'zar'];
  const isFoundingActive = founding?.remaining > 0;

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true); // Default to true for convenience

  // Register form state
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerName, setRegisterName] = useState('');
  const [registerCompany, setRegisterCompany] = useState('');

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponResult, setCouponResult] = useState(null);

  const handleLogin = async () => {
    setIsLoading(true);
    setError('');

    try {
      await login(loginEmail, loginPassword, rememberMe);
      toast.success('Welcome back!');
      navigate(redirectTo);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const registerData = await register(registerEmail, registerPassword, registerName, registerCompany);
      toast.success('Account created! Welcome to Financial Advisory Pro.');
      trackSignUp('email');
      
      // If coupon was validated, try to redeem it after registration
      if (couponResult?.valid && couponCode) {
        try {
          // Use the token directly from registration response
          const token = registerData.access_token;
          const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/coupons/redeem`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ code: couponCode })
          });
          
          if (response.ok) {
            toast.success('Coupon redeemed! You now have Premium access.');
            // Refresh subscription to update the context with new tier
            await refreshSubscription();
          } else {
            const errorData = await response.json();
            throw new Error(errorData.detail || 'Coupon redemption failed');
          }
        } catch (couponErr) {
          console.error('Coupon redemption error:', couponErr);
          toast.error(`Coupon error: ${couponErr.message}`);
        }
      }

      // Premium gets routed to checkout; Free respects wherever the link meant to send them
      navigate(selectedPlan === 'premium' ? '/pricing' : redirectTo);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleValidateCoupon = async () => {
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }

    setCouponLoading(true);
    try {
      const result = await couponApi.validate(couponCode.trim().toUpperCase());
      setCouponResult(result);
      if (result.valid) {
        toast.success(`Valid coupon! ${result.description}`);
      } else {
        toast.error(result.message || 'Invalid coupon code');
      }
    } catch (err) {
      setCouponResult({ valid: false, message: 'Invalid coupon code' });
      toast.error('Invalid coupon code');
    } finally {
      setCouponLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <AdvisoryProLogo size="large" className="text-white" />
          </div>
          <p className="text-muted-foreground">
            Professional Financial Advisor Suite
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Left Side - Auth Form */}
          <div>
            <Card className="border-border bg-card shadow-lg">
              <CardHeader className="text-center pb-2">
                <CardTitle className="font-display text-xl text-foreground">Welcome</CardTitle>
                <CardDescription className="text-muted-foreground">Sign in or create an account to get started</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="register" className="w-full">
                  <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted">
                    <TabsTrigger value="login" data-testid="login-tab">Sign In</TabsTrigger>
                    <TabsTrigger value="register" data-testid="register-tab">Create Account</TabsTrigger>
                  </TabsList>

                  {/* Login Tab */}
                  <TabsContent value="login">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="login-email">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="login-email"
                            type="email"
                            placeholder="advisor@company.com"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            className="pl-10"
                            required
                            data-testid="login-email-input"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="login-password">Password</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="login-password"
                            type="password"
                            placeholder="••••••••"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                            className="pl-10"
                            required
                            data-testid="login-password-input"
                          />
                        </div>
                      </div>

                      {/* Remember Me and Forgot Password */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="remember-me"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="h-4 w-4 rounded border-border bg-muted text-primary focus:ring-primary focus:ring-offset-background"
                            data-testid="remember-me-checkbox"
                          />
                          <Label htmlFor="remember-me" className="text-sm text-muted-foreground cursor-pointer">
                            Remember me for 30 days
                          </Label>
                        </div>
                        <Link
                          to="/request-password-reset"
                          className="text-sm text-primary hover:text-primary/80 transition-colors"
                          data-testid="forgot-password-link"
                        >
                          Forgot password?
                        </Link>
                      </div>

                      {error && (
                        <div className="flex items-center gap-2 text-destructive text-sm">
                          <AlertCircle className="h-4 w-4" />
                          {error}
                        </div>
                      )}

                      <Button 
                        type="button"
                        onClick={handleLogin}
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold" 
                        disabled={isLoading}
                        data-testid="login-submit-btn"
                      >
                        {isLoading ? 'Signing in...' : 'Sign In'}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </TabsContent>

                  {/* Register Tab */}
                  <TabsContent value="register">
                    <form onSubmit={handleRegister} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="register-name">Full Name</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="register-name"
                            type="text"
                            placeholder="John Smith"
                            value={registerName}
                            onChange={(e) => setRegisterName(e.target.value)}
                            className="pl-10"
                            required
                            data-testid="register-name-input"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-email">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="register-email"
                            type="email"
                            placeholder="advisor@company.com"
                            value={registerEmail}
                            onChange={(e) => setRegisterEmail(e.target.value)}
                            className="pl-10"
                            required
                            data-testid="register-email-input"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-company">Company (Optional)</Label>
                        <div className="relative">
                          <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="register-company"
                            type="text"
                            placeholder="ABC Financial Services"
                            value={registerCompany}
                            onChange={(e) => setRegisterCompany(e.target.value)}
                            className="pl-10"
                            data-testid="register-company-input"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-password">Password</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="register-password"
                            type="password"
                            placeholder="••••••••"
                            value={registerPassword}
                            onChange={(e) => setRegisterPassword(e.target.value)}
                            className="pl-10"
                            required
                            minLength={6}
                            data-testid="register-password-input"
                          />
                        </div>
                      </div>

                      {error && (
                        <div className="flex items-center gap-2 text-destructive text-sm">
                          <AlertCircle className="h-4 w-4" />
                          {error}
                        </div>
                      )}

                      <Button
                        type="submit"
                        className={`w-full font-semibold ${
                          selectedPlan === 'premium'
                            ? 'bg-amber-500 hover:bg-amber-600 text-black'
                            : 'bg-primary hover:bg-primary/90 text-primary-foreground'
                        }`}
                        disabled={isLoading}
                        data-testid="register-submit-btn"
                      >
                        {isLoading
                          ? 'Creating account...'
                          : selectedPlan === 'premium' ? 'Create Account — Premium' : 'Create Account — Free'}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                      <p className="text-center text-xs text-muted-foreground">
                        {selectedPlan === 'premium'
                          ? "You'll land on checkout to finish subscribing right after"
                          : 'Free forever — upgrade to Premium any time'}
                      </p>
                    </form>
                  </TabsContent>
                </Tabs>

                {/* Coupon Code Section */}
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="flex items-center gap-2 mb-3">
                    <Ticket className="h-4 w-4 text-amber-500" />
                    <Label className="text-amber-600 font-medium">Have a coupon code?</Label>
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        placeholder="Enter coupon code"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value.toUpperCase());
                          setCouponResult(null);
                        }}
                        className="uppercase"
                        data-testid="coupon-input"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleValidateCoupon}
                      disabled={couponLoading}
                      className="border-amber-500/50 text-amber-600 hover:bg-amber-500/10"
                      data-testid="validate-coupon-btn"
                    >
                      {couponLoading ? 'Checking...' : 'Apply'}
                    </Button>
                  </div>
                  {couponResult && (
                    <div className={`mt-2 text-sm flex items-center gap-2 ${couponResult.valid ? 'text-emerald-600' : 'text-destructive'}`}>
                      {couponResult.valid ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>{couponResult.description} - Will be applied on registration!</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-4 w-4" />
                          <span>{couponResult.message}</span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <p className="text-center text-sm text-muted-foreground mt-6">
              By signing in, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>

          {/* Right Side - Pricing Tiers */}
          <div className="space-y-4">
            <div className="text-center lg:text-left mb-4">
              <h2 className="text-xl font-display font-bold text-foreground mb-1">Choose Your Plan</h2>
              <p className="text-muted-foreground text-xs mb-3">Tap a plan below, then create your account</p>
              {isFoundingActive && (
                <>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs font-semibold mb-2">
                    <Flame className="h-3 w-3" />
                    Founding Member: {isUS ? `$${founding.monthly_price}/mo` : `R${founding.monthly_price}/mo`} or {isUS ? `$${founding.annual_price}/year` : `R${founding.annual_price}/year`}, locked in forever
                  </div>
                  <p className="text-xs text-amber-500/80 mb-2 flex items-center gap-1.5">
                    <Globe className="h-3 w-3" />
                    Plus a seat in the private Founding Advisor Network — top advisors from the US &amp; SA
                  </p>
                </>
              )}
              <p className="text-muted-foreground text-sm">
                {isFoundingActive ? (
                  isUS ? (
                    <><span className="line-through">$19.99</span> <span className="text-amber-500 font-medium">${founding.monthly_price}/month</span>, or <span className="line-through">$199.99</span> <span className="text-amber-500 font-medium">${founding.annual_price}/year</span> as a founding member</>
                  ) : (
                    <><span className="line-through">R299</span> <span className="text-amber-500 font-medium">R{founding.monthly_price}/month</span>, or <span className="line-through">R2,499</span> <span className="text-amber-500 font-medium">R{founding.annual_price}/year</span> as a founding member</>
                  )
                ) : isUS ? (
                  <>
                    $19.99/month or <span className="text-emerald-500 font-medium">$199.99/year</span> (Save $40!)
                  </>
                ) : (
                  <>R299/month or <span className="text-emerald-500 font-medium">R2,499/year</span> (Save R1,089!)</>
                )}
              </p>
            </div>

            {tiers.map((tier) => {
              const planKey = tier.name.toLowerCase();
              const isSelected = selectedPlan === planKey;
              return (
              <Card
                key={tier.name}
                role="radio"
                aria-checked={isSelected}
                tabIndex={0}
                onClick={() => setSelectedPlan(planKey)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedPlan(planKey); } }}
                className={`border-2 bg-card relative overflow-hidden cursor-pointer transition-all ${
                  isSelected
                    ? (planKey === 'premium' ? 'border-amber-500 ring-2 ring-amber-500/30' : 'border-primary ring-2 ring-primary/30')
                    : 'border-border hover:border-muted-foreground/40'
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <div className={`flex h-4 w-4 items-center justify-center rounded-full border-2 flex-shrink-0 ${
                          isSelected ? (planKey === 'premium' ? 'border-amber-500 bg-amber-500' : 'border-primary bg-primary') : 'border-muted-foreground/40'
                        }`}>
                          {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </div>
                        <h3 className="font-display font-bold text-foreground">{tier.name}</h3>
                        {tier.name === 'Premium' && <Sparkles className="h-4 w-4 text-amber-500" />}
                      </div>
                      <p className="text-muted-foreground text-xs mb-3">{tier.description}</p>
                      <ul className="space-y-1.5">
                        {tier.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-sm text-foreground">
                            <Check className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="text-right ml-4">
                      <div className="flex items-baseline">
                        {tier.name === 'Premium' && isFoundingActive ? (
                          <>
                            <span className="text-sm text-muted-foreground line-through mr-1">{tier.price}</span>
                            <span className="text-2xl font-bold text-foreground">
                              {isUS ? `$${founding.monthly_price}` : `R${founding.monthly_price}`}
                            </span>
                          </>
                        ) : (
                          <span className="text-2xl font-bold text-foreground">{tier.price}</span>
                        )}
                        <span className="text-muted-foreground text-sm">{tier.period}</span>
                      </div>
                      {tier.name === 'Premium' && tier.annualPrice && (
                        isFoundingActive ? (
                          <p className="text-xs mt-0.5">
                            or <span className="line-through text-muted-foreground">{tier.annualPrice}</span>{' '}
                            <span className="text-amber-500 font-semibold">
                              {isUS ? `$${founding.annual_price}` : `R${founding.annual_price}`}{tier.annualPeriod}
                            </span>
                          </p>
                        ) : (
                          <p className="text-xs text-emerald-500 mt-0.5">
                            or {tier.annualPrice}{tier.annualPeriod}
                          </p>
                        )
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
              );
            })}

            {/* Features Highlight */}
            <Card className="border-border bg-gradient-to-br from-primary/5 to-card">
              <CardContent className="p-4">
                <h4 className="font-medium text-foreground mb-3 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  Premium Features Include
                </h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  {isUS ? (
                    <>
                      <div className="flex items-center gap-2 text-foreground">
                        <Calculator className="h-3.5 w-3.5 text-primary" />
                        30+ Calculators
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <FileText className="h-3.5 w-3.5 text-primary" />
                        PDF Reports
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <Flame className="h-3.5 w-3.5 text-primary" />
                        FIRE Planning
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <Bot className="h-3.5 w-3.5 text-primary" />
                        AI Assistant
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <DollarSign className="h-3.5 w-3.5 text-primary" />
                        All 50 States
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <Crown className="h-3.5 w-3.5 text-primary" />
                        Priority Support
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 text-foreground">
                        <Calculator className="h-3.5 w-3.5 text-primary" />
                        20 Calculators
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <FileText className="h-3.5 w-3.5 text-primary" />
                        PDF Reports
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <TrendingUp className="h-3.5 w-3.5 text-primary" />
                        Live Market Data
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <Bot className="h-3.5 w-3.5 text-primary" />
                        AI Assistant
                      </div>
                      <div className="flex items-center gap-2 text-foreground">
                        <Crown className="h-3.5 w-3.5 text-primary" />
                        Priority Support
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};
