import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Activity,
  Sliders,
  Code2,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Sparkles,
  MousePointer,
  Layers,
  Zap,
  Move,
  Bell,
  ArrowUpRight,
  Smartphone,
} from 'lucide-react';

// ============================================================================
// 1. SPRING PHYSICS PRESETS, THEMES & ACCENT TOKENS
// ============================================================================

const SPRING_PRESETS = [
  {
    id: 'ios-island',
    name: 'iOS Dynamic Island',
    badge: '6% Overshoot',
    desc: 'Crisp, quick settle, subtle Apple-like elasticity',
    stiffness: 340,
    damping: 26,
    mass: 1.0,
    impulse: 720,
  },
  {
    id: 'linear-pop',
    name: 'Linear Snappy Micro-Pop',
    badge: 'Ultra-Fast',
    desc: 'Instantaneous response for command menus & popovers',
    stiffness: 520,
    damping: 32,
    mass: 0.7,
    impulse: 880,
  },
  {
    id: 'stripe-drawer',
    name: 'Stripe Velvety Drawer',
    badge: '0% Bounce',
    desc: 'Smooth, zero-overshoot luxury glide for sheets',
    stiffness: 210,
    damping: 29,
    mass: 1.0,
    impulse: 600,
  },
  {
    id: 'rubber-bounce',
    name: 'Playful Rubber Bounce',
    badge: 'High Energy',
    desc: 'Lively multi-oscillation spring for playful cards',
    stiffness: 290,
    damping: 11,
    mass: 1.1,
    impulse: 950,
  },
  {
    id: 'critical-precision',
    name: 'Critically Damped Precision',
    badge: 'ζ = 1.00',
    desc: 'Fastest possible arrival with zero overshoot',
    stiffness: 324,
    damping: 36,
    mass: 1.0,
    impulse: 760,
  },
];

const THEMES = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Physics Lab',
    bg: 'bg-[#090B10]',
    surface: 'bg-[#10131C]',
    surfaceAlt: 'bg-[#161B26]',
    border: 'border-white/[0.08]',
    borderStrong: 'border-white/[0.15]',
    text: 'text-slate-100',
    textMuted: 'text-slate-400',
    textSubtle: 'text-slate-500',
    gridColor: 'rgba(255, 255, 255, 0.045)',
    gridMajor: 'rgba(255, 255, 255, 0.09)',
    canvasBg: '#0C0F17',
    canvasGrid: 'rgba(255,255,255,0.06)',
    canvasText: '#94A3B8',
    isDark: true,
  },
  daylight: {
    id: 'daylight',
    label: 'Crisp Apple Daylight',
    bg: 'bg-[#F3F5F8]',
    surface: 'bg-white',
    surfaceAlt: 'bg-[#F8FAFC]',
    border: 'border-slate-200/90',
    borderStrong: 'border-slate-300',
    text: 'text-slate-900',
    textMuted: 'text-slate-600',
    textSubtle: 'text-slate-400',
    gridColor: 'rgba(15, 23, 42, 0.045)',
    gridMajor: 'rgba(15, 23, 42, 0.09)',
    canvasBg: '#FFFFFF',
    canvasGrid: 'rgba(15,23,42,0.07)',
    canvasText: '#475569',
    isDark: false,
  },
  blueprint: {
    id: 'blueprint',
    label: 'Midnight Blueprint',
    bg: 'bg-[#061326]',
    surface: 'bg-[#0A1C36]',
    surfaceAlt: 'bg-[#0E2547]',
    border: 'border-sky-400/15',
    borderStrong: 'border-sky-400/30',
    text: 'text-sky-50',
    textMuted: 'text-sky-200/75',
    textSubtle: 'text-sky-300/50',
    gridColor: 'rgba(56, 189, 248, 0.07)',
    gridMajor: 'rgba(56, 189, 248, 0.14)',
    canvasBg: '#07172E',
    canvasGrid: 'rgba(56, 189, 248, 0.1)',
    canvasText: '#7DD3FC',
    isDark: true,
  },
};

const ACCENTS = [
  { id: 'indigo', name: 'Linear Indigo', hex: '#6366F1', glow: 'rgba(99, 102, 241, 0.35)' },
  { id: 'sky', name: 'Apple Cyan', hex: '#0EA5E9', glow: 'rgba(14, 165, 233, 0.35)' },
  { id: 'emerald', name: 'Oscilloscope Emerald', hex: '#10B981', glow: 'rgba(16, 185, 129, 0.35)' },
  { id: 'amber', name: 'Tactile Amber', hex: '#F59E0B', glow: 'rgba(245, 158, 11, 0.35)' },
  { id: 'rose', name: 'Kinetic Rose', hex: '#F43F5E', glow: 'rgba(244, 63, 94, 0.35)' },
];

const DEFAULT_CONFIG = {
  presetId: 'ios-island',
  stiffness: 340,
  damping: 26,
  mass: 1.0,
  impulse: 720,
  accentId: 'indigo',
  themeId: 'obsidian',
  soundEnabled: true,
};

// ============================================================================
// 2. ANALYTICAL & NUMERICAL DAMPED HARMONIC OSCILLATOR MATH
// ============================================================================

/**
 * Computes exact spring physics metrics and unit step response curve x(t) from 0 -> 1
 * Equation: m * x'' + c * x' + k * (x - 1) = 0, with x(0) = 0, x'(0) = 0
 */
function analyzeSpring(stiffness, damping, mass) {
  const k = Math.max(1, stiffness);
  const c = Math.max(0.1, damping);
  const m = Math.max(0.1, mass);

  const omega0 = Math.sqrt(k / m); // Undamped natural frequency (rad/s)
  const zeta = c / (2 * Math.sqrt(k * m)); // Damping ratio

  let regime = 'Critically Damped';
  if (zeta < 0.985) regime = 'Underdamped';
  else if (zeta > 1.015) regime = 'Overdamped';

  // Exact analytical unit step response x(t) where x(0)=0, x(infinity)=1
  const evaluateStep = (tSec) => {
    if (tSec <= 0) return 0;
    if (zeta < 1 - 1e-5) {
      const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
      const decay = Math.exp(-zeta * omega0 * tSec);
      const cosTerm = Math.cos(omegaD * tSec);
      const sinTerm = (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(omegaD * tSec);
      return 1 - decay * (cosTerm + sinTerm);
    } else if (Math.abs(zeta - 1) <= 1e-5) {
      const decay = Math.exp(-omega0 * tSec);
      return 1 - decay * (1 + omega0 * tSec);
    } else {
      const s = Math.sqrt(zeta * zeta - 1);
      const r1 = -omega0 * (zeta - s);
      const r2 = -omega0 * (zeta + s);
      const c1 = r2 / (r2 - r1);
      const c2 = -r1 / (r2 - r1);
      return 1 - (c1 * Math.exp(r1 * tSec) + c2 * Math.exp(r2 * tSec));
    }
  };

  // Sample 0 to 1500ms at 1ms intervals to compute exact Peak Overshoot & 2% Settling Time
  const durationMs = 1500;
  const samples = [];
  let maxVal = 0;
  let settlingMs = durationMs;

  for (let ms = 0; ms <= durationMs; ms += 2) {
    const t = ms / 1000;
    const val = evaluateStep(t);
    samples.push({ ms, val });
    if (val > maxVal) maxVal = val;
  }

  // Find last time |val - 1| > 0.015 (1.5% settling band)
  let lastOutsideMs = 0;
  for (let ms = 0; ms <= 3000; ms += 2) {
    const val = evaluateStep(ms / 1000);
    if (Math.abs(val - 1) > 0.015) {
      lastOutsideMs = ms;
    }
  }
  settlingMs = Math.min(3000, Math.max(40, lastOutsideMs));

  const overshootPct = zeta < 1 ? Math.max(0, (maxVal - 1) * 100) : 0;

  return {
    omega0,
    zeta,
    regime,
    overshootPct,
    settlingMs,
    samples,
    evaluateStep,
  };
}

/**
 * Generates high-precision CSS `linear(...)` easing string from spring step response
 */
function generateCssLinearEasing(evaluateStep, settlingMs) {
  const duration = Math.max(250, Math.min(2000, Math.round(settlingMs * 1.15)));
  const points = [];
  const steps = 42;
  for (let i = 0; i <= steps; i++) {
    const progress = i / steps;
    const tSec = (progress * duration) / 1000;
    const val = i === steps ? 1 : evaluateStep(tSec);
    points.push(val.toFixed(4));
  }
  return {
    duration,
    easing: `linear(${points.join(', ')})`,
  };
}

// ============================================================================
// 3. NATIVE WEB AUDIO TACTILE SYNTHESIZER (ZERO EXTERNAL FILES)
// ============================================================================

function useTactileAudio(enabled) {
  const ctxRef = useRef(null);

  const getContext = useCallback(() => {
    if (!enabled) return null;
    if (!ctxRef.current && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctxRef.current = new AudioCtx();
      }
    }
    if (ctxRef.current && ctxRef.current.state === 'suspended') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, [enabled]);

  const playTick = useCallback(
    (type = 'tick', intensity = 1) => {
      const ctx = getContext();
      if (!ctx) return;
      try {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        if (type === 'tick') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(980, now);
          osc.frequency.exponentialRampToValueAtTime(240, now + 0.028);
          gain.gain.setValueAtTime(0.06 * intensity, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
        } else if (type === 'fling') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(220, now);
          osc.frequency.exponentialRampToValueAtTime(560, now + 0.075);
          gain.gain.setValueAtTime(0.08 * intensity, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        } else if (type === 'snap') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(840, now + 0.042);
          gain.gain.setValueAtTime(0.07 * intensity, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        } else if (type === 'impulse') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(170, now);
          osc.frequency.exponentialRampToValueAtTime(490, now + 0.09);
          gain.gain.setValueAtTime(0.09, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);
        }

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.11);
      } catch {
        // Ignore browser autoplay restrictions until first gesture
      }
    },
    [getContext]
  );

  return { playTick };
}

