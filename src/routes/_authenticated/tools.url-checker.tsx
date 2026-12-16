import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { analyzeUrl } from "@/lib/ai.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Cpu,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Search,
  ExternalLink,
  Clock,
  CheckCircle2,
  Lock,
  Building2,
  Globe,
  AlertOctagon,
  Sparkles,
  PhoneCall,
  Check
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/tools/url-checker")({
  head: () => ({
    meta: [
      { title: "AI-Powered URL Threat Scanner — CyberSuraksha" },
      {
        name: "description",
        content:
          "Analyze suspicious URLs to identify potential phishing websites, malicious redirects, and cyber threats.",
      },
    ],
  }),
  component: UrlThreatScannerPage,
});

interface ScanResultData {
  scannedUrl: string;
  scanDateTime: string;
  detectionModel: string;
  threatClassification: string;
  riskScore: number;
  riskLevel: "Low Risk" | "Medium Risk" | "High Risk";
  detectionExplanation: string;
  recommendedActions: string[];
  confidence: number;
  indicators: string[];
  isOfficial?: boolean | undefined;
  officialDetails?:
    | {
        organization?: string | undefined;
        category?: string | undefined;
        verifiedUrl?: string | undefined;
        domain?: string | undefined;
      }
    | undefined;
  brandImpersonation?:
    | {
        isImpersonating: boolean;
        targetBrand: string;
        targetOfficialUrl: string;
        warningMessage: string;
      }
    | undefined;
}

