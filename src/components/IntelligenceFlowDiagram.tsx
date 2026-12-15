import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Cpu,
  Database,
  ShieldAlert,
  Sparkles,
  UserCheck,
  ArrowRight,
  ArrowDown,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  AlertOctagon,
} from 'lucide-react';
import { SHIPMENT_META } from '../data/frostwatchData';
import { PortalTabId } from './OperationalDashboard';

interface IntelligenceFlowDiagramProps {
  onOpenDashboard: (tab?: PortalTabId) => void;
}

type BoundaryClassification =
  | 'Within configured range'
  | 'Approaching boundary'
  | 'At boundary'
  | 'Boundary exceeded';

interface SimulationResult {
  temp: number;
  classification: BoundaryClassification;
  explanation: string;
  tone: 'teal' | 'amber' | 'rose';
}

interface ArchBlock {
  step: number;
  id: string;
  title: string;
  tech: string;
  summary: string;
  icon: React.ComponentType<{ className?: string }>;
  pastelBg: string;
  pastelBorder: string;
  activeShadow: string;
  badgeColor: string;
}

const ARCH_BLOCKS: ArchBlock[] = [
  {
    step: 1,
    id: 'sensor',
    title: 'SENSOR INPUT',
    tech: 'ESP32 + DS18B20',
    summary: 'Captures payload temperature.',
    icon: Cpu,
    pastelBg: 'bg-[#EFF6FF]',
    pastelBorder: 'border-[#93C5FD]',
    activeShadow: 'shadow-[4px_4px_0px_#2563EB]',
    badgeColor: 'text-[#1D4ED8]',
  },
  {
    step: 2,
    id: 'pipeline',
    title: 'DATA PIPELINE',
    tech: 'FastAPI + Database',
    summary: 'Collects and stores readings.',
    icon: Database,
    pastelBg: 'bg-[#ECFDF5]',
    pastelBorder: 'border-[#6EE7B7]',
    activeShadow: 'shadow-[4px_4px_0px_#0D9488]',
    badgeColor: 'text-[#0F766E]',
  },
  {
    step: 3,
    id: 'risk-engine',
    title: 'RISK ENGINE',
    tech: 'Python Rule-Based Evaluation',
    summary: 'Checks configured temperature boundaries and monitoring evidence.',
    icon: ShieldAlert,
    pastelBg: 'bg-[#FFFBEB]',
    pastelBorder: 'border-[#FCD34D]',
    activeShadow: 'shadow-[4px_4px_0px_#D97706]',
    badgeColor: 'text-[#B45309]',
  },
  {
    step: 4,
    id: 'ai-agent',
    title: 'STRANDS AI AGENT',
    tech: 'Amazon Bedrock',
    summary: 'Interprets evidence and explains operational options.',
    icon: Sparkles,
    pastelBg: 'bg-[#F3E8FF]',
    pastelBorder: 'border-[#D8B4FE]',
    activeShadow: 'shadow-[4px_4px_0px_#7C3AED]',
    badgeColor: 'text-[#6D28D9]',
  },
  {
    step: 5,
    id: 'human-approval',
    title: 'HUMAN APPROVAL',
    tech: 'Health Worker',
    summary: 'Reviews and confirms an operational decision.',
    icon: UserCheck,
    pastelBg: 'bg-[#F0FDFA]',
    pastelBorder: 'border-[#5EEAD4]',
    activeShadow: 'shadow-[4px_4px_0px_#0D9488]',
    badgeColor: 'text-[#0F766E]',
  },
];

function evaluateDeterministicTemperature(temp: number): SimulationResult {
  const min = SHIPMENT_META.lowerLimit; // 2.0°C
  const max = SHIPMENT_META.upperLimit; // 8.0°C

  if (temp < min) {
    const delta = (min - temp).toFixed(1);
    return {
      temp,
      classification: 'Boundary exceeded',
      tone: 'rose',
      explanation: `${temp.toFixed(1)}°C is ${delta}°C below the configured ${min.toFixed(0)}°C minimum threshold. Deterministic rules trigger an immediate freeze-risk boundary alert for verification.`,
    };
  }

  if (temp > max) {
    const delta = (temp - max).toFixed(1);
    return {
      temp,
      classification: 'Boundary exceeded',
      tone: 'rose',
      explanation: `${temp.toFixed(1)}°C is ${delta}°C above the configured ${max.toFixed(0)}°C maximum threshold. Deterministic rules flag a warm excursion for immediate clinic quarantine review.`,
    };
  }

  if (temp === min || temp === max) {
    const bound = temp === min ? `${min.toFixed(0)}°C minimum` : `${max.toFixed(0)}°C maximum`;
    return {
      temp,
      classification: 'At boundary',
      tone: 'amber',
      explanation: `${temp.toFixed(1)}°C sits directly on the ${bound} boundary with 0.0°C thermal buffer remaining, requiring prioritized operational monitoring.`,
    };
  }

  if (temp <= min + 1.0 || temp >= max - 1.0) {
    const nearestMargin = Math.min(temp - min, max - temp).toFixed(1);
    return {
      temp,
      classification: 'Approaching boundary',
      tone: 'amber',
      explanation: `${temp.toFixed(1)}°C remains inside 2–8°C but leaves only ${nearestMargin}°C margin to the nearest configured threshold during transit delays.`,
    };
  }

  return {
    temp,
    classification: 'Within configured range',
    tone: 'teal',
    explanation: `${temp.toFixed(1)}°C sits comfortably inside the configured ${min.toFixed(0)}–${max.toFixed(0)}°C corridor with healthy thermal margin on both boundaries.`,
  };
}

