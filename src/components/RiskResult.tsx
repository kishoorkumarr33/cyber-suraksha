import { cn } from "@/lib/utils";
import {
  Cpu,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Globe,
  ShieldCheck,
  ExternalLink,
  Lock,
  Building2,
  Info,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DomainDetails } from "@/lib/ml-models";

export type Risk = {
  risk_score: number;
  verdict: string;
  indicators?: string[];
  recommendation?: string;
  algorithm?: string;
  confidence?: number;
  malware_family?: string;
  dangerous_permissions_detected?: string[];
  feature_importances?: { feature: string; impact: string; weight: number }[];
  domain_details?: DomainDetails;
};

export function RiskResult({ r }: { r: Risk }) {
  const score = Number(r.risk_score ?? 0);
  const isHigh = score >= 65 || r.verdict === "dangerous";
  const isMed = score >= 35 && score < 65;
  const tone = isHigh ? "bg-destructive" : isMed ? "bg-amber-500" : "bg-emerald-500";

  return (
    <div className="mt-6 rounded-lg border bg-card p-6 shadow-sm animate-in fade-in duration-300">
      {/* Model Algorithm Badge */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3">
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="gap-1 bg-primary/5 text-primary border-primary/20 text-xs"
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>{r.algorithm || "ML Predictive Classifier"}</span>
          </Badge>
          {r.confidence && (
            <span className="text-[11px] font-semibold text-muted-foreground">
              Confidence: <strong className="text-foreground">{r.confidence}%</strong>
            </span>
          )}
        </div>
        {r.malware_family && (
          <Badge variant="secondary" className="text-xs font-mono">
            Family: {r.malware_family}
          </Badge>
        )}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isHigh ? (
            <ShieldAlert className="h-6 w-6 text-destructive" />
          ) : isMed ? (
            <AlertTriangle className="h-6 w-6 text-amber-500" />
          ) : (
            <CheckCircle2 className="h-6 w-6 text-emerald-500" />
          )}
          <span className="font-display text-2xl font-bold capitalize">
            {r.verdict ?? "unknown"}
          </span>
        </div>
        <div className="text-right">
          <span className="text-2xl font-black">{score}</span>
          <span className="text-xs text-muted-foreground"> / 100 Risk</span>
        </div>
      </div>

      <div className="mt-3 h-2 w-full rounded-full bg-muted overflow-hidden">
        <div
          className={cn("h-2 rounded-full transition-all duration-500", tone)}
          style={{ width: `${Math.min(100, score)}%` }}
        />
      </div>

      {/* Official Domain & Brand Intelligence Section */}
      {r.domain_details && (
        <div className="mt-5 rounded-xl border bg-muted/20 p-4 space-y-3.5">
          {/* 1. Official Verified Domain Card */}
          {r.domain_details.is_official ? (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-500" />
                  <span className="font-display font-bold text-sm text-emerald-600 dark:text-emerald-400">
                    Official Verified Domain
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className="bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/40 text-[10px] font-bold uppercase tracking-wider"
                >
                  Authentic Service
                </Badge>
              </div>

              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-1.5 text-foreground font-semibold">
                  <Building2 className="h-3.5 w-3.5 text-emerald-500" />
                  <span>{r.domain_details.official_organization}</span>
                  <span className="text-muted-foreground font-normal">
                    — {r.domain_details.official_category}
                  </span>
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  This web link resolves directly to the authentic, officially verified online
                  infrastructure of{" "}
                  <strong className="text-foreground">
                    {r.domain_details.official_organization}
                  </strong>
                  . It is recognized as safe for legitimate operations.
                </p>
              </div>

              {r.domain_details.official_verified_url && (
                <div className="pt-1 border-t border-emerald-500/20">
                  <a
                    href={r.domain_details.official_verified_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    <span>Visit Official Homepage: {r.domain_details.official_verified_url}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          ) : r.domain_details.brand_impersonation?.is_impersonating ? (
            /* 2. Targeted Brand Spoofing Warning Card */
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4 space-y-2 animate-pulse">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-destructive" />
                  <span className="font-display font-bold text-sm text-destructive">
                    Targeted Brand Impersonation Warning!
                  </span>
                </div>
                <Badge
                  variant="destructive"
                  className="text-[10px] uppercase font-bold tracking-wider"
                >
                  Phishing / Scam Link
                </Badge>
              </div>

              <p className="text-xs text-destructive-foreground/90 font-medium leading-relaxed">
                {r.domain_details.brand_impersonation.warning_message}
              </p>

              <div className="pt-2 border-t border-destructive/20 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  Looking for the genuine service?
                </span>
                <a
                  href={r.domain_details.brand_impersonation.target_official_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary underline underline-offset-2"
                >
                  <span>
                    Go to Genuine {r.domain_details.brand_impersonation.target_brand} Portal
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          ) : null}

          {/* 3. Technical Domain Breakdown Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5 text-primary" /> Domain & Network Architecture Details
              </span>
              <span className="font-mono text-[11px] text-foreground font-bold">
                {r.domain_details.domain}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              <div className="rounded-md border bg-background/80 p-2.5 space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                  Root Domain
                </span>
                <p className="font-mono font-bold text-xs truncate" title={r.domain_details.domain}>
                  {r.domain_details.domain}
                </p>
              </div>

              <div className="rounded-md border bg-background/80 p-2.5 space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                  Full Hostname
                </span>
                <p className="font-mono text-xs truncate" title={r.domain_details.hostname}>
                  {r.domain_details.hostname}
                </p>
              </div>

              <div className="rounded-md border bg-background/80 p-2.5 space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                  Protocol & TLS
                </span>
                <p className="font-medium text-xs flex items-center gap-1">
                  {r.domain_details.is_secure_protocol ? (
                    <>
                      <Lock className="h-3 w-3 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        HTTPS Secured
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-3 w-3 text-destructive" />
                      <span className="text-destructive font-semibold">Insecure HTTP</span>
                    </>
                  )}
                </p>
              </div>

              <div className="rounded-md border bg-background/80 p-2.5 space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                  TLD Category
                </span>
                <p className="text-xs font-medium truncate" title={r.domain_details.tld_type}>
                  <span className="font-mono font-bold">{r.domain_details.tld}</span>{" "}
                  <span className="text-[10px] text-muted-foreground">
                    ({r.domain_details.tld_type})
                  </span>
                </p>
              </div>
            </div>

            {r.domain_details.path && (
              <div className="rounded-md border bg-background/80 px-2.5 py-1.5 text-xs flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground uppercase font-semibold shrink-0">
                  Target Resource Path:
                </span>
                <code className="font-mono text-[11px] text-primary truncate">
                  {r.domain_details.path}
                </code>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Feature Importances (XGBoost) */}
      {!!r.feature_importances?.length && (
        <div className="mt-4 rounded-md border bg-muted/30 p-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-2">
            <Sparkles className="h-3 w-3 text-primary" /> Key XGBoost Decision Tree Factors
          </span>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {r.feature_importances.map((f, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-xs bg-background/80 rounded px-2 py-1 border"
              >
                <span className="font-mono text-[11px] truncate">{f.feature}</span>
                <span className="text-muted-foreground font-medium text-[10px] ml-2">
                  {f.impact}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Dangerous Permissions (Random Forest APK) */}
      {!!r.dangerous_permissions_detected?.length && (
        <div className="mt-4 rounded-md border border-destructive/20 bg-destructive/5 p-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-destructive flex items-center gap-1.5 mb-2">
            <ShieldAlert className="h-3 w-3" /> Flagged High-Risk Permissions
          </span>
          <div className="flex flex-wrap gap-1.5">
            {r.dangerous_permissions_detected.map((p, i) => (
              <span
                key={i}
                className="inline-block rounded bg-destructive/10 text-destructive border border-destructive/20 px-2 py-0.5 text-[11px] font-mono"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Forensic Indicators */}
      {!!r.indicators?.length && (
        <div className="mt-4 space-y-1.5">
          <span className="text-xs font-semibold text-muted-foreground">
            Forensic Threat Indicators:
          </span>
          <ul className="space-y-1 pl-1 text-xs">
            {r.indicators.map((i, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                <span>{i}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {r.recommendation && (
        <div className="mt-4 rounded-md border border-primary/20 bg-primary/5 p-3 text-xs leading-relaxed">
          <strong className="text-primary font-semibold">Immediate Recommendation: </strong>
          <span>{r.recommendation}</span>
        </div>
      )}

      <p className="mt-4 text-[11px] text-muted-foreground italic">
        Machine learning assessment utilizing XGBoost / Random Forest heuristics, official domain
        verification & threat telemetry.
      </p>
    </div>
  );
}

export function StatusBadge({ s }: { s: string }) {
  return (
    <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium capitalize">
      {s.replace(/_/g, " ")}
    </span>
  );
}

export function PriorityBadge({ p }: { p: string }) {
  const tone =
    p === "critical"
      ? "bg-destructive text-destructive-foreground"
      : p === "high"
        ? "bg-accent text-accent-foreground"
        : "bg-muted";
  return (
    <span className={cn("rounded px-2 py-0.5 text-xs font-medium capitalize", tone)}>{p}</span>
  );
}
