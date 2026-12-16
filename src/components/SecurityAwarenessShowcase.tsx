import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShieldCheck,
  ShieldAlert,
  ScanLine,
  Smartphone,
  Link2,
  Hash,
  Clock,
  PhoneCall,
  Lock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Play,
  Pause,
  ArrowRight,
  Sparkles,
  Eye,
  FileCheck2,
  Fingerprint,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SecurityStage {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  badge: string;
  threatExample: string;
  threatDetail: string;
  defenseAction: string;
  awarenessRule: string;
  safePractice: string;
  unsafePractice: string;
  ctaLabel: string;
  ctaTo: "/shield/checker" | "/tools/apk-checker" | "/shield/incident-kit" | "/complaints/new";
  icon: typeof ShieldCheck;
  accentColor: string;
}

const SECURITY_STAGES: SecurityStage[] = [
  {
    id: "upi-phishing-shield",
    step: "01",
    title: "Before-You-Pay & Phishing Shield",
    subtitle: "Detects fraudulent UPI handles, fake KYC links, and spoofed bank portals before money leaves your account.",
    badge: "REAL-TIME URL & UPI SCAN",
    threatExample: "electricity.update@okaxis • http://sbi-kyc-update.xyz",
    threatDetail: "Scammers impersonate power boards, banks, or courier services to rush victims into paying or entering OTPs.",
    defenseAction: "AI Lexical + Threat Registry Sweep flags spoofed domains & blacklisted VPAs in < 1s.",
    awarenessRule: "You NEVER need to enter a UPI PIN or scan a QR code to RECEIVE money.",
    safePractice: "Verify official .gov.in / bank domains and check unknown handles in Scam Checker first.",
    unsafePractice: "Clicking shortened SMS links or scanning QR codes sent by unknown callers.",
    ctaLabel: "Try Scam & URL Checker",
    ctaTo: "/shield/checker",
    icon: Link2,
    accentColor: "text-red-600 dark:text-red-400",
  },
  {
    id: "apk-malware-sandbox",
    step: "02",
    title: "Malicious APK & Permission Firewall",
    subtitle: "Inspects Android app files sent over WhatsApp or Telegram for hidden SMS-reading and screen-capture spyware.",
    badge: "SANDBOX PERMISSION AUDIT",
    threatExample: "TNEB_Bill_Update_v2.apk (Requested: READ_SMS, BIND_ACCESSIBILITY)",
    threatDetail: "Fake utility or reward APKs silently intercept bank OTPs and grant remote access to fraudsters.",
    defenseAction: "Static manifest & SHA-256 signature analysis blocks high-risk spyware before installation.",
    awarenessRule: "Never install .apk files shared via WhatsApp, SMS, or Telegram — use official app stores only.",
    safePractice: "Scan any received app file with APK Risk Checker before opening it.",
    unsafePractice: "Enabling 'Install from Unknown Sources' for customer support or bill-update apps.",
    ctaLabel: "Scan Suspicious APK",
    ctaTo: "/tools/apk-checker",
    icon: Smartphone,
    accentColor: "text-amber-600 dark:text-amber-400",
  },
  {
    id: "sha256-evidence-chain",
    step: "03",
    title: "Tamper-Proof SHA-256 Evidence Custody",
    subtitle: "Generates cryptographic fingerprints locally in your browser for court-admissible Section 65B / Section 63 BSA dossiers.",
    badge: "CRYPTOGRAPHIC INTEGRITY",
    threatExample: "SHA-256: a4f89d31e9c56b72...9fa07122 (Locked in Browser Memory)",
    threatDetail: "Edited or unverified screenshots are often rejected during bank disputes and cyber police investigations.",
    defenseAction: "Client-side Web Crypto SHA-256 hashes every receipt and screenshot with an immutable timestamp.",
    awarenessRule: "Save original, uncropped screenshots, SMS headers, and bank UTR numbers immediately.",
    safePractice: "Hash your evidence files in One-Tap Incident Kit to create a printable police handover dossier.",
    unsafePractice: "Deleting scam chats, cropping transaction IDs, or waiting days to document proof.",
    ctaLabel: "Open Incident Kit",
    ctaTo: "/shield/incident-kit",
    icon: Fingerprint,
    accentColor: "text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "golden-hour-freeze",
    step: "04",
    title: "Golden Hour 1930 & Rapid Fund Freeze",
    subtitle: "Guides victims through the critical 2-hour window to trigger NPCI inter-bank holds before funds are withdrawn.",
    badge: "RAPID RESPONSE PROTOCOL",
    threatExample: "UTR: 429381048291 • Elapsed: 18 mins (Golden Hour Active)",
    threatDetail: "Fraudsters rapidly split stolen funds across mule accounts within hours of a scam transaction.",
    defenseAction: "Immediate UTR capture + 1930 Helpline coordination + structured complaint filing.",
    awarenessRule: "Report financial cyber fraud within 2 hours by dialing 1930 and filing your complaint online.",
    safePractice: "Keep your bank UTR, date/time, and suspect UPI ID ready and file immediately.",
    unsafePractice: "Calling fake 'helpline' numbers found on search engines instead of official 1930.",
    ctaLabel: "File Official Complaint",
    ctaTo: "/complaints/new",
    icon: PhoneCall,
    accentColor: "text-primary",
  },
];

