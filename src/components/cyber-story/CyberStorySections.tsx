import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ShieldAlert,
  Cpu,
  GitFork,
  ShieldCheck,
  FileText,
  Scale,
  Sparkles,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  FastForward,
  Search,
  Radio,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { analyzeIndicatorLocal, type IndicatorAnalysisResult } from "@/lib/ml-models";

interface Props {
  scrollProgress: number;
}

export const CHAPTERS = [
  { id: "chapter-0", num: "01", label: "01 World", title: "01 / 07 • CYBER WORLD", badge: "AI-DRIVEN CYBER DEFENSE" },
  { id: "chapter-1", num: "02", label: "02 Threats", title: "02 / 07 • THREAT ATTACK", badge: "STAGE 01 // MALICIOUS INTRUSION" },
  { id: "chapter-2", num: "03", label: "03 Detection", title: "03 / 07 • AI DETECTION", badge: "STAGE 02 // NEURAL AI SCANNING" },
  { id: "chapter-3", num: "04", label: "04 Analysis", title: "04 / 07 • THREAT ANALYSIS", badge: "STAGE 03 // INTELLIGENT CORRELATION" },
  { id: "chapter-4", num: "05", label: "05 Shield", title: "05 / 07 • DIGITAL SHIELD", badge: "STAGE 04 // CRYPTOGRAPHIC SHIELD" },
  { id: "chapter-5", num: "06", label: "06 Evidence", title: "06 / 07 • REPORTING & EVIDENCE", badge: "STAGE 05 // EVIDENCE PRESERVATION" },
  { id: "chapter-6", num: "07", label: "07 Legal", title: "07 / 07 • LEGAL MANAGEMENT", badge: "STAGE 06 // JUDICIAL ENFORCEMENT" },
  { id: "chapter-finale", num: "08", label: "08 Finale", title: "08 / 08 • PERIMETER SECURED", badge: "DIGITAL PERIMETER SECURED" },
];

