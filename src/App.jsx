import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Sparkles,
  Check,
  Zap,
  Shield,
  CreditCard,
  Bell,
  Sliders,
  Code2,
  Copy,
  Volume2,
  VolumeX,
  RotateCcw,
  ArrowRight,
  Layers,
  Users,
  Cpu,
  Lock,
  X,
  Star,
  ShoppingBag,
} from 'lucide-react';

// ============================================================================
// 1. FLAGSHIP BRAND THEMES & SPRING MOTION PRESETS
// ============================================================================

const BRAND_THEMES = [
  {
    id: 'linear-indigo',
    name: 'Linear Midnight Indigo',
    desc: 'Deep obsidian + electric indigo glow',
    isDark: true,
    appBg: 'bg-[#080A10]',
    surface: 'bg-[#0F121B]',
    surfaceAlt: 'bg-[#151926]',
    cardBg: 'bg-[#111521]',
    border: 'border-white/[0.08]',
    borderStrong: 'border-white/[0.16]',
    text: 'text-slate-100',
    textMuted: 'text-slate-400',
    textSubtle: 'text-slate-500',
    accentHex: '#6366F1',
    accentSecondary: '#818CF8',
    accentGlow: 'rgba(99, 102, 241, 0.32)',
    swatchBg: '#0F121B',
    badgeBg: 'rgba(99, 102, 241, 0.16)',
  },
  {
    id: 'stripe-daylight',
    name: 'Stripe Crisp Daylight',
    desc: 'Clean white SaaS cards + violet accents',
    isDark: false,
    appBg: 'bg-[#F6F8FB]',
    surface: 'bg-white',
    surfaceAlt: 'bg-[#F1F4F9]',
    cardBg: 'bg-white',
    border: 'border-slate-200/90',
    borderStrong: 'border-slate-300',
    text: 'text-slate-900',
    textMuted: 'text-slate-600',
    textSubtle: 'text-slate-400',
    accentHex: '#635BFF',
    accentSecondary: '#0A2540',
    accentGlow: 'rgba(99, 91, 255, 0.24)',
    swatchBg: '#FFFFFF',
    badgeBg: 'rgba(99, 91, 255, 0.12)',
  },
  {
    id: 'vercel-noir',
    name: 'Vercel High-Contrast Noir',
    desc: 'Pure black & crisp monochrome borders',
    isDark: true,
    appBg: 'bg-[#000000]',
    surface: 'bg-[#0A0A0A]',
    surfaceAlt: 'bg-[#141414]',
    cardBg: 'bg-[#0C0C0C]',
    border: 'border-white/[0.12]',
    borderStrong: 'border-white/[0.24]',
    text: 'text-white',
    textMuted: 'text-neutral-400',
    textSubtle: 'text-neutral-500',
    accentHex: '#FFFFFF',
    accentSecondary: '#A3A3A3',
    accentGlow: 'rgba(255, 255, 255, 0.22)',
    swatchBg: '#000000',
    badgeBg: 'rgba(255, 255, 255, 0.14)',
    invertAccentText: true,
  },
  {
    id: 'emerald-fintech',
    name: 'Emerald Fintech Slate',
    desc: 'Dark slate + rich emerald highlights',
    isDark: true,
    appBg: 'bg-[#070E0D]',
    surface: 'bg-[#0D1716]',
    surfaceAlt: 'bg-[#132220]',
    cardBg: 'bg-[#0F1B1A]',
    border: 'border-emerald-400/12',
    borderStrong: 'border-emerald-400/28',
    text: 'text-emerald-50',
    textMuted: 'text-emerald-200/70',
    textSubtle: 'text-emerald-300/45',
    accentHex: '#10B981',
    accentSecondary: '#34D399',
    accentGlow: 'rgba(16, 185, 129, 0.3)',
    swatchBg: '#0D1716',
    badgeBg: 'rgba(16, 185, 129, 0.16)',
  },
  {
    id: 'openai-sand',
    name: 'OpenAI Warm Sand',
    desc: 'Warm off-white editorial surface + coral',
    isDark: false,
    appBg: 'bg-[#F7F5F0]',
    surface: 'bg-[#FDFCFA]',
    surfaceAlt: 'bg-[#EFECE4]',
    cardBg: 'bg-[#FFFFFF]',
    border: 'border-stone-200/90',
    borderStrong: 'border-stone-300',
    text: 'text-stone-900',
    textMuted: 'text-stone-600',
    textSubtle: 'text-stone-400',
    accentHex: '#E05A47',
    accentSecondary: '#1C1917',
    accentGlow: 'rgba(224, 90, 71, 0.24)',
    swatchBg: '#F7F5F0',
    badgeBg: 'rgba(224, 90, 71, 0.13)',
  },
  {
    id: 'cyber-cyan',
    name: 'Cyber Obsidian Cyan',
    desc: 'Deep navy-black + cyan & sky accents',
    isDark: true,
    appBg: 'bg-[#050B14]',
    surface: 'bg-[#0A1424]',
    surfaceAlt: 'bg-[#101E36]',
    cardBg: 'bg-[#0C182B]',
    border: 'border-sky-400/14',
    borderStrong: 'border-sky-400/30',
    text: 'text-sky-50',
    textMuted: 'text-sky-200/75',
    textSubtle: 'text-sky-300/45',
    accentHex: '#06B6D4',
    accentSecondary: '#38BDF8',
    accentGlow: 'rgba(6, 182, 212, 0.34)',
    swatchBg: '#0A1424',
    badgeBg: 'rgba(6, 182, 212, 0.16)',
  },
];

const MOTION_PRESETS = [
  {
    id: 'ios-spring',
    name: 'iOS Crisp Spring',
    bezier: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
    durationMs: 440,
    tag: 'Tactile Overshoot',
  },
  {
    id: 'stripe-velvet',
    name: 'Stripe Velvet Glide',
    bezier: 'cubic-bezier(0.22, 1, 0.36, 1)',
    durationMs: 420,
    tag: 'Zero-Bounce Luxury',
  },
  {
    id: 'rubber-bounce',
    name: 'Playful Rubber Bounce',
    bezier: 'cubic-bezier(0.34, 1.85, 0.64, 1)',
    durationMs: 520,
    tag: 'High Elasticity',
  },
  {
    id: 'linear-snap',
    name: 'Linear Instant Snap',
    bezier: 'cubic-bezier(0.16, 1, 0.3, 1)',
    durationMs: 280,
    tag: 'Ultra-Responsive',
  },
];

const DEFAULT_STUDIO_STATE = {
  activeTab: 'pricing', // 'pricing' | 'island' | 'bento'
  themeId: 'linear-indigo',
  motionId: 'ios-spring',
  cardRadius: 20,
  glowIntensity: 65,
  soundEnabled: true,
};

// ============================================================================
// 2. NATIVE WEB AUDIO TACTILE FEEDBACK SYNTHESIZER
// ============================================================================

