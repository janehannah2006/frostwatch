import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  Activity,
  Sparkles,
  Layers,
  FileClock,
  RotateCcw,
  Thermometer,
  Snowflake,
  Truck,
  Clock,
  MapPin,
  Info,
  TrendingDown,
  AlertCircle,
  ShieldCheck,
  Clock3,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Compass,
  Search,
  ClipboardCheck,
  AlertOctagon,
  Navigation,
  PackagePlus,
  Check,
  Boxes,
  ListChecks,
  UserCheck,
  Trash2,
  ArrowRight,
} from 'lucide-react';
import {
  AI_INSIGHTS_DATA,
  FOG_SCENARIO_READINGS,
  PersistedDecision,
  RESPONSE_OPTIONS,
  ResponseOption,
  SHIPMENT_META,
  WHAT_NEEDS_VERIFICATION,
  WHAT_SYSTEM_KNOWS,
} from '../data/frostwatchData';

export type PortalTabId =
  | 'overview'
  | 'monitoring'
  | 'ai-insights'
  | 'response-plans'
  | 'decision-history';

const PORTAL_TABS: {
  id: PortalTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'monitoring', label: 'Live Monitoring', icon: Activity },
  { id: 'ai-insights', label: 'AI Insights', icon: Sparkles },
  { id: 'response-plans', label: 'Response Plans', icon: Layers },
  { id: 'decision-history', label: 'Decision History', icon: FileClock },
];

const STORAGE_KEY = 'frostwatch_decision_history_v1';

interface OperationalDashboardProps {
  initialTab?: PortalTabId;
}