export function CyberStorySections({ scrollProgress }: Props) {
  const { user, roles } = useAuth();
  const [quickQuery, setQuickQuery] = useState("");
  const [quickType, setQuickType] = useState<"auto" | "upi" | "phone" | "url" | "bank">("auto");
  const [quickResult, setQuickResult] = useState<IndicatorAnalysisResult | null>(null);

  const detectIndicatorType = (val: string): "upi" | "phone" | "url" | "bank" => {
    if (quickType !== "auto") return quickType;
    const v = val.trim();
    if (/^https?:\/\//i.test(v) || (v.includes(".") && !v.includes("@") && !/^\+?\d[\d\s-]+$/.test(v))) {
      return "url";
    }
    if (v.includes("@")) return "upi";
    if (/^[A-Za-z]{4}0[A-Za-z0-9]{6}$/.test(v) || /^\d{11,18}$/.test(v.replace(/\s+/g, ""))) {
      return "bank";
    }
    return "phone";
  };

  const handleQuickCheck = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const val = quickQuery.trim();
    if (!val) return;
    const resolvedType = detectIndicatorType(val);
    setQuickResult(analyzeIndicatorLocal(val, resolvedType));
  };

  const currentChapter =
    scrollProgress < 0.12
      ? 0
      : scrollProgress < 0.26
      ? 1
      : scrollProgress < 0.40
      ? 2
      : scrollProgress < 0.54
      ? 3
      : scrollProgress < 0.68
      ? 4
      : scrollProgress < 0.82
      ? 5
      : scrollProgress < 0.94
      ? 6
      : 7;

  const scrollToChapter = (index: number) => {
    const item = CHAPTERS[index];
    if (!item) return;
    const el = document.getElementById(item.id);
    if (el) {
      const navOffset = 90;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navOffset;
      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: "smooth",
      });
    }
  };

  const handleNext = () => {
    const nextIdx = Math.min(CHAPTERS.length - 1, currentChapter + 1);
    scrollToChapter(nextIdx);
  };

  const handlePrev = () => {
    const prevIdx = Math.max(0, currentChapter - 1);
    scrollToChapter(prevIdx);
  };

  // Keyboard navigation for fast moving between headers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === "input" || activeTag === "textarea") return;

      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentChapter]);

  return (
    <div className="relative z-10 w-full text-[#0A0A0A]">
      {/* 1. Global HUD Interactive Chapter Bar with Fast Nav Controls */}
      <div className="fixed top-14 left-0 right-0 z-30 px-3 md:px-6 py-2 pointer-events-none">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2">
          {/* Chapter badge & Quick Step Arrows */}
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1 text-xs font-mono font-bold shadow-md backdrop-blur">
            <span className="flex h-2.5 w-2.5 rounded-full bg-[#DC2626] animate-pulse" />
            <span className="text-[#DC2626] font-black tracking-wide hidden sm:inline">
              {CHAPTERS[currentChapter]?.title}
            </span>
            <span className="text-[#DC2626] font-black tracking-wide sm:hidden">
              {CHAPTERS[currentChapter]?.num} / 08
            </span>

            {/* Fast Nav Up/Down Controls */}
            <div className="ml-1 flex items-center border-l border-slate-200 pl-1.5 gap-0.5">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentChapter === 0}
                className="rounded p-1 text-slate-600 hover:bg-slate-100 hover:text-black disabled:opacity-30 disabled:pointer-events-none transition-colors"
                title="Move to Previous Header (Arrow Up)"
                aria-label="Previous Header"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                disabled={currentChapter === CHAPTERS.length - 1}
                className="rounded p-1 text-slate-600 hover:bg-slate-100 hover:text-black disabled:opacity-30 disabled:pointer-events-none transition-colors"
                title="Move to Next Header (Arrow Down)"
                aria-label="Next Header"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive Chapter Pills for Fast Direct Jumping */}
          <div className="pointer-events-auto hidden md:flex items-center gap-1 overflow-x-auto rounded-lg border border-slate-200 bg-white/90 p-1 shadow-sm backdrop-blur">
            {CHAPTERS.map((ch, idx) => {
              const isActive = currentChapter === idx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToChapter(idx)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-mono font-bold transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? "bg-[#DC2626] text-white shadow-xs scale-105"
                      : "text-slate-600 hover:bg-slate-100 hover:text-black"
                  }`}
                  title={`Jump fast to ${ch.title}`}
                >
                  {ch.label}
                </button>
              );
            })}
          </div>

          {/* Progress Indicator */}
          <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-slate-200 bg-white/95 px-3 py-1 text-xs font-mono font-bold shadow-sm backdrop-blur">
            <span className="text-slate-500 hidden sm:inline">SPEED SCRUB</span>
            <div className="h-2 w-16 sm:w-24 overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-gradient-to-r from-[#0A0A0A] via-[#B91C1C] to-[#DC2626] transition-all duration-100"
                style={{ width: `${Math.round(scrollProgress * 100)}%` }}
              />
            </div>
            <span className="text-[#0A0A0A] font-black">{Math.round(scrollProgress * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Floating Fast Header Glide Navigator (Right Edge) */}
      <div className="fixed bottom-6 right-6 z-30 pointer-events-auto flex flex-col items-center gap-1.5 rounded-2xl border border-slate-200 bg-white/95 p-1.5 shadow-xl backdrop-blur">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentChapter === 0}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-30 disabled:pointer-events-none transition-all shadow-xs"
          title="Previous Header"
          aria-label="Previous Header"
        >
          <ChevronUp className="h-5 w-5" />
        </button>

        <div className="py-0.5 text-center">
          <span className="text-[10px] font-mono font-black text-slate-900 block">
            {CHAPTERS[currentChapter]?.num}
          </span>
          <span className="text-[9px] font-mono text-slate-400 block -mt-1">/08</span>
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={currentChapter === CHAPTERS.length - 1}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-900 hover:bg-[#DC2626] hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all shadow-xs"
          title="Next Header"
          aria-label="Next Header"
        >
          <ChevronDown className="h-5 w-5" />
        </button>

        <button
          type="button"
          onClick={() => {
            const el = document.getElementById("spotlight-tools");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }}
          className="mt-1 flex h-7 w-9 items-center justify-center rounded-lg bg-red-50 text-[#DC2626] hover:bg-[#DC2626] hover:text-white transition-colors"
          title="Jump directly to tools"
          aria-label="Jump to Tools"
        >
          <FastForward className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* --------------------------------------------------------------------- */}
      {/* SCENE 0: Opening Scene — Digital Cyber World */}
      {/* --------------------------------------------------------------------- */}
      <section
        id="chapter-0"
        className="relative flex min-h-[85vh] flex-col items-center justify-center px-4 py-16 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="max-w-4xl space-y-6 will-change-transform"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-4 py-1.5 text-xs font-mono font-bold text-[#0A0A0A] shadow-md backdrop-blur">
            <Sparkles className="h-4 w-4 text-[#DC2626]" />
            <span>AI-DRIVEN CYBER DEFENSE &amp; LEGAL CASE MANAGEMENT</span>
          </div>

          <h1 className="font-display text-5xl font-black tracking-tight text-[#0A0A0A] md:text-7xl lg:text-8xl">
            CYBER<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0A0A0A] via-[#B91C1C] to-[#DC2626]">SURAKSHA</span>
          </h1>

          <p className="text-2xl font-extrabold text-[#0A0A0A] md:text-3xl tracking-wide">
            “Detect Threats. Secure Digital Lives.”
          </p>

          <p className="mx-auto max-w-2xl text-base font-medium text-slate-600 md:text-lg leading-relaxed">
            AI-powered cyber threat detection, cybercrime reporting, and intelligent legal case management.
          </p>

          {/* Live Background Transmission & Instant User/Entity Identification */}
          <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-xl backdrop-blur text-left space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 text-[11px] font-mono">
              <div className="flex items-center gap-2 text-slate-700 font-semibold">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <Radio className="h-3.5 w-3.5 text-[#DC2626]" />
                <span>BG TRANSMISSION ACTIVE: NPCI &bull; TRAI &bull; CERT-IN NODE</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-600">
                <UserCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>
                  {user
                    ? `ID: ${String(user.user_metadata?.["full_name"] || user.email)} (${(roles[0] || "citizen").toUpperCase()})`
                    : "ID: Guest Session (Unverified)"}
                </span>
              </div>
            </div>

            <form onSubmit={handleQuickCheck} className="flex flex-col sm:flex-row gap-2">
              <select
                value={quickType}
                onChange={(e) => setQuickType(e.target.value as typeof quickType)}
                aria-label="Indicator type"
                className="h-10 rounded-md border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-800"
              >
                <option value="auto">Auto Detect</option>
                <option value="upi">UPI ID</option>
                <option value="phone">Phone</option>
                <option value="url">Website URL</option>
                <option value="bank">Bank / IFSC</option>
              </select>
              <Input
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Check UPI ID, Phone (+91...), URL, or IFSC instantly..."
                className="h-10 flex-1 bg-white text-slate-900 text-xs sm:text-sm"
              />
              <Button
                type="submit"
                disabled={!quickQuery.trim()}
                className="h-10 px-5 btn-red-black-gradient font-bold text-xs gap-1.5 shrink-0"
              >
                <Search className="h-3.5 w-3.5" /> Identify &amp; Check
              </Button>
            </form>

            {quickResult && (
              <div
                className={`rounded-xl border p-3 text-xs space-y-2 animate-in fade-in duration-200 ${
                  quickResult.verdict === "HIGH_RISK"
                    ? "border-red-300 bg-red-50/90 text-red-950"
                    : quickResult.verdict === "CAUTION"
                      ? "border-amber-300 bg-amber-50/90 text-amber-950"
                      : "border-emerald-300 bg-emerald-50/90 text-emerald-950"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold">
                    {quickResult.verdict === "HIGH_RISK" ? (
                      <ShieldAlert className="h-4 w-4 text-[#DC2626]" />
                    ) : quickResult.verdict === "CAUTION" ? (
                      <AlertTriangle className="h-4 w-4 text-amber-600" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    )}
                    <span>
                      {quickResult.truecaller.name} ({quickResult.type.toUpperCase()})
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="bg-white/80 text-[10px] font-mono">
                      Risk: {quickResult.score}/100
                    </Badge>
                    <Badge className="bg-slate-900 text-white text-[10px] font-mono">
                      {quickResult.confidence}% Confidence
                    </Badge>
                  </div>
                </div>
                <p className="text-[11px] opacity-90">{quickResult.reasons[0]}</p>
                <div className="flex items-center justify-between pt-1 border-t border-black/10 text-[11px]">
                  <span className="font-mono">
                    {quickResult.truecaller.carrier} &bull; {quickResult.truecaller.circle}
                  </span>
                  <Link
                    to="/shield/checker"
                    className="font-bold text-[#DC2626] hover:underline inline-flex items-center gap-1"
                  >
                    Full Multi-Signal Report <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Fast Navigation Shortcut */}
          <div className="pt-6 flex flex-col items-center gap-3">
            <Button
              type="button"
              onClick={() => scrollToChapter(1)}
              className="btn-red-black-gradient font-bold px-6 py-2.5 rounded-full shadow-md gap-2 text-sm cursor-pointer"
            >
              Start Investigation &bull; Stage 01 <ChevronDown className="h-4 w-4" />
            </Button>
            <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-slate-500">
              OR SCROLL / USE ARROW KEYS TO MOVE FAST
            </span>
          </div>
        </motion.div>
      </section>

      {/* --------------------------------------------------------------------- */}
      {/* SCENE 1: Cyber Threats */}
      {/* --------------------------------------------------------------------- */}
      <section
        id="chapter-1"
        className="relative flex min-h-[85vh] items-center px-4 md:px-16 py-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={`max-w-xl space-y-4 rounded-xl border bg-white/95 p-8 shadow-lg backdrop-blur will-change-transform transition-all duration-200 ${
            currentChapter === 1 ? "border-[#DC2626] ring-2 ring-red-100" : "border-red-200"
          }`}
        >
          <div className="inline-flex items-center gap-2 rounded bg-red-50 border border-red-200 px-3 py-1 text-xs font-mono font-bold text-[#DC2626]">
            <ShieldAlert className="h-4 w-4 text-[#DC2626]" />
            <span>STAGE 01 // MALICIOUS INTRUSION</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] md:text-4xl">
            Cyber Threat Infiltration
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600 md:text-base">
            Red malicious packets and rogue data streams enter the digital network. Suspicious URLs, Trojan-infected
            APKs, and fraudulent UPI collect requests rapidly target users across payment corridors.
          </p>
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#DC2626]">
              <span className="flex h-2.5 w-2.5 rounded-full bg-[#DC2626] animate-ping" />
              <span>STATUS: MALWARE SPREADING</span>
            </div>
            <button
              type="button"
              onClick={() => scrollToChapter(2)}
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-slate-700 hover:text-[#DC2626] transition-colors cursor-pointer"
            >
              Next Header <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* --------------------------------------------------------------------- */}
      {/* SCENE 2: AI Detection */}
      {/* --------------------------------------------------------------------- */}
      <section
        id="chapter-2"
        className="relative flex min-h-[85vh] items-center justify-end px-4 md:px-16 py-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={`max-w-xl space-y-4 rounded-xl border bg-white/95 p-8 shadow-lg backdrop-blur will-change-transform transition-all duration-200 ${
            currentChapter === 2 ? "border-[#DC2626] ring-2 ring-red-100" : "border-slate-200"
          }`}
        >
          <div className="inline-flex items-center gap-2 rounded bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-mono font-bold text-[#0A0A0A]">
            <Cpu className="h-4 w-4 text-[#DC2626]" />
            <span>STAGE 02 // NEURAL AI SCANNING</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] md:text-4xl">
            AI-Powered Threat Detection
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600 md:text-base">
            Heuristic neural scanning waves analyze incoming data packets, identifying suspicious
            anomalies and isolating malicious payloads with high precision.
          </p>
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#DC2626]">
              <span className="flex h-2.5 w-2.5 rounded-full bg-[#DC2626] animate-pulse" />
              <span>AI SCANNING: 99.4% REAL-TIME PACKET ANALYSIS</span>
            </div>
            <button
              type="button"
              onClick={() => scrollToChapter(3)}
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-slate-700 hover:text-[#DC2626] transition-colors cursor-pointer"
            >
              Next Header <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* --------------------------------------------------------------------- */}
      {/* SCENE 3: Threat Analysis */}
      {/* --------------------------------------------------------------------- */}
      <section
        id="chapter-3"
        className="relative flex min-h-[85vh] items-center px-4 md:px-16 py-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={`max-w-xl space-y-4 rounded-xl border bg-white/95 p-8 shadow-lg backdrop-blur will-change-transform transition-all duration-200 ${
            currentChapter === 3 ? "border-[#DC2626] ring-2 ring-red-100" : "border-slate-200"
          }`}
        >
          <div className="inline-flex items-center gap-2 rounded bg-red-50 border border-red-200 px-3 py-1 text-xs font-mono font-bold text-[#DC2626]">
            <GitFork className="h-4 w-4 text-[#DC2626]" />
            <span>STAGE 03 // INTELLIGENT CORRELATION</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] md:text-4xl">
            Analyze. Identify. Understand.
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600 md:text-base">
            Entering the AI command center: network nodes connect suspicious URLs, APK malware hashes,
            and mule UPI IDs across the cybercrime link graph to reveal organized scam syndicates.
          </p>
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-800">
              <span className="flex h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
              <span>LINK GRAPH ACTIVE: CORRELATED</span>
            </div>
            <button
              type="button"
              onClick={() => scrollToChapter(4)}
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-slate-700 hover:text-[#DC2626] transition-colors cursor-pointer"
            >
              Next Header <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* --------------------------------------------------------------------- */}
      {/* SCENE 4: Digital Protection */}
      {/* --------------------------------------------------------------------- */}
      <section
        id="chapter-4"
        className="relative flex min-h-[85vh] items-center justify-end px-4 md:px-16 py-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={`max-w-xl space-y-4 rounded-xl border bg-white/95 p-8 shadow-lg backdrop-blur will-change-transform transition-all duration-200 ${
            currentChapter === 4 ? "border-[#DC2626] ring-2 ring-red-100" : "border-red-200"
          }`}
        >
          <div className="inline-flex items-center gap-2 rounded bg-red-50 border border-red-200 px-3 py-1 text-xs font-mono font-bold text-[#DC2626]">
            <ShieldCheck className="h-4 w-4 text-[#DC2626]" />
            <span>STAGE 04 // CRYPTOGRAPHIC SHIELD</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] md:text-4xl">
            Threats Detected. Digital Lives Protected.
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600 md:text-base">
            A 3D shield forms around the digital Earth with an illuminated lock emblem.
            Malicious attack vectors are neutralized and deflected, restoring perimeter integrity.
          </p>
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#DC2626]">
              <span className="flex h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
              <span>DEFENSE VERIFIED: 100% DEFLECTED</span>
            </div>
            <button
              type="button"
              onClick={() => scrollToChapter(5)}
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-slate-700 hover:text-[#DC2626] transition-colors cursor-pointer"
            >
              Next Header <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* --------------------------------------------------------------------- */}
      {/* SCENE 5: Cybercrime Reporting */}
      {/* --------------------------------------------------------------------- */}
      <section
        id="chapter-5"
        className="relative flex min-h-[85vh] items-center px-4 md:px-16 py-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={`max-w-xl space-y-4 rounded-xl border bg-white/95 p-8 shadow-lg backdrop-blur will-change-transform transition-all duration-200 ${
            currentChapter === 5 ? "border-[#DC2626] ring-2 ring-red-100" : "border-slate-200"
          }`}
        >
          <div className="inline-flex items-center gap-2 rounded bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-mono font-bold text-[#0A0A0A]">
            <FileText className="h-4 w-4 text-[#DC2626]" />
            <span>STAGE 05 // EVIDENCE PRESERVATION</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] md:text-4xl">
            Report Cybercrime. Preserve Evidence. Track Cases.
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600 md:text-base">
            Formal incident documentation with cryptographic SHA-256 evidence integrity verification.
            Report financial fraud directly synced with National Cyber Helpline 1930 with tamper-proof records.
          </p>
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-800">
              <span className="flex h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
              <span>SHA-256 INTEGRITY CHAIN</span>
            </div>
            <button
              type="button"
              onClick={() => scrollToChapter(6)}
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-slate-700 hover:text-[#DC2626] transition-colors cursor-pointer"
            >
              Next Header <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* --------------------------------------------------------------------- */}
      {/* SCENE 6: Legal Case Management */}
      {/* --------------------------------------------------------------------- */}
      <section
        id="chapter-6"
        className="relative flex min-h-[85vh] items-center justify-end px-4 md:px-16 py-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className={`max-w-xl space-y-4 rounded-xl border bg-white/95 p-8 shadow-lg backdrop-blur will-change-transform transition-all duration-200 ${
            currentChapter === 6 ? "border-[#DC2626] ring-2 ring-red-100" : "border-slate-200"
          }`}
        >
          <div className="inline-flex items-center gap-2 rounded bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-mono font-bold text-[#0A0A0A]">
            <Scale className="h-4 w-4 text-[#DC2626]" />
            <span>STAGE 06 // JUDICIAL ENFORCEMENT</span>
          </div>
          <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] md:text-4xl">
            Intelligent Legal Case Management
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600 md:text-base">
            Connected case nodes, evidence timelines, and digital court records adhering to the Information Technology Act
            and Bharatiya Nyaya Sanhita (BNS) with Section 65B certified admissibility.
          </p>
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-800">
              <span className="flex h-2.5 w-2.5 rounded-full bg-[#0A0A0A]" />
              <span>SECTION 65B COMPLIANT</span>
            </div>
            <button
              type="button"
              onClick={() => scrollToChapter(7)}
              className="inline-flex items-center gap-1 text-xs font-mono font-bold text-slate-700 hover:text-[#DC2626] transition-colors cursor-pointer"
            >
              Finale <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </section>

      {/* --------------------------------------------------------------------- */}
      {/* FINAL SCENE: CyberSuraksha Finale */}
      {/* --------------------------------------------------------------------- */}
      <section
        id="chapter-finale"
        className="relative flex min-h-[85vh] flex-col items-center justify-center px-4 py-16 text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="pointer-events-auto max-w-3xl space-y-8 rounded-2xl border border-slate-200 bg-white p-8 md:p-12 shadow-xl will-change-transform"
        >
          <div className="inline-flex items-center gap-2 rounded bg-red-50 border border-red-200 px-4 py-1.5 text-xs font-mono font-bold text-[#DC2626]">
            <ShieldCheck className="h-4 w-4 text-[#DC2626]" />
            <span>DIGITAL DEFENSE PERIMETER SECURED</span>
          </div>

          <h2 className="font-display text-4xl font-black tracking-tight text-[#0A0A0A] md:text-6xl">
            Your Digital World. <span className="text-[#DC2626]">Protected.</span>
          </h2>

          <p className="mx-auto max-w-2xl text-base font-medium text-slate-600 md:text-lg leading-relaxed">
            The digital Earth, cybersecurity shield, and secure network come together. Access all threat scanning,
            complaint filing, and case tracking tools below.
          </p>

          {/* Functional Navigation Buttons */}
          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Button
              size="lg"
              className="btn-red-black-gradient px-7 py-6 text-base font-extrabold shadow-md"
              asChild
            >
              <Link to="/tools/url-checker">
                Scan a Suspicious Link <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>

            <Button
              size="lg"
              className="btn-black-solid px-7 py-6 text-base font-extrabold shadow-md"
              asChild
            >
              <Link to="/complaints/new">
                Report Cybercrime <ExternalLink className="ml-2 h-5 w-5" />
              </Link>
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:text-black px-7 py-6 text-base font-extrabold shadow-sm"
              asChild
            >
              <Link to="/dashboard">Explore Dashboard</Link>
            </Button>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
