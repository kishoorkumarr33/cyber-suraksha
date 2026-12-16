import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { label, useAuth } from "@/lib/auth";
import {
  BarChart3,
  Info,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ShieldAlert,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/iccrs/risk-score")({
  head: () => ({
    meta: [
      { title: "Explainable Risk Score — CyberSuraksha ICCRS" },
      { name: "description", content: "Transparent AI case priority scores." },
    ],
  }),
  component: RiskScorePage,
});

// ── factor weights ───────────────────────────────────────────────────────────
const CATEGORY_RISK: Record<string, number> = {
  ransomware: 30,
  crypto_scam: 28,
  investment_scam: 26,
  apk_malware: 25,
  upi_fraud: 24,
  credit_card_fraud: 23,
  online_fraud: 20,
  identity_theft: 20,
  fake_job_scam: 18,
  phishing: 16,
  malware_attack: 22,
  social_media_scam: 14,
  cyber_bullying: 10,
  other: 8,
};

function computeScore(c: {
  category: string;
  amount_lost: number | null;
  severity_score: number;
  status: string;
}) {
  const factors: { label: string; contribution: number; detail: string }[] = [];

  // 1. AI severity score (base)
  const aiBase = Math.round(c.severity_score * 0.35);
  factors.push({
    label: "AI triage severity",
    contribution: aiBase,
    detail: `AI assigned ${c.severity_score}/100 severity (35% weight)`,
  });

  // 2. Category risk
  const catRisk = CATEGORY_RISK[c.category] ?? 8;
  factors.push({
    label: "Offence type",
    contribution: catRisk,
    detail: `${label(c.category)} carries ${catRisk}/30 category risk`,
  });

  // 3. Financial loss
  const loss = Number(c.amount_lost ?? 0);
  const lossScore = Math.min(25, Math.round(loss / 4000));
  factors.push({
    label: "Financial loss",
    contribution: lossScore,
    detail: `₹${loss.toLocaleString("en-IN")} reported (up to 25 pts)`,
  });

  // 4. Ongoing / active (not closed)
  const active = c.status !== "closed" ? 10 : 0;
  factors.push({
    label: "Case still active",
    contribution: active,
    detail: active ? "Case is ongoing — account/access may still be compromised" : "Case is closed",
  });

  const total = Math.min(
    100,
    factors.reduce((s, f) => s + f.contribution, 0),
  );
  const priority = total >= 75 ? "critical" : total >= 50 ? "high" : total >= 25 ? "medium" : "low";

  return { total, factors, priority };
}

const PRIORITY_META: Record<
  string,
  { icon: React.ElementType; color: string; ring: string; bg: string }
> = {
  critical: {
    icon: ShieldAlert,
    color: "text-red-500",
    ring: "ring-red-500/40",
    bg: "bg-red-500/10",
  },
  high: {
    icon: AlertTriangle,
    color: "text-orange-500",
    ring: "ring-orange-500/40",
    bg: "bg-orange-500/10",
  },
  medium: {
    icon: Shield,
    color: "text-yellow-500",
    ring: "ring-yellow-400/40",
    bg: "bg-yellow-400/10",
  },
  low: {
    icon: CheckCircle2,
    color: "text-green-500",
    ring: "ring-green-500/40",
    bg: "bg-green-500/10",
  },
};

function ScoreBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.round((value / max) * 100);
  const clr = pct >= 75 ? "#ef4444" : pct >= 50 ? "#f97316" : pct >= 25 ? "#eab308" : "#22c55e";
  return (
    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
      <div
        className="h-2 rounded-full transition-all duration-700"
        style={{ width: `${pct}%`, background: clr }}
      />
    </div>
  );
}