const AWARENESS_PILLARS = [
  {
    icon: Lock,
    title: "Zero-Trust Verification",
    tip: "Always verify caller identity independently before sharing OTPs, PINs, or screen access.",
  },
  {
    icon: Eye,
    title: "Spot Urgency Traps",
    tip: "Threats of 'immediate power disconnection' or 'account freeze in 30 mins' are classic scam tactics.",
  },
  {
    icon: FileCheck2,
    title: "Preserve Digital Trail",
    tip: "Never delete call logs, UPI receipts, or phishing URLs — they power AI link-graph clustering.",
  },
  {
    icon: Clock,
    title: "Act Within Golden Hour",
    tip: "Dial 1930 within 2 hours of unauthorized debit to maximize bank-level fund recovery.",
  },
];

export function SecurityAwarenessShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [scanPulseKey, setScanPulseKey] = useState(0);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SECURITY_STAGES.length);
      setScanPulseKey((k) => k + 1);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const currentStage = SECURITY_STAGES[activeIndex] ?? SECURITY_STAGES[0]!;
  const StageIcon = currentStage.icon;

  const handleSelectStage = (idx: number) => {
    setActiveIndex(idx);
    setScanPulseKey((k) => k + 1);
  };

  return (
    <section
      id="security-awareness"
      aria-label="Interactive Security Features and Cyber Awareness"
      className="relative z-10 mx-auto max-w-6xl px-4 pt-14 pb-6"
    >
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-lg">
        {/* Top Header Bar */}
        <div className="flex flex-col gap-4 border-b border-border bg-muted/30 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Interactive Security &amp; Cyber Awareness Guide</span>
            </div>
            <h2 className="font-display text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              How CyberSuraksha Protects You in Real Time
            </h2>
            <p className="max-w-2xl text-xs sm:text-sm font-medium text-muted-foreground">
              Watch how our built-in security shields detect scams, block malicious APKs, lock evidence with
              SHA-256, and guide citizens during the Golden Hour.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPlaying((p) => !p)}
              className="h-9 gap-1.5 border-border bg-card text-xs font-bold text-foreground hover:bg-accent"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-primary" /> Pause Tour
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-emerald-600" /> Auto-Play Tour
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Stage Selector Tabs */}
        <div className="grid grid-cols-2 gap-2 border-b border-border bg-muted/15 p-3 sm:grid-cols-4">
          {SECURITY_STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isActive = idx === activeIndex;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => handleSelectStage(idx)}
                className={`relative flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all ${
                  isActive
                    ? "border-primary bg-primary/10 text-foreground shadow-xs"
                    : "border-transparent bg-transparent text-muted-foreground hover:border-border hover:bg-card/80 hover:text-foreground"
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-black uppercase tracking-wider opacity-75">
                    Shield {stage.step}
                  </div>
                  <div className="truncate text-xs font-extrabold">{stage.title}</div>
                </div>
                {isActive && isPlaying && (
                  <motion.div
                    key={`progress-${activeIndex}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 5.5, ease: "linear" }}
                    style={{ transformOrigin: "left" }}
                    className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-primary"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Main Animated Simulation + Awareness Panel */}
        <div className="grid gap-6 p-6 lg:grid-cols-12 lg:items-center">
          {/* Left: Live Animated Security Simulation */}
          <div className="lg:col-span-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStage.id}
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.98 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-5 text-slate-100 shadow-inner"
              >
                {/* Animated Scanning Laser Line */}
                <motion.div
                  key={`laser-${scanPulseKey}`}
                  initial={{ top: "-10%" }}
                  animate={{ top: ["0%", "100%", "0%"] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
                  className="pointer-events-none absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-red-500 to-transparent opacity-70 shadow-[0_0_12px_rgba(239,68,68,0.8)]"
                />

                {/* Terminal Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-slate-300">
                      {currentStage.badge}
                    </span>
                  </div>
                  <Badge className="border-emerald-500/40 bg-emerald-500/15 font-mono text-[10px] font-bold text-emerald-300">
                    ACTIVE PROTECTION
                  </Badge>
                </div>

                {/* Animated Threat -> Shield -> Neutralized Flow */}
                <div className="mt-4 space-y-4">
                  {/* Step A: Incoming Threat Signal */}
                  <motion.div
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1, duration: 0.35 }}
                    className="rounded-xl border border-red-500/30 bg-red-950/30 p-3.5"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase text-red-400">
                      <span className="flex items-center gap-1.5">
                        <ShieldAlert className="h-3.5 w-3.5" /> Incoming Threat Vector
                      </span>
                      <span>INTERCEPTED</span>
                    </div>
                    <div className="mt-1.5 font-mono text-xs font-bold text-red-200 break-all">
                      {currentStage.threatExample}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-300 leading-relaxed">
                      {currentStage.threatDetail}
                    </p>
                  </motion.div>

                  {/* Center Radar / Shield Pulse */}
                  <div className="flex items-center justify-center py-1">
                    <motion.div
                      animate={{ scale: [1, 1.08, 1] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                      className="flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-4 py-1.5 text-xs font-mono font-bold text-emerald-300"
                    >
                      <ScanLine className="h-3.5 w-3.5 animate-pulse" />
                      <span>AI DEFENSE &amp; CRYPTO VERIFICATION</span>
                    </motion.div>
                  </div>

                  {/* Step B: Defense Action */}
                  <motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25, duration: 0.35 }}
                    className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3.5"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase text-emerald-400">
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="h-3.5 w-3.5" /> Platform Security Action
                      </span>
                      <span>VERIFIED</span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-emerald-100 leading-relaxed">
                      {currentStage.defenseAction}
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Citizen Awareness & Safe vs Unsafe Guidance */}
          <div className="lg:col-span-6 space-y-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={`info-${currentStage.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="space-y-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/60">
                    <StageIcon className={`h-5 w-5 ${currentStage.accentColor}`} />
                  </div>
                  <div>
                    <span className="text-[11px] font-mono font-black uppercase tracking-wider text-primary">
                      Security Feature {currentStage.step} of 04
                    </span>
                    <h3 className="font-display text-xl font-black text-foreground">
                      {currentStage.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed">
                      {currentStage.subtitle}
                    </p>
                  </div>
                </div>

                {/* Golden Awareness Rule Callout */}
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <span className="font-black uppercase tracking-wide text-amber-800 dark:text-amber-300">
                      Citizen Awareness Rule:{" "}
                    </span>
                    <span className="font-semibold text-foreground">{currentStage.awarenessRule}</span>
                  </div>
                </div>

                {/* Do vs Don't Comparison */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-black uppercase text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Safe Practice
                    </div>
                    <p className="text-xs font-medium text-foreground/90 leading-relaxed">
                      {currentStage.safePractice}
                    </p>
                  </div>

                  <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-black uppercase text-destructive">
                      <XCircle className="h-3.5 w-3.5" /> Avoid This Trap
                    </div>
                    <p className="text-xs font-medium text-foreground/90 leading-relaxed">
                      {currentStage.unsafePractice}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <Button asChild className="btn-red-black-gradient gap-2 text-xs font-extrabold">
                    <Link to={currentStage.ctaTo}>
                      {currentStage.ctaLabel} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                  <span className="text-[11px] font-bold text-muted-foreground">
                    Click any shield tab above to explore all 4 protections
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom 4-Pillar Cyber Awareness Strip */}
        <div className="grid gap-3 border-t border-border bg-muted/20 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {AWARENESS_PILLARS.map((pillar, i) => {
            const PillarIcon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: i * 0.08, duration: 0.35 }}
                className="rounded-xl border border-border bg-card p-3.5 shadow-xs transition-colors hover:border-primary/40"
              >
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <PillarIcon className="h-3.5 w-3.5" />
                  </div>
                  <h4 className="text-xs font-black text-foreground">{pillar.title}</h4>
                </div>
                <p className="mt-2 text-[11px] font-medium text-muted-foreground leading-relaxed">
                  {pillar.tip}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