export const IntelligenceFlowDiagram: React.FC<IntelligenceFlowDiagramProps> = ({
  onOpenDashboard,
}) => {
  const [tempInput, setTempInput] = useState<string>('2.0');
  const [activeStage, setActiveStage] = useState<number | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearScheduledTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearScheduledTimers();
  }, []);

  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseFloat(tempInput);
    if (Number.isNaN(parsed) || parsed < -40 || parsed > 60) {
      setInputError('Enter a valid payload temperature between -40°C and 60°C.');
      return;
    }

    setInputError(null);
    clearScheduledTimers();
    setIsAnimating(true);

    const evaluated = evaluateDeterministicTemperature(
      Math.round(parsed * 10) / 10
    );

    // Progress sequentially: 1 Sensor -> 2 Pipeline -> 3 Risk Engine (highlight & show result) -> 4 Strands -> 5 Human Approval
    setActiveStage(1);
    setResult(null);

    const t2 = window.setTimeout(() => setActiveStage(2), 380);
    const t3 = window.setTimeout(() => {
      setActiveStage(3);
      setResult(evaluated);
    }, 780);
    const t4 = window.setTimeout(() => setActiveStage(4), 1450);
    const t5 = window.setTimeout(() => {
      setActiveStage(5);
      setIsAnimating(false);
    }, 1950);

    timersRef.current = [t2, t3, t4, t5];
  };

  const handleReset = () => {
    clearScheduledTimers();
    setTempInput('2.0');
    setActiveStage(null);
    setIsAnimating(false);
    setResult(null);
    setInputError(null);
  };

  const activeBlock =
    activeStage !== null
      ? ARCH_BLOCKS.find((b) => b.step === activeStage) ?? null
      : null;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="bg-white rounded-2xl border-2 border-[#16263D] shadow-[6px_6px_0px_#2563EB] p-5 sm:p-7 space-y-6"
      >
        {/* 1. Section Heading + Active Stage Indicator */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#D5E3F5]">
          <div>
            <span className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-[#2563EB]">
              System Flow Diagram
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-[#16263D] mt-0.5">
              Inside the Frostwatch Intelligence
            </h2>
            <p className="text-sm text-[#4C627D] mt-1">
              See how temperature data becomes an informed operational decision.
            </p>
          </div>

          {/* Active Stage Indicator */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
            <div className="px-3.5 py-2 rounded-lg bg-[#F4F8FF] border-2 border-[#16263D] text-xs font-mono font-bold text-[#16263D] flex items-center gap-2">
              <span className="text-[#5A718E]">Active Stage:</span>
              <span className="text-[#2563EB]">
                {activeBlock
                  ? `${activeBlock.step}/5 · ${activeBlock.title}`
                  : 'Ready · Click Simulate'}
              </span>
            </div>
          </div>
        </div>

        {/* 2. Compact 5-Block Architecture Diagram */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr] gap-2.5 lg:gap-2 items-stretch">
          {ARCH_BLOCKS.map((block, idx) => {
            const Icon = block.icon;
            const isActive = activeStage === block.step;
            const isPassed = activeStage !== null && activeStage > block.step;
            const isRiskHighlighted =
              block.id === 'risk-engine' &&
              activeStage !== null &&
              activeStage >= 3;
            const hasNext = idx < ARCH_BLOCKS.length - 1;

            return (
              <React.Fragment key={block.id}>
                <motion.div
                  animate={{
                    scale: isActive ? 1.02 : 1,
                    y: isActive ? -2 : 0,
                  }}
                  transition={{ duration: 0.22 }}
                  className={`rounded-xl p-3.5 border-2 transition-all flex flex-col justify-between gap-2.5 ${
                    block.pastelBg
                  } ${
                    isActive || isRiskHighlighted
                      ? `border-[#16263D] ${block.activeShadow}`
                      : isPassed
                      ? 'border-[#16263D]/70 opacity-95'
                      : `${block.pastelBorder} opacity-95`
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`font-mono text-[10px] font-extrabold uppercase tracking-wider ${block.badgeColor}`}
                    >
                      0{block.step}. {block.title}
                    </span>
                    <span className="w-7 h-7 rounded-lg bg-white border border-[#16263D]/30 flex items-center justify-center shrink-0 text-[#16263D]">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <div>
                    <div className="font-display text-xs font-extrabold text-[#16263D]">
                      {block.tech}
                    </div>
                    <p className="text-[11px] text-[#354C6B] leading-snug mt-1">
                      {block.summary}
                    </p>
                  </div>
                </motion.div>

                {hasNext && (
                  <>
                    {/* Desktop horizontal arrow */}
                    <div
                      aria-hidden="true"
                      className="hidden lg:flex items-center justify-center px-0.5"
                    >
                      <motion.div
                        animate={{
                          x:
                            activeStage !== null && activeStage === block.step
                              ? [0, 3, 0]
                              : 0,
                          opacity:
                            activeStage !== null && activeStage >= block.step
                              ? 1
                              : 0.55,
                        }}
                        transition={{
                          duration: 0.45,
                          repeat:
                            activeStage !== null && activeStage === block.step
                              ? Infinity
                              : 0,
                        }}
                        className={
                          activeStage !== null && activeStage >= block.step
                            ? 'text-[#2563EB]'
                            : 'text-[#64748B]'
                        }
                      >
                        <ArrowRight className="w-4 h-4" />
                      </motion.div>
                    </div>

                    {/* Mobile vertical arrow */}
                    <div
                      aria-hidden="true"
                      className="flex lg:hidden items-center justify-center py-0.5"
                    >
                      <ArrowDown
                        className={`w-4 h-4 ${
                          activeStage !== null && activeStage >= block.step
                            ? 'text-[#2563EB]'
                            : 'text-[#64748B]'
                        }`}
                      />
                    </div>
                  </>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* 3. Compact Interactive Simulation Panel */}
        <div className="rounded-xl bg-[#F4F8FF] border-2 border-[#16263D] p-4 sm:p-5">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-sm sm:text-base font-extrabold text-[#16263D]">
                  Try a Quick Simulation
                </h3>
                <span className="font-mono text-[11px] font-semibold text-[#4C627D]">
                  Illustrative Preview · Frontend Deterministic Check
                </span>
              </div>
              <p className="text-xs text-[#4C627D]">
                Configured Minimum: <strong className="font-mono text-[#16263D]">2°C</strong>{' '}
                · Configured Maximum: <strong className="font-mono text-[#16263D]">8°C</strong>{' '}
                · Live portal uses full shipment telemetry.
              </p>
            </div>

            <form
              onSubmit={handleSimulate}
              className="flex flex-wrap items-center gap-2.5"
              noValidate
            >
              <label
                htmlFor="quick-sim-temp"
                className="text-xs font-bold text-[#16263D] whitespace-nowrap"
              >
                Payload (°C):
              </label>
              <input
                id="quick-sim-temp"
                type="number"
                step="0.1"
                value={tempInput}
                onChange={(e) => {
                  setTempInput(e.target.value);
                  if (inputError) setInputError(null);
                }}
                className="w-24 px-3 py-1.5 rounded-lg bg-white border-2 border-[#16263D] font-mono tabular-nums text-sm font-bold text-[#16263D] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />

              <button
                type="submit"
                disabled={isAnimating}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-70 text-xs font-extrabold uppercase tracking-wide text-white border-2 border-[#16263D] shadow-[2px_2px_0px_#16263D] transition-all cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{isAnimating ? 'Running...' : 'Simulate'}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#E8F1FE] text-xs font-bold text-[#16263D] border-2 border-[#16263D] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </form>
          </div>

          {inputError && (
            <div
              role="alert"
              className="mt-3 rounded-lg bg-[#FFF1F2] border border-[#FECDD3] px-3 py-2 text-xs font-semibold text-[#9F1239]"
            >
              {inputError}
            </div>
          )}

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`mt-4 rounded-xl border-2 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                result.tone === 'teal'
                  ? 'bg-[#ECFDF5] border-[#0D9488]'
                  : result.tone === 'amber'
                  ? 'bg-[#FFFBEB] border-[#D97706]'
                  : 'bg-[#FFF1F2] border-[#E11D48]'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="mt-0.5 shrink-0">
                  {result.tone === 'teal' ? (
                    <CheckCircle2 className="w-5 h-5 text-[#0F766E]" />
                  ) : result.tone === 'amber' ? (
                    <AlertTriangle className="w-5 h-5 text-[#B45309]" />
                  ) : (
                    <AlertOctagon className="w-5 h-5 text-[#BE123C]" />
                  )}
                </span>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-extrabold uppercase tracking-wide ${
                        result.tone === 'teal'
                          ? 'text-[#0F766E]'
                          : result.tone === 'amber'
                          ? 'text-[#92400E]'
                          : 'text-[#9F1239]'
                      }`}
                    >
                      {result.classification}
                    </span>
                    <span className="font-mono tabular-nums text-xs font-bold text-[#16263D]">
                      · Input: {result.temp.toFixed(1)}°C
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#16263D] leading-relaxed">
                    {result.explanation}
                  </p>
                  {activeStage !== null && activeStage >= 4 && (
                    <p className="text-[11px] text-[#4C627D]">
                      Flow continues to Amazon Bedrock Strands Agent (evidence
                      interpretation only) and Health Worker verification—no
                      automated medical sign-off occurs.
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenDashboard('monitoring')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border-2 border-[#16263D] text-xs font-bold text-[#16263D] hover:bg-[#F4F8FF] whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
              >
                <span>Open Live Data</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