function ComplaintCard({
  c,
}: {
  c: {
    id: string;
    complaint_number: string;
    victim_name: string;
    category: string;
    amount_lost: number | null;
    severity_score: number;
    priority: string;
    status: string;
    created_at: string;
  };
}) {
  const { isStaff } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [overrideMode, setOverrideMode] = useState(false);
  const [reason, setReason] = useState("");
  const [newP, setNewP] = useState(c.priority);

  const { total, factors, priority } = computeScore(c);
  const meta = PRIORITY_META[priority] ?? PRIORITY_META["low"]!;
  const Icon = meta.icon;

  const override = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("complaints")
        .update({ priority: newP as any })
        .eq("id", c.id);
      if (error) throw error;
      await supabase.from("case_notes").insert({
        complaint_id: c.id,
        author_id: (await supabase.auth.getUser()).data.user!.id,
        internal: true,
        note: `[Risk Override] Priority changed to ${newP}. Reason: ${reason}`,
      });
    },
    onSuccess: () => {
      toast.success("Priority overridden and recorded.");
      setOverrideMode(false);
      qc.invalidateQueries({ queryKey: ["risk-complaints"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <div
      className={`rounded-xl border ring-1 ${meta?.ring ?? ""} ${meta?.bg ?? ""} transition-all`}
    >
      <button
        className="w-full flex items-center justify-between px-4 py-3 text-left"
        onClick={() => setOpen((o) => !o)}
        id={`risk-card-${c.id}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <Icon className={`h-5 w-5 flex-shrink-0 ${meta.color}`} />
          <div className="min-w-0">
            <p className="font-display font-semibold truncate">{c.complaint_number}</p>
            <p className="text-xs text-muted-foreground truncate">
              {c.victim_name} · {label(c.category)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0 ml-3">
          <div className="text-right hidden sm:block">
            <p className="text-xl font-bold">{total}</p>
            <p className="text-xs text-muted-foreground">/100</p>
          </div>
          <span
            className={`text-xs font-bold uppercase px-2 py-0.5 rounded ${meta?.color ?? ""} ${meta?.bg ?? ""} ring-1 ${meta?.ring ?? ""}`}
          >
            {priority}
          </span>
          {open ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </button>

      {open && (
        <div className="border-t px-4 pb-4 pt-3 space-y-4">
          {/* Score bar */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-muted-foreground">Composite risk score</span>
              <span className="font-bold">{total} / 100</span>
            </div>
            <ScoreBar value={total} />
          </div>

          {/* Factors breakdown */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
              Score breakdown
            </p>
            <div className="space-y-2">
              {factors.map((f) => (
                <div key={f.label}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span>{f.label}</span>
                    <span className="font-bold">+{f.contribution}</span>
                  </div>
                  <ScoreBar value={f.contribution} max={35} />
                  <p className="text-xs text-muted-foreground mt-0.5">{f.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" asChild>
              <a href={`/complaints/${c.id}`}>View case</a>
            </Button>
            {isStaff && !overrideMode && (
              <Button size="sm" variant="outline" onClick={() => setOverrideMode(true)}>
                Override priority
              </Button>
            )}
          </div>

          {/* Override form */}
          {isStaff && overrideMode && (
            <div className="rounded-lg border bg-muted/50 p-3 space-y-2">
              <p className="text-xs font-semibold">Override priority (reason required)</p>
              <select
                className="h-8 w-full rounded border bg-background px-2 text-sm"
                value={newP}
                onChange={(e) => setNewP(e.target.value)}
              >
                {["low", "medium", "high", "critical"].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <Textarea
                rows={2}
                placeholder="State the reason for overriding the AI recommendation…"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  disabled={!reason.trim() || override.isPending}
                  onClick={() => override.mutate()}
                >
                  {override.isPending ? "Saving…" : "Save override"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setOverrideMode(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RiskScorePage() {
  const [filterP, setFilterP] = useState("all");
  const [sortBy, setSortBy] = useState<"score" | "loss">("score");

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["risk-complaints"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("complaints")
        .select(
          "id, complaint_number, victim_name, category, amount_lost, severity_score, priority, status, created_at",
        )
        .order("severity_score", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const scored = complaints
    .map((c) => ({ ...c, _score: computeScore(c).total, _priority: computeScore(c).priority }))
    .filter((c) => filterP === "all" || c._priority === filterP)
    .sort((a, b) =>
      sortBy === "score"
        ? b._score - a._score
        : Number(b.amount_lost ?? 0) - Number(a.amount_lost ?? 0),
    );

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-accent" />
          <h1 className="font-display text-3xl font-bold">Explainable Risk Score</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground max-w-2xl">
          Each complaint receives a transparent 0–100 composite priority score. Investigators can
          review the contributing factors and override the recommendation with a recorded reason.
        </p>
      </div>

      {/* Summary tiles */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {["critical", "high", "medium", "low"].map((p) => {
          const count = complaints.filter((c) => computeScore(c).priority === p).length;
          const m = PRIORITY_META[p] ?? PRIORITY_META["low"]!;
          const Icon = m.icon;
          return (
            <button
              key={p}
              onClick={() => setFilterP(filterP === p ? "all" : p)}
              className={`rounded-lg border p-3 text-left transition ring-1 ${m?.ring ?? ""} ${filterP === p ? (m?.bg ?? "") : "bg-card"} hover:${m?.bg ?? ""}`}
            >
              <Icon className={`h-4 w-4 ${m?.color ?? ""}`} />
              <div className="mt-1 font-display text-2xl font-bold">{count}</div>
              <div className="text-xs capitalize text-muted-foreground">{p}</div>
            </button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="mb-4 flex flex-wrap gap-2 items-center">
        <select
          className="h-8 rounded border bg-background px-2 text-sm"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "score" | "loss")}
        >
          <option value="score">Sort by risk score</option>
          <option value="loss">Sort by financial loss</option>
        </select>
        <select
          className="h-8 rounded border bg-background px-2 text-sm"
          value={filterP}
          onChange={(e) => setFilterP(e.target.value)}
        >
          <option value="all">All priorities</option>
          {["critical", "high", "medium", "low"].map((p) => (
            <option key={p} value={p}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </option>
          ))}
        </select>
        <span className="text-xs text-muted-foreground ml-1">
          {scored.length} of {complaints.length} cases
        </span>
      </div>

      {/* Cards */}
      {isLoading ? (
        <p className="text-center py-16 text-muted-foreground">Loading complaints…</p>
      ) : scored.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center text-muted-foreground">
          <Info className="mx-auto mb-2 h-8 w-8 opacity-40" />
          <p>No complaints found. File a complaint to see risk scores.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {scored.map((c) => (
            <ComplaintCard key={c.id} c={c} />
          ))}
        </div>
      )}
    </div>
  );
}