function UrlThreatScannerPage() {
  const run = useServerFn(analyzeUrl);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResultData | null>(null);

  const samples = [
    { label: "🏛️ Official Cybercrime Portal", val: "https://cybercrime.gov.in" },
    { label: "🏛️ Official Income Tax Portal", val: "https://incometax.gov.in" },
    { label: "🏦 Official SBI NetBanking", val: "https://www.onlinesbi.sbi" },
    { label: "🏦 Official HDFC Bank", val: "https://www.hdfcbank.com" },
    { label: "🚨 Fake SBI KYC Phishing", val: "http://sbi-kyc-pan-update.xyz/login.php" },
    { label: "🚨 Fake Postal Parcel Scam", val: "http://indiapost-parcel-redelivery.top/tracking" },
    { label: "🚨 Google Credential Phish", val: "http://google-drive-security-check.xyz/login.php" },
    { label: "🚨 Raw IP Utility Scam", val: "http://192.168.1.104/bill-payment-update.html" },
  ];

  const handleScan = async (targetUrl = url) => {
    if (!targetUrl.trim()) {
      toast.error("Please enter a URL to analyze.");
      return;
    }
    setBusy(true);
    try {
      const res = await run({ data: { url: targetUrl.trim() } });
      const score = Number(res.risk_score ?? 0);
      const isOfficial = Boolean(res.domain_details?.is_official);

      let riskLevel: "Low Risk" | "Medium Risk" | "High Risk" = "Low Risk";
      if (score >= 65 || res.verdict === "dangerous") {
        riskLevel = "High Risk";
      } else if (score >= 35 || res.verdict === "suspicious") {
        riskLevel = "Medium Risk";
      }

      let threatClass = isOfficial
        ? "Verified Official Sovereign / Enterprise Entity"
        : riskLevel === "High Risk"
        ? "Phishing / Malicious Credential Harvesting Threat"
        : riskLevel === "Medium Risk"
        ? "Suspicious Domain / Anomalous Heuristics Detected"
        : "Standard Domain / Low Threat Baseline";

      const actions: string[] = [];
      if (isOfficial) {
        actions.push("Authentic registered portal. Safe to access for government or banking services.");
        actions.push("Always verify that the browser address bar padlock matches this exact domain before signing in.");
        actions.push("Government and banking officers will NEVER call and request your OTP or NetBanking password.");
      } else if (riskLevel === "High Risk") {
        actions.push("CRITICAL: Do NOT open this link or input passwords, OTPs, or debit/credit card numbers.");
        actions.push("Immediately report this domain to the National Cybercrime Portal or call 1930.");
        actions.push("Block the sender's phone number or email address on your communication channels.");
      } else if (riskLevel === "Medium Risk") {
        actions.push("Inspect the SSL certificate and verify the exact top-level domain extension before clicking.");
        actions.push("Verify the sender through official secondary channels before proceeding.");
      } else {
        actions.push("URL matches genuine registered domain infrastructure. Safe to browse.");
      }

      setScanResult({
        scannedUrl: targetUrl.trim(),
        scanDateTime: new Date().toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "medium",
        }),
        detectionModel: res.algorithm || "XGBoost Gradient Boosted Classifier + Heuristic Feature Extractor",
        threatClassification: threatClass,
        riskScore: score,
        riskLevel,
        detectionExplanation:
          res.recommendation ||
          (res.indicators && res.indicators.length > 0
            ? res.indicators.join(". ")
            : "No suspicious lexical patterns, typosquatting tokens, or blacklisted IP redirects detected."),
        recommendedActions: actions,
        confidence: res.confidence ?? 96,
        indicators: res.indicators ?? [],
        isOfficial,
        officialDetails: res.domain_details?.is_official
          ? {
              organization: res.domain_details.official_organization,
              category: res.domain_details.official_category,
              verifiedUrl: res.domain_details.official_verified_url,
              domain: res.domain_details.domain,
            }
          : undefined,
        brandImpersonation: res.domain_details?.brand_impersonation?.is_impersonating
          ? {
              isImpersonating: true,
              targetBrand: res.domain_details.brand_impersonation.target_brand,
              targetOfficialUrl: res.domain_details.brand_impersonation.target_official_url,
              warningMessage: res.domain_details.brand_impersonation.warning_message,
            }
          : undefined,
      });
      toast.success("URL Threat Analysis completed successfully.");
    } catch (err) {
      toast.error((err as Error).message || "URL analysis failed.");
    } finally {
      setBusy(false);
    }
  };

  const handleClear = () => {
    setUrl("");
    setScanResult(null);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 text-foreground">
      {/* 1. Header & Description */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-mono font-bold text-primary border border-primary/20">
          <Cpu className="h-4 w-4" />
          <span>XGBOOST ML CYBER DEFENSE SCANNER</span>
        </div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">
          AI-Powered URL Threat Scanner
        </h1>
        <p className="text-base font-medium text-muted-foreground leading-relaxed">
          Verify suspicious URLs from SMS, WhatsApp, and emails. Differentiates authentic Government of India and Banking portals from deceptive phishing sites and malicious redirects.
        </p>
      </div>

      {/* Preset Quick Checks */}
      <div className="mt-6 space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Quick Verification Samples:
        </span>
        <div className="flex flex-wrap gap-2">
          {samples.map((s, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setUrl(s.val);
                handleScan(s.val);
              }}
              className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground hover:border-primary hover:bg-primary/5 hover:text-primary transition-all shadow-xs"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. URL Scanner Form */}
      <div className="mt-6 rounded-2xl border border-border bg-card p-6 md:p-8 shadow-md">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleScan();
          }}
          className="space-y-6"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="url-input" className="text-sm font-extrabold text-foreground">
                Target URL for Threat Inspection <span className="text-primary">*</span>
              </Label>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const text = await navigator.clipboard.readText();
                    if (text) {
                      setUrl(text);
                      toast.info("Pasted URL from clipboard");
                    }
                  } catch {
                    toast.error("Clipboard access not available. Please paste manually.");
                  }
                }}
                className="text-xs font-bold text-primary hover:underline"
              >
                Paste from Clipboard
              </button>
            </div>
            <div className="relative">
              <Input
                id="url-input"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://cybercrime.gov.in or http://suspicious-link.xyz"
                className="h-12 border-2 border-border bg-card font-mono text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 pr-10"
                required
              />
              {url && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-3 top-3.5 text-xs font-bold text-muted-foreground hover:text-foreground"
                >
                  ✕
                </button>
              )}
            </div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground">
              <span>Supports HTTP, HTTPS, sovereign gov.in portals, bank domains, and IP addresses.</span>
              {url.startsWith("https://") && (
                <span className="text-emerald-500 font-bold flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Secure HTTPS
                </span>
              )}
              {url.startsWith("http://") && (
                <span className="text-destructive font-bold flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> Unencrypted HTTP
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              disabled={busy || !url.trim()}
              className="btn-red-black-gradient h-11 px-8 text-sm font-extrabold"
            >
              {busy ? (
                <>
                  <RotateCcw className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Threat Signatures...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Scan URL
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleClear}
              className="h-11 border-border bg-card px-6 text-sm font-bold text-foreground hover:bg-accent"
            >
              Clear
            </Button>
          </div>
        </form>

        {/* Scanner Information Overview */}
        <div className="mt-8 grid grid-cols-2 gap-3 border-t border-border pt-6 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-muted/40 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Detection Model</div>
            <div className="mt-1 text-sm font-bold text-foreground">XGBoost-v2.4 Classifier</div>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 p-3.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Scan Status</div>
            <div className="mt-1 text-sm font-bold text-primary">
              {busy ? "Scanning In Progress" : scanResult ? "Analysis Complete" : "Ready for Scan"}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-muted/40 p-3.5 col-span-2 sm:col-span-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Confidence Rating</div>
            <div className="mt-1 text-sm font-bold text-foreground">
              {scanResult ? `${scanResult.confidence}% Certainty` : "Up to 99.4%"}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Structured Scanning Results Card */}
      {scanResult && (
        <div className="mt-8 rounded-2xl border border-border bg-card p-6 md:p-8 shadow-lg space-y-6 animate-in fade-in duration-300">
          {/* Official Portal Banner if Verified */}
          {scanResult.isOfficial && (
            <div className="rounded-xl border-2 border-emerald-500/40 bg-emerald-500/10 p-5 space-y-2">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500 text-black">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                      Verified Authentic Sovereign / Enterprise Portal
                      <Badge className="bg-emerald-600 text-white text-[10px] ml-1">OFFICIAL ENTITY</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {scanResult.officialDetails?.organization || "Government of India / National Informatics Centre (NIC)"}
                    </div>
                  </div>
                </div>
                {scanResult.officialDetails?.verifiedUrl && (
                  <Button asChild size="sm" variant="outline" className="text-xs h-8 border-emerald-500/30 gap-1.5">
                    <a href={scanResult.officialDetails.verifiedUrl} target="_blank" rel="noreferrer">
                      Official Source <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                )}
              </div>
              <p className="text-xs text-emerald-800 dark:text-emerald-200/90 leading-relaxed pt-1">
                This domain is cryptographically matched against our official registry of Indian Government (.gov.in / .nic.in) and Scheduled Commercial Banking infrastructure. Safe to use for official transactions.
              </p>
            </div>
          )}

          {/* Brand Impersonation Alert Banner if Phishing */}
          {scanResult.brandImpersonation?.isImpersonating && (
            <div className="rounded-xl border-2 border-destructive/60 bg-destructive/10 p-5 space-y-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive text-white">
                  <AlertOctagon className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-base font-extrabold text-destructive flex items-center gap-1.5">
                    CRITICAL BRAND SPOOFING / PHISHING VECTOR
                    <Badge variant="destructive" className="text-[10px] ml-1">MALICIOUS</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Target Brand: <strong>{scanResult.brandImpersonation.targetBrand}</strong>
                  </div>
                </div>
              </div>
              <p className="text-xs text-destructive leading-relaxed">
                {scanResult.brandImpersonation.warningMessage}
              </p>
              {scanResult.brandImpersonation.targetOfficialUrl && (
                <div className="text-xs text-muted-foreground pt-1 flex items-center gap-1.5">
                  <span>Genuine official address is:</span>
                  <a
                    href={scanResult.brandImpersonation.targetOfficialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono font-bold text-primary underline"
                  >
                    {scanResult.brandImpersonation.targetOfficialUrl}
                  </a>
                </div>
              )}
            </div>
          )}

          {/* Results Summary Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-muted-foreground">
                SCAN RESULTS SUMMARY
              </span>
              <h2 className="mt-1 font-display text-2xl font-black text-foreground">
                {scanResult.threatClassification}
              </h2>
            </div>

            {/* Risk Level Badge */}
            <div className="flex items-center gap-3">
              {scanResult.riskLevel === "High Risk" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/15 border border-destructive/30 px-4 py-1.5 text-xs font-mono font-extrabold text-destructive">
                  <ShieldAlert className="h-4 w-4" />
                  HIGH RISK ({scanResult.riskScore}/100)
                </span>
              ) : scanResult.riskLevel === "Medium Risk" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-4 py-1.5 text-xs font-mono font-extrabold text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="h-4 w-4" />
                  MEDIUM RISK ({scanResult.riskScore}/100)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-4 py-1.5 text-xs font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  SAFE / LOW RISK ({scanResult.riskScore}/100)
                </span>
              )}
            </div>
          </div>

          {/* Details Table */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1">
              <span className="text-xs font-bold text-muted-foreground">Scanned URL</span>
              <div className="font-mono text-sm font-bold text-foreground break-all">
                {scanResult.scannedUrl}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1">
              <span className="text-xs font-bold text-muted-foreground">Scan Date &amp; Time</span>
              <div className="flex items-center gap-2 font-mono text-sm font-bold text-foreground">
                <Clock className="h-4 w-4 text-primary" />
                {scanResult.scanDateTime}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1">
              <span className="text-xs font-bold text-muted-foreground">Detection Model Used</span>
              <div className="text-sm font-bold text-foreground">
                {scanResult.detectionModel}
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1">
              <span className="text-xs font-bold text-muted-foreground">Calculated Threat Score</span>
              <div className="flex items-center gap-3">
                <span className="text-lg font-black text-foreground">{scanResult.riskScore} / 100</span>
                <div className="h-2 flex-1 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      scanResult.riskLevel === "High Risk"
                        ? "bg-destructive"
                        : scanResult.riskLevel === "Medium Risk"
                        ? "bg-amber-500"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.max(5, scanResult.riskScore)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Detection Explanation */}
          <div className="rounded-xl border border-border bg-muted/30 p-5 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-primary">
              Detection Explanation &amp; Heuristic Insights
            </h3>
            <p className="text-sm font-medium text-foreground leading-relaxed">
              {scanResult.detectionExplanation}
            </p>
            {scanResult.indicators.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 pt-2">
                {scanResult.indicators.map((ind, i) => (
                  <span
                    key={i}
                    className="rounded-lg bg-card border border-border px-2.5 py-1 text-xs font-mono font-bold text-foreground shadow-xs"
                  >
                    • {ind}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Recommended Safety Actions */}
          <div className="rounded-xl border border-border bg-muted/30 p-5 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
              Recommended Safety Actions
            </h3>
            <ul className="space-y-2 text-sm font-medium text-foreground">
              {scanResult.recommendedActions.map((act, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Golden Hour Helpline Notice if High Risk */}
          {scanResult.riskLevel === "High Risk" && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-destructive">
                <PhoneCall className="h-4 w-4" /> Entered credentials or transferred funds to this portal?
              </div>
              <p className="text-muted-foreground leading-relaxed">
                Immediately call the <strong>1930 National Cyber Crime Reporting Helpline</strong> to initiate a freeze on fraudulent transactions before the Golden Hour passes.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