function useTactileSound(enabled) {
  const ctxRef = useRef(null);

  const playSound = useCallback(
    (kind = 'tick') => {
      if (!enabled || typeof window === 'undefined') return;
      try {
        if (!ctxRef.current) {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) ctxRef.current = new AudioCtx();
        }
        const ctx = ctxRef.current;
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        if (kind === 'tick') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(1040, now);
          osc.frequency.exponentialRampToValueAtTime(320, now + 0.025);
          gain.gain.setValueAtTime(0.055, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.028);
        } else if (kind === 'toggle') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(480, now);
          osc.frequency.exponentialRampToValueAtTime(860, now + 0.048);
          gain.gain.setValueAtTime(0.075, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.052);
        } else if (kind === 'alert') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(587.33, now);
          osc.frequency.setValueAtTime(880, now + 0.055);
          gain.gain.setValueAtTime(0.07, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        } else if (kind === 'success') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(523.25, now);
          osc.frequency.setValueAtTime(659.25, now + 0.06);
          osc.frequency.setValueAtTime(1046.5, now + 0.12);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        }

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      } catch {
        // Safe fallback if browser blocks audio before first gesture
      }
    },
    [enabled]
  );

  return { playSound };
}

// ============================================================================
// 3. SPRING-INTERPOLATED ROLLING NUMBER COMPONENT
// ============================================================================

