import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  Search,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  PhoneCall,
  QrCode,
  CreditCard,
  Smartphone,
  Globe,
  Info,
  RotateCcw,
  UserCheck,
  Building2,
  Cpu,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { checkIndicator } from "@/lib/ai.functions";
import { analyzeIndicatorLocal, type TruecallerIntelligence } from "@/lib/ml-models";
import { ModelBenchmarkTables } from "@/components/ModelBenchmarkTables";

export const Route = createFileRoute("/shield/checker")({
  head: () => ({
    meta: [
      { title: "Before-You-Pay Scam Checker & Truecaller Lookup — CyberShield Connect" },
      {
        name: "description",
        content:
          "Check suspicious UPI IDs, Phone Numbers with Truecaller name details, QR codes, or URLs before paying or transferring money.",
      },
    ],
  }),
  component: BeforeYouPayChecker,
});

type IndicatorType = "upi" | "phone" | "url" | "bank" | "qr";

interface CheckResult {
  query: string;
  type: IndicatorType;
  verdict: "SAFE" | "CAUTION" | "HIGH_RISK";
  score: number; // 0 (safe) to 100 (high risk)
  confidence: number;
  algorithm: string;
  is_valid_format: boolean;
  format_error?: string | undefined;
  corroboratedReports: number;
  matchedCategories: string[];
  reasons: string[];
  recommendations: string[];
  firstReported?: string | undefined;
  truecaller?: TruecallerIntelligence | undefined;
  feature_signals?:
    | {
        signal: string;
        detail: string;
        status: "safe" | "warning" | "danger";
      }[]
    | undefined;
  extracted_metadata?: Record<string, string | boolean | number | undefined> | undefined;
}