// ============================================================================
// 4. REAL-TIME 60FPS HTML5 CANVAS OSCILLATION & OVERSHOOT PLOTTER
// ============================================================================

function SpringCurveCanvas({
  analysis,
  accent,
  theme,
  pulseTimestamp,
  onReplayPulse,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    let animId;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');

    const render = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(280, Math.floor(rect.width));
      const height = Math.max(190, Math.floor(rect.height));

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Clear background
      ctx.fillStyle = theme.canvasBg;
      ctx.fillRect(0, 0, width, height);

      const padLeft = 46;
      const padRight = 24;
      const padTop = 26;
      const padBottom = 30;
      const plotW = Math.max(100, width - padLeft - padRight);
      const plotH = Math.max(80, height - padTop - padBottom);

      // Y-axis range: -0.15 to max(1.45, peak + 0.12)
      const peakVal = 1 + analysis.overshootPct / 100;
      const yMin = -0.12;
      const yMax = Math.max(1.38, peakVal + 0.14);
      const ySpan = yMax - yMin;

      const toX = (ms) => padLeft + (ms / 1500) * plotW;
      const toY = (val) => padTop + plotH - ((val - yMin) / ySpan) * plotH;

      // Subtle vertical time grid (0ms, 250ms, 500ms, 750ms, 1000ms, 1250ms, 1500ms)
      ctx.strokeStyle = theme.canvasGrid;
      ctx.lineWidth = 1;
      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = theme.canvasText;
      ctx.textAlign = 'center';

      for (let ms = 0; ms <= 1500; ms += 250) {
        const x = toX(ms);
        ctx.beginPath();
        ctx.moveTo(x, padTop);
        ctx.lineTo(x, padTop + plotH);
        ctx.stroke();
        ctx.fillText(`${ms}ms`, x, padTop + plotH + 17);
      }

      // Horizontal baseline (0%)
      const yZero = toY(0);
      ctx.strokeStyle = theme.canvasGrid;
      ctx.beginPath();
      ctx.moveTo(padLeft, yZero);
      ctx.lineTo(padLeft + plotW, yZero);
      ctx.stroke();

      ctx.textAlign = 'right';
      ctx.fillText('0%', padLeft - 8, yZero + 3);

      // Target Equilibrium Line (100% / 1.0)
      const yTarget = toY(1);
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = theme.isDark ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.28)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(padLeft, yTarget);
      ctx.lineTo(padLeft + plotW, yTarget);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = theme.canvasText;
      ctx.fillText('100%', padLeft - 8, yTarget + 3);

      // Settling time vertical marker
      if (analysis.settlingMs < 1480) {
        const xSettle = toX(analysis.settlingMs);
        ctx.save();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = accent.hex + '75';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(xSettle, padTop);
        ctx.lineTo(xSettle, padTop + plotH);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = accent.hex;
        ctx.textAlign = 'left';
        ctx.fillText(`Settle ${analysis.settlingMs}ms`, Math.min(xSettle + 5, width - 90), padTop + 11);
      }

      // Area fill under spring curve
      const grad = ctx.createLinearGradient(0, padTop, 0, padTop + plotH);
      grad.addColorStop(0, accent.hex + '33');
      grad.addColorStop(1, accent.hex + '02');

      ctx.beginPath();
      ctx.moveTo(toX(0), yZero);
      for (let i = 0; i < analysis.samples.length; i++) {
        const pt = analysis.samples[i];
        ctx.lineTo(toX(pt.ms), toY(pt.val));
      }
      ctx.lineTo(toX(1500), yZero);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Main 60fps analytical curve stroke
      ctx.beginPath();
      for (let i = 0; i < analysis.samples.length; i++) {
        const pt = analysis.samples[i];
        const x = toX(pt.ms);
        const y = toY(pt.val);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = accent.hex;
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Peak Overshoot highlight dot
      if (analysis.overshootPct > 0.4) {
        let peakSample = analysis.samples[0];
        for (const s of analysis.samples) {
          if (s.val > peakSample.val) peakSample = s;
        }
        const px = toX(peakSample.ms);
        const py = toY(peakSample.val);
        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = theme.canvasBg;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = accent.hex;
        ctx.stroke();
      }

      // Live glowing tracer dot triggered on impulse / fling / preset change
      const elapsedMs = performance.now() - pulseTimestamp;
      if (elapsedMs >= 0 && elapsedMs <= 1650) {
        const clampedMs = Math.min(1500, elapsedMs);
        const val = analysis.evaluateStep(clampedMs / 1000);
        const tx = toX(clampedMs);
        const ty = toY(val);

        // Outer halo
        ctx.beginPath();
        ctx.arc(tx, ty, 11, 0, Math.PI * 2);
        ctx.fillStyle = accent.hex + '30';
        ctx.fill();

        // Inner bright core
        ctx.beginPath();
        ctx.arc(tx, ty, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = accent.hex;
        ctx.stroke();
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [analysis, accent, theme, pulseTimestamp]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-inherit">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4" style={{ color: accent.hex }} />
          <span className="text-xs font-semibold tracking-wide uppercase">
            Real-Time Step Response & Overshoot Curve
          </span>
          <span
            className="text-[11px] font-mono px-2 py-0.5 rounded-full font-medium"
            style={{
              backgroundColor: accent.hex + '1A',
              color: accent.hex,
            }}
          >
            {analysis.regime} (ζ = {analysis.zeta.toFixed(2)})
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className={theme.textMuted}>Overshoot:</span>
            <span className="font-semibold" style={{ color: accent.hex }}>
              {analysis.overshootPct.toFixed(1)}%
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className={theme.textMuted}>Settling:</span>
            <span className="font-semibold">{analysis.settlingMs}ms</span>
          </div>
          <button
            onClick={onReplayPulse}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-sans font-medium border transition-colors ${theme.border} hover:opacity-80`}
            title="Replay Tracer Pulse"
          >
            <Play className="w-3 h-3" style={{ color: accent.hex }} />
            Trace
          </button>
        </div>
      </div>

      <div ref={containerRef} className="relative flex-1 min-h-[195px] w-full">
        <canvas ref={canvasRef} className="block w-full h-full" />
      </div>
    </div>
  );
}

// ============================================================================
// 5. SANDBOX 1: ELASTIC FLING CARD & DYNAMIC ISLAND (2D SPRING SOLVER)
// ============================================================================

function ElasticFlingStage({
  stiffness,
  damping,
  mass,
  impulse,
  accent,
  theme,
  playTick,
  onTriggerPulse,
  externalImpulseTrigger,
}) {
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [telemetry, setTelemetry] = useState({ x: 0, y: 0, vx: 0, vy: 0, isDragging: false });

  // Refs for 60fps spring solver (both 2D Card and 1D Dynamic Island morph)
  const cardRef = useRef(null);
  const vectorLineRef = useRef(null);
  const vectorHeadRef = useRef(null);
  const islandRef = useRef(null);

  const physRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    isDragging: false,
    dragOffsetX: 0,
    dragOffsetY: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    lastPointerTime: 0,
    // Dynamic island morph spring (0 = compact pill, 1 = expanded live activity)
    islandVal: 0,
    islandVel: 0,
    islandTarget: 0,
  });

  // Update target when islandExpanded toggles
  useEffect(() => {
    physRef.current.islandTarget = islandExpanded ? 1 : 0;
  }, [islandExpanded]);

  // Handle external "+240px Impulse" button trigger
  useEffect(() => {
    if (externalImpulseTrigger === 0) return;
    const p = physRef.current;
    p.isDragging = false;
    p.x = 165;
    p.y = -28;
    p.vx = impulse * 0.45;
    p.vy = -impulse * 0.18;
  }, [externalImpulseTrigger, impulse]);

  // 60fps Damped Harmonic Oscillator Loop: F = -k * x - c * v
  useEffect(() => {
    let rafId;
    let lastTime = performance.now();
    let frameCount = 0;

    const tick = (now) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      // Clamp dt for tab-switch safety and sub-step for rock-solid high-stiffness stability
      const dt = Math.min(rawDt, 0.032);
      const subSteps = 4;
      const subDt = dt / subSteps;

      const p = physRef.current;

      if (!p.isDragging) {
        for (let i = 0; i < subSteps; i++) {
          const fx = -stiffness * p.x - damping * p.vx;
          const fy = -stiffness * p.y - damping * p.vy;
          const ax = fx / mass;
          const ay = fy / mass;
          p.vx += ax * subDt;
          p.vy += ay * subDt;
          p.x += p.vx * subDt;
          p.y += p.vy * subDt;
        }
        // Snap micro-jitter when virtually at rest
        if (Math.hypot(p.x, p.y) < 0.04 && Math.hypot(p.vx, p.vy) < 0.4) {
          p.x = 0;
          p.y = 0;
          p.vx = 0;
          p.vy = 0;
        }
      }

      // Dynamic Island 1D spring
      for (let i = 0; i < subSteps; i++) {
        const disp = p.islandVal - p.islandTarget;
        const fIsland = -stiffness * disp - damping * p.islandVel;
        const aIsland = fIsland / mass;
        p.islandVel += aIsland * subDt;
        p.islandVal += p.islandVel * subDt;
      }

      // Direct GPU transform update for zero-latency 60fps rendering
      if (cardRef.current) {
        const rot = Math.max(-18, Math.min(18, p.x * 0.055 + p.vx * 0.004));
        const scale = p.isDragging ? 1.035 : 1 + Math.min(0.05, Math.hypot(p.vx, p.vy) * 0.000018);
        cardRef.current.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      }

      // Update live displacement / velocity vector SVG overlay
      if (vectorLineRef.current && vectorHeadRef.current) {
        const dist = Math.hypot(p.x, p.y);
        if (dist > 3) {
          vectorLineRef.current.setAttribute('opacity', '1');
          vectorLineRef.current.setAttribute('x2', `${p.x}`);
          vectorLineRef.current.setAttribute('y2', `${p.y}`);
          vectorHeadRef.current.setAttribute('opacity', '1');
          vectorHeadRef.current.setAttribute('cx', `${p.x}`);
          vectorHeadRef.current.setAttribute('cy', `${p.y}`);
        } else {
          vectorLineRef.current.setAttribute('opacity', '0');
          vectorHeadRef.current.setAttribute('opacity', '0');
        }
      }

      // Update Dynamic Island dimensions smoothly with spring overshoot
      if (islandRef.current) {
        const t = p.islandVal;
        const w = 172 + t * 144; // 172px -> 316px
        const h = 36 + t * 46; // 36px -> 82px
        const r = 18 + t * 10; // 18px -> 28px
        islandRef.current.style.width = `${Math.max(140, w).toFixed(1)}px`;
        islandRef.current.style.height = `${Math.max(32, h).toFixed(1)}px`;
        islandRef.current.style.borderRadius = `${Math.max(14, r).toFixed(1)}px`;
      }

      frameCount++;
      if (frameCount % 3 === 0) {
        setTelemetry({
          x: p.x,
          y: p.y,
          vx: p.vx,
          vy: p.vy,
          isDragging: p.isDragging,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stiffness, damping, mass]);

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = physRef.current;
    p.isDragging = true;
    p.dragOffsetX = e.clientX - p.x;
    p.dragOffsetY = e.clientY - p.y;
    p.lastPointerX = e.clientX;
    p.lastPointerY = e.clientY;
    p.lastPointerTime = performance.now();
    p.vx = 0;
    p.vy = 0;
    playTick('tick', 0.9);
  };

  const handlePointerMove = (e) => {
    const p = physRef.current;
    if (!p.isDragging) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - p.lastPointerTime) / 1000);

    const nextX = Math.max(-240, Math.min(240, e.clientX - p.dragOffsetX));
    const nextY = Math.max(-110, Math.min(110, e.clientY - p.dragOffsetY));

    // Exponential moving average for smooth, realistic pointer throw velocity
    const instVx = (e.clientX - p.lastPointerX) / dt;
    const instVy = (e.clientY - p.lastPointerY) / dt;
    p.vx = p.vx * 0.45 + instVx * 0.55;
    p.vy = p.vy * 0.45 + instVy * 0.55;

    p.x = nextX;
    p.y = nextY;
    p.lastPointerX = e.clientX;
    p.lastPointerY = e.clientY;
    p.lastPointerTime = now;
  };

  const handlePointerUp = () => {
    const p = physRef.current;
    if (!p.isDragging) return;
    p.isDragging = false;
    // Clamp release velocity so flings feel energetic and controllable
    p.vx = Math.max(-1800, Math.min(1800, p.vx));
    p.vy = Math.max(-1400, Math.min(1400, p.vy));
    playTick('fling', 1);
    onTriggerPulse();
  };

  const totalDisp = Math.hypot(telemetry.x, telemetry.y);
  const totalVel = Math.hypot(telemetry.vx, telemetry.vy);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-between py-4 px-4 select-none overflow-hidden">
      {/* Top Interactive Dynamic Island Pill */}
      <div className="z-20 flex flex-col items-center">
        <button
          ref={islandRef}
          onClick={() => {
            setIslandExpanded((prev) => !prev);
            playTick('snap', 1);
            onTriggerPulse();
          }}
          style={{
            width: '172px',
            height: '36px',
            borderRadius: '18px',
            boxShadow: `0 12px 30px -8px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.12)`,
          }}
          className="bg-[#05070B] text-white px-3.5 flex items-center justify-between overflow-hidden cursor-pointer transition-colors hover:ring-2 hover:ring-white/20"
          title="Click to morph Dynamic Island with active spring physics"
        >
          {!islandExpanded ? (
            <div className="w-full flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: accent.hex }}
                />
                <span className="text-[11px] font-medium tracking-tight text-slate-200">
                  Dynamic Island
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Tap</span>
            </div>
          ) : (
            <div className="w-full flex items-center justify-between gap-3 py-1">
              <div className="flex items-center gap-2.5 text-left">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: accent.hex + '28', color: accent.hex }}
                >
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white leading-tight">
                    Spring Physics Active
                  </div>
                  <div className="text-[11px] text-slate-400 leading-tight mt-0.5">
                    k={stiffness} • c={damping} • m={mass}
                  </div>
                </div>
              </div>
              <span
                className="text-[10px] font-mono px-2 py-1 rounded-full font-semibold shrink-0"
                style={{ backgroundColor: accent.hex, color: '#fff' }}
              >
                LIVE
              </span>
            </div>
          )}
        </button>
      </div>

      {/* Center Equilibrium Target Crosshair + Vector Line + Draggable Spring Card */}
      <div className="relative flex-1 w-full flex items-center justify-center my-2">
        {/* Equilibrium Origin Crosshair */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className="w-28 h-28 rounded-full border border-dashed flex items-center justify-center"
            style={{ borderColor: accent.hex + '45' }}
          >
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: accent.hex + '80' }} />
          </div>
          <span
            className={`absolute translate-y-16 text-[10px] font-mono uppercase tracking-wider ${theme.textSubtle}`}
          >
            Equilibrium (0, 0)
          </span>
        </div>

        {/* SVG Tension Vector Line from Equilibrium (0,0) to Card Center */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
          viewBox="-300 -150 600 300"
          preserveAspectRatio="xMidYMid meet"
        >
          <line
            ref={vectorLineRef}
            x1="0"
            y1="0"
            x2="0"
            y2="0"
            stroke={accent.hex}
            strokeWidth="2"
            strokeDasharray="4 4"
            opacity="0"
          />
          <circle ref={vectorHeadRef} cx="0" cy="0" r="4.5" fill={accent.hex} opacity="0" />
        </svg>

        {/* Grab-and-Fling Spring Card */}
        <div
          ref={cardRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            touchAction: 'none',
            boxShadow: telemetry.isDragging
              ? `0 26px 48px -12px rgba(0,0,0,0.45), 0 0 0 2px ${accent.hex}`
              : `0 18px 36px -12px rgba(0,0,0,0.32), 0 0 0 1px ${accent.hex}40`,
          }}
          className={`relative z-10 w-64 sm:w-72 rounded-2xl p-4 cursor-grab active:cursor-grabbing border backdrop-blur-md transition-colors ${theme.surface} ${theme.borderStrong}`}
        >
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: accent.hex + '20', color: accent.hex }}
              >
                <Move className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold tracking-tight">Elastic Gesture Card</div>
                <div className={`text-[11px] ${theme.textMuted}`}>Drag & fling anywhere</div>
              </div>
            </div>
            <span
              className="text-[10px] font-mono px-2 py-0.5 rounded-md font-semibold"
              style={{ backgroundColor: accent.hex + '1E', color: accent.hex }}
            >
              60 FPS
            </span>
          </div>

          <div
            className={`grid grid-cols-2 gap-2 p-2.5 rounded-xl border text-[11px] font-mono ${theme.surfaceAlt} ${theme.border}`}
          >
            <div>
              <div className={theme.textSubtle}>OFFSET</div>
              <div className="font-semibold mt-0.5">
                {telemetry.x >= 0 ? '+' : ''}
                {telemetry.x.toFixed(0)}px, {telemetry.y >= 0 ? '+' : ''}
                {telemetry.y.toFixed(0)}px
              </div>
            </div>
            <div>
              <div className={theme.textSubtle}>VELOCITY</div>
              <div className="font-semibold mt-0.5" style={{ color: accent.hex }}>
                {Math.round(totalVel)} px/s
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Live Telemetry Pill */}
      <div
        className={`z-10 flex items-center gap-3 px-3 py-1 rounded-full border text-[11px] font-mono ${theme.surface} ${theme.border}`}
      >
        <span className={theme.textMuted}>
          pos:{' '}
          <strong className={theme.text}>
            {telemetry.x >= 0 ? '+' : ''}
            {totalDisp.toFixed(1)}px
          </strong>
        </span>
        <span className={theme.textSubtle}>•</span>
        <span className={theme.textMuted}>
          vel: <strong style={{ color: accent.hex }}>{Math.round(totalVel)} px/s</strong>
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// 6. SANDBOX 2: MAGNETIC BUTTON, TACTILE SWITCH & ELASTIC SLIDER
// ============================================================================

function MagneticControlsStage({
  stiffness,
  damping,
  mass,
  accent,
  theme,
  playTick,
  onTriggerPulse,
  externalImpulseTrigger,
}) {
  const [toggleOn, setToggleOn] = useState(true);
  const [sliderTarget, setSliderTarget] = useState(68);
  const [telemetry, setTelemetry] = useState({ magX: 0, magY: 0, vel: 0 });

  const magBtnRef = useRef(null);
  const thumbRef = useRef(null);
  const sliderKnobRef = useRef(null);
  const sliderFillRef = useRef(null);

  const stateRef = useRef({
    magX: 0,
    magY: 0,
    magVx: 0,
    magVy: 0,
    targetMagX: 0,
    targetMagY: 0,
    togglePos: 1,
    toggleVel: 0,
    toggleTarget: 1,
    sliderVal: 68,
    sliderVel: 0,
    sliderTarget: 68,
  });

  useEffect(() => {
    stateRef.current.toggleTarget = toggleOn ? 1 : 0;
  }, [toggleOn]);

  useEffect(() => {
    stateRef.current.sliderTarget = sliderTarget;
  }, [sliderTarget]);

  // Trigger impulse on all controls when header impulse button clicked
  useEffect(() => {
    if (externalImpulseTrigger === 0) return;
    const s = stateRef.current;
    s.magVx = 420;
    s.magVy = -180;
    setToggleOn((prev) => !prev);
    setSliderTarget((prev) => (prev > 50 ? 22 : 85));
  }, [externalImpulseTrigger]);

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();
    let frame = 0;

    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;
      const steps = 4;
      const h = dt / steps;
      const s = stateRef.current;

      for (let i = 0; i < steps; i++) {
        // 1. Magnetic button 2D spring
        const fx = -stiffness * (s.magX - s.targetMagX) - damping * s.magVx;
        const fy = -stiffness * (s.magY - s.targetMagY) - damping * s.magVy;
        s.magVx += (fx / mass) * h;
        s.magVy += (fy / mass) * h;
        s.magX += s.magVx * h;
        s.magY += s.magVy * h;

        // 2. Tactile toggle switch 1D spring
        const fTog = -stiffness * (s.togglePos - s.toggleTarget) - damping * s.toggleVel;
        s.toggleVel += (fTog / mass) * h;
        s.togglePos += s.toggleVel * h;

        // 3. Elastic slider 1D spring
        const fSli = -stiffness * (s.sliderVal - s.sliderTarget) - damping * s.sliderVel;
        s.sliderVel += (fSli / mass) * h;
        s.sliderVal += s.sliderVel * h;
      }

      if (magBtnRef.current) {
        magBtnRef.current.style.transform = `translate3d(${s.magX.toFixed(2)}px, ${s.magY.toFixed(2)}px, 0)`;
      }
      if (thumbRef.current) {
        const px = s.togglePos * 32;
        const stretch = 1 + Math.min(0.28, Math.abs(s.toggleVel) * 0.025);
        thumbRef.current.style.transform = `translate3d(${px.toFixed(2)}px, 0, 0) scaleX(${stretch.toFixed(3)})`;
      }
      if (sliderKnobRef.current && sliderFillRef.current) {
        const clampedPct = Math.max(0, Math.min(100, s.sliderVal));
        sliderFillRef.current.style.width = `${clampedPct.toFixed(2)}%`;
        sliderKnobRef.current.style.left = `${clampedPct.toFixed(2)}%`;
      }

      frame++;
      if (frame % 3 === 0) {
        setTelemetry({
          magX: s.magX,
          magY: s.magY,
          vel: Math.hypot(s.magVx, s.magVy),
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [stiffness, damping, mass]);

  const handleMagneticMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    stateRef.current.targetMagX = (e.clientX - cx) * 0.42;
    stateRef.current.targetMagY = (e.clientY - cy) * 0.42;
  };

  const handleMagneticLeave = () => {
    stateRef.current.targetMagX = 0;
    stateRef.current.targetMagY = 0;
    playTick('snap', 0.8);
    onTriggerPulse();
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-between py-4 px-6 select-none">
      <div className="w-full max-w-2xl flex-1 grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
        {/* Left: Magnetic CTA Field */}
        <div
          onPointerMove={handleMagneticMove}
          onPointerLeave={handleMagneticLeave}
          className={`h-44 rounded-2xl border border-dashed flex flex-col items-center justify-center relative ${theme.borderStrong} ${theme.surfaceAlt}`}
        >
          <span className={`absolute top-2.5 left-3 text-[10px] font-mono uppercase ${theme.textSubtle}`}>
            Magnetic Hover Zone
          </span>
          <button
            ref={magBtnRef}
            onClick={() => {
              stateRef.current.magVy = -260;
              playTick('fling', 1);
              onTriggerPulse();
            }}
            style={{
              backgroundColor: accent.hex,
              boxShadow: `0 14px 28px -8px ${accent.glow}`,
            }}
            className="px-5 py-3 rounded-xl text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Deploy Interaction</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
          <span className={`absolute bottom-2.5 text-[11px] ${theme.textMuted}`}>
            Hover near button or click to bounce
          </span>
        </div>

        {/* Right: Tactile Detent Switch + Elastic Spring Slider */}
        <div className="flex flex-col gap-4">
          {/* Switch Card */}
          <div className={`p-4 rounded-2xl border flex items-center justify-between ${theme.surface} ${theme.border}`}>
            <div>
              <div className="text-xs font-bold">Spring Detent Switch</div>
              <div className={`text-[11px] ${theme.textMuted}`}>Velocity-stretched thumb</div>
            </div>
            <button
              onClick={() => {
                setToggleOn((prev) => !prev);
                playTick('snap', 1);
                onTriggerPulse();
              }}
              style={{
                backgroundColor: toggleOn ? accent.hex : theme.isDark ? '#1E293B' : '#CBD5E1',
              }}
              className="w-16 h-8 rounded-full p-1 transition-colors cursor-pointer relative flex items-center"
              aria-label="Toggle Spring Switch"
            >
              <span
                ref={thumbRef}
                className="w-6 h-6 rounded-full bg-white shadow-md block"
              />
            </button>
          </div>

          {/* Elastic Slider Card */}
          <div className={`p-4 rounded-2xl border ${theme.surface} ${theme.border}`}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-xs font-bold">Elastic Snap Slider</div>
                <div className={`text-[11px] ${theme.textMuted}`}>Click track to spring-seek</div>
              </div>
              <span className="text-xs font-mono font-bold" style={{ color: accent.hex }}>
                {sliderTarget}%
              </span>
            </div>

            <div
              onPointerDown={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const pct = Math.round(Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)));
                setSliderTarget(pct);
                playTick('tick', 1);
                onTriggerPulse();
              }}
              className={`relative h-3 rounded-full cursor-pointer ${theme.isDark ? 'bg-slate-800' : 'bg-slate-200'}`}
            >
              <div
                ref={sliderFillRef}
                style={{ backgroundColor: accent.hex, width: '68%' }}
                className="absolute top-0 left-0 h-full rounded-full"
              />
              <div
                ref={sliderKnobRef}
                style={{ borderColor: accent.hex, left: '68%' }}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white border-2 shadow-md"
              />
            </div>

            <div className="flex items-center justify-between mt-3 gap-1.5">
              {[15, 50, 90].map((presetVal) => (
                <button
                  key={presetVal}
                  onClick={() => {
                    setSliderTarget(presetVal);
                    playTick('snap', 0.9);
                    onTriggerPulse();
                  }}
                  className={`flex-1 py-1 rounded-lg text-[11px] font-mono border transition-colors ${theme.border} hover:opacity-80`}
                >
                  Snap {presetVal}%
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Live Telemetry Pill */}
      <div
        className={`flex items-center gap-3 px-3 py-1 rounded-full border text-[11px] font-mono ${theme.surface} ${theme.border}`}
      >
        <span className={theme.textMuted}>
          pos: <strong className={theme.text}>+{Math.hypot(telemetry.magX, telemetry.magY).toFixed(1)}px</strong>
        </span>
        <span className={theme.textSubtle}>•</span>
        <span className={theme.textMuted}>
          vel: <strong style={{ color: accent.hex }}>{Math.round(telemetry.vel)} px/s</strong>
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// 7. SANDBOX 3: SPRING BOTTOM SHEET & STACKED CARDS
// ============================================================================

function BottomSheetStage({
  stiffness,
  damping,
  mass,
  impulse,
  accent,
  theme,
  playTick,
  onTriggerPulse,
  externalImpulseTrigger,
}) {
  const [detent, setDetent] = useState('half'); // 'collapsed' | 'half' | 'expanded'
  const [telemetry, setTelemetry] = useState({ y: 95, vy: 0 });

  const sheetRef = useRef(null);
  const stack1Ref = useRef(null);
  const stack2Ref = useRef(null);

  const detentYMap = {
    expanded: 18,
    half: 96,
    collapsed: 174,
  };

  const sheetPhys = useRef({
    y: 96,
    vy: 0,
    targetY: 96,
    isDragging: false,
    startY: 0,
    startSheetY: 96,
    lastY: 0,
    lastTime: 0,
  });

  useEffect(() => {
    sheetPhys.current.targetY = detentYMap[detent];
  }, [detent]);

  useEffect(() => {
    if (externalImpulseTrigger === 0) return;
    const p = sheetPhys.current;
    p.isDragging = false;
    p.vy = -impulse * 0.85;
    setDetent((prev) => (prev === 'expanded' ? 'half' : 'expanded'));
  }, [externalImpulseTrigger, impulse]);

  useEffect(() => {
    let rafId;
    let lastTime = performance.now();
    let frame = 0;

    const loop = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.032);
      lastTime = now;
      const steps = 4;
      const h = dt / steps;
      const p = sheetPhys.current;

      if (!p.isDragging) {
        for (let i = 0; i < steps; i++) {
          const force = -stiffness * (p.y - p.targetY) - damping * p.vy;
          const acc = force / mass;
          p.vy += acc * h;
          p.y += p.vy * h;
        }
      }

      if (sheetRef.current) {
        sheetRef.current.style.transform = `translate3d(0, ${p.y.toFixed(2)}px, 0)`;
      }

      // Parallax depth response on background stacked notification cards
      const progress = Math.max(0, Math.min(1.2, (180 - p.y) / 160));
      if (stack1Ref.current) {
        stack1Ref.current.style.transform = `translate3d(0, ${(-progress * 10).toFixed(1)}px, 0) scale(${(1 - progress * 0.04).toFixed(3)})`;
      }
      if (stack2Ref.current) {
        stack2Ref.current.style.transform = `translate3d(0, ${(-progress * 18).toFixed(1)}px, 0) scale(${(0.95 - progress * 0.04).toFixed(3)})`;
      }

      frame++;
      if (frame % 3 === 0) {
        setTelemetry({ y: p.y, vy: p.vy });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [stiffness, damping, mass]);

  const onSheetDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = sheetPhys.current;
    p.isDragging = true;
    p.startY = e.clientY;
    p.startSheetY = p.y;
    p.lastY = e.clientY;
    p.lastTime = performance.now();
    p.vy = 0;
    playTick('tick', 0.85);
  };

  const onSheetMove = (e) => {
    const p = sheetPhys.current;
    if (!p.isDragging) return;
    const now = performance.now();
    const dt = Math.max(0.004, (now - p.lastTime) / 1000);
    const rawY = p.startSheetY + (e.clientY - p.startY);
    // Rubber-band resistance past top/bottom bounds
    let boundedY = rawY;
    if (rawY < 10) boundedY = 10 + (rawY - 10) * 0.25;
    if (rawY > 185) boundedY = 185 + (rawY - 185) * 0.25;

    const instVy = (e.clientY - p.lastY) / dt;
    p.vy = p.vy * 0.4 + instVy * 0.6;
    p.y = boundedY;
    p.lastY = e.clientY;
    p.lastTime = now;
  };

  const onSheetUp = () => {
    const p = sheetPhys.current;
    if (!p.isDragging) return;
    p.isDragging = false;

    // Velocity-projected detent snapping (iOS UISheetPresentationController behavior)
    const projectedY = p.y + p.vy * 0.14;
    let nextDetent = 'half';
    if (projectedY < 58) nextDetent = 'expanded';
    else if (projectedY > 136) nextDetent = 'collapsed';

    setDetent(nextDetent);
    p.targetY = detentYMap[nextDetent];
    playTick('snap', 1);
    onTriggerPulse();
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-between py-3 px-4 select-none">
      {/* Detent Controls Bar */}
      <div className="flex items-center gap-1.5 z-20">
        {[
          { id: 'expanded', label: 'Expanded' },
          { id: 'half', label: 'Half Detent' },
          { id: 'collapsed', label: 'Peek' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setDetent(item.id);
              playTick('snap', 0.9);
              onTriggerPulse();
            }}
            style={
              detent === item.id
                ? { backgroundColor: accent.hex, color: '#fff', borderColor: accent.hex }
                : {}
            }
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${theme.border} ${
              detent === item.id ? '' : theme.surface
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Mobile Viewport Frame with Stacked Background Cards + Draggable Spring Sheet */}
      <div
        className={`relative w-full max-w-sm h-64 rounded-3xl border overflow-hidden my-1 shadow-xl ${theme.surfaceAlt} ${theme.borderStrong}`}
      >
        {/* Background Stacked Cards */}
        <div className="p-4 pt-5 flex flex-col items-center">
          <div
            ref={stack2Ref}
            className={`w-[88%] h-12 rounded-2xl border px-3.5 flex items-center justify-between opacity-65 ${theme.surface} ${theme.border}`}
          >
            <span className="text-[11px] font-medium">Queued Stack Layer 02</span>
            <span className="text-[10px] font-mono">z-index: 1</span>
          </div>
          <div
            ref={stack1Ref}
            className={`w-[94%] h-14 -mt-3 rounded-2xl border px-4 flex items-center justify-between shadow-sm ${theme.surface} ${theme.borderStrong}`}
          >
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4" style={{ color: accent.hex }} />
              <span className="text-xs font-semibold">Modal Background Stack</span>
            </div>
            <span className="text-[10px] font-mono" style={{ color: accent.hex }}>
              Parallax
            </span>
          </div>
        </div>

        {/* Draggable Spring Bottom Sheet */}
        <div
          ref={sheetRef}
          onPointerDown={onSheetDown}
          onPointerMove={onSheetMove}
          onPointerUp={onSheetUp}
          onPointerCancel={onSheetUp}
          style={{
            touchAction: 'none',
            boxShadow: '0 -12px 32px -8px rgba(0,0,0,0.35)',
          }}
          className={`absolute inset-x-0 top-0 h-72 rounded-t-3xl border-t p-4 cursor-grab active:cursor-grabbing ${theme.surface} ${theme.borderStrong}`}
        >
          <div className="w-10 h-1.5 rounded-full bg-slate-400/50 mx-auto mb-3" />
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4" style={{ color: accent.hex }} />
              <span className="text-xs font-bold">Velocity-Snap Sheet</span>
            </div>
            <span
              className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full font-semibold"
              style={{ backgroundColor: accent.hex + '20', color: accent.hex }}
            >
              {detent}
            </span>
          </div>
          <p className={`text-xs leading-relaxed ${theme.textMuted}`}>
            Drag the sheet handle up or down and flick to test velocity-projected detent snapping with rubber-band edge resistance.
          </p>
          <div className={`mt-3 p-2.5 rounded-xl border text-[11px] font-mono flex justify-between ${theme.surfaceAlt} ${theme.border}`}>
            <span>Detent Offset: {Math.round(telemetry.y)}px</span>
            <span style={{ color: accent.hex }}>{Math.round(telemetry.vy)} px/s</span>
          </div>
        </div>
      </div>

      {/* Bottom Live Telemetry Pill */}
      <div
        className={`flex items-center gap-3 px-3 py-1 rounded-full border text-[11px] font-mono ${theme.surface} ${theme.border}`}
      >
        <span className={theme.textMuted}>
          pos: <strong className={theme.text}>+{telemetry.y.toFixed(1)}px</strong>
        </span>
        <span className={theme.textSubtle}>•</span>
        <span className={theme.textMuted}>
          vel: <strong style={{ color: accent.hex }}>{Math.round(telemetry.vy)} px/s</strong>
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// 8. PRODUCTION EXPORT MODAL (REACT HOOK, CSS LINEAR(), MOTION JSON)
// ============================================================================

function ExportCodeModal({
  isOpen,
  onClose,
  stiffness,
  damping,
  mass,
  analysis,
  accent,
  theme,
  playTick,
}) {
  const [activeTab, setActiveTab] = useState('react');
  const [copied, setCopied] = useState(false);

  const cssData = useMemo(
    () => generateCssLinearEasing(analysis.evaluateStep, analysis.settlingMs),
    [analysis]
  );

  const codeSnippets = useMemo(() => {
    const reactCode = `import React, { useState, useEffect, useRef } from 'react';

// Generated by SpringLab Studio
// Stiffness: ${stiffness} N/m | Damping: ${damping} N·s/m | Mass: ${mass} kg
// Regime: ${analysis.regime} (ζ = ${analysis.zeta.toFixed(2)}, Overshoot: ${analysis.overshootPct.toFixed(1)}%)

export function useSpring(target, { stiffness = ${stiffness}, damping = ${damping}, mass = ${mass} } = {}) {
  const [value, setValue] = useState(target);
  const state = useRef({ x: target, v: 0 });

  useEffect(() => {
    let rafId;
    let last = performance.now();

    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;

      const force = -stiffness * (state.current.x - target) - damping * state.current.v;
      const accel = force / mass;
      state.current.v += accel * dt;
      state.current.x += state.current.v * dt;

      if (Math.abs(state.current.x - target) < 0.01 && Math.abs(state.current.v) < 0.01) {
        state.current.x = target;
        state.current.v = 0;
        setValue(target);
        return;
      }

      setValue(state.current.x);
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, stiffness, damping, mass]);

  return value;
}

export function SpringCard() {
  const [active, setActive] = useState(false);
  const offsetX = useSpring(active ? 140 : 0);

  return (
    <button
      onClick={() => setActive((prev) => !prev)}
      style={{ transform: \`translate3d(\${offsetX}px, 0, 0)\` }}
      className="px-5 py-3 rounded-2xl bg-indigo-600 text-white font-semibold shadow-lg"
    >
      Click to Spring ({Math.round(offsetX)}px)
    </button>
  );
}`;

    const cssCode = `/* Generated by SpringLab Studio — Pure CSS linear() Spring Keyframes */
/* Physics: stiffness=${stiffness}, damping=${damping}, mass=${mass} (${analysis.regime}) */

:root {
  --spring-duration: ${cssData.duration}ms;
  --spring-easing: ${cssData.easing};
}

.spring-element {
  transition: transform var(--spring-duration) var(--spring-easing),
              opacity 220ms ease-out;
  will-change: transform;
}

.spring-element:hover {
  transform: translateY(-6px) scale(1.02);
}

.spring-element:active {
  transform: translateY(1px) scale(0.97);
}`;

    const jsonCode = JSON.stringify(
      {
        generator: 'SpringLab Studio',
        physics: {
          type: 'spring',
          stiffness,
          damping,
          mass,
        },
        telemetry: {
          dampingRatio: Number(analysis.zeta.toFixed(3)),
          regime: analysis.regime,
          overshootPercent: Number(analysis.overshootPct.toFixed(2)),
          settlingTimeMs: analysis.settlingMs,
        },
        framerMotionTransition: {
          type: 'spring',
          stiffness,
          damping,
          mass,
          bounce: Number(Math.max(0, 1 - analysis.zeta).toFixed(2)),
          duration: Number((analysis.settlingMs / 1000).toFixed(2)),
        },
      },
      null,
      2
    );

    return { react: reactCode, css: cssCode, json: jsonCode };
  }, [stiffness, damping, mass, analysis, cssData]);

  if (!isOpen) return null;

  const currentCode = codeSnippets[activeTab];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentCode);
      setCopied(true);
      playTick('snap', 1);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback copy
      const textarea = document.createElement('textarea');
      textarea.value = currentCode;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
      <div
        className={`w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden flex flex-col max-h-[88vh] ${theme.surface} ${theme.borderStrong} ${theme.text}`}
      >
        {/* Modal Header */}
        <div className={`px-5 py-4 border-b flex items-center justify-between ${theme.border}`}>
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: accent.hex + '20', color: accent.hex }}
            >
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold">Export Production Spring Code</h2>
              <p className={`text-xs ${theme.textMuted}`}>
                k={stiffness} N/m • c={damping} N·s/m • m={mass} kg ({analysis.settlingMs}ms settle)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${theme.border} hover:opacity-80`}
          >
            Close
          </button>
        </div>

        {/* Format Tabs */}
        <div className={`px-5 pt-3 border-b flex items-center justify-between gap-2 flex-wrap ${theme.border} ${theme.surfaceAlt}`}>
          <div className="flex items-center gap-1.5">
            {[
              { id: 'react', label: 'React useSpring Hook JSX' },
              { id: 'css', label: 'Pure CSS linear() Keyframes' },
              { id: 'json', label: 'Framer Motion / Config JSON' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setCopied(false);
                  playTick('tick', 0.8);
                }}
                style={
                  activeTab === tab.id
                    ? { borderColor: accent.hex, color: accent.hex }
                    : {}
                }
                className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? ''
                    : `border-transparent ${theme.textMuted} hover:${theme.text}`
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            onClick={handleCopy}
            style={{ backgroundColor: copied ? '#10B981' : accent.hex }}
            className="mb-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied!' : 'Copy Code'}</span>
          </button>
        </div>

        {/* Code Viewer */}
        <div className="p-4 overflow-auto flex-1 bg-[#07090E] text-slate-200">
          <pre className="text-xs font-mono leading-relaxed whitespace-pre overflow-x-auto">
            <code>{currentCode}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 9. MAIN STUDIO APPLICATION SHELL
// ============================================================================

export default function App() {
  // Load persisted studio state from localStorage
  const [config, setConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('springlab_studio_v1');
      if (saved) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_CONFIG;
  });

  const [activeSandbox, setActiveSandbox] = useState('fling'); // 'fling' | 'magnetic' | 'sheet'
  const [exportOpen, setExportOpen] = useState(false);
  const [pulseTimestamp, setPulseTimestamp] = useState(() => performance.now());
  const [impulseCounter, setImpulseCounter] = useState(0);

  // Persist changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('springlab_studio_v1', JSON.stringify(config));
    } catch {
      // Ignore storage errors
    }
  }, [config]);

  const theme = THEMES[config.themeId] || THEMES.obsidian;
  const accent = ACCENTS.find((a) => a.id === config.accentId) || ACCENTS[0];
  const { playTick } = useTactileAudio(config.soundEnabled);

  // Compute exact analytical spring metrics & curve points
  const analysis = useMemo(
    () => analyzeSpring(config.stiffness, config.damping, config.mass),
    [config.stiffness, config.damping, config.mass]
  );

  const triggerCurvePulse = useCallback(() => {
    setPulseTimestamp(performance.now());
  }, []);

  const handleSelectPreset = (preset) => {
    setConfig((prev) => ({
      ...prev,
      presetId: preset.id,
      stiffness: preset.stiffness,
      damping: preset.damping,
      mass: preset.mass,
      impulse: preset.impulse,
    }));
    playTick('snap', 1);
    triggerCurvePulse();
    setImpulseCounter((c) => c + 1);
  };

  const handleParamChange = (key, value) => {
    setConfig((prev) => ({
      ...prev,
      presetId: 'custom',
      [key]: value,
    }));
    triggerCurvePulse();
  };

  const handleResetDefaults = () => {
    setConfig(DEFAULT_CONFIG);
    playTick('snap', 1);
    triggerCurvePulse();
    setImpulseCounter((c) => c + 1);
  };

  const handleTriggerImpulse = () => {
    playTick('impulse', 1);
    triggerCurvePulse();
    setImpulseCounter((c) => c + 1);
  };

  return (
    <div
      className={`min-h-screen lg:h-screen lg:overflow-hidden flex flex-col transition-colors duration-200 ${theme.bg} ${theme.text}`}
    >
      {/* ====================================================================
          1. CLEAN TOP STUDIO HEADER
         ==================================================================== */}
      <header
        className={`shrink-0 px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 ${theme.surface} ${theme.border}`}
      >
        {/* Brand Identity + Custom SVG Damped-Wave Logo */}
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center border shadow-sm"
            style={{
              backgroundColor: accent.hex + '16',
              borderColor: accent.hex + '45',
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M2 14C4.2 5 6.2 5 8.2 13.5C10.1 21 11.8 20.5 13.6 12.5C15.2 6 16.8 6.8 18.4 12.2C19.8 16.2 21 14 22 12"
                stroke={accent.hex}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="21.5" cy="12" r="2" fill={accent.hex} />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight">SpringLab Studio</h1>
              <span
                className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide"
                style={{ backgroundColor: accent.hex + '1C', color: accent.hex }}
              >
                UI Spring Physics & Gesture Lab
              </span>
            </div>
            <p className={`text-[11px] ${theme.textMuted}`}>
              60fps Damped Harmonic Oscillator • F = -kx - cv
            </p>
          </div>
        </div>

        {/* 3 Interactive UI Component Sandbox Tabs */}
        <nav
          className={`flex items-center p-1 rounded-xl border overflow-x-auto max-w-full ${theme.surfaceAlt} ${theme.border}`}
        >
          {[
            {
              id: 'fling',
              label: 'Elastic Fling Card & Dynamic Island',
              shortLabel: 'Fling Card & Island',
              icon: MousePointer,
            },
            {
              id: 'magnetic',
              label: 'Magnetic Button & Tactile Switch',
              shortLabel: 'Magnetic & Switch',
              icon: Zap,
            },
            {
              id: 'sheet',
              label: 'Spring Bottom Sheet & Modal Stack',
              shortLabel: 'Bottom Sheet',
              icon: Layers,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSandbox === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveSandbox(tab.id);
                  playTick('tick', 0.9);
                  triggerCurvePulse();
                }}
                style={
                  isActive
                    ? { backgroundColor: accent.hex, color: '#FFFFFF' }
                    : {}
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                  isActive ? 'shadow-sm' : `${theme.textMuted} hover:${theme.text}`
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xl:inline">{tab.label}</span>
                <span className="xl:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Backdrop Theme Switcher, Sound Toggle, Export Spring JSX */}
        <div className="flex items-center gap-2">
          <select
            aria-label="Studio Backdrop Theme"
            value={config.themeId}
            onChange={(e) => {
              setConfig((prev) => ({ ...prev, themeId: e.target.value }));
              playTick('tick', 0.8);
            }}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border outline-none cursor-pointer ${theme.surfaceAlt} ${theme.border} ${theme.text}`}
          >
            {Object.values(THEMES).map((t) => (
              <option key={t.id} value={t.id} className="bg-slate-900 text-white">
                {t.label}
              </option>
            ))}
          </select>

          <button
            onClick={() => {
              const next = !config.soundEnabled;
              setConfig((prev) => ({ ...prev, soundEnabled: next }));
            }}
            title={config.soundEnabled ? 'Mute Tactile Audio' : 'Enable Tactile Audio'}
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${theme.surfaceAlt} ${theme.border} hover:opacity-80`}
          >
            {config.soundEnabled ? (
              <Volume2 className="w-4 h-4" style={{ color: accent.hex }} />
            ) : (
              <VolumeX className={`w-4 h-4 ${theme.textMuted}`} />
            )}
          </button>

          <button
            onClick={() => {
              setExportOpen(true);
              playTick('snap', 1);
            }}
            style={{
              backgroundColor: accent.hex,
              boxShadow: `0 6px 18px -4px ${accent.glow}`,
            }}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition-all"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Export Spring JSX</span>
          </button>
        </div>
      </header>

      {/* ====================================================================
          2. MAIN WORKSPACE: CENTER STAGE + GRAPH & DOCKED RIGHT SIDEBAR
         ==================================================================== */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* CENTER WORKSPACE COLUMN */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0 p-3 sm:p-4 gap-3 sm:gap-4 overflow-y-auto lg:overflow-hidden">
          {/* TOP: LIVE INTERACTIVE UI GESTURE STAGE */}
          <section
            style={{
              backgroundImage: `radial-gradient(${theme.gridMajor} 1px, transparent 1px), linear-gradient(to right, ${theme.gridColor} 1px, transparent 1px), linear-gradient(to bottom, ${theme.gridColor} 1px, transparent 1px)`,
              backgroundSize: '24px 24px, 24px 24px, 24px 24px',
            }}
            className={`flex-[1.28] min-h-[310px] rounded-2xl border flex flex-col overflow-hidden relative ${theme.surface} ${theme.border}`}
          >
            {/* Stage Sub-Header with Prominent Trigger Impulse Button */}
            <div
              className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 backdrop-blur-sm ${theme.surface}/90 ${theme.border}`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: accent.hex }}
                />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Interactive UI Gesture Stage
                </span>
                <span className={`hidden sm:inline text-xs ${theme.textMuted}`}>
                  — Grab, drag & fling or trigger impulse
                </span>
              </div>

              <button
                onClick={handleTriggerImpulse}
                style={{
                  backgroundColor: accent.hex + '18',
                  borderColor: accent.hex + '55',
                  color: accent.hex,
                }}
                className="px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition-all active:scale-95"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Trigger Impulse (+240px)</span>
              </button>
            </div>

            {/* Active Sandbox Component */}
            <div className="flex-1 min-h-0 relative">
              {activeSandbox === 'fling' && (
                <ElasticFlingStage
                  stiffness={config.stiffness}
                  damping={config.damping}
                  mass={config.mass}
                  impulse={config.impulse}
                  accent={accent}
                  theme={theme}
                  playTick={playTick}
                  onTriggerPulse={triggerCurvePulse}
                  externalImpulseTrigger={impulseCounter}
                />
              )}
              {activeSandbox === 'magnetic' && (
                <MagneticControlsStage
                  stiffness={config.stiffness}
                  damping={config.damping}
                  mass={config.mass}
                  accent={accent}
                  theme={theme}
                  playTick={playTick}
                  onTriggerPulse={triggerCurvePulse}
                  externalImpulseTrigger={impulseCounter}
                />
              )}
              {activeSandbox === 'sheet' && (
                <BottomSheetStage
                  stiffness={config.stiffness}
                  damping={config.damping}
                  mass={config.mass}
                  impulse={config.impulse}
                  accent={accent}
                  theme={theme}
                  playTick={playTick}
                  onTriggerPulse={triggerCurvePulse}
                  externalImpulseTrigger={impulseCounter}
                />
              )}
            </div>
          </section>

          {/* BOTTOM: REAL-TIME 60FPS HTML5 CANVAS SPRING CURVE PLOTTER */}
          <section
            className={`flex-1 min-h-[235px] rounded-2xl border overflow-hidden ${theme.surface} ${theme.border}`}
          >
            <SpringCurveCanvas
              analysis={analysis}
              accent={accent}
              theme={theme}
              pulseTimestamp={pulseTimestamp}
              onReplayPulse={() => {
                playTick('tick', 0.9);
                triggerCurvePulse();
              }}
            />
          </section>
        </main>

        {/* ==================================================================
            3. CLEAN DOCKED RIGHT PHYSICS INSPECTOR SIDEBAR (w-80 / w-96)
           ================================================================== */}
        <aside
          className={`w-full lg:w-96 shrink-0 border-t lg:border-t-0 lg:border-l flex flex-col overflow-y-auto ${theme.surface} ${theme.border}`}
        >
          <div className="p-4 flex flex-col gap-5">
            {/* SECTION A: 5 CURATED SPRING PRESETS */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: accent.hex }} />
                  <h2 className="text-xs font-bold uppercase tracking-wider">
                    Curated Spring Presets
                  </h2>
                </div>
                <span className={`text-[10px] font-mono ${theme.textSubtle}`}>1-Click</span>
              </div>

              <div className="flex flex-col gap-2">
                {SPRING_PRESETS.map((preset) => {
                  const selected = config.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => handleSelectPreset(preset)}
                      style={
                        selected
                          ? {
                              borderColor: accent.hex,
                              backgroundColor: accent.hex + '12',
                            }
                          : {}
                      }
                      className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                        selected ? '' : `${theme.surfaceAlt} ${theme.border} hover:opacity-90`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">{preset.name}</span>
                        <span
                          className="text-[10px] font-mono px-1.5 py-0.5 rounded font-medium shrink-0"
                          style={{
                            backgroundColor: selected ? accent.hex : accent.hex + '1C',
                            color: selected ? '#FFFFFF' : accent.hex,
                          }}
                        >
                          {preset.badge}
                        </span>
                      </div>
                      <p className={`text-[11px] mt-0.5 leading-snug ${theme.textMuted}`}>
                        {preset.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION B: HARMONIC PHYSICS SLIDERS */}
            <div className={`pt-4 border-t ${theme.border}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" style={{ color: accent.hex }} />
                  <h2 className="text-xs font-bold uppercase tracking-wider">
                    Harmonic Physics Sliders
                  </h2>
                </div>
                <button
                  onClick={handleResetDefaults}
                  className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded border transition-colors cursor-pointer ${theme.border} ${theme.textMuted} hover:${theme.text}`}
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset Defaults
                </button>
              </div>

              <div className="flex flex-col gap-3.5">
                {[
                  {
                    key: 'stiffness',
                    label: 'Stiffness / Tension (k)',
                    unit: 'N/m',
                    min: 50,
                    max: 600,
                    step: 5,
                    val: config.stiffness,
                  },
                  {
                    key: 'damping',
                    label: 'Damping / Friction (c)',
                    unit: 'N·s/m',
                    min: 4,
                    max: 50,
                    step: 1,
                    val: config.damping,
                  },
                  {
                    key: 'mass',
                    label: 'Mass (m)',
                    unit: 'kg',
                    min: 0.4,
                    max: 3.0,
                    step: 0.1,
                    val: config.mass,
                  },
                  {
                    key: 'impulse',
                    label: 'Release Impulse Velocity',
                    unit: 'px/s',
                    min: 200,
                    max: 1400,
                    step: 20,
                    val: config.impulse,
                  },
                ].map((slider) => (
                  <div key={slider.key} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-medium ${theme.textMuted}`}>{slider.label}</span>
                      <span className="font-mono font-semibold" style={{ color: accent.hex }}>
                        {slider.key === 'mass' ? slider.val.toFixed(1) : slider.val} {slider.unit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={slider.min}
                      max={slider.max}
                      step={slider.step}
                      value={slider.val}
                      onChange={(e) => handleParamChange(slider.key, parseFloat(e.target.value))}
                      style={{ accentColor: accent.hex }}
                      className="w-full h-1.5 rounded-lg cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* SECTION C: LIVE PHYSICS TELEMETRY READOUT CARDS & BRAND ACCENTS */}
            <div className={`pt-4 border-t ${theme.border}`}>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-2.5">
                Live Physics Telemetry
              </h2>

              <div className="grid grid-cols-2 gap-2 mb-3.5">
                <div className={`p-2.5 rounded-xl border ${theme.surfaceAlt} ${theme.border}`}>
                  <div className={`text-[10px] font-mono uppercase ${theme.textSubtle}`}>
                    Damping Ratio (ζ)
                  </div>
                  <div className="text-sm font-mono font-bold mt-0.5">
                    {analysis.zeta.toFixed(2)}
                  </div>
                  <span
                    className="inline-block mt-1 text-[10px] font-semibold px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: accent.hex + '1E', color: accent.hex }}
                  >
                    {analysis.regime}
                  </span>
                </div>

                <div className={`p-2.5 rounded-xl border ${theme.surfaceAlt} ${theme.border}`}>
                  <div className={`text-[10px] font-mono uppercase ${theme.textSubtle}`}>
                    Settle & Overshoot
                  </div>
                  <div className="text-sm font-mono font-bold mt-0.5">
                    {analysis.settlingMs}ms
                  </div>
                  <div className={`text-[11px] font-mono mt-1 ${theme.textMuted}`}>
                    Peak: <strong style={{ color: accent.hex }}>{analysis.overshootPct.toFixed(1)}%</strong>
                  </div>
                </div>
              </div>

              {/* 5 Brand Accent Swatches */}
              <div className="flex items-center justify-between">
                <span className={`text-xs font-medium ${theme.textMuted}`}>Studio Accent</span>
                <div className="flex items-center gap-2">
                  {ACCENTS.map((sw) => {
                    const isSelected = sw.id === config.accentId;
                    return (
                      <button
                        key={sw.id}
                        onClick={() => {
                          setConfig((prev) => ({ ...prev, accentId: sw.id }));
                          playTick('tick', 0.8);
                        }}
                        title={sw.name}
                        style={{
                          backgroundColor: sw.hex,
                          boxShadow: isSelected ? `0 0 0 2px ${theme.isDark ? '#090B10' : '#FFFFFF'}, 0 0 0 4px ${sw.hex}` : 'none',
                        }}
                        className="w-5 h-5 rounded-full transition-transform cursor-pointer hover:scale-110"
                        aria-label={sw.name}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* ====================================================================
          4. EXPORT SPRING JSX MODAL
         ==================================================================== */}
      <ExportCodeModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        stiffness={config.stiffness}
        damping={config.damping}
        mass={config.mass}
        analysis={analysis}
        accent={accent}
        theme={theme}
        playTick={playTick}
      />
    </div>
  );
}