function RollingNumber({ value, prefix = '$', suffix = '' }) {
  const [displayVal, setDisplayVal] = useState(value);
  const animRef = useRef({ current: value, velocity: 0 });

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;

      const stiffness = 240;
      const damping = 24;
      const diff = animRef.current.current - value;
      const force = -stiffness * diff - damping * animRef.current.velocity;
      animRef.current.velocity += force * dt;
      animRef.current.current += animRef.current.velocity * dt;

      if (Math.abs(diff) < 0.08 && Math.abs(animRef.current.velocity) < 0.2) {
        animRef.current.current = value;
        animRef.current.velocity = 0;
        setDisplayVal(value);
        return;
      }

      setDisplayVal(animRef.current.current);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  const formatted = Math.round(displayVal).toLocaleString('en-US');

  return (
    <span className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

// ============================================================================
// 4. TAB 1: INTERACTIVE SAAS PRICING & SLIDE-OVER CHECKOUT DRAWER
// ============================================================================

function SaasPricingShowcase({ theme, motion, cardRadius, glowIntensity, playSound }) {
  const [billingCycle, setBillingCycle] = useState('annual'); // 'monthly' | 'annual'
  const [seats, setSeats] = useState(15);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [promoApplied, setPromoApplied] = useState(true);
  const [orderConfirmed, setOrderConfirmed] = useState(false);

  const isAnnual = billingCycle === 'annual';
  const volumeDiscount = seats >= 50 ? 0.85 : seats >= 25 ? 0.92 : 1;
  const billingMultiplier = isAnnual ? 0.75 : 1;

  const plans = useMemo(() => {
    const starterBase = 29 + Math.max(0, seats - 5) * 4;
    const proBase = 79 + Math.max(0, seats - 5) * 9;
    const entBase = 199 + Math.max(0, seats - 5) * 16;

    return [
      {
        id: 'starter',
        name: 'Starter',
        tagline: 'For agile product squads shipping fast',
        monthlyPrice: Math.round(starterBase * volumeDiscount),
        annualPrice: Math.round(starterBase * billingMultiplier * volumeDiscount),
        credits: `${(seats * 10).toLocaleString()}k AI runs / mo`,
        popular: false,
        cta: 'Start 14-Day Trial',
        features: [
          `Up to ${seats} active team seats`,
          `${(seats * 10).toLocaleString()}k autonomous workflow credits`,
          'Real-time webhook & Slack triggers',
          'Standard SOC2 Type I compliance',
          'Community & email support (24h SLA)',
        ],
      },
      {
        id: 'pro',
        name: 'Pro Growth',
        tagline: 'Full-stack AI orchestration & priority GPU lanes',
        monthlyPrice: Math.round(proBase * volumeDiscount),
        annualPrice: Math.round(proBase * billingMultiplier * volumeDiscount),
        credits: `${(seats * 45).toLocaleString()}k AI runs / mo`,
        popular: true,
        cta: 'Upgrade to Pro Growth',
        features: [
          `All ${seats} seats with role-based permissions`,
          `${(seats * 45).toLocaleString()}k priority GPU workflow runs`,
          'Zero-latency multi-agent branching',
          'Custom SSO / SAML & audit logs',
          'Dedicated Slack channel (< 1h SLA)',
        ],
      },
      {
        id: 'enterprise',
        name: 'Enterprise Scale',
        tagline: 'Dedicated VPC clusters & custom fine-tuning',
        monthlyPrice: Math.round(entBase * volumeDiscount),
        annualPrice: Math.round(entBase * billingMultiplier * volumeDiscount),
        credits: 'Unlimited AI runs',
        popular: false,
        cta: 'Configure Enterprise',
        features: [
          'Unlimited seats & multi-org workspaces',
          'Single-tenant isolated VPC deployment',
          '99.99% uptime financial SLA guarantee',
          'Custom HIPAA & GDPR BAA agreements',
          '24/7 Forward-Deployed AI Architect',
        ],
      },
    ];
  }, [seats, volumeDiscount, billingMultiplier]);

  const accentBtnText = theme.invertAccentText ? 'text-black' : 'text-white';
  const springStyle = {
    transitionProperty: 'transform, box-shadow, border-color, background-color, opacity',
    transitionDuration: `${motion.durationMs}ms`,
    transitionTimingFunction: motion.bezier,
  };

  const openCheckout = (plan) => {
    setCheckoutPlan(plan);
    setOrderConfirmed(false);
    playSound('toggle');
  };

  const activeCheckoutPrice = checkoutPlan
    ? isAnnual
      ? checkoutPlan.annualPrice
      : checkoutPlan.monthlyPrice
    : 0;
  const promoSavings = promoApplied ? Math.round(activeCheckoutPrice * 0.1) : 0;
  const finalDueToday = Math.max(0, activeCheckoutPrice - promoSavings);

  return (
    <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-6 overflow-y-auto">
      {/* Storefront Hero & Interactive Controls Header */}
      <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-5">
        <div
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-2.5 border"
          style={{
            backgroundColor: theme.badgeBg,
            borderColor: theme.accentHex + '40',
            color: theme.accentHex,
          }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>NovaCloud AI • Autonomous Workflow Platform</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
          Transparent pricing that scales with your velocity
        </h2>
        <p className={`text-xs sm:text-sm mt-1 max-w-xl ${theme.textMuted}`}>
          Toggle billing cycles or slide team seats to experience spring-interpolated pricing and instant checkout.
        </p>

        {/* Interactive Controls Row: Spring Billing Switch + Team Seats Slider */}
        <div className="mt-4 w-full flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
          {/* Spring Sliding Pill Billing Switch */}
          <div
            className={`relative inline-flex items-center p-1 rounded-full border ${theme.surfaceAlt} ${theme.borderStrong}`}
          >
            <div
              style={{
                ...springStyle,
                backgroundColor: theme.accentHex,
                transform: isAnnual ? 'translateX(100%)' : 'translateX(0%)',
                width: 'calc(50% - 4px)',
              }}
              className="absolute top-1 bottom-1 left-1 rounded-full shadow-sm"
            />
            <button
              onClick={() => {
                setBillingCycle('monthly');
                playSound('toggle');
              }}
              className={`relative z-10 w-32 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
                !isAnnual ? accentBtnText : theme.textMuted
              }`}
            >
              Monthly Billing
            </button>
            <button
              onClick={() => {
                setBillingCycle('annual');
                playSound('toggle');
              }}
              className={`relative z-10 w-32 py-1.5 text-xs font-semibold rounded-full transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                isAnnual ? accentBtnText : theme.textMuted
              }`}
            >
              <span>Annual</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isAnnual
                    ? theme.invertAccentText
                      ? 'bg-black/15 text-black'
                      : 'bg-white/25 text-white'
                    : ''
                }`}
                style={!isAnnual ? { color: theme.accentHex } : {}}
              >
                -25%
              </span>
            </button>
          </div>

          {/* Interactive Team Seats & AI Credits Slider */}
          <div
            className={`flex items-center gap-3 px-4 py-2 rounded-full border w-full sm:w-auto sm:min-w-[290px] ${theme.surface} ${theme.border}`}
          >
            <Users className="w-4 h-4 shrink-0" style={{ color: theme.accentHex }} />
            <div className="flex-1 flex flex-col">
              <div className="flex items-center justify-between text-[11px] font-semibold">
                <span>Team Seats</span>
                <span className="font-mono" style={{ color: theme.accentHex }}>
                  {seats} seats {volumeDiscount < 1 ? `(${Math.round((1 - volumeDiscount) * 100)}% vol off)` : ''}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                step={5}
                value={seats}
                onChange={(e) => {
                  setSeats(Number(e.target.value));
                  playSound('tick');
                }}
                style={{ accentColor: theme.accentHex }}
                className="w-full h-1.5 mt-1 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3 Rich SaaS Pricing Tier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl w-full mx-auto my-auto">
        {plans.map((plan) => {
          const activePrice = isAnnual ? plan.annualPrice : plan.monthlyPrice;
          const glowAlpha = Math.round((glowIntensity / 100) * 45)
            .toString(16)
            .padStart(2, '0');

          return (
            <div
              key={plan.id}
              style={{
                ...springStyle,
                borderRadius: `${cardRadius}px`,
                borderColor: plan.popular ? theme.accentHex : undefined,
                boxShadow: plan.popular
                  ? `0 20px 42px -14px ${theme.accentHex}${glowAlpha}, 0 0 0 1px ${theme.accentHex}55`
                  : `0 10px 28px -12px rgba(0,0,0,0.22)`,
              }}
              className={`relative p-5 border flex flex-col justify-between hover:-translate-y-1.5 ${
                theme.cardBg
              } ${plan.popular ? '' : theme.border}`}
            >
              {/* Popular Glowing Pill Badge */}
              {plan.popular && (
                <div
                  style={{ backgroundColor: theme.accentHex }}
                  className={`absolute -top-3 right-5 px-3 py-0.5 rounded-full text-[11px] font-bold tracking-wide shadow-md flex items-center gap-1 ${accentBtnText}`}
                >
                  <Star className="w-3 h-3 fill-current" />
                  <span>Most Popular</span>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold tracking-tight">{plan.name}</h3>
                  <span
                    className="text-[11px] font-mono px-2 py-0.5 rounded-md font-medium"
                    style={{ backgroundColor: theme.badgeBg, color: theme.accentHex }}
                  >
                    {plan.credits}
                  </span>
                </div>
                <p className={`text-xs mt-1 ${theme.textMuted}`}>{plan.tagline}</p>

                {/* Rolling Price Display */}
                <div className="mt-4 pb-4 border-b border-inherit flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold tracking-tight">
                    <RollingNumber value={activePrice} />
                  </span>
                  <span className={`text-xs font-medium ${theme.textMuted}`}>
                    / mo {isAnnual ? 'billed yearly' : 'billed monthly'}
                  </span>
                </div>

                {/* Feature Checklist */}
                <ul className="mt-4 space-y-2.5">
                  {plan.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs">
                      <span
                        className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                        style={{ backgroundColor: theme.badgeBg, color: theme.accentHex }}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                      <span className={theme.textMuted}>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action CTA */}
              <button
                onClick={() => openCheckout(plan)}
                style={{
                  ...springStyle,
                  borderRadius: `${Math.max(8, cardRadius - 6)}px`,
                  backgroundColor: plan.popular ? theme.accentHex : 'transparent',
                  borderColor: plan.popular ? theme.accentHex : undefined,
                }}
                className={`mt-5 w-full py-2.5 px-4 text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer hover:brightness-110 active:scale-[0.98] ${
                  plan.popular
                    ? accentBtnText
                    : `${theme.surfaceAlt} ${theme.borderStrong} ${theme.text}`
                }`}
              >
                <span>{plan.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Interactive Slide-Over Checkout Drawer */}
      {checkoutPlan && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs">
          <div
            style={springStyle}
            className={`w-full max-w-md h-full border-l p-6 flex flex-col justify-between shadow-2xl overflow-y-auto ${theme.surface} ${theme.borderStrong} ${theme.text}`}
          >
            <div>
              {/* Drawer Top Bar */}
              <div className={`pb-4 border-b flex items-center justify-between ${theme.border}`}>
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: theme.badgeBg, color: theme.accentHex }}
                  >
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold">NovaCloud Checkout</h3>
                    <p className={`text-xs ${theme.textMuted}`}>
                      Instant workspace provisioning • SSL encrypted
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setCheckoutPlan(null)}
                  className={`p-2 rounded-lg border cursor-pointer ${theme.border} hover:opacity-75`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {orderConfirmed ? (
                <div className="py-12 flex flex-col items-center text-center">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 shadow-lg"
                    style={{ backgroundColor: theme.accentHex, color: theme.invertAccentText ? '#000' : '#fff' }}
                  >
                    <Check className="w-7 h-7 stroke-[2.5]" />
                  </div>
                  <h4 className="text-lg font-extrabold">Workspace Activated!</h4>
                  <p className={`text-xs mt-1.5 max-w-xs leading-relaxed ${theme.textMuted}`}>
                    Your <strong>{checkoutPlan.name}</strong> plan ({seats} seats, {isAnnual ? 'Annual' : 'Monthly'}) is live with {checkoutPlan.credits}.
                  </p>
                  <button
                    onClick={() => setCheckoutPlan(null)}
                    style={{ backgroundColor: theme.accentHex }}
                    className={`mt-6 px-5 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${accentBtnText}`}
                  >
                    Return to Pricing Showcase
                  </button>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  {/* Selected Plan Card */}
                  <div className={`p-4 rounded-2xl border ${theme.surfaceAlt} ${theme.border}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <span
                          className="text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold"
                          style={{ backgroundColor: theme.badgeBg, color: theme.accentHex }}
                        >
                          {isAnnual ? 'Annual Plan (25% Off)' : 'Monthly Plan'}
                        </span>
                        <h4 className="text-base font-bold mt-1.5">{checkoutPlan.name}</h4>
                        <p className={`text-xs ${theme.textMuted}`}>
                          {seats} team seats • {checkoutPlan.credits}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-extrabold">
                          <RollingNumber value={activeCheckoutPrice} />
                        </div>
                        <div className={`text-[11px] ${theme.textMuted}`}>per month</div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Promo Code Toggle */}
                  <div className={`p-3.5 rounded-xl border flex items-center justify-between ${theme.border}`}>
                    <div className="flex items-center gap-2.5">
                      <Sparkles className="w-4 h-4" style={{ color: theme.accentHex }} />
                      <div>
                        <div className="text-xs font-semibold">Promo Code: LAUNCH10</div>
                        <div className={`text-[11px] ${theme.textMuted}`}>
                          Extra 10% founder welcome credit
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setPromoApplied((p) => !p);
                        playSound('toggle');
                      }}
                      style={
                        promoApplied
                          ? { backgroundColor: theme.accentHex, borderColor: theme.accentHex }
                          : {}
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        promoApplied ? accentBtnText : `${theme.surfaceAlt} ${theme.border}`
                      }`}
                    >
                      {promoApplied ? 'Applied' : 'Apply'}
                    </button>
                  </div>

                  {/* Order Breakdown */}
                  <div className={`p-4 rounded-xl border space-y-2 text-xs ${theme.border}`}>
                    <div className="flex justify-between">
                      <span className={theme.textMuted}>Subtotal ({seats} seats)</span>
                      <span className="font-mono">${activeCheckoutPrice}.00</span>
                    </div>
                    {promoApplied && (
                      <div className="flex justify-between" style={{ color: theme.accentHex }}>
                        <span>Promo LAUNCH10 (-10%)</span>
                        <span className="font-mono">-${promoSavings}.00</span>
                      </div>
                    )}
                    <div className={`pt-2 border-t flex justify-between text-sm font-bold ${theme.border}`}>
                      <span>Total Due Today</span>
                      <span className="font-mono" style={{ color: theme.accentHex }}>
                        ${finalDueToday}.00
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {!orderConfirmed && (
              <div className="pt-4 border-t border-inherit">
                <button
                  onClick={() => {
                    setOrderConfirmed(true);
                    playSound('success');
                  }}
                  style={{
                    backgroundColor: theme.accentHex,
                    boxShadow: `0 12px 26px -6px ${theme.accentGlow}`,
                  }}
                  className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer hover:brightness-110 ${accentBtnText}`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Complete Instant Upgrade • ${finalDueToday}/mo</span>
                </button>
                <div className={`mt-2.5 flex items-center justify-center gap-1.5 text-[11px] ${theme.textSubtle}`}>
                  <Lock className="w-3 h-3" />
                  <span>Cancel or adjust seats anytime in 1 click</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. TAB 2: DYNAMIC ISLAND & LIVE SAAS ALERTS SHOWCASE
// ============================================================================

const SAAS_ALERT_EVENTS = [
  {
    id: 'ai-deploy',
    title: 'AI Model Deployed',
    subtitle: 'nova-v4-turbo live on 14 edge regions (18ms)',
    badge: 'PRODUCTION',
    amount: '99.99% SLA',
    icon: Cpu,
  },
  {
    id: 'stripe-payout',
    title: 'Stripe Payment +$2,400',
    subtitle: 'Acme Corp upgraded to Enterprise Annual',
    badge: 'REVENUE',
    amount: '+$2,400.00',
    icon: CreditCard,
  },
  {
    id: 'team-invite',
    title: 'Team Invite Accepted',
    subtitle: 'Maya Lin joined Core Infrastructure squad',
    badge: 'TEAM',
    amount: '+1 Seat',
    icon: Users,
  },
  {
    id: 'security-scan',
    title: 'Security Scan Passed',
    subtitle: 'Zero vulnerabilities across 48 containers',
    badge: 'SOC2 VERIFIED',
    amount: '0 Issues',
    icon: Shield,
  },
];

function DynamicIslandShowcase({ theme, motion, cardRadius, playSound }) {
  const [expanded, setExpanded] = useState(true);
  const [activeEvent, setActiveEvent] = useState(SAAS_ALERT_EVENTS[1]);
  const [feed, setFeed] = useState(SAAS_ALERT_EVENTS);

  const springStyle = {
    transitionProperty: 'all',
    transitionDuration: `${motion.durationMs}ms`,
    transitionTimingFunction: motion.bezier,
  };

  const triggerEvent = (ev) => {
    setActiveEvent(ev);
    setExpanded(true);
    setFeed((prev) => [{ ...ev, uid: Date.now() }, ...prev.slice(0, 4)]);
    playSound('alert');
  };

  const ActiveIcon = activeEvent.icon;
  const accentBtnText = theme.invertAccentText ? 'text-black' : 'text-white';

  return (
    <div className="w-full h-full flex flex-col items-center justify-between p-5 sm:p-6 overflow-y-auto">
      {/* Top Interactive Apple-Style Dynamic Island */}
      <div className="w-full flex flex-col items-center">
        <span className={`text-[11px] font-mono uppercase tracking-wider mb-3 ${theme.textSubtle}`}>
          Click Dynamic Island to Morph • Or Trigger Live SaaS Events Below
        </span>

        <div
          onClick={() => {
            setExpanded((prev) => !prev);
            playSound('toggle');
          }}
          style={{
            ...springStyle,
            width: expanded ? 'min(420px, 94vw)' : '215px',
            height: expanded ? '88px' : '42px',
            borderRadius: expanded ? '28px' : '21px',
            boxShadow: `0 22px 44px -12px rgba(0,0,0,0.55), 0 0 0 1px ${theme.accentHex}55`,
          }}
          className="bg-[#05070C] text-white px-4 flex items-center justify-between cursor-pointer overflow-hidden select-none"
        >
          {!expanded ? (
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full animate-pulse"
                  style={{ backgroundColor: theme.accentHex }}
                />
                <span className="text-xs font-semibold truncate">{activeEvent.title}</span>
              </div>
              <span className="text-[11px] font-mono text-slate-400">Expand</span>
            </div>
          ) : (
            <div className="w-full flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: theme.accentHex + '28', color: theme.accentHex }}
                >
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <div className="min-w-0 text-left">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white truncate">{activeEvent.title}</span>
                    <span
                      className="text-[9px] font-mono px-1.5 py-0.5 rounded font-bold shrink-0"
                      style={{ backgroundColor: theme.accentHex, color: theme.invertAccentText ? '#000' : '#fff' }}
                    >
                      {activeEvent.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">{activeEvent.subtitle}</p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-xs font-mono font-bold" style={{ color: theme.accentHex }}>
                  {activeEvent.amount}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Just now</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4 Live SaaS Event Trigger Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 w-full max-w-4xl my-5">
        {SAAS_ALERT_EVENTS.map((ev) => {
          const Icon = ev.icon;
          const isCurrent = activeEvent.id === ev.id;
          return (
            <button
              key={ev.id}
              onClick={() => triggerEvent(ev)}
              style={{
                ...springStyle,
                borderRadius: `${Math.max(12, cardRadius - 4)}px`,
                borderColor: isCurrent ? theme.accentHex : undefined,
              }}
              className={`p-3.5 border text-left flex flex-col justify-between cursor-pointer hover:-translate-y-1 active:scale-95 ${
                theme.cardBg
              } ${isCurrent ? '' : theme.border}`}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: theme.badgeBg, color: theme.accentHex }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span
                  style={isCurrent ? { backgroundColor: theme.accentHex } : {}}
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    isCurrent ? accentBtnText : theme.textMuted
                  }`}
                >
                  Trigger
                </span>
              </div>
              <div className="text-xs font-bold">{ev.title}</div>
              <div className={`text-[11px] mt-0.5 line-clamp-1 ${theme.textMuted}`}>
                {ev.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Stackable Live SaaS Notification Center */}
      <div
        style={{ borderRadius: `${cardRadius}px` }}
        className={`w-full max-w-2xl border p-4 ${theme.surface} ${theme.border}`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4" style={{ color: theme.accentHex }} />
            <span className="text-xs font-bold uppercase tracking-wider">
              Live SaaS Activity Stream
            </span>
          </div>
          <span className={`text-[11px] font-mono ${theme.textMuted}`}>
            Spring Motion: {motion.name}
          </span>
        </div>

        <div className="space-y-2">
          {feed.map((item, idx) => {
            const RowIcon = item.icon;
            return (
              <div
                key={item.uid || `${item.id}-${idx}`}
                style={{
                  ...springStyle,
                  borderRadius: `${Math.max(10, cardRadius - 6)}px`,
                  opacity: 1 - idx * 0.14,
                  transform: `scale(${1 - idx * 0.015})`,
                }}
                className={`p-3 border flex items-center justify-between gap-3 ${theme.surfaceAlt} ${theme.border}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: theme.badgeBg, color: theme.accentHex }}
                  >
                    <RowIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{item.title}</div>
                    <div className={`text-[11px] truncate ${theme.textMuted}`}>{item.subtitle}</div>
                  </div>
                </div>
                <span
                  className="text-xs font-mono font-bold shrink-0"
                  style={{ color: theme.accentHex }}
                >
                  {item.amount}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. TAB 3: TACTILE SAAS BENTO & MICRO-CONTROLS SHOWCASE
// ============================================================================

function TactileBentoShowcase({ theme, motion, cardRadius, glowIntensity, playSound }) {
  const [selectedModel, setSelectedModel] = useState('nova-pro');
  const [switches, setSwitches] = useState({
    autoScale: true,
    zeroRetention: true,
    edgeCache: false,
  });
  const [quotaBoost, setQuotaBoost] = useState(74);
  const [hoveredAvatar, setHoveredAvatar] = useState(null);
  const [ctaPulse, setCtaPulse] = useState(false);

  const springStyle = {
    transitionProperty: 'all',
    transitionDuration: `${motion.durationMs}ms`,
    transitionTimingFunction: motion.bezier,
  };

  const accentBtnText = theme.invertAccentText ? 'text-black' : 'text-white';
  const glowAlpha = Math.round((glowIntensity / 100) * 40)
    .toString(16)
    .padStart(2, '0');

  const teamMembers = [
    { initials: 'AL', name: 'Alex Liu', role: 'Staff ML Eng' },
    { initials: 'SR', name: 'Sara Roy', role: 'Design Lead' },
    { initials: 'MK', name: 'Marcus Kim', role: 'Infra Architect' },
    { initials: 'EP', name: 'Elena Park', role: 'Product VP' },
  ];

  return (
    <div className="w-full h-full p-4 sm:p-6 overflow-y-auto flex items-center">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl w-full mx-auto">
        {/* Card 1: Interactive AI Model Selector Pill */}
        <div
          style={{ ...springStyle, borderRadius: `${cardRadius}px` }}
          className={`p-5 border flex flex-col justify-between ${theme.cardBg} ${theme.border}`}
        >
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
                Inference Engine
              </span>
              <Cpu className="w-4 h-4" style={{ color: theme.accentHex }} />
            </div>
            <h3 className="text-sm font-bold">Model Routing Pill</h3>
            <p className={`text-xs mt-1 ${theme.textMuted}`}>
              Switch active foundation models with spring pill gliding.
            </p>
          </div>

          <div className={`mt-4 p-1 rounded-xl border grid grid-cols-3 gap-1 ${theme.surfaceAlt} ${theme.border}`}>
            {[
              { id: 'nova-lite', label: 'Flash' },
              { id: 'nova-pro', label: 'Pro 4.5' },
              { id: 'nova-ultra', label: 'Ultra' },
            ].map((m) => {
              const active = selectedModel === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelectedModel(m.id);
                    playSound('toggle');
                  }}
                  style={
                    active
                      ? { ...springStyle, backgroundColor: theme.accentHex }
                      : springStyle
                  }
                  className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                    active ? `${accentBtnText} shadow-sm scale-[1.02]` : theme.textMuted
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Card 2: Spring Detent Feature Toggles */}
        <div
          style={{ ...springStyle, borderRadius: `${cardRadius}px` }}
          className={`p-5 border flex flex-col justify-between ${theme.cardBg} ${theme.border}`}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold">Cluster Guardrails</h3>
              <p className={`text-xs ${theme.textMuted}`}>Tactile spring detent switches</p>
            </div>
            <Shield className="w-4 h-4" style={{ color: theme.accentHex }} />
          </div>

          <div className="space-y-3">
            {[
              { key: 'autoScale', label: 'GPU Auto-Scaling' },
              { key: 'zeroRetention', label: 'Zero Data Retention' },
              { key: 'edgeCache', label: 'Global Edge Cache' },
            ].map((item) => {
              const isOn = switches[item.key];
              return (
                <div key={item.key} className="flex items-center justify-between">
                  <span className="text-xs font-medium">{item.label}</span>
                  <button
                    onClick={() => {
                      setSwitches((prev) => ({ ...prev, [item.key]: !prev[item.key] }));
                      playSound('toggle');
                    }}
                    style={{
                      ...springStyle,
                      backgroundColor: isOn
                        ? theme.accentHex
                        : theme.isDark
                        ? '#1E293B'
                        : '#CBD5E1',
                    }}
                    className="w-11 h-6 rounded-full p-0.5 cursor-pointer flex items-center"
                    aria-label={item.label}
                  >
                    <span
                      style={{
                        ...springStyle,
                        transform: isOn ? 'translateX(20px)' : 'translateX(0px)',
                        backgroundColor: isOn && theme.invertAccentText ? '#000000' : '#FFFFFF',
                      }}
                      className="w-5 h-5 rounded-full shadow-sm block"
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Card 3: Live Compute Usage Meter */}
        <div
          style={{ ...springStyle, borderRadius: `${cardRadius}px` }}
          className={`p-5 border flex flex-col justify-between ${theme.cardBg} ${theme.border}`}
        >
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Token Throughput</h3>
              <span className="text-sm font-mono font-extrabold" style={{ color: theme.accentHex }}>
                <RollingNumber value={quotaBoost} suffix="%" prefix="" />
              </span>
            </div>
            <p className={`text-xs mt-1 ${theme.textMuted}`}>
              Click preset bursts to animate spring capacity bar.
            </p>

            <div className={`mt-4 h-3 rounded-full overflow-hidden p-0.5 ${theme.surfaceAlt}`}>
              <div
                style={{
                  ...springStyle,
                  width: `${quotaBoost}%`,
                  backgroundColor: theme.accentHex,
                }}
                className="h-full rounded-full"
              />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-1.5">
            {[28, 64, 96].map((pct) => (
              <button
                key={pct}
                onClick={() => {
                  setQuotaBoost(pct);
                  playSound('tick');
                }}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-mono font-semibold border cursor-pointer hover:opacity-80 ${theme.border} ${theme.surfaceAlt}`}
              >
                {pct}% Load
              </button>
            ))}
          </div>
        </div>

        {/* Card 4: Interactive Team Avatar Stack */}
        <div
          style={{ ...springStyle, borderRadius: `${cardRadius}px` }}
          className={`p-5 border flex flex-col justify-between ${theme.cardBg} ${theme.border}`}
        >
          <div>
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold">Active Reviewers</h3>
              <Users className="w-4 h-4" style={{ color: theme.accentHex }} />
            </div>
            <p className={`text-xs ${theme.textMuted}`}>Hover avatars for spring lift & role badge</p>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center -space-x-2.5">
              {teamMembers.map((member, i) => {
                const isHov = hoveredAvatar === i;
                return (
                  <button
                    key={member.initials}
                    onMouseEnter={() => {
                      setHoveredAvatar(i);
                      playSound('tick');
                    }}
                    onMouseLeave={() => setHoveredAvatar(null)}
                    style={{
                      ...springStyle,
                      transform: isHov ? 'translateY(-6px) scale(1.14)' : 'translateY(0) scale(1)',
                      zIndex: isHov ? 20 : 10 - i,
                      backgroundColor: isHov ? theme.accentHex : undefined,
                      borderColor: theme.accentHex,
                    }}
                    className={`w-10 h-10 rounded-full border-2 font-bold text-xs flex items-center justify-center cursor-pointer shadow-md ${
                      isHov ? accentBtnText : `${theme.surfaceAlt} ${theme.text}`
                    }`}
                  >
                    {member.initials}
                  </button>
                );
              })}
            </div>

            <div className="text-right">
              <div className="text-xs font-bold">
                {hoveredAvatar !== null ? teamMembers[hoveredAvatar].name : '4 Online'}
              </div>
              <div className={`text-[11px] ${theme.textMuted}`}>
                {hoveredAvatar !== null ? teamMembers[hoveredAvatar].role : 'Ready to ship'}
              </div>
            </div>
          </div>
        </div>

        {/* Card 5: Magnetic Instant Deploy CTA Card */}
        <div
          style={{
            ...springStyle,
            borderRadius: `${cardRadius}px`,
            boxShadow: `0 18px 36px -14px ${theme.accentHex}${glowAlpha}`,
          }}
          className={`p-5 border md:col-span-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${theme.cardBg} ${theme.borderStrong}`}
        >
          <div>
            <div className="flex items-center gap-2">
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase"
                style={{ backgroundColor: theme.badgeBg, color: theme.accentHex }}
              >
                Zero-Downtime Release
              </span>
              <span className={`text-xs font-mono ${theme.textMuted}`}>v2026.4</span>
            </div>
            <h3 className="text-base font-extrabold mt-1.5">
              Ship production spring micro-interactions in seconds
            </h3>
            <p className={`text-xs mt-0.5 ${theme.textMuted}`}>
              Every button, drawer, and toggle inherits your live studio theme & spring curve.
            </p>
          </div>

          <button
            onClick={() => {
              setCtaPulse(true);
              playSound('success');
              setTimeout(() => setCtaPulse(false), 500);
            }}
            style={{
              ...springStyle,
              borderRadius: `${Math.max(10, cardRadius - 4)}px`,
              backgroundColor: theme.accentHex,
              transform: ctaPulse ? 'scale(0.93)' : 'scale(1)',
            }}
            className={`px-5 py-3 text-xs font-bold flex items-center gap-2 shrink-0 cursor-pointer hover:scale-105 shadow-lg ${accentBtnText}`}
          >
            <Zap className="w-4 h-4" />
            <span>{ctaPulse ? 'Deployed!' : 'Trigger Release'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. EXPORT SAAS UI JSX MODAL
// ============================================================================

function ExportSaasModal({ isOpen, onClose, theme, motion, cardRadius, playSound }) {
  const [copied, setCopied] = useState(false);

  const generatedJsx = useMemo(() => {
    return `import React, { useState } from 'react';
import { Sparkles, Check, ArrowRight } from 'lucide-react';

// Generated by SpringLab Studio — Interactive SaaS Pricing Component
// Theme: ${theme.name} (${theme.accentHex})
// Motion Curve: ${motion.name} -> ${motion.bezier} (${motion.durationMs}ms)

export function InteractiveSaasPricing() {
  const [annual, setAnnual] = useState(true);
  const [seats, setSeats] = useState(15);

  const springTransition = {
    transitionProperty: 'all',
    transitionDuration: '${motion.durationMs}ms',
    transitionTimingFunction: '${motion.bezier}',
  };

  const plans = [
    {
      name: 'Starter',
      price: Math.round((29 + Math.max(0, seats - 5) * 4) * (annual ? 0.75 : 1)),
      popular: false,
      features: [\`\${seats} team seats\`, '150k AI workflow runs', 'Real-time webhooks'],
    },
    {
      name: 'Pro Growth',
      price: Math.round((79 + Math.max(0, seats - 5) * 9) * (annual ? 0.75 : 1)),
      popular: true,
      features: [\`\${seats} priority seats\`, '675k GPU runs/mo', 'SAML SSO & audit logs'],
    },
    {
      name: 'Enterprise Scale',
      price: Math.round((199 + Math.max(0, seats - 5) * 16) * (annual ? 0.75 : 1)),
      popular: false,
      features: ['Unlimited workspaces', 'Dedicated VPC cluster', '99.99% uptime SLA'],
    },
  ];

  return (
    <section className="max-w-5xl mx-auto p-6">
      {/* Spring Billing Toggle */}
      <div className="flex flex-col items-center gap-4 mb-8">
        <div className="relative inline-flex p-1 rounded-full bg-slate-900 border border-white/10">
          <div
            style={{
              ...springTransition,
              backgroundColor: '${theme.accentHex}',
              transform: annual ? 'translateX(100%)' : 'translateX(0%)',
              width: 'calc(50% - 4px)',
            }}
            className="absolute top-1 bottom-1 left-1 rounded-full"
          />
          <button
            onClick={() => setAnnual(false)}
            className="relative z-10 w-28 py-1.5 text-xs font-semibold text-white"
          >
            Monthly
          </button>
          <button
            onClick={() => setAnnual(true)}
            className="relative z-10 w-28 py-1.5 text-xs font-semibold text-white"
          >
            Annual -25%
          </button>
        </div>

        <input
          type="range"
          min={5}
          max={100}
          step={5}
          value={seats}
          onChange={(e) => setSeats(Number(e.target.value))}
          style={{ accentColor: '${theme.accentHex}' }}
          className="w-64"
        />
      </div>

      {/* Pricing Tier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {plans.map((plan) => (
          <div
            key={plan.name}
            style={{
              ...springTransition,
              borderRadius: '${cardRadius}px',
              borderColor: plan.popular ? '${theme.accentHex}' : 'rgba(255,255,255,0.12)',
            }}
            className="p-6 border bg-slate-950 text-white hover:-translate-y-1.5"
          >
            <h3 className="text-base font-bold">{plan.name}</h3>
            <div className="text-3xl font-extrabold mt-3">\${plan.price}/mo</div>
            <ul className="mt-4 space-y-2 text-xs text-slate-400">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5" style={{ color: '${theme.accentHex}' }} />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
            <button
              style={{
                ...springTransition,
                borderRadius: '${Math.max(8, cardRadius - 6)}px',
                backgroundColor: '${theme.accentHex}',
              }}
              className="mt-6 w-full py-2.5 text-xs font-bold text-white flex items-center justify-center gap-1.5"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}`;
  }, [theme, motion, cardRadius]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedJsx);
      setCopied(true);
      playSound('success');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const el = document.createElement('textarea');
      el.value = generatedJsx;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const accentBtnText = theme.invertAccentText ? 'text-black' : 'text-white';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
      <div
        className={`w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[88vh] ${theme.surface} ${theme.borderStrong} ${theme.text}`}
      >
        <div className={`px-5 py-4 border-b flex items-center justify-between gap-3 ${theme.border}`}>
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: theme.badgeBg, color: theme.accentHex }}
            >
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold">Export SaaS Pricing & Motion JSX</h2>
              <p className={`text-xs ${theme.textMuted}`}>
                {theme.name} • {motion.name} • {cardRadius}px radius
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              style={{ backgroundColor: copied ? '#10B981' : theme.accentHex }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm ${
                copied ? 'text-white' : accentBtnText
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy JSX Code'}</span>
            </button>

            <button
              onClick={onClose}
              className={`p-1.5 rounded-lg border cursor-pointer ${theme.border} hover:opacity-75`}
              aria-label="Close Export Modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-4 overflow-auto flex-1 bg-[#06080D] text-slate-200">
          <pre className="text-xs font-mono leading-relaxed whitespace-pre overflow-x-auto">
            <code>{generatedJsx}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. MAIN SPRINGLAB STUDIO APPLICATION SHELL
// ============================================================================

export default function App() {
  const [studio, setStudio] = useState(() => {
    try {
      const saved = localStorage.getItem('springlab_saas_studio_v2');
      if (saved) return { ...DEFAULT_STUDIO_STATE, ...JSON.parse(saved) };
    } catch {
      // Ignore storage access errors
    }
    return DEFAULT_STUDIO_STATE;
  });

  const [exportOpen, setExportOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('springlab_saas_studio_v2', JSON.stringify(studio));
    } catch {
      // Ignore storage access errors
    }
  }, [studio]);

  const theme = BRAND_THEMES.find((t) => t.id === studio.themeId) || BRAND_THEMES[0];
  const motion = MOTION_PRESETS.find((m) => m.id === studio.motionId) || MOTION_PRESETS[0];
  const { playSound } = useTactileSound(studio.soundEnabled);
  const accentBtnText = theme.invertAccentText ? 'text-black' : 'text-white';

  const handleReset = () => {
    setStudio(DEFAULT_STUDIO_STATE);
    playSound('toggle');
  };

  return (
    <div
      className={`min-h-screen lg:h-screen lg:overflow-hidden flex flex-col transition-colors duration-200 ${theme.appBg} ${theme.text}`}
    >
      {/* ====================================================================
          1. CLEAN TOP STUDIO HEADER
         ==================================================================== */}
      <header
        className={`shrink-0 px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 ${theme.surface} ${theme.border}`}
      >
        {/* Custom SVG Spring-Pill Logo + Studio Title */}
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center border shadow-xs"
            style={{
              backgroundColor: theme.badgeBg,
              borderColor: theme.accentHex + '45',
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <rect
                x="2.5"
                y="6"
                width="19"
                height="12"
                rx="6"
                stroke={theme.accentHex}
                strokeWidth="2.1"
              />
              <circle cx="15.5" cy="12" r="3.2" fill={theme.accentHex} />
              <circle cx="8" cy="12" r="1.4" fill={theme.accentHex} opacity="0.55" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-extrabold tracking-tight">SpringLab Studio</h1>
              <span
                className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide"
                style={{ backgroundColor: theme.badgeBg, color: theme.accentHex }}
              >
                SaaS Pricing & Motion UI Lab
              </span>
            </div>
            <p className={`text-[11px] ${theme.textMuted}`}>
              Interactive Storefront, Dynamic Island & Tactile Bento Showcase
            </p>
          </div>
        </div>

        {/* 3 Rich Interactive SaaS Showcase Tabs */}
        <nav
          className={`flex items-center p-1 rounded-xl border overflow-x-auto max-w-full ${theme.surfaceAlt} ${theme.border}`}
        >
          {[
            {
              id: 'pricing',
              label: 'Interactive SaaS Pricing & Checkout',
              shortLabel: 'SaaS Pricing',
              icon: CreditCard,
            },
            {
              id: 'island',
              label: 'Dynamic Island & Live SaaS Alerts',
              shortLabel: 'Dynamic Island',
              icon: Bell,
            },
            {
              id: 'bento',
              label: 'Tactile SaaS Bento & Micro-Controls',
              shortLabel: 'SaaS Bento',
              icon: Layers,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = studio.activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setStudio((prev) => ({ ...prev, activeTab: tab.id }));
                  playSound('toggle');
                }}
                style={isActive ? { backgroundColor: theme.accentHex } : {}}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  isActive ? `${accentBtnText} shadow-sm` : `${theme.textMuted} hover:${theme.text}`
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xl:inline">{tab.label}</span>
                <span className="xl:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Sound Toggle & Primary Export SaaS UI JSX Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              setStudio((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            title={studio.soundEnabled ? 'Mute Tactile Sound' : 'Enable Tactile Sound'}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${theme.surfaceAlt} ${theme.border} hover:opacity-80`}
          >
            {studio.soundEnabled ? (
              <Volume2 className="w-4 h-4" style={{ color: theme.accentHex }} />
            ) : (
              <VolumeX className={`w-4 h-4 ${theme.textMuted}`} />
            )}
          </button>

          <button
            onClick={() => {
              setExportOpen(true);
              playSound('toggle');
            }}
            style={{
              backgroundColor: theme.accentHex,
              boxShadow: `0 6px 18px -4px ${theme.accentGlow}`,
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition-all ${accentBtnText}`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Export SaaS UI JSX</span>
          </button>
        </div>
      </header>

      {/* ====================================================================
          2. MAIN WORKSPACE: CENTER SAAS STAGE + DOCKED RIGHT CUSTOMIZER
         ==================================================================== */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* CENTER SHOWCASE STAGE */}
        <main className="flex-1 min-w-0 min-h-0 p-3 sm:p-4 overflow-y-auto lg:overflow-hidden flex flex-col">
          <div
            className={`flex-1 min-h-0 rounded-2xl border overflow-hidden shadow-sm ${theme.surface} ${theme.border}`}
          >
            {studio.activeTab === 'pricing' && (
              <SaasPricingShowcase
                theme={theme}
                motion={motion}
                cardRadius={studio.cardRadius}
                glowIntensity={studio.glowIntensity}
                playSound={playSound}
              />
            )}
            {studio.activeTab === 'island' && (
              <DynamicIslandShowcase
                theme={theme}
                motion={motion}
                cardRadius={studio.cardRadius}
                playSound={playSound}
              />
            )}
            {studio.activeTab === 'bento' && (
              <TactileBentoShowcase
                theme={theme}
                motion={motion}
                cardRadius={studio.cardRadius}
                glowIntensity={studio.glowIntensity}
                playSound={playSound}
              />
            )}
          </div>
        </main>

        {/* ==================================================================
            3. CLEAN DOCKED RIGHT STUDIO CUSTOMIZER SIDEBAR (w-80 / w-96)
           ================================================================== */}
        <aside
          className={`w-full lg:w-96 shrink-0 border-t lg:border-t-0 lg:border-l flex flex-col overflow-y-auto ${theme.surface} ${theme.border}`}
        >
          <div className="p-4 flex flex-col gap-5">
            {/* SECTION 1: 6 FLAGSHIP BRAND THEMES */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  <h2 className="text-xs font-bold uppercase tracking-wider">
                    Flagship Brand Themes
                  </h2>
                </div>
                <span className={`text-[10px] font-mono ${theme.textSubtle}`}>6 Palettes</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                {BRAND_THEMES.map((item) => {
                  const isSelected = item.id === studio.themeId;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setStudio((prev) => ({ ...prev, themeId: item.id }));
                        playSound('toggle');
                      }}
                      style={
                        isSelected
                          ? {
                              borderColor: theme.accentHex,
                              backgroundColor: theme.badgeBg,
                            }
                          : {}
                      }
                      className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                        isSelected ? '' : `${theme.surfaceAlt} ${theme.border} hover:opacity-90`
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          style={{
                            backgroundColor: item.swatchBg,
                            borderColor: item.accentHex,
                          }}
                          className="w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 shadow-xs"
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: item.accentHex }}
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{item.name}</div>
                          <div className={`text-[11px] truncate ${theme.textMuted}`}>
                            {item.desc}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <Check
                          className="w-4 h-4 shrink-0"
                          style={{ color: theme.accentHex }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION 2: SPRING MOTION FEEL PRESETS */}
            <div className={`pt-4 border-t ${theme.border}`}>
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  <h2 className="text-xs font-bold uppercase tracking-wider">
                    Spring Motion Feel
                  </h2>
                </div>
                <span className="text-[10px] font-mono" style={{ color: theme.accentHex }}>
                  {motion.durationMs}ms
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {MOTION_PRESETS.map((preset) => {
                  const isSelected = preset.id === studio.motionId;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => {
                        setStudio((prev) => ({ ...prev, motionId: preset.id }));
                        playSound('toggle');
                      }}
                      style={
                        isSelected
                          ? {
                              borderColor: theme.accentHex,
                              backgroundColor: theme.badgeBg,
                            }
                          : {}
                      }
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected ? '' : `${theme.surfaceAlt} ${theme.border} hover:opacity-90`
                      }`}
                    >
                      <div className="text-xs font-bold leading-tight">{preset.name}</div>
                      <div
                        className="text-[10px] font-mono mt-1"
                        style={{ color: isSelected ? theme.accentHex : undefined }}
                      >
                        {preset.tag}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION 3: SURFACE & CARD GEOMETRY SLIDERS */}
            <div className={`pt-4 border-t ${theme.border}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" style={{ color: theme.accentHex }} />
                  <h2 className="text-xs font-bold uppercase tracking-wider">
                    Surface & Card Geometry
                  </h2>
                </div>

                <button
                  onClick={handleReset}
                  className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md border cursor-pointer ${theme.border} ${theme.textMuted} hover:${theme.text}`}
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset Defaults
                </button>
              </div>

              <div className="space-y-3.5">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className={theme.textMuted}>Card Border Radius</span>
                    <span className="font-mono font-bold" style={{ color: theme.accentHex }}>
                      {studio.cardRadius}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={28}
                    step={2}
                    value={studio.cardRadius}
                    onChange={(e) =>
                      setStudio((prev) => ({ ...prev, cardRadius: Number(e.target.value) }))
                    }
                    style={{ accentColor: theme.accentHex }}
                    className="w-full h-1.5 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className={theme.textMuted}>Elevation & Border Glow</span>
                    <span className="font-mono font-bold" style={{ color: theme.accentHex }}>
                      {studio.glowIntensity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={studio.glowIntensity}
                    onChange={(e) =>
                      setStudio((prev) => ({ ...prev, glowIntensity: Number(e.target.value) }))
                    }
                    style={{ accentColor: theme.accentHex }}
                    className="w-full h-1.5 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ====================================================================
          4. EXPORT SAAS UI JSX MODAL
         ==================================================================== */}
      <ExportSaasModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        theme={theme}
        motion={motion}
        cardRadius={studio.cardRadius}
        playSound={playSound}
      />
    </div>
  );
}