import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Thermometer,
  Snowflake,
  CloudFog,
  BrainCircuit,
  ShieldCheck,
  Activity,
  Scale,
  Layers,
  Pause,
  Play,
  MapPin,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { PortalTabId } from './OperationalDashboard';
import { FlowingShowcaseStrip } from './FlowingShowcaseStrip';
import { FOG_SCENARIO_READINGS, SHIPMENT_META } from '../data/frostwatchData';

const HERO_IMAGE_PATH =
  '/src/assets/images/frostwatch_hero_illustration_1797325303320.jpg';

interface HeroSectionProps {
  onExplore: () => void;
  onViewDashboard: (tab?: PortalTabId) => void;
}

interface RollingPillar {
  id: 'monitoring' | 'ai-insights' | 'decision-history';
  title: string;
  metric: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBoxClass: string;
  shadowClass: string;
}

const ROLLING_PILLARS: RollingPillar[] = [
  {
    id: 'monitoring',
    title: 'Temperature Monitoring',
    metric: '2.0°C Payload / -3.0°C Ambient',
    detail:
      'Tracks payload cooling slope from 5.2°C to 2.0°C across 9 IST telemetry intervals.',
    icon: Activity,
    iconBoxClass: 'bg-[#EFF6FF] border-[#16263D] text-[#2563EB]',
    shadowClass: 'shadow-[4px_4px_0px_#2563EB]',
  },
  {
    id: 'ai-insights',
    title: 'AI Decision Support',
    metric: '0.0°C Margin to Lower Limit',
    detail:
      'Separates observed thermal evidence from unverified gaps and ranks fog-delay actions.',
    icon: BrainCircuit,
    iconBoxClass: 'bg-[#EEF2FF] border-[#16263D] text-[#4F46E5]',
    shadowClass: 'shadow-[4px_4px_0px_#4F46E5]',
  },
  {
    id: 'decision-history',
    title: 'Human-Verified Actions',
    metric: 'Rampur PHC Audit Trail',
    detail:
      'Health workers review prioritized plans, log field notes, and record final approvals.',
    icon: ShieldCheck,
    iconBoxClass: 'bg-[#ECFDF5] border-[#16263D] text-[#0D9488]',
    shadowClass: 'shadow-[4px_4px_0px_#0D9488]',
  },
];

interface RollingTickerItem {
  id: string;
  label: string;
  value: string;
  note: string;
  targetTab: PortalTabId;
  icon: React.ComponentType<{ className?: string }>;
  iconWrap: string;
  valueClass: string;
}

const ROLLING_TICKER_ITEMS: RollingTickerItem[] = [
  {
    id: 'temp-mon',
    label: 'Temperature Monitoring',
    value: '2.0°C Payload · -3.0°C Ambient',
    note: 'Cooling 5.2°C → 2.0°C across 9 IST packets',
    targetTab: 'monitoring',
    icon: Activity,
    iconWrap: 'bg-[#EFF6FF] border-[#16263D] text-[#2563EB]',
    valueClass: 'text-[#1D4ED8]',
  },
  {
    id: 'ai-dec',
    label: 'AI Decision Support',
    value: 'Strands Operational Guidance',
    note: 'Separates verified facts from monitoring gaps',
    targetTab: 'ai-insights',
    icon: BrainCircuit,
    iconWrap: 'bg-[#EEF2FF] border-[#16263D] text-[#4F46E5]',
    valueClass: 'text-[#4338CA]',
  },
  {
    id: 'human-act',
    label: 'Human-Verified Actions',
    value: 'Health Worker Audit Sign-Off',
    note: 'Persistent approval records with IST timestamps',
    targetTab: 'decision-history',
    icon: ShieldCheck,
    iconWrap: 'bg-[#ECFDF5] border-[#16263D] text-[#0D9488]',
    valueClass: 'text-[#0F766E]',
  },
  {
    id: 'risk-eng',
    label: 'Deterministic Risk Engine',
    value: '0.0°C Lower Limit Margin',
    note: '2.0–8.0°C boundary check · 0 excursions logged',
    targetTab: 'monitoring',
    icon: Scale,
    iconWrap: 'bg-[#FFFBEB] border-[#16263D] text-[#B45309]',
    valueClass: 'text-[#92400E]',
  },
  {
    id: 'resp-plan',
    label: 'Fog Transit Response',
    value: '3 Ranked Operational Plans',
    note: '55 min winter fog delay · PHC Rampur corridor',
    targetTab: 'response-plans',
    icon: Layers,
    iconWrap: 'bg-[#EFF6FF] border-[#16263D] text-[#2563EB]',
    valueClass: 'text-[#1D4ED8]',
  },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExplore,
  onViewDashboard,
}) => {
  const [imageError, setImageError] = useState(false);
  const [activePillarIdx, setActivePillarIdx] = useState(0);
  const [spotlightPaused, setSpotlightPaused] = useState(false);

  useEffect(() => {
    if (spotlightPaused) return;
    const timer = window.setInterval(() => {
      setActivePillarIdx((prev) => (prev + 1) % ROLLING_PILLARS.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [spotlightPaused]);

  const activePillar = ROLLING_PILLARS[activePillarIdx];
  const ActivePillarIcon = activePillar.icon;

  return (
    <section className="relative overflow-hidden py-8 sm:py-12 space-y-10">
      <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-10 items-center">
          {/* LEFT SIDE: Winner-Inspired Bold Editorial Typography + Rolling Spotlight */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-5"
          >
            {/* Crisp Editorial Stamps */}
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center px-3 py-1 bg-[#101B2D] text-[#BAE6FD] border-2 border-[#16263D] font-mono text-[11px] font-bold tracking-wider uppercase -rotate-1">
                WINTER COLD-CHAIN
              </span>
              <span className="inline-flex items-center px-3 py-1 bg-white text-[#16263D] border-2 border-[#16263D] shadow-[2px_2px_0px_#16263D] font-mono text-[11px] font-bold tracking-wider uppercase rotate-1">
                FW-001 · RAMPUR CORRIDOR
              </span>
            </div>

            {/* Bold Editorial Display Headline with Highlighted Frame */}
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-black tracking-tight text-[#16263D] leading-[1.03] uppercase text-balance">
              Protecting the{' '}
              <span className="text-[#2563EB]">Cold Chain.</span>
              <br />
              <span className="inline-block mt-1.5">Verifying</span>{' '}
              <span className="inline-block mt-1.5 px-3 py-0.5 bg-[#BAE6FD] text-[#16263D] border-2 border-[#16263D] shadow-[5px_5px_0px_#2563EB]">
                Every Dose.
              </span>
            </h1>

            <p className="text-base sm:text-[17px] text-[#354C6B] leading-relaxed max-w-xl">
              Frostwatch connects live container temperature telemetry,
              deterministic boundary checks, AI-powered operational synthesis,
              and human-verified clinic sign-off during severe winter fog delays.
            </p>

            {/* Crisp Tactile Action Buttons */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#16263D] bg-white hover:bg-[#F4F8FF] border-2 border-[#16263D] shadow-[4px_4px_0px_#16263D] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_#16263D] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>About &amp; Workflow</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onViewDashboard('overview')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-xs sm:text-sm font-extrabold uppercase tracking-wide text-white bg-[#2563EB] hover:bg-[#1D4ED8] border-2 border-[#16263D] shadow-[4px_4px_0px_#16263D] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[3px_3px_0px_#16263D] transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Open Live Dashboard</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>

            {/* Auto-Rolling Pillar Spotlight: Temperature Monitoring · AI Decision · Human-Verified Actions */}
            <div
              onMouseEnter={() => setSpotlightPaused(true)}
              onMouseLeave={() => setSpotlightPaused(false)}
              className="pt-3 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {ROLLING_PILLARS.map((pillar, idx) => {
                    const Icon = pillar.icon;
                    const isSelected = idx === activePillarIdx;
                    return (
                      <button
                        key={pillar.id}
                        type="button"
                        onClick={() => setActivePillarIdx(idx)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border-2 transition-all cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? 'bg-[#101B2D] text-white border-[#16263D] shadow-[2px_2px_0px_#2563EB]'
                            : 'bg-white text-[#354C6B] border-[#CFE0F5] hover:border-[#16263D]'
                        }`}
                      >
                        <Icon
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isSelected ? 'text-[#38BDF8]' : 'text-[#2563EB]'
                          }`}
                        />
                        <span>{pillar.title}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setSpotlightPaused((p) => !p)}
                  aria-label={
                    spotlightPaused
                      ? 'Resume pillar rotation'
                      : 'Pause pillar rotation'
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#16263D] text-[11px] font-bold text-[#16263D] cursor-pointer whitespace-nowrap"
                >
                  {spotlightPaused ? (
                    <>
                      <Play className="w-3 h-3 text-[#2563EB]" />
                      <span>Resume</span>
                    </>
                  ) : (
                    <>
                      <Pause className="w-3 h-3 text-[#2563EB]" />
                      <span>Rolling</span>
                    </>
                  )}
                </button>
              </div>

              <div
                className={`relative overflow-hidden rounded-xl bg-white border-2 border-[#16263D] ${activePillar.shadowClass} p-4 transition-shadow`}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePillar.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 ${activePillar.iconBoxClass}`}
                      >
                        <ActivePillarIcon className="w-5 h-5" />
                      </span>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-display text-sm font-extrabold text-[#16263D]">
                            {activePillar.title}
                          </h2>
                          <span className="font-mono tabular-nums text-[11px] font-bold text-[#2563EB]">
                            {activePillar.metric}
                          </span>
                        </div>
                        <p className="text-xs text-[#354C6B] leading-relaxed">
                          {activePillar.detail}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onViewDashboard(activePillar.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border-2 border-[#16263D] text-xs font-extrabold uppercase tracking-wide text-[#16263D] whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* RIGHT SIDE: Floating Cold-Chain Image Stage + Floating Telemetry Badges */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative"
          >
            <div className="relative mx-auto max-w-[580px] py-5 sm:py-7">
              {/* Floating Image Frame */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{
                  duration: 5.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="rounded-2xl overflow-hidden bg-white border-2 border-[#16263D] shadow-[7px_7px_0px_#2563EB]"
              >
                <div className="bg-[#101B2D] text-white px-4 py-2.5 border-b-2 border-[#16263D] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 font-mono text-xs font-bold tracking-wider">
                    <Snowflake className="w-3.5 h-3.5 text-[#38BDF8]" />
                    <span>SHIPMENT FW-001 · PHC RAMPUR</span>
                  </div>
                  <span className="font-mono text-[11px] font-bold text-[#FDE047] tracking-wider uppercase whitespace-nowrap">
                    55M FOG DELAY
                  </span>
                </div>

                <div className="relative">
                  {!imageError ? (
                    <img
                      src={HERO_IMAGE_PATH}
                      alt="Isometric 3D illustration of a refrigerated vaccine transport van in winter fog alongside an insulated cold-chain carrier box with digital temperature sensor"
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="w-full aspect-[4/3] object-cover block"
                    />
                  ) : (
                    <div className="w-full aspect-[4/3] bg-gradient-to-br from-[#EFF6FF] via-white to-[#ECFDF5] flex flex-col items-center justify-center p-8 text-center">
                      <Snowflake className="w-12 h-12 text-[#2563EB] mb-3" />
                      <p className="font-display font-bold text-[#16263D]">
                        Winter Vaccine Cold-Chain Transit
                      </p>
                      <p className="text-xs text-[#4C627D] mt-1">
                        Shipment FW-001 · Rampur Corridor
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Floating Card 1 — Payload: 2.0°C */}
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{
                  duration: 4.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.3,
                }}
                className="mt-3 sm:mt-0 sm:absolute sm:top-0 sm:-left-4 bg-white rounded-xl border-2 border-[#16263D] shadow-[4px_4px_0px_#2563EB] px-3.5 py-2.5 flex items-center gap-3"
              >
                <span className="w-9 h-9 rounded-lg bg-[#EFF6FF] border-2 border-[#16263D] text-[#2563EB] flex items-center justify-center shrink-0">
                  <Thermometer className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A718E]">
                    Payload
                  </div>
                  <div className="font-mono tabular-nums text-base font-extrabold text-[#16263D]">
                    2.0°C
                  </div>
                </div>
              </motion.div>

              {/* Floating Card 2 — Status: DELAYED IN FOG */}
              <motion.div
                animate={{ y: [0, 5, 0] }}
                transition={{
                  duration: 4.9,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.6,
                }}
                className="mt-2.5 sm:mt-0 sm:absolute sm:top-12 sm:-right-4 bg-[#FFFBEB] rounded-xl border-2 border-[#16263D] shadow-[4px_4px_0px_#D97706] px-3.5 py-2.5 flex items-center gap-2.5"
              >
                <span className="w-8 h-8 rounded-lg bg-white text-[#B45309] border-2 border-[#16263D] flex items-center justify-center shrink-0">
                  <CloudFog className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#B45309]">
                    Status
                  </div>
                  <div className="font-display text-xs font-extrabold tracking-wide text-[#78350F]">
                    DELAYED IN FOG
                  </div>
                </div>
              </motion.div>

              {/* Floating Card 3 — Ambient + Trend Sparkline */}
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{
                  duration: 5.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.9,
                }}
                className="mt-2.5 sm:mt-0 sm:absolute sm:-bottom-2 sm:left-6 sm:right-6 bg-white rounded-xl border-2 border-[#16263D] shadow-[5px_5px_0px_#0D9488] px-4 py-3 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-[#ECFDF5] border-2 border-[#16263D] text-[#0D9488] flex items-center justify-center shrink-0">
                    <Snowflake className="w-4 h-4" />
                  </span>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A718E]">
                      Ambient
                    </div>
                    <div className="font-mono tabular-nums text-sm font-extrabold text-[#0F766E]">
                      -3.0°C
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <svg
                    width="96"
                    height="28"
                    viewBox="0 0 96 28"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect
                      x="0"
                      y="6"
                      width="96"
                      height="16"
                      rx="3"
                      fill="#CCFBF1"
                      fillOpacity="0.65"
                    />
                    <path
                      d="M4 7 L15 9 L26 11 L37 13 L48 15 L59 17 L70 19 L81 21 L92 22"
                      stroke="#2563EB"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <circle cx="92" cy="22" r="3" fill="#4F46E5" />
                  </svg>
                  <div className="text-right">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#5A718E]">
                      Trend
                    </div>
                    <div className="font-mono text-xs font-extrabold text-[#4F46E5] tabular-nums">
                      5.2°C → 2.0°C
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Continuous Horizontal Rolling Ribbon across Temperature Monitoring, AI Decision & Human-Verified Actions */}
      <div className="relative overflow-hidden frost-marquee-container border-y-2 border-[#16263D] bg-white/85 backdrop-blur-xs py-3.5">
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-[#EDF4FF] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-[#EDF4FF] to-transparent"
        />

        <div className="frost-marquee-track gap-4 px-4">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              className="flex items-center gap-4 shrink-0"
              aria-hidden={dupIndex === 1}
            >
              {ROLLING_TICKER_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={`${dupIndex}-${item.id}`}
                    type="button"
                    tabIndex={dupIndex === 1 ? -1 : 0}
                    onClick={() => onViewDashboard(item.targetTab)}
                    className="group inline-flex items-center gap-3.5 bg-white hover:bg-[#F4F8FF] rounded-xl border-2 border-[#16263D] shadow-[3px_3px_0px_#16263D] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_#16263D] px-4 py-2.5 text-left transition-all cursor-pointer shrink-0"
                  >
                    <span
                      className={`w-9 h-9 rounded-lg border-2 flex items-center justify-center shrink-0 ${item.iconWrap}`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-xs font-extrabold text-[#16263D] whitespace-nowrap">
                          {item.label}
                        </span>
                        <span aria-hidden="true" className="text-[#64748B]">
                          ·
                        </span>
                        <span
                          className={`font-mono tabular-nums text-xs font-bold whitespace-nowrap ${item.valueClass}`}
                        >
                          {item.value}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#4C627D] whitespace-nowrap mt-0.5">
                        {item.note}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Rotating / Flowing Cold-Chain Images Showcase Row on Main Page Below */}
      <FlowingShowcaseStrip onOpenDashboard={onViewDashboard} />

      {/* Attractive Overview Bento: Winter Fog Route, 9-Step Thermal Descent & Field Safeguards */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-2 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#0F766E]">
              Live Scenario Snapshot · {SHIPMENT_META.id}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-black text-[#16263D] mt-1">
              Built for Critical Last-Mile Winter Operations
            </h2>
          </div>
          <button
            type="button"
            onClick={onExplore}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-[#F4F8FF] border-2 border-[#16263D] shadow-[3px_3px_0px_#16263D] text-xs font-extrabold uppercase tracking-wide text-[#16263D] transition-all cursor-pointer self-start sm:self-auto whitespace-nowrap"
          >
            <span>Explore System Architecture</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3-Card Bento Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Card 1: Midnight-Navy Winter Fog Transit Corridor */}
          <div className="lg:col-span-5 bg-[#101B2D] text-white rounded-xl border-2 border-[#16263D] shadow-[6px_6px_0px_#2563EB] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#BAE6FD]">
                  North India Winter Corridor
                </span>
                <span className="px-2 py-0.5 rounded bg-[#FDE047] text-[#16263D] font-mono text-[10px] font-extrabold uppercase">
                  55 Min Delay
                </span>
              </div>
              <h3 className="font-display text-xl font-extrabold text-white">
                Primary Health Centre Rampur
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Refrigerated van #04 encountered dense highway fog while external
                air fell to -3.0°C, steadily pulling payload temperature down to
                the lower threshold.
              </p>
            </div>

            {/* Route Progress Stepper */}
            <div className="rounded-lg bg-[#0A1220] border border-slate-700 p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-300">
                <span>Regional Cold Hub</span>
                <span className="text-[#FDE047] font-bold">Fog Hold Zone</span>
                <span>PHC Rampur</span>
              </div>
              <div className="relative h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="absolute inset-y-0 left-0 w-[62%] rounded-full bg-gradient-to-r from-[#38BDF8] to-[#FDE047]" />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#38BDF8]" />
                  <span>En Route</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-200">
                  <Clock className="w-3.5 h-3.5 text-[#FDE047]" />
                  <span>ETA {SHIPMENT_META.updatedEta}</span>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onViewDashboard('response-plans')}
              className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] border-2 border-white/85 text-xs font-extrabold uppercase tracking-wide text-white transition-colors cursor-pointer"
            >
              <span>Compare 3 Fog Response Plans</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 2: 9-Interval Thermal Step Visualizer */}
          <div className="lg:col-span-4 bg-white rounded-xl border-2 border-[#16263D] shadow-[6px_6px_0px_#0D9488] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
                  9-Interval Cooling Curve
                </span>
                <span className="font-mono tabular-nums text-xs font-extrabold text-[#BE123C]">
                  0.0°C Margin
                </span>
              </div>
              <h3 className="font-display text-xl font-extrabold text-[#16263D]">
                5.2°C → 2.0°C Descent
              </h3>
              <p className="text-xs text-[#4C627D] leading-relaxed">
                Every 10-minute reading dropped 0.4°C linearly, reaching the 2.0°C
                minimum limit at 12:35 AM IST.
              </p>
            </div>

            {/* Clean Mini Bar Spectrum of Actual Readings */}
            <div className="rounded-lg bg-[#F4F8FF] border border-[#CFE0F5] p-3.5 space-y-2">
              <div className="flex items-end justify-between gap-1.5 h-24 pt-2">
                {FOG_SCENARIO_READINGS.map((r, i) => {
                  const pct = Math.max(22, ((r.payloadTemp - 1.0) / 5.0) * 100);
                  const isLast = i === FOG_SCENARIO_READINGS.length - 1;
                  return (
                    <div
                      key={r.index}
                      className="flex-1 flex flex-col items-center justify-end gap-1 h-full"
                    >
                      <span className="font-mono tabular-nums text-[9px] font-bold text-[#16263D]">
                        {r.payloadTemp.toFixed(1)}
                      </span>
                      <div
                        className={`w-full rounded-t-sm border border-[#16263D] transition-all ${
                          isLast ? 'bg-[#FDE047]' : 'bg-[#60A5FA]'
                        }`}
                        style={{ height: `${pct}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-[#5A718E] pt-1 border-t border-[#D5E3F5]">
                <span>11:15 PM</span>
                <span className="text-[#0F766E] font-bold">MIN 2.0°C</span>
                <span>12:35 AM</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onViewDashboard('monitoring')}
              className="inline-flex items-center justify-between w-full px-4 py-2.5 rounded-lg bg-[#ECFDF5] hover:bg-[#CCFBF1] border-2 border-[#16263D] text-xs font-extrabold uppercase tracking-wide text-[#0F766E] transition-colors cursor-pointer"
            >
              <span>Inspect Live Chart</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Card 3: Human-Verified Clinical Guardrail */}
          <div className="lg:col-span-3 bg-gradient-to-br from-[#EFF6FF] via-white to-[#ECFDF5] rounded-xl border-2 border-[#16263D] shadow-[6px_6px_0px_#4F46E5] p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <span className="w-10 h-10 rounded-lg bg-[#EEF2FF] border-2 border-[#16263D] text-[#4F46E5] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <h3 className="font-display text-lg font-extrabold text-[#16263D]">
                Human-Verified Safeguards
              </h3>
              <ul className="space-y-2 text-xs text-[#354C6B]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>Separates observed data from unverified gaps</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>Never auto-certifies or discards vaccine doses</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
                  <span>Logs health worker ID &amp; IST sign-off notes</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => onViewDashboard('ai-insights')}
                className="inline-flex items-center justify-between w-full px-3.5 py-2 rounded-lg bg-white hover:bg-[#EEF2FF] border-2 border-[#16263D] text-xs font-bold text-[#4338CA] transition-colors cursor-pointer"
              >
                <span>AI Risk Synthesis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onViewDashboard('decision-history')}
                className="inline-flex items-center justify-between w-full px-3.5 py-2 rounded-lg bg-[#101B2D] hover:bg-[#1E293B] border-2 border-[#16263D] text-xs font-bold text-white transition-colors cursor-pointer"
              >
                <span>Sign-Off Audit Log</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