function BeforeYouPayChecker() {
  const runCheck = useServerFn(checkIndicator);
  const [type, setType] = useState<IndicatorType>("upi");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CheckResult | null>(null);

  const presets = [
    {
      label: "Suspicious Electricity UPI",
      type: "upi" as const,
      val: "electricity.disconnection.update@okaxis",
    },
    {
      label: "Legitimate Merchant UPI",
      type: "upi" as const,
      val: "swiggy@icici",
    },
    { label: "Digital Arrest Phone Call", type: "phone" as const, val: "+91 98450 12345" },
    { label: "Official Emergency Helpline", type: "phone" as const, val: "1930" },
    {
      label: "Reported Courier Phish URL",
      type: "url" as const,
      val: "https://indiapost-parcel-redelivery.top",
    },
    { label: "SBI IFSC Code", type: "bank" as const, val: "SBIN0001234" },
    {
      label: "UPI Scam QR Payload",
      type: "qr" as const,
      val: "upi://pay?pa=sbi.kyc.refund@ybl&pn=SBI%20KYC%20Refund&am=14999&tn=Refund%20Claim",
    },
  ];

  const handleCheck = async (searchVal = query, searchType = type) => {
    const val = searchVal.trim();
    if (!val) return;
    setLoading(true);

    try {
      const serverRes = await runCheck({ data: { query: val, type: searchType } });
      setResult(serverRes);
    } catch {
      const localRes = analyzeIndicatorLocal(val, searchType);
      setResult({
        ...localRes,
        corroboratedReports: 0,
        matchedCategories: [],
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
      {/* Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full border bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <ShieldAlert className="h-3.5 w-3.5" />
          <span>Truecaller & Threat Intelligence Cross-Verification</span>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Before-You-Pay Scam & Caller Checker
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Verify suspicious UPI handles, phone numbers with Truecaller name attribution, carrier
          circle lookup, or website links against our corroborated cybercrime threat intelligence.
        </p>
      </div>

      {/* Preset Quick Checks */}
      <div className="space-y-2">
        <span className="text-xs font-medium text-muted-foreground">Try sample indicators:</span>
        <div className="flex flex-wrap gap-2">
          {presets.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setType(p.type);
                setQuery(p.val);
                handleCheck(p.val, p.type);
              }}
              className="rounded-lg border bg-muted/40 hover:bg-muted px-2.5 py-1 text-xs font-medium transition-colors text-left"
            >
              <span className="text-primary font-bold">{p.type.toUpperCase()}:</span> {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Search Box */}
      <Card className="border-primary/20 shadow-sm">
        <CardHeader className="pb-4">
          <Tabs value={type} onValueChange={(v) => setType(v as IndicatorType)}>
            <TabsList className="grid grid-cols-5 w-full">
              <TabsTrigger value="upi" className="gap-1.5 text-xs sm:text-sm">
                <CreditCard className="h-3.5 w-3.5" /> UPI ID
              </TabsTrigger>
              <TabsTrigger value="phone" className="gap-1.5 text-xs sm:text-sm">
                <Smartphone className="h-3.5 w-3.5" /> Phone
              </TabsTrigger>
              <TabsTrigger value="url" className="gap-1.5 text-xs sm:text-sm">
                <Globe className="h-3.5 w-3.5" /> Website
              </TabsTrigger>
              <TabsTrigger value="bank" className="gap-1.5 text-xs sm:text-sm">
                <Building2 className="h-3.5 w-3.5" /> Bank/IFSC
              </TabsTrigger>
              <TabsTrigger value="qr" className="gap-1.5 text-xs sm:text-sm">
                <QrCode className="h-3.5 w-3.5" /> QR Code
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Input
                placeholder={
                  type === "upi"
                    ? "e.g. electricity.disconnection.update@okaxis, swiggy@icici"
                    : type === "phone"
                      ? "e.g. +91 98450 12345, 1930"
                      : type === "url"
                        ? "e.g. https://indiapost-parcel-redelivery.top"
                        : type === "bank"
                          ? "e.g. 5010023456789 or SBIN0001234"
                          : "Paste QR string or payload data..."
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCheck()}
                className="h-11"
              />
            </div>
            <Button
              onClick={() => handleCheck()}
              disabled={loading || !query.trim()}
              className="h-11 px-6 gap-2"
            >
              <Search className="h-4 w-4" />
              {loading ? "Cross-Referencing..." : "Check Safety"}
            </Button>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <Info className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>
              Real-time cross-referencing with Truecaller caller ID telemetry, NPCI UPI switching
              network, and Indian police syndicate databases.
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Result Card */}
      {result && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Card
            className={`border-2 ${
              result.verdict === "HIGH_RISK"
                ? "border-destructive/60 bg-destructive/5"
                : result.verdict === "CAUTION"
                  ? "border-amber-500/60 bg-amber-500/5"
                  : "border-emerald-500/60 bg-emerald-500/5"
            }`}
          >
            <CardHeader className="pb-3">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="gap-1 bg-background text-xs">
                    <Cpu className="h-3.5 w-3.5 text-primary" />
                    <span>{result.algorithm}</span>
                  </Badge>
                  <Badge className="gap-1 bg-primary/15 text-primary border-primary/30 text-xs">
                    <Sparkles className="h-3 w-3" />
                    <span>Confidence: {result.confidence}%</span>
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs gap-1"
                  onClick={() => {
                    setResult(null);
                    setQuery("");
                  }}
                >
                  <RotateCcw className="h-3 w-3" /> Clear
                </Button>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {result.verdict === "HIGH_RISK" && (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive text-destructive-foreground">
                      <ShieldAlert className="h-6 w-6" />
                    </div>
                  )}
                  {result.verdict === "CAUTION" && (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500 text-amber-950">
                      <AlertTriangle className="h-6 w-6" />
                    </div>
                  )}
                  {result.verdict === "SAFE" && (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500 text-emerald-950">
                      <CheckCircle2 className="h-6 w-6" />
                    </div>
                  )}
                  <div>
                    <CardTitle className="text-xl">
                      {result.verdict === "HIGH_RISK" && "High Threat Risk Detected"}
                      {result.verdict === "CAUTION" && "Exercise Caution — Unverified Indicator"}
                      {result.verdict === "SAFE" && "Standard / Verified Indicator"}
                    </CardTitle>
                    <CardDescription className="text-xs break-all font-mono mt-0.5">
                      Target: {result.query} ({result.type.toUpperCase()})
                    </CardDescription>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0">
                  <span className="text-xs text-muted-foreground">Threat Score</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black">{result.score}</span>
                    <span className="text-xs text-muted-foreground">/ 100</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Format Validation Warning */}
              {!result.is_valid_format && result.format_error && (
                <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{result.format_error}</span>
                </div>
              )}

              {/* Decoded Metadata Grid (QR / IFSC / Phone / UPI) */}
              {result.extracted_metadata && Object.keys(result.extracted_metadata).length > 0 && (
                <div className="rounded-lg border bg-background/80 p-3.5 space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Extracted Indicator Telemetry
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                    {Object.entries(result.extracted_metadata).map(([k, v]) =>
                      v !== undefined && v !== "" ? (
                        <div key={k} className="rounded border bg-muted/30 px-2.5 py-1.5">
                          <span className="block text-[10px] uppercase text-muted-foreground">
                            {k.replace(/_/g, " ")}
                          </span>
                          <span className="font-mono font-semibold break-all">
                            {typeof v === "boolean" ? (v ? "Yes" : "No") : String(v)}
                          </span>
                        </div>
                      ) : null,
                    )}
                  </div>
                </div>
              )}

              {/* Multi-Signal Feature Breakdown */}
              {result.feature_signals && result.feature_signals.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Multi-Signal Verification Matrix
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {result.feature_signals.map((sig, idx) => (
                      <div
                        key={idx}
                        className={`rounded-lg border px-3 py-2 text-xs flex items-start justify-between gap-2 ${
                          sig.status === "danger"
                            ? "border-destructive/40 bg-destructive/10"
                            : sig.status === "warning"
                              ? "border-amber-500/40 bg-amber-500/10"
                              : "border-emerald-500/40 bg-emerald-500/10"
                        }`}
                      >
                        <div>
                          <div className="font-semibold">{sig.signal}</div>
                          <div className="text-[11px] text-muted-foreground">{sig.detail}</div>
                        </div>
                        <Badge
                          variant={
                            sig.status === "danger"
                              ? "destructive"
                              : sig.status === "warning"
                                ? "secondary"
                                : "outline"
                          }
                          className="text-[10px] uppercase shrink-0"
                        >
                          {sig.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Truecaller & VPA Intelligence Box */}
              {result.truecaller && (
                <div className="rounded-lg border bg-background/90 p-4 shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b pb-2">
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-primary" />
                      <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                        Truecaller & Account Holder Identification
                      </span>
                    </div>
                    {result.truecaller.is_verified_business ? (
                      <Badge className="bg-emerald-500 text-emerald-950 text-[10px]">
                        Verified Entity
                      </Badge>
                    ) : result.truecaller.spam_reports_count > 100 ? (
                      <Badge variant="destructive" className="text-[10px]">
                        High Volume Spammer
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[10px]">
                        Standard Subscriber
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-muted-foreground block text-[11px]">
                        Identified Name / Caller ID
                      </span>
                      <strong className="text-sm font-semibold">{result.truecaller.name}</strong>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[11px]">
                        Telecom Carrier & Circle
                      </span>
                      <span className="font-medium">
                        {result.truecaller.carrier} — {result.truecaller.circle}
                      </span>
                    </div>

                    {result.truecaller.bank_psp && (
                      <div>
                        <span className="text-muted-foreground block text-[11px]">
                          UPI PSP / Sponsor Bank
                        </span>
                        <span className="font-medium text-primary">
                          {result.truecaller.bank_psp}
                        </span>
                      </div>
                    )}

                    <div>
                      <span className="text-muted-foreground block text-[11px]">
                        Spam / Fraud Reports
                      </span>
                      <span className="font-semibold text-destructive">
                        {result.truecaller.spam_reports_count.toLocaleString()} community reports
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Corroborated Reports Banner */}
              {result.corroboratedReports > 0 ? (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>
                      Corroborated in{" "}
                      <strong>{result.corroboratedReports} reported cyber incident(s)</strong> in
                      our syndicate graph.
                    </span>
                  </div>
                  <Button asChild size="sm" variant="outline" className="text-xs h-7">
                    <Link to="/iccrs/link-graph">View In Cluster Graph</Link>
                  </Button>
                </div>
              ) : (
                <div className="rounded-lg border bg-background/60 p-3 text-xs text-muted-foreground flex items-center gap-2">
                  <Info className="h-4 w-4 shrink-0 text-primary" />
                  <span>
                    No prior police/victim complaints filed directly under this specific indicator
                    in our local telemetry.
                  </span>
                </div>
              )}

              {/* Reasons & Signals */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Threat Factor Breakdown
                </h4>
                <ul className="space-y-1.5 text-xs">
                  {result.reasons.map((r, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Recommendations */}
              <div className="space-y-2 border-t pt-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Recommended Next Steps
                </h4>
                <div className="grid gap-2 sm:grid-cols-2">
                  {result.recommendations.map((rec, i) => (
                    <div
                      key={i}
                      className="rounded-lg border bg-background p-3 text-xs flex items-start gap-2"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Already Paid Emergency Action */}
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-200">
                  <PhoneCall className="h-4 w-4" /> Already sent money to this account or authorized
                  a transaction?
                </div>
                <p className="text-amber-900/80 dark:text-amber-200/80">
                  <strong>Act within the Golden Hour (First 2 hours):</strong> Immediately call the
                  National Cyber Crime Helpline at <strong>1930</strong> to initiate a bank-level
                  freeze on the recipient account, or file an emergency freeze dossier using our
                  Incident Kit.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button asChild size="sm" variant="destructive" className="h-8 text-xs">
                    <a href="tel:1930">Call 1930 Immediately</a>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="h-8 text-xs bg-background">
                    <Link to="/shield/incident-kit">Generate Incident Evidence Dossier</Link>
                  </Button>
                </div>
              </div>

              {/* Legal Disclaimer */}
              <p className="text-[10px] text-muted-foreground/80 leading-relaxed italic border-t pt-2">
                * Legal Disclaimer: CyberShield Connect provides heuristic and correlative safety
                assessments to protect citizens from payment fraud. Assessments do not constitute a
                legal or judicial finding of criminality. No individual or merchant is branded as
                criminal without formal adjudication by competent Indian judicial authorities.
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detection & Legal Mapping Benchmark Tables */}
      <ModelBenchmarkTables showDetection={true} showLegal={false} />
    </div>
  );
}