export const OperationalDashboard: React.FC<OperationalDashboardProps> = ({
  initialTab = 'overview',
}) => {
  const [activeTab, setActiveTab] = useState<PortalTabId>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);
  const [visibleCount, setVisibleCount] = useState<number>(
    FOG_SCENARIO_READINGS.length
  );
  const [isReplaying, setIsReplaying] = useState<boolean>(false);
  const [replayRun, setReplayRun] = useState<number>(1);
  const [showAmbient, setShowAmbient] = useState<boolean>(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [selectedOptionId, setSelectedOptionId] =
    useState<ResponseOption['id']>('backup');

  // Approval form state
  const [approverName, setApproverName] = useState('');
  const [operationalNotes, setOperationalNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const [decisions, setDecisions] = useState<PersistedDecision[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PersistedDecision[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
    } catch {
      // Ignore storage quota errors
    }
  }, [decisions]);

  useEffect(() => {
    if (!isReplaying) return;

    const timer = window.setInterval(() => {
      setVisibleCount((prev) => {
        if (prev >= FOG_SCENARIO_READINGS.length) {
          setIsReplaying(false);
          return prev;
        }
        const next = prev + 1;
        if (next >= FOG_SCENARIO_READINGS.length) {
          setIsReplaying(false);
        }
        return next;
      });
    }, 500);

    return () => window.clearInterval(timer);
  }, [isReplaying]);

  const handleReplay = () => {
    setActiveTab('monitoring');
    setReplayRun((prev) => prev + 1);
    setVisibleCount(1);
    setIsReplaying(true);
  };

  const handleSaveDecision = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = approverName.trim();
    if (!trimmed) {
      setErrorMessage(
        'Please enter the approving health worker name or staff ID.'
      );
      return;
    }
    if (!confirmed) {
      setErrorMessage(
        'Please check the human confirmation box before persisting this decision.'
      );
      return;
    }

    const selectedOption =
      RESPONSE_OPTIONS.find((opt) => opt.id === selectedOptionId) ??
      RESPONSE_OPTIONS[2];

    const now = new Date();
    const formatted =
      now.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata',
      }) + ' IST';

    const newEntry: PersistedDecision = {
      id: `DEC-${Date.now()}`,
      shipmentId: SHIPMENT_META.id,
      responseId: selectedOption.id,
      responseTitle: selectedOption.title,
      approverName: trimmed,
      timestamp: formatted,
      notes:
        operationalNotes.trim() ||
        'No additional field notes recorded at time of sign-off.',
    };

    setDecisions((prev) => [newEntry, ...prev]);
    setErrorMessage(null);
    setApproverName('');
    setOperationalNotes('');
    setConfirmed(false);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 4000);
  };

  const visibleReadings = FOG_SCENARIO_READINGS.slice(0, visibleCount);
  const latestReading = visibleReadings[visibleReadings.length - 1];
  const distanceToLower = Math.max(
    0,
    latestReading.payloadTemp - SHIPMENT_META.lowerLimit
  );
  const replayId = `RPL-20261215-${String(replayRun).padStart(2, '0')}`;
  const selectedOption =
    RESPONSE_OPTIONS.find((opt) => opt.id === selectedOptionId) ??
    RESPONSE_OPTIONS[2];

  // SVG Chart Calculations
  const width = 920;
  const height = 340;
  const pad = { top: 28, right: 28, bottom: 44, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const yMin = showAmbient ? -4 : 0;
  const yMax = 10;
  const yTicks = showAmbient
    ? [-4, -2, 0, 2, 4, 6, 8, 10]
    : [0, 2, 4, 6, 8, 10];

  const xForIndex = (idx: number) =>
    pad.left + (idx / (FOG_SCENARIO_READINGS.length - 1)) * plotW;

  const yForTemp = (temp: number) =>
    pad.top + ((yMax - temp) / (yMax - yMin)) * plotH;

  const bandTop = yForTemp(SHIPMENT_META.upperLimit);
  const bandBottom = yForTemp(SHIPMENT_META.lowerLimit);

  const payloadPoints = visibleReadings.map((r, i) => ({
    x: xForIndex(i),
    y: yForTemp(r.payloadTemp),
    reading: r,
  }));

  const ambientPoints = visibleReadings.map((r, i) => ({
    x: xForIndex(i),
    y: yForTemp(r.ambientTemp),
    reading: r,
  }));

  const buildPath = (pts: { x: number; y: number }[]) =>
    pts
      .map(
        (p, idx) =>
          `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
      )
      .join(' ');

  const payloadPath = buildPath(payloadPoints);
  const ambientPath = buildPath(ambientPoints);
  const payloadAreaPath =
    payloadPoints.length > 1
      ? `${payloadPath} L ${payloadPoints[payloadPoints.length - 1].x.toFixed(
          1
        )} ${(pad.top + plotH).toFixed(1)} L ${payloadPoints[0].x.toFixed(
          1
        )} ${(pad.top + plotH).toFixed(1)} Z`
      : '';

  const activeHoverIdx =
    hoveredIndex !== null && hoveredIndex < visibleReadings.length
      ? hoveredIndex
      : null;
  const hoveredReading =
    activeHoverIdx !== null ? visibleReadings[activeHoverIdx] : null;

  // Thermal corridor gauge percentage
  const minScale = -4;
  const maxScale = 10;
  const pct = (val: number) =>
    Math.min(
      100,
      Math.max(0, ((val - minScale) / (maxScale - minScale)) * 100)
    );
  const safeStartPct = pct(SHIPMENT_META.lowerLimit);
  const safeWidthPct = pct(SHIPMENT_META.upperLimit) - safeStartPct;
  const payloadPct = pct(latestReading.payloadTemp);

  return (
    <section aria-labelledby="portal-heading" className="py-8 sm:py-10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Elevated Light-Blue Operations Portal */}
        <div className="bg-white rounded-2xl border-2 border-[#16263D] shadow-[7px_7px_0px_#2563EB] overflow-hidden">
          {/* Portal Top Context Bar */}
          <div className="bg-[#101B2D] text-white border-b-2 border-[#16263D] px-5 sm:px-7 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2
                id="portal-heading"
                className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight"
              >
                Frostwatch Operations Portal
              </h2>
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#2563EB] text-white border border-[#93C5FD]">
                {SHIPMENT_META.id}
              </span>
              <span className="text-xs font-mono text-slate-300 hidden sm:inline">
                {replayId}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FDE047] border border-[#16263D] text-[#16263D] text-xs font-extrabold uppercase tracking-wide whitespace-nowrap">
                DELAYED IN FOG
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FFE4E6] border border-[#16263D] text-[#881337] text-xs font-extrabold uppercase tracking-wide whitespace-nowrap">
                INSUFFICIENT MONITORING DATA
              </span>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-extrabold uppercase tracking-wide text-[#16263D] bg-[#BAE6FD] hover:bg-[#7DD3FC] border-2 border-[#16263D] shadow-[2px_2px_0px_#0D9488] transition-all cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <RotateCcw
                  className={`w-3.5 h-3.5 ${isReplaying ? 'animate-spin' : ''}`}
                />
                <span>
                  {isReplaying
                    ? `Replaying (${visibleCount}/${FOG_SCENARIO_READINGS.length})`
                    : 'Replay Fog Scenario'}
                </span>
              </button>
            </div>
          </div>

          {/* Dashboard Navigation Tabs (with animated active indicator) */}
          <div className="border-b-2 border-[#16263D] bg-white px-4 sm:px-7">
            <div
              role="tablist"
              aria-label="Operational dashboard sections"
              className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-2.5"
            >
              {PORTAL_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`portal-tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls={`portal-panel-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                      isActive
                        ? 'text-[#16263D]'
                        : 'text-[#5A718E] hover:text-[#16263D] hover:bg-[#F4F8FF]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeDashboardTab"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 34,
                        }}
                        className="absolute inset-0 rounded-lg bg-[#BAE6FD] border-2 border-[#16263D] shadow-[2px_2px_0px_#16263D]"
                        aria-hidden="true"
                      />
                    )}
                    <Icon
                      className={`relative z-10 w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#16263D]' : 'text-[#5A718E]'
                      }`}
                    />
                    <span className="relative z-10">{tab.label}</span>
                    {tab.id === 'decision-history' && (
                      <span
                        className={`relative z-10 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded text-[11px] font-mono tabular-nums ${
                          isActive
                            ? 'bg-white text-[#16263D] border border-[#16263D]'
                            : 'bg-[#EDF4FF] text-[#4C627D]'
                        }`}
                      >
                        {decisions.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Tab Content Viewport */}
          <div className="p-5 sm:p-8 bg-[#F6FAFF]">
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                role="tabpanel"
                id="portal-panel-overview"
                aria-labelledby="portal-tab-overview"
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl border border-[#D5E3F5] p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5A718E]">
                      <span>Shipment Summary</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#2563EB]">
                        {SHIPMENT_META.id}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#16263D]">
                      {SHIPMENT_META.title}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-[#4C627D]">
                      <MapPin className="w-4 h-4 text-[#0D9488] shrink-0" />
                      <span>Destination:</span>
                      <span className="font-medium text-[#16263D]">
                        {SHIPMENT_META.destination}
                      </span>
                    </div>
                  </div>

                  {/* Thermal Corridor Gauge */}
                  <div className="w-full md:w-72 rounded-xl bg-[#F4F8FF] border border-[#D5E3F5] p-3.5 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#4C627D]">
                        Configured Range
                      </span>
                      <span className="font-mono font-semibold text-[#0F766E] tabular-nums">
                        2.0–8.0°C
                      </span>
                    </div>
                    <div className="relative h-2.5 rounded-full bg-[#E2ECF9] border border-[#D5E3F5] overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 bg-[#65BBAE]/45 border-x border-[#0D9488]"
                        style={{
                          left: `${safeStartPct}%`,
                          width: `${safeWidthPct}%`,
                        }}
                      />
                      <div
                        className="absolute top-0 bottom-0 w-1.5 -ml-0.75 bg-[#2563EB]"
                        style={{ left: `${payloadPct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-[#5A718E] tabular-nums">
                      <span>-4°C</span>
                      <span className="text-[#0F766E]">2.0°C – 8.0°C</span>
                      <span>10°C</span>
                    </div>
                  </div>
                </div>

                {/* 4 Multi-Hue KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white rounded-xl border-2 border-[#16263D] shadow-[4px_4px_0px_#2563EB] p-5 flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#5A718E]">
                        Payload
                      </span>
                      <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] border-2 border-[#16263D] text-[#2563EB] flex items-center justify-center">
                        <Thermometer className="w-4 h-4" />
                      </span>
                    </div>
                    <div>
                      <div className="font-mono tabular-nums text-3xl font-extrabold text-[#16263D]">
                        {latestReading.payloadTemp.toFixed(1)}°C
                      </div>
                      <p className="text-xs text-[#5A718E] mt-1">
                        Configured range: 2.0–8.0°C
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border-2 border-[#16263D] shadow-[4px_4px_0px_#0D9488] p-5 flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#5A718E]">
                        Ambient
                      </span>
                      <span className="w-8 h-8 rounded-lg bg-[#ECFDF5] border-2 border-[#16263D] text-[#0D9488] flex items-center justify-center">
                        <Snowflake className="w-4 h-4" />
                      </span>
                    </div>
                    <div>
                      <div className="font-mono tabular-nums text-3xl font-extrabold text-[#0F766E]">
                        {latestReading.ambientTemp.toFixed(1)}°C
                      </div>
                      <p className="text-xs text-[#5A718E] mt-1">
                        External winter fog air
                      </p>
                    </div>
                  </div>

                  <div className="bg-[#FFFBEB] rounded-xl border-2 border-[#16263D] shadow-[4px_4px_0px_#D97706] p-5 flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#92400E]">
                        Status &amp; Delay
                      </span>
                      <span className="w-8 h-8 rounded-lg bg-white text-[#B45309] border-2 border-[#16263D] flex items-center justify-center">
                        <Truck className="w-4 h-4" />
                      </span>
                    </div>
                    <div>
                      <div className="font-display text-lg font-extrabold text-[#78350F]">
                        Delayed in Fog
                      </div>
                      <p className="text-xs font-semibold text-[#92400E] mt-1 tabular-nums">
                        Delay: {SHIPMENT_META.delayMinutes} minutes
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border-2 border-[#16263D] shadow-[4px_4px_0px_#4F46E5] p-5 flex flex-col justify-between gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#5A718E]">
                        Updated ETA
                      </span>
                      <span className="w-8 h-8 rounded-lg bg-[#EEF2FF] border-2 border-[#16263D] text-[#4F46E5] flex items-center justify-center">
                        <Clock className="w-4 h-4" />
                      </span>
                    </div>
                    <div>
                      <div className="font-mono tabular-nums text-base sm:text-lg font-bold text-[#16263D] leading-snug">
                        {latestReading.fullTimestamp}
                      </div>
                      <p className="text-xs text-[#5A718E] mt-1">
                        Last reading timestamp
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-2xl border border-[#D5E3F5] px-5 py-4">
                  <div className="flex items-start gap-2.5 text-xs text-[#4C627D]">
                    <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                    <p>{SHIPMENT_META.disclaimer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('monitoring')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap cursor-pointer shrink-0"
                  >
                    <span>Inspect Live Monitoring</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* TAB 2: LIVE MONITORING */}
            {activeTab === 'monitoring' && (
              <motion.div
                key="monitoring"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                role="tabpanel"
                id="portal-panel-monitoring"
                aria-labelledby="portal-tab-monitoring"
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl border border-[#D5E3F5] p-5 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-[#EDF4FF]">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-display text-lg font-bold text-[#16263D]">
                          Payload &amp; Ambient Temperature History (IST)
                        </h3>
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-[#EDF4FF] text-[#3B6EC2] border border-[#D5E3F5]">
                          {SHIPMENT_META.sourceTag}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#5A718E] mt-0.5">
                        9 interval readings from 11:15 PM to 12:35 AM IST ·
                        Configured boundary 2.0–8.0°C
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                          isReplaying
                            ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1D4ED8]'
                            : 'bg-[#FFFBEB] border-[#FCD34D] text-[#92400E]'
                        }`}
                      >
                        <Clock3 className="w-3.5 h-3.5" />
                        <span>
                          {isReplaying
                            ? `Replaying (${visibleCount}/${FOG_SCENARIO_READINGS.length})`
                            : 'Freshness: Stale data'}
                        </span>
                      </span>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={showAmbient}
                        onClick={() => setShowAmbient((p) => !p)}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#D5E3F5] bg-[#F4F8FF] hover:bg-[#E8F1FE] cursor-pointer transition-colors"
                      >
                        <span
                          className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                            showAmbient ? 'bg-[#0D9488]' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`w-3 h-3 rounded-full bg-white transition-transform ${
                              showAmbient ? 'translate-x-3' : 'translate-x-0'
                            }`}
                          />
                        </span>
                        <span className="text-xs font-semibold text-[#16263D]">
                          Show Ambient
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Chart Legend */}
                  <div className="flex flex-wrap items-center gap-5 pt-4 pb-2 text-xs text-[#5A718E]">
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-1 rounded-full bg-[#2563EB]" />
                      <span className="font-medium text-[#16263D]">
                        Payload (°C)
                      </span>
                    </div>
                    {showAmbient && (
                      <div className="flex items-center gap-2">
                        <span className="w-3.5 h-0.5 border-t-2 border-dashed border-[#0D9488]" />
                        <span className="font-medium text-[#16263D]">
                          Ambient (°C)
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <span className="w-3.5 h-3 rounded-sm bg-[#CCFBF1]/70 border border-[#5EEAD4]" />
                      <span>Configured Range (2.0°C – 8.0°C)</span>
                    </div>
                  </div>

                  {/* Interactive SVG Plot */}
                  <div className="relative w-full mt-1 select-none">
                    <svg
                      viewBox={`0 0 ${width} ${height}`}
                      className="w-full h-auto block"
                      role="img"
                      aria-label="Temperature monitoring chart showing payload cooling from 5.2 to 2.0 degrees Celsius"
                      onMouseLeave={() => setHoveredIndex(null)}
                    >
                      <defs>
                        <linearGradient
                          id="lightPortalPayloadFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#2563EB"
                            stopOpacity="0.16"
                          />
                          <stop
                            offset="100%"
                            stopColor="#2563EB"
                            stopOpacity="0.0"
                          />
                        </linearGradient>
                      </defs>

                      <rect
                        x={pad.left}
                        y={bandTop}
                        width={plotW}
                        height={bandBottom - bandTop}
                        fill="#CCFBF1"
                        fillOpacity="0.52"
                      />

                      {yTicks.map((tick) => {
                        const y = yForTemp(tick);
                        const isBoundary =
                          tick === SHIPMENT_META.lowerLimit ||
                          tick === SHIPMENT_META.upperLimit;
                        return (
                          <g key={tick}>
                            <line
                              x1={pad.left}
                              y1={y}
                              x2={pad.left + plotW}
                              y2={y}
                              stroke={isBoundary ? '#0D9488' : '#E2ECFA'}
                              strokeOpacity={isBoundary ? 0.65 : 0.85}
                              strokeWidth={isBoundary ? 1.3 : 1}
                              strokeDasharray={isBoundary ? '5 4' : undefined}
                            />
                            <text
                              x={pad.left - 10}
                              y={y + 4}
                              textAnchor="end"
                              className="fill-[#5A718E] text-[11px] font-mono tabular-nums"
                            >
                              {tick.toFixed(0)}°C
                            </text>
                          </g>
                        );
                      })}

                      <text
                        x={pad.left + plotW - 6}
                        y={bandTop - 6}
                        textAnchor="end"
                        className="fill-[#0F766E] text-[10px] font-semibold tracking-wide"
                      >
                        MAX 8.0°C
                      </text>
                      <text
                        x={pad.left + plotW - 6}
                        y={bandBottom - 6}
                        textAnchor="end"
                        className="fill-[#0F766E] text-[10px] font-semibold tracking-wide"
                      >
                        MIN 2.0°C
                      </text>

                      {FOG_SCENARIO_READINGS.map((r, i) => {
                        const x = xForIndex(i);
                        const isHovered = activeHoverIdx === i;
                        return (
                          <g key={r.index}>
                            <line
                              x1={x}
                              y1={pad.top}
                              x2={x}
                              y2={pad.top + plotH}
                              stroke={isHovered ? '#2563EB' : '#EEF4FD'}
                              strokeWidth={isHovered ? 1.4 : 1}
                              strokeDasharray={isHovered ? '3 3' : undefined}
                            />
                            <text
                              x={x}
                              y={height - 14}
                              textAnchor="middle"
                              className={`text-[11px] font-mono tabular-nums ${
                                isHovered
                                  ? 'fill-[#16263D] font-semibold'
                                  : 'fill-[#5A718E]'
                              }`}
                            >
                              {r.timeLabel}
                            </text>
                          </g>
                        );
                      })}

                      {payloadAreaPath && (
                        <path
                          d={payloadAreaPath}
                          fill="url(#lightPortalPayloadFill)"
                        />
                      )}

                      {showAmbient && ambientPoints.length > 0 && (
                        <g>
                          <path
                            d={ambientPath}
                            fill="none"
                            stroke="#0D9488"
                            strokeWidth="2.4"
                            strokeDasharray="6 4"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          {ambientPoints.map((pt, i) => (
                            <g key={`amb-${pt.reading.index}`}>
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={activeHoverIdx === i ? 5.5 : 4}
                                fill="#FFFFFF"
                                stroke="#0D9488"
                                strokeWidth={2}
                              />
                              {(i === 0 || i === ambientPoints.length - 1) && (
                                <text
                                  x={pt.x}
                                  y={pt.y + 16}
                                  textAnchor={
                                    i === ambientPoints.length - 1
                                      ? 'end'
                                      : 'start'
                                  }
                                  className="fill-[#0F766E] text-[11px] font-mono font-semibold tabular-nums"
                                >
                                  {pt.reading.ambientTemp.toFixed(1)}°C
                                </text>
                              )}
                            </g>
                          ))}
                        </g>
                      )}

                      {payloadPoints.length > 0 && (
                        <g>
                          <path
                            d={payloadPath}
                            fill="none"
                            stroke="#2563EB"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          {payloadPoints.map((pt, i) => {
                            const isLast = i === payloadPoints.length - 1;
                            const isFirst = i === 0;
                            return (
                              <g key={`pay-${pt.reading.index}`}>
                                {isLast && (
                                  <circle
                                    cx={pt.x}
                                    cy={pt.y}
                                    r={10}
                                    fill="#2563EB"
                                    fillOpacity="0.18"
                                  />
                                )}
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r={
                                    activeHoverIdx === i || isLast ? 5.8 : 4.2
                                  }
                                  fill={isLast ? '#2563EB' : '#FFFFFF'}
                                  stroke="#2563EB"
                                  strokeWidth={2.5}
                                />
                                {(isFirst || isLast || i % 2 === 0) && (
                                  <text
                                    x={pt.x}
                                    y={pt.y - 11}
                                    textAnchor={
                                      isLast
                                        ? 'end'
                                        : isFirst
                                        ? 'start'
                                        : 'middle'
                                    }
                                    className="fill-[#16263D] text-[11px] font-mono font-semibold tabular-nums"
                                  >
                                    {pt.reading.payloadTemp.toFixed(1)}°C
                                  </text>
                                )}
                              </g>
                            );
                          })}
                        </g>
                      )}

                      {visibleReadings.map((reading, i) => {
                        const colW =
                          plotW / (FOG_SCENARIO_READINGS.length - 1);
                        const xStart =
                          i === 0 ? pad.left : xForIndex(i) - colW / 2;
                        const rectW =
                          i === 0 || i === FOG_SCENARIO_READINGS.length - 1
                            ? colW / 2
                            : colW;
                        return (
                          <rect
                            key={`hit-${reading.index}`}
                            x={xStart}
                            y={pad.top}
                            width={rectW}
                            height={plotH}
                            fill="transparent"
                            className="cursor-crosshair"
                            onMouseEnter={() => setHoveredIndex(i)}
                            onClick={() => setHoveredIndex(i)}
                          />
                        );
                      })}
                    </svg>

                    {hoveredReading && activeHoverIdx !== null && (
                      <div className="mt-2 sm:mt-0 sm:absolute sm:top-2 sm:right-3 bg-white/95 backdrop-blur-sm border border-[#D5E3F5] rounded-xl shadow-md px-3.5 py-2 text-xs pointer-events-none">
                        <div className="font-mono font-semibold text-[#16263D]">
                          {hoveredReading.fullTimestamp}
                        </div>
                        <div className="flex items-center gap-3 mt-1 tabular-nums">
                          <span className="text-[#2563EB] font-medium">
                            Payload: {hoveredReading.payloadTemp.toFixed(1)}°C
                          </span>
                          {showAmbient && (
                            <span className="text-[#0D9488] font-medium">
                              Ambient: {hoveredReading.ambientTemp.toFixed(1)}°C
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3 Monitoring Metric Tiles */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5 pt-5 border-t border-[#EDF4FF]">
                    <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] px-4 py-3 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-[#1D4ED8]">
                          Temperature Trend
                        </div>
                        <div className="font-display font-bold text-[#16263D] mt-0.5">
                          Cooling
                        </div>
                      </div>
                      <TrendingDown className="w-5 h-5 text-[#2563EB]" />
                    </div>

                    <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-4 py-3 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-[#9F1239]">
                          Distance to Lower Limit
                        </div>
                        <div className="font-mono tabular-nums font-bold text-[#881337] mt-0.5">
                          {distanceToLower.toFixed(1)}°C
                        </div>
                      </div>
                      <AlertCircle className="w-5 h-5 text-[#E11D48]" />
                    </div>

                    <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 flex items-center justify-between">
                      <div>
                        <div className="text-xs text-[#0F766E]">
                          Logged Excursions
                        </div>
                        <div className="font-mono tabular-nums font-bold text-[#16263D] mt-0.5">
                          0
                        </div>
                      </div>
                      <ShieldCheck className="w-5 h-5 text-[#0D9488]" />
                    </div>
                  </div>
                </div>

                {/* Deterministic Boundary Assessment Summary */}
                <div className="bg-white rounded-2xl border border-[#D5E3F5] p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#16263D]">
                        Deterministic Boundary Evaluation
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5A718E]">
                        Evidence separation before AI operational reasoning
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] text-xs font-bold text-[#9F1239] self-start sm:self-auto">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{SHIPMENT_META.monitoringStatus}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-xl bg-[#ECFDF5]/65 border border-[#A7F3D0] p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#0F766E] mb-2.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>What the System Knows</span>
                      </div>
                      <ul className="space-y-2 text-xs sm:text-sm text-[#16263D]">
                        {WHAT_SYSTEM_KNOWS.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0D9488] mt-2 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-4">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#92400E] mb-2.5">
                        <HelpCircle className="w-4 h-4" />
                        <span>What Still Needs Verification</span>
                      </div>
                      <ul className="space-y-2 text-xs sm:text-sm text-[#16263D]">
                        {WHAT_NEEDS_VERIFICATION.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] mt-2 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 3: AI INSIGHTS */}
            {activeTab === 'ai-insights' && (
              <motion.div
                key="ai-insights"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                role="tabpanel"
                id="portal-panel-ai-insights"
                aria-labelledby="portal-tab-ai-insights"
                className="rounded-2xl bg-gradient-to-br from-[#EEF2FF] via-[#F5F3FF] to-[#E0F2FE]/70 border border-[#C7D2FE] p-5 sm:p-7 space-y-5"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#C7D2FE]/70">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#1E1B4B]">
                      Frostwatch AI Insights
                    </h3>
                    <p className="text-sm text-[#4338CA] mt-0.5">
                      Strands-powered operational synthesis from shipment evidence
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#C7D2FE] text-xs font-semibold text-[#3730A3] self-start md:self-auto">
                    <Compass className="w-4 h-4 text-[#4F46E5]" />
                    <span>{AI_INSIGHTS_DATA.agentStatus}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-5 bg-white rounded-xl border border-[#DDD6FE] p-5 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
                      Situation Summary
                    </h4>
                    <p className="text-sm text-[#16263D] leading-relaxed">
                      {AI_INSIGHTS_DATA.situationSummary}
                    </p>
                  </div>

                  <div className="lg:col-span-7 bg-white rounded-xl border border-[#DDD6FE] p-5 space-y-4">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-[#4F46E5]">
                        Risk Interpretation
                      </h4>
                      <p className="text-sm text-[#16263D] leading-relaxed mt-2">
                        {AI_INSIGHTS_DATA.riskInterpretation}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#EEF2FF]">
                      {AI_INSIGHTS_DATA.evidenceObserved.map((ev) => (
                        <div
                          key={ev.label}
                          className="rounded-lg bg-[#F4F8FF] border border-[#D5E3F5] p-3"
                        >
                          <div className="text-[11px] font-medium text-[#5A718E]">
                            {ev.label}
                          </div>
                          <div className="font-mono text-sm font-bold text-[#16263D] mt-0.5">
                            {ev.value}
                          </div>
                          <p className="text-[11px] text-[#5A718E] mt-1 leading-snug">
                            {ev.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="bg-white rounded-xl border border-[#DDD6FE] p-5">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3730A3] mb-3">
                      <Search className="w-4 h-4" />
                      <span>Missing Information</span>
                    </div>
                    <ul className="space-y-2 text-sm text-[#16263D]">
                      {AI_INSIGHTS_DATA.missingInformation.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] mt-2 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white rounded-xl border border-[#BFDBFE] p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D4ED8] mb-2.5">
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Suggested Next Action</span>
                      </div>
                      <p className="text-sm text-[#16263D] leading-relaxed">
                        {AI_INSIGHTS_DATA.suggestedAction}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('response-plans')}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer self-start"
                    >
                      <span>Compare Response Plans</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[#FFFBEB] border border-[#FCD34D] p-4 sm:p-5 flex flex-col lg:flex-row gap-4">
                  <div className="lg:w-5/12">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#92400E]">
                      <AlertOctagon className="w-4 h-4" />
                      <span>Non-Medical Advisory Boundary</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#78350F] mt-1.5 leading-relaxed">
                      Operational synthesis only. It does not determine vaccine
                      viability or authorize dose administration.
                    </p>
                  </div>
                  <div className="lg:w-7/12 lg:border-l lg:border-[#FDE68A] lg:pl-4">
                    <div className="text-xs font-bold uppercase tracking-wide text-[#92400E] mb-1.5">
                      Human Verification Requirements
                    </div>
                    <ul className="space-y-1 text-xs text-[#78350F]">
                      {AI_INSIGHTS_DATA.humanVerification.map((req) => (
                        <li key={req} className="flex items-start gap-2">
                          <span className="mt-1">•</span>
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 4: RESPONSE PLANS */}
            {activeTab === 'response-plans' && (
              <motion.div
                key="response-plans"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                role="tabpanel"
                id="portal-panel-response-plans"
                aria-labelledby="portal-tab-response-plans"
                className="space-y-6"
              >
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
                  {RESPONSE_OPTIONS.map((opt) => {
                    const isSelected = selectedOptionId === opt.id;
                    const Icon =
                      opt.id === 'wait'
                        ? Clock
                        : opt.id === 'divert'
                        ? Navigation
                        : PackagePlus;

                    const themeClasses =
                      opt.theme === 'blue'
                        ? {
                            card: isSelected
                              ? 'border-[#2563EB] ring-2 ring-[#BFDBFE]'
                              : 'border-[#D5E3F5]',
                            head: 'bg-[#EFF6FF] border-b border-[#DBEAFE]',
                            badge:
                              'bg-white text-[#1D4ED8] border border-[#BFDBFE]',
                            btn: isSelected
                              ? 'bg-[#2563EB] text-white border-[#2563EB]'
                              : 'bg-white text-[#1D4ED8] border-[#BFDBFE] hover:bg-[#EFF6FF]',
                          }
                        : opt.theme === 'teal'
                        ? {
                            card: isSelected
                              ? 'border-[#0D9488] ring-2 ring-[#99F6E4]'
                              : 'border-[#D5E3F5]',
                            head: 'bg-[#ECFDF5] border-b border-[#CCFBF1]',
                            badge:
                              'bg-white text-[#0F766E] border border-[#99F6E4]',
                            btn: isSelected
                              ? 'bg-[#0D9488] text-white border-[#0D9488]'
                              : 'bg-white text-[#0F766E] border-[#99F6E4] hover:bg-[#ECFDF5]',
                          }
                        : {
                            card: isSelected
                              ? 'border-[#D97706] ring-2 ring-[#FDE68A]'
                              : 'border-[#D5E3F5]',
                            head: 'bg-[#FFFBEB] border-b border-[#FDE68A]',
                            badge:
                              'bg-white text-[#92400E] border border-[#FCD34D]',
                            btn: isSelected
                              ? 'bg-[#B45309] text-white border-[#B45309]'
                              : 'bg-white text-[#92400E] border-[#FCD34D] hover:bg-[#FFFBEB]',
                          };

                    return (
                      <article
                        key={opt.id}
                        className={`bg-white rounded-2xl border overflow-hidden flex flex-col transition-all ${themeClasses.card}`}
                      >
                        <div className={`p-5 ${themeClasses.head}`}>
                          <div className="flex items-start justify-between gap-2">
                            <span className="w-9 h-9 rounded-xl bg-white border border-[#D5E3F5] flex items-center justify-center text-[#16263D]">
                              <Icon className="w-4 h-4" />
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${themeClasses.badge}`}
                            >
                              {opt.estimateLabel}
                            </span>
                          </div>
                          <h3 className="font-display text-lg font-bold text-[#16263D] mt-3.5">
                            {opt.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#4C627D] mt-1.5 leading-relaxed">
                            {opt.summary}
                          </p>
                        </div>

                        <div className="p-5 flex-1 flex flex-col gap-3">
                          <div className="rounded-xl bg-[#F4F8FF] border border-[#DCE8FA] p-3.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#16263D] mb-1.5">
                              <Boxes className="w-3.5 h-3.5 text-[#2563EB]" />
                              <span>Required Resources</span>
                            </div>
                            <ul className="space-y-1 text-xs text-[#4C627D]">
                              {opt.requiredResources.map((r) => (
                                <li key={r} className="flex gap-2">
                                  <span>•</span>
                                  <span>{r}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-xl bg-[#F4F8FF] border border-[#DCE8FA] p-3.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#16263D] mb-1.5">
                              <ListChecks className="w-3.5 h-3.5 text-[#0D9488]" />
                              <span>Operational Assumptions</span>
                            </div>
                            <ul className="space-y-1 text-xs text-[#4C627D]">
                              {opt.operationalAssumptions.map((a) => (
                                <li key={a} className="flex gap-2">
                                  <span>•</span>
                                  <span>{a}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-xl bg-[#FFF1F2] border border-[#FECDD3] p-3.5">
                            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#9F1239] mb-1.5">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              <span>Potential Risks</span>
                            </div>
                            <ul className="space-y-1 text-xs text-[#881337]">
                              {opt.potentialRisks.map((risk) => (
                                <li key={risk} className="flex gap-2">
                                  <span>•</span>
                                  <span>{risk}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedOptionId(opt.id)}
                            className={`mt-auto w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${themeClasses.btn}`}
                          >
                            {isSelected && <Check className="w-4 h-4" />}
                            <span>
                              {isSelected
                                ? 'Selected Response Plan'
                                : 'Select Plan'}
                            </span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <div className="bg-white rounded-2xl border border-[#D5E3F5] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-sm text-[#4C627D]">
                    Selected plan:{' '}
                    <strong className="text-[#16263D] font-semibold">
                      {selectedOption.title}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('decision-history')}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Proceed to Human Approval &amp; History</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* TAB 5: DECISION HISTORY */}
            {activeTab === 'decision-history' && (
              <motion.div
                key="decision-history"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                role="tabpanel"
                id="portal-panel-decision-history"
                aria-labelledby="portal-tab-decision-history"
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl border border-[#D5E3F5] p-5 sm:p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4F46E5] mb-1">
                    <UserCheck className="w-4 h-4" />
                    <span>Human Verification &amp; Sign-Off</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#16263D]">
                    Approve &amp; Persist Operational Decision
                  </h3>

                  <form
                    onSubmit={handleSaveDecision}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5"
                    noValidate
                  >
                    <div className="lg:col-span-5 rounded-xl bg-[#F4F8FF] border border-[#D5E3F5] p-4 flex flex-col justify-between gap-4">
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-[#5A718E]">Shipment</span>
                          <span className="font-mono font-semibold text-[#16263D]">
                            {SHIPMENT_META.id}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-[#5A718E]">Response Plan</span>
                          <span className="font-semibold text-right text-[#16263D]">
                            {selectedOption.title}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#5A718E]">Last Payload</span>
                          <span className="font-mono font-semibold text-[#2563EB]">
                            {latestReading.payloadTemp.toFixed(1)}°C
                          </span>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#FFFBEB] border border-[#FCD34D] p-3.5 text-xs text-[#78350F] leading-relaxed flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                        <span>
                          Human verification is required before recording an
                          operational dispatch or diversion decision.
                        </span>
                      </div>
                    </div>

                    <div className="lg:col-span-7 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="portal-response-select"
                            className="block text-xs font-semibold text-[#16263D] mb-1.5"
                          >
                            Selected Response
                          </label>
                          <select
                            id="portal-response-select"
                            value={selectedOptionId}
                            onChange={(e) =>
                              setSelectedOptionId(
                                e.target.value as ResponseOption['id']
                              )
                            }
                            className="w-full rounded-xl border border-[#D5E3F5] bg-[#F4F8FF] px-3 py-2 text-sm text-[#16263D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                          >
                            {RESPONSE_OPTIONS.map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.title}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="portal-approver-input"
                            className="block text-xs font-semibold text-[#16263D] mb-1.5"
                          >
                            Approving Health Worker
                          </label>
                          <input
                            id="portal-approver-input"
                            type="text"
                            value={approverName}
                            onChange={(e) => {
                              setApproverName(e.target.value);
                              if (errorMessage) setErrorMessage(null);
                            }}
                            placeholder="e.g., Dr. Ananya Verma · MO-04"
                            className="w-full rounded-xl border border-[#D5E3F5] bg-white px-3 py-2 text-sm text-[#16263D] placeholder:text-[#8499B3] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="portal-notes-input"
                          className="block text-xs font-semibold text-[#16263D] mb-1.5"
                        >
                          Operational Notes
                        </label>
                        <textarea
                          id="portal-notes-input"
                          rows={2}
                          value={operationalNotes}
                          onChange={(e) => setOperationalNotes(e.target.value)}
                          placeholder="Enter driver call summary, cold-box dispatch confirmation, or quarantine instructions..."
                          className="w-full rounded-xl border border-[#D5E3F5] bg-white px-3 py-2 text-sm text-[#16263D] placeholder:text-[#8499B3] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        />
                      </div>

                      <label className="flex items-start gap-2.5 text-xs text-[#16263D] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={confirmed}
                          onChange={(e) => {
                            setConfirmed(e.target.checked);
                            if (errorMessage) setErrorMessage(null);
                          }}
                          className="mt-0.5 w-4 h-4 rounded border-[#CFE0F5] accent-[#2563EB] cursor-pointer"
                        />
                        <span>
                          I confirm human review of telemetry limitations and
                          immunization guidelines prior to logging this action.
                        </span>
                      </label>

                      {errorMessage && (
                        <div
                          role="alert"
                          className="rounded-lg bg-[#FFF1F2] border border-[#FECDD3] px-3 py-2 text-xs font-medium text-[#9F1239]"
                        >
                          {errorMessage}
                        </div>
                      )}

                      {justSaved && (
                        <div
                          role="status"
                          className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] px-3 py-2 text-xs font-semibold text-[#0F766E] flex items-center gap-2"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Decision logged to audit table below.</span>
                        </div>
                      )}

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>Confirm &amp; Save Decision</span>
                        </button>
                      </div>
                    </div>
                  </form>
                </div>

                {/* Audit History Table */}
                <div className="bg-white rounded-2xl border border-[#D5E3F5] p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#EDF4FF]">
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#16263D]">
                        Persisted Decision History
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5A718E]">
                        Audit log of human-approved operational responses
                      </p>
                    </div>
                    {decisions.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setDecisions([])}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5E3F5] text-xs font-medium text-[#5A718E] hover:text-[#9F1239] hover:bg-[#FFF1F2] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear Log</span>
                      </button>
                    )}
                  </div>

                  {decisions.length === 0 ? (
                    <div className="py-10 text-center flex flex-col items-center">
                      <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex items-center justify-center text-[#2563EB] mb-3">
                        <FileClock className="w-5 h-5" />
                      </div>
                      <p className="font-display text-sm font-bold text-[#16263D]">
                        No approval records logged yet
                      </p>
                      <p className="text-xs text-[#5A718E] max-w-md mt-1 leading-relaxed">
                        Submit a confirmed decision in the sign-off panel above
                        to generate an auditable record with worker ID,
                        timestamp, and operational notes.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full min-w-[680px] text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#D5E3F5] text-[11px] font-semibold uppercase tracking-wider text-[#5A718E]">
                            <th className="py-2.5 pr-4">Shipment</th>
                            <th className="py-2.5 px-4">Selected Response</th>
                            <th className="py-2.5 px-4">
                              Approving Health Worker
                            </th>
                            <th className="py-2.5 px-4">Timestamp</th>
                            <th className="py-2.5 pl-4">Operational Notes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EDF4FF] text-sm">
                          {decisions.map((d) => (
                            <tr key={d.id} className="align-top">
                              <td className="py-3 pr-4 font-mono font-semibold text-[#2563EB] whitespace-nowrap">
                                {d.shipmentId}
                              </td>
                              <td className="py-3 px-4 font-medium text-[#16263D]">
                                {d.responseTitle}
                              </td>
                              <td className="py-3 px-4 text-[#16263D]">
                                {d.approverName}
                              </td>
                              <td className="py-3 px-4 font-mono tabular-nums text-xs text-[#5A718E] whitespace-nowrap">
                                {d.timestamp}
                              </td>
                              <td className="py-3 pl-4 text-xs sm:text-sm text-[#4C627D] max-w-xs">
                                {d.notes}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
