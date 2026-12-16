import { createFileRoute, Link } from "@tanstack/react-router";
import { GitFork, BarChart3, ShieldCheck, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/iccrs/")({
  head: () => ({
    meta: [
      { title: "ICCRS — Intelligent Cybercrime Correlation & Response System" },
      {
        name: "description",
        content:
          "AI-powered tools: cross-complaint link graph, explainable risk scoring, and victim recovery guides.",
      },
    ],
  }),
  component: ICCRSHub,
});

const MODULES = [
  {
    to: "/iccrs/link-graph" as const,
    icon: GitFork,
    color: "from-violet-600 to-purple-700",
    badge: "Feature 1",
    title: "AI Cybercrime Link Graph",
    bullets: [
      "Connects shared phone numbers, emails, URLs and UPI IDs across complaints",
      "Interactive graph — zoom, pan, click any node for details",
      "Surfaces potential scam campaigns across multiple victims",
      "Flags related cases for investigator review",
    ],
  },
  {
    to: "/iccrs/risk-score" as const,
    icon: BarChart3,
    color: "from-orange-500 to-red-600",
    badge: "Feature 3",
    title: "Explainable Risk Score",
    bullets: [
      "Transparent 0–100 composite priority score for every complaint",
      "Breakdown: AI severity, offence type, financial loss, ongoing access",
      "Authorized investigators can override with a recorded reason",
      "Sort and filter cases by risk score or financial loss",
    ],
  },
  {
    to: "/iccrs/recovery-guide" as const,
    icon: ShieldCheck,
    color: "from-teal-500 to-emerald-600",
    badge: "Feature 5",
    title: "Smart Victim Recovery Guide",
    bullets: [
      "Personalised checklists for UPI fraud, phishing, APK malware and more",
      "Separates urgent actions from follow-up steps",
      "Track which steps you've completed",
      "Official links: 1930 helpline, cybercrime.gov.in, UIDAI biometric lock",
    ],
  },
];

function ICCRSHub() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      {/* Hero */}
      <div className="mb-10 text-center">
        <span className="mb-3 inline-block rounded-full bg-accent/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-accent">
          Final-Year Project Innovation
        </span>
        <h1 className="font-display text-4xl font-bold md:text-5xl">
          Intelligent Cybercrime Correlation
          <br className="hidden md:block" /> & Response System
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          ICCRS extends CyberSuraksha with three interlinked AI modules that help investigators find
          hidden patterns across complaints, prioritise cases transparently, and guide victims
          through concrete recovery steps.
        </p>
      </div>

      {/* Module cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {MODULES.map((m) => (
          <Link
            key={m.to}
            to={m.to}
            id={`iccrs-${m.to.replace(/\//g, "-").replace(/^-/, "")}`}
            className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card transition hover:shadow-xl hover:-translate-y-1"
          >
            {/* gradient top bar */}
            <div className={`h-1.5 w-full bg-gradient-to-r ${m.color}`} />
            <div className="flex flex-col flex-1 p-5">
              <div className="mb-3 flex items-start justify-between">
                <div className={`rounded-lg bg-gradient-to-br ${m.color} p-2.5 text-white`}>
                  <m.icon className="h-5 w-5" />
                </div>
                <span className="rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {m.badge}
                </span>
              </div>
              <h2 className="font-display text-lg font-bold leading-snug">{m.title}</h2>
              <ul className="mt-3 space-y-1.5 flex-1">
                {m.bullets.map((b) => (
                  <li key={b} className="flex gap-2 text-xs text-muted-foreground">
                    <span className="mt-0.5 flex-shrink-0 text-accent">▸</span>
                    {b}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center gap-1 text-sm font-medium text-accent">
                Open module
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Research context */}
      <div className="mt-10 rounded-2xl border bg-muted/40 p-6">
        <h2 className="font-display text-lg font-bold mb-2">Research Contribution</h2>
        <div className="grid gap-4 text-sm text-muted-foreground sm:grid-cols-3">
          <div>
            <p className="font-semibold text-foreground">Existing system</p>
            <p>
              Detects threats and stores cybercrime complaints. Treats every complaint in isolation.
            </p>
          </div>
          <div>
            <p className="font-semibold text-foreground">Enhanced system</p>
            <p>
              Finds relationships across complaints, explains case priority, and recommends safe
              next actions.
            </p>
          </div>
          <div>
            <p className="font-semibold text-foreground">Research question</p>
            <p>
              Does linking related reports improve detection of recurring scam patterns and reduce
              manual triage effort?
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
