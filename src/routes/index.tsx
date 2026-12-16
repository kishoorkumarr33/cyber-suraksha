import { createFileRoute, Link } from "@tanstack/react-router";
import {
  FileWarning,
  Link2,
  Smartphone,
  Scale,
  SearchCheck,
  Lock,
  GitFork,
  BarChart3,
  ShieldCheck as RecoveryIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CyberStoryScene } from "@/components/cyber-story/CyberStoryScene";
import { SecurityAwarenessShowcase } from "@/components/SecurityAwarenessShowcase";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CyberSuraksha — Report Cyber Crime Online" },
      {
        name: "description",
        content:
          "File a cyber crime complaint, upload evidence securely, track investigation status and check suspicious links or apps.",
      },
      { property: "og:title", content: "CyberSuraksha — Report Cyber Crime Online" },
      {
        property: "og:description",
        content: "File a complaint, upload evidence, and track your case end to end.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features = [
  {
    icon: FileWarning,
    title: "File a complaint",
    text: "Report fraud, phishing, UPI scams, harassment and more in minutes.",
    to: "/complaints/new" as const,
  },
  {
    icon: SearchCheck,
    title: "Track your case",
    text: "Follow each stage from review to court proceedings.",
    to: "/dashboard" as const,
  },
  {
    icon: Link2,
    title: "URL risk checker",
    text: "Check a suspicious link before you click it.",
    to: "/tools/url-checker" as const,
  },
  {
    icon: Smartphone,
    title: "APK risk checker",
    text: "Check an app file someone sent you before installing.",
    to: "/tools/apk-checker" as const,
  },
  {
    icon: Scale,
    title: "Cyber law guide",
    text: "Understand the IT Act and BNS sections that apply.",
    to: "/legal" as const,
  },
  {
    icon: Lock,
    title: "Tamper-proof evidence",
    text: "Every file is fingerprinted with a chain of custody.",
    to: "/complaints/new" as const,
  },
];

const iccrsModules = [
  {
    icon: GitFork,
    title: "AI Cybercrime Link Graph",
    text: "Connect shared phone numbers, emails, URLs and UPI IDs across complaints to find hidden scam campaigns.",
    to: "/iccrs/link-graph" as const,
    badge: "Feature 1",
    color: "text-violet-500",
  },
  {
    icon: BarChart3,
    title: "Explainable Risk Score",
    text: "Transparent 0–100 case priority scores with a breakdown of every contributing factor.",
    to: "/iccrs/risk-score" as const,
    badge: "Feature 3",
    color: "text-orange-500",
  },
  {
    icon: RecoveryIcon,
    title: "Victim Recovery Guide",
    text: "Personalised, trackable action checklists for UPI fraud, phishing, APK malware and more.",
    to: "/iccrs/recovery-guide" as const,
    badge: "Feature 5",
    color: "text-teal-500",
  },
];

function Index() {
  return (
    <div>
      {/* 1. Immersive Scroll-Driven 3D Cybersecurity Journey (Mission Mars Style) */}
      <CyberStoryScene />

      {/* 2. Interactive Animated Security Features & Cyber Awareness Guide */}
      <SecurityAwarenessShowcase />

      {/* 3. CyberShield Connect Spotlight Section */}
      <section id="spotlight-tools" className="relative z-10 mx-auto max-w-6xl px-4 pt-16">
        <div className="rounded-2xl border border-border bg-card p-6 md:p-8 shadow-md">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 rounded bg-red-500/10 border border-red-500/20 px-3 py-1 text-xs font-bold text-[#DC2626]">
                <span>COMMAND INTELLIGENCE</span> &bull; <span>CyberShield Connect</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-display font-black tracking-tight text-foreground">
                Public Threat Intelligence &amp; One-Tap Incident Kit
              </h2>
              <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                Complementing India's 1930 Helpline and National Cybercrime Reporting Portal. Verify
                suspicious UPI handles, phone numbers, and URLs before paying, or generate an Indian
                Evidence Act Section 65B certified case dossier with Tamil &amp; English voice
                complaint drafting.
              </p>
            </div>
            <div className="flex flex-wrap sm:flex-col gap-2 shrink-0">
              <Button asChild className="gap-2 btn-red-black-gradient font-bold shadow-md">
                <Link to="/shield/checker">Launch Scam Checker</Link>
              </Button>
              <Button asChild variant="outline" className="border-border bg-card text-foreground hover:bg-muted font-bold">
                <Link to="/shield/incident-kit">One-Tap Incident Kit</Link>
              </Button>
              <Button asChild variant="secondary" className="bg-muted border border-border text-foreground hover:bg-secondary font-bold">
                <Link to="/shield/alerts">Live Threat Waves</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="relative z-10 mx-auto grid max-w-6xl gap-4 px-4 py-14 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <Link
            key={f.title}
            to={f.to}
            className="group rounded-xl border border-border bg-card p-6 shadow-sm transition-all duration-200 hover:border-[#DC2626] hover:shadow-md hover:-translate-y-1"
          >
            <f.icon className="h-6 w-6 text-[#DC2626] transition-transform duration-200 group-hover:scale-110" />
            <h3 className="mt-4 font-display text-lg font-bold text-foreground group-hover:text-[#DC2626] transition-colors">
              {f.title}
            </h3>
            <p className="mt-1 text-sm font-medium text-muted-foreground">{f.text}</p>
          </Link>
        ))}
      </section>

      {/* ICCRS Research Innovation section */}
      <section className="relative z-10 border-t border-border bg-muted/60 px-4 py-14">
        <div className="mx-auto max-w-6xl">
          <div className="mb-2 inline-block rounded border border-border bg-card px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#DC2626]">
            Research Innovation — ICCRS
          </div>
          <h2 className="font-display text-2xl font-black md:text-3xl text-foreground">
            Intelligent Cybercrime Correlation &amp; Response System
          </h2>
          <p className="mt-2 max-w-2xl text-sm font-medium text-muted-foreground">
            Three AI-powered modules that go beyond complaint storage — finding hidden patterns,
            explaining case priority and guiding victims to recovery.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {iccrsModules.map((m) => (
              <Link
                key={m.title}
                to={m.to}
                className="group relative rounded-xl border border-border bg-card p-5 shadow-sm transition-all duration-200 hover:border-[#DC2626] hover:shadow-md hover:-translate-y-1"
              >
                <span className="absolute top-3 right-3 rounded border border-border bg-muted px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-foreground">
                  {m.badge}
                </span>
                <m.icon className={`h-6 w-6 ${m.color}`} />
                <h3 className="mt-3 font-display text-base font-bold text-foreground group-hover:text-[#DC2626] transition-colors">
                  {m.title}
                </h3>
                <p className="mt-1 text-xs font-medium text-muted-foreground">{m.text}</p>
                <span className="mt-3 inline-block text-xs font-bold text-[#DC2626] group-hover:underline">
                  Open module →
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link
              to="/iccrs"
              className="inline-block text-sm font-bold text-[#DC2626] underline-offset-4 hover:underline"
            >
              View ICCRS overview →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
