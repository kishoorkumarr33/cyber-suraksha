import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  BellRing,
  TrendingUp,
  AlertTriangle,
  ShieldCheck,
  Eye,
  Filter,
  Clock,
  Users,
  MapPin,
  Flame,
  ArrowRight,
  ExternalLink,
  Shield,
  Radio,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/shield/alerts")({
  head: () => ({
    meta: [
      { title: "Early Scam-Wave Warning Bulletin — CyberShield Connect" },
      {
        name: "description",
        content:
          "Public safety alerts detecting sudden surges in cybercrime campaigns, fake APKs, and payment scams across India.",
      },
    ],
  }),
  component: ScamWaveAlerts,
});

interface ScamWave {
  id: string;
  title: string;
  category: "UPI_FRAUD" | "IMPERSONATION" | "MALWARE_APK" | "JOB_SCAM" | "PHISHING";
  surgeLevel: "CRITICAL" | "HIGH" | "ELEVATED";
  surgePercentage: string;
  totalCorroborated: number;
  timeframe: string;
  affectedStates: string[];
  modusOperandi: string;
  commonIndicators: string[];
  confidence: "VERY_HIGH" | "HIGH" | "MODERATE";
  publicAdvisory: string[];
  status: "ACTIVE" | "CONTAINED" | "INVESTIGATING";
}

const SAMPLE_WAVES: ScamWave[] = [
  {
    id: "WAVE-2026-081",
    title: "Electricity Bill Disconnection SMS & Malicious APK Surge",
    category: "MALWARE_APK",
    surgeLevel: "CRITICAL",
    surgePercentage: "+420%",
    totalCorroborated: 184,
    timeframe: "Last 48 Hours",
    affectedStates: ["Tamil Nadu", "Maharashtra", "Karnataka", "Telangana", "Delhi-NCR"],
    modusOperandi:
      "Victims receive SMS claiming their electricity will be disconnected tonight at 9:30 PM due to unpaid previous month's bill. Victims are instructed to call a 10-digit mobile number or install a '.apk' utility file (e.g. 'TNEB_Update.apk') which installs remote screen-mirroring trojans (Anydesk/TeamViewer) and intercepts OTPs.",
    commonIndicators: [
      "SMS Sender: VM-DISCOM / VK-POWER",
      "Phone Pattern: +91 98450 ***** / +91 74880 *****",
      "Malicious Package: com.quicksupport.update.apk",
      "UPI Handle: *powerbill.update@okhdfcbank",
    ],
    confidence: "VERY_HIGH",
    publicAdvisory: [
      "State electricity distribution companies NEVER send WhatsApp or personal SMS warnings from 10-digit mobile numbers.",
      "Never install any '.apk' file sent over WhatsApp or SMS.",
      "Pay bills solely through the official state discom portal or authorized BBPS (Bharat BillPay) channels.",
    ],
    status: "ACTIVE",
  },
  {
    id: "WAVE-2026-079",
    title: "Fake Part-Time YouTube Review & Telegram Investment Syndicate",
    category: "JOB_SCAM",
    surgeLevel: "HIGH",
    surgePercentage: "+210%",
    totalCorroborated: 126,
    timeframe: "Last 5 Days",
    affectedStates: ["Pan-India", "Metro Cities"],
    modusOperandi:
      "Victims receive WhatsApp messages offering ₹150–₹500 per like for subscribing to YouTube channels or rating Google Maps locations. After paying small initial rewards (₹1,000) to build trust, victims are invited into Telegram groups and coerced into 'crypto investment' or 'prepaid merchant recharge tasks' demanding lakhs of rupees before freezing funds.",
    commonIndicators: [
      "Telegram Bot: @MerchantTaskBonusBot",
      "Mule Accounts: Multiple cooperative bank savings accounts across Gujarat and Rajasthan",
      "Phishing Domains: *vip-task-earn.xyz / *crypto-yield-mall.top",
    ],
    confidence: "VERY_HIGH",
    publicAdvisory: [
      "Legitimate corporations do not hire random users for like/subscribe rating tasks via WhatsApp.",
      "Any job that requires you to PAY money or 'recharge balance' to withdraw earnings is 100% fraudulent.",
      "Refuse entry to unknown Telegram groups and block the soliciting numbers.",
    ],
    status: "ACTIVE",
  },
  {
    id: "WAVE-2026-076",
    title: "FedEx / Customs Contraband & 'Digital Arrest' Video Call Scam",
    category: "IMPERSONATION",
    surgeLevel: "HIGH",
    surgePercentage: "+180%",
    totalCorroborated: 92,
    timeframe: "Last 7 Days",
    affectedStates: ["Bengaluru", "Chennai", "Mumbai", "Hyderabad", "Kolkata"],
    modusOperandi:
      "Victims receive an IVR call claiming a FedEx parcel containing narcotics/passports in their name has been intercepted in Mumbai/Delhi. The call is transferred to scammers impersonating 'CBI / Cyber Crime Police' wearing forged uniforms on Skype/WhatsApp video calls who place the victim under a fake 'Digital Arrest' and coerce them to transfer all liquid savings to 'RBI Verification Escrow Accounts'.",
    commonIndicators: [
      "Skype IDs: cbi.special.investigation / cybercell.hq.officer",
      "Spoofed Phone: +91 22 2261 *****",
      "Mule UPI Accounts: *rbi.security.fund@icici",
    ],
    confidence: "VERY_HIGH",
    publicAdvisory: [
      "There is NO concept of 'Digital Arrest' in Indian law. Neither Police, CBI, ED, nor Customs ever arrest citizens or record statements via Skype/WhatsApp video calls.",
      "Government bodies never demand fund transfers into 'safe escrow' or 'RBI verification' accounts.",
      "If you receive such a call, hang up immediately and report to 1930.",
    ],
    status: "ACTIVE",
  },
  {
    id: "WAVE-2026-072",
    title: "India Post SpeedPost Address Update Phishing Link",
    category: "PHISHING",
    surgeLevel: "ELEVATED",
    surgePercentage: "+95%",
    totalCorroborated: 67,
    timeframe: "Last 3 Days",
    affectedStates: ["Pan-India"],
    modusOperandi:
      "SMS alerts stating: 'Your IndiaPost parcel cannot be delivered due to incomplete house address. Update address within 24 hours to avoid return: indiapost-service-track.top'. The webpage asks for personal details and a ₹25 re-delivery fee, capturing debit card credentials and triggering large unauthorized OTP transactions.",
    commonIndicators: [
      "Phishing Domains: indiapost-track-redeliver.top / speedpost-update.click",
      "Payment Gateway Spoofing: Cloned Razorpay/PayU payment iframe",
    ],
    confidence: "HIGH",
    publicAdvisory: [
      "Official India Post tracking is strictly hosted on indiapost.gov.in.",
      "India Post never requests redelivery fee payments via unsolicited text links.",
    ],
    status: "ACTIVE",
  },
];

function ScamWaveAlerts() {
  const [filter, setFilter] = useState<string>("ALL");

  const filtered = SAMPLE_WAVES.filter((w) => filter === "ALL" || w.category === filter);

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
            <Radio className="h-3.5 w-3.5 animate-pulse text-amber-500" />
            <span>Real-Time Public Threat Bulletin</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight mt-1">
            Early Scam-Wave Warning System
          </h1>
          <p className="text-sm text-muted-foreground max-w-2xl">
            Correlated threat detection surfacing anomalous spikes in coordinated cybercrime
            syndicates. Victim identities are strictly redacted; indicators are aggregated for
            nationwide community awareness.
          </p>
        </div>

        <Button asChild className="gap-2">
          <Link to="/shield/checker">
            <Shield className="h-4 w-4" /> Check An Indicator
          </Link>
        </Button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border bg-card p-4 space-y-1">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-destructive" /> Active Scam Waves
          </div>
          <div className="text-2xl font-black">{SAMPLE_WAVES.length}</div>
          <div className="text-[10px] text-destructive font-medium">1 Critical Escalation</div>
        </div>
        <div className="rounded-xl border bg-card p-4 space-y-1">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-primary" /> Corroborated Reports
          </div>
          <div className="text-2xl font-black">469</div>
          <div className="text-[10px] text-muted-foreground">Across 18 States</div>
        </div>
        <div className="rounded-xl border bg-card p-4 space-y-1">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            <TrendingUp className="h-3.5 w-3.5 text-amber-500" /> Peak Surge Velocity
          </div>
          <div className="text-2xl font-black">+420%</div>
          <div className="text-[10px] text-amber-600 font-medium">Electricity APK Campaign</div>
        </div>
        <div className="rounded-xl border bg-card p-4 space-y-1">
          <div className="text-xs text-muted-foreground flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-emerald-500" /> Golden Hour Alert
          </div>
          <div className="text-2xl font-black text-emerald-600">1930</div>
          <div className="text-[10px] text-muted-foreground">National Helpline Active</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center justify-between gap-4 border-b pb-3">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Filter Waves:
          </span>
        </div>
        <Tabs value={filter} onValueChange={setFilter}>
          <TabsList className="h-9">
            <TabsTrigger value="ALL" className="text-xs">
              All Campaigns
            </TabsTrigger>
            <TabsTrigger value="MALWARE_APK" className="text-xs">
              APK Malware
            </TabsTrigger>
            <TabsTrigger value="JOB_SCAM" className="text-xs">
              Job / Task Scams
            </TabsTrigger>
            <TabsTrigger value="IMPERSONATION" className="text-xs">
              Digital Arrest / CBI
            </TabsTrigger>
            <TabsTrigger value="PHISHING" className="text-xs">
              Phishing
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Scam Wave Cards */}
      <div className="space-y-6">
        {filtered.map((wave) => (
          <Card
            key={wave.id}
            className="overflow-hidden border-2 hover:border-primary/40 transition-colors shadow-sm"
          >
            <div
              className={`h-1.5 w-full ${
                wave.surgeLevel === "CRITICAL"
                  ? "bg-destructive"
                  : wave.surgeLevel === "HIGH"
                    ? "bg-amber-500"
                    : "bg-blue-500"
              }`}
            />

            <CardHeader className="pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge variant={wave.surgeLevel === "CRITICAL" ? "destructive" : "secondary"}>
                    {wave.surgeLevel} SURGE ({wave.surgePercentage})
                  </Badge>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    {wave.id}
                  </Badge>
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {wave.timeframe}
                  </span>
                  <span className="text-xs font-semibold text-primary flex items-center gap-1">
                    <Users className="h-3 w-3" /> {wave.totalCorroborated} Correlated Reports
                  </span>
                </div>

                <Badge
                  variant="outline"
                  className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 text-xs"
                >
                  Confidence: {wave.confidence.replace("_", " ")}
                </Badge>
              </div>

              <CardTitle className="text-xl mt-2">{wave.title}</CardTitle>
              <CardDescription className="flex items-center gap-1 text-xs">
                <MapPin className="h-3 w-3 text-muted-foreground" /> Hotspots:{" "}
                {wave.affectedStates.join(", ")}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Modus Operandi */}
              <div className="rounded-lg bg-muted/40 p-3 text-xs space-y-1">
                <span className="font-bold text-foreground">
                  Modus Operandi (How the Scam Works):
                </span>
                <p className="text-muted-foreground leading-relaxed">{wave.modusOperandi}</p>
              </div>

              {/* Aggregated Common Indicators */}
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Associated Redacted Threat Indicators:
                </span>
                <div className="grid gap-1.5 sm:grid-cols-2 text-xs font-mono">
                  {wave.commonIndicators.map((ind, i) => (
                    <div
                      key={i}
                      className="rounded border bg-background px-2.5 py-1 text-xs text-foreground/80 flex items-center gap-2"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-destructive shrink-0" />
                      <span className="truncate">{ind}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Public Advisory & Defense Tips */}
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 space-y-2">
                <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" /> Recommended Citizen Defense Measures:
                </span>
                <ul className="space-y-1 text-xs">
                  {wave.publicAdvisory.map((adv, i) => (
                    <li key={i} className="flex items-start gap-2 text-muted-foreground">
                      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      <span>{adv}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t">
                <div className="text-[11px] text-muted-foreground">
                  Encountered this threat? Report your evidence to strengthen cluster intelligence.
                </div>
                <div className="flex gap-2">
                  <Button asChild size="sm" variant="outline" className="text-xs h-8">
                    <Link to="/shield/checker">Verify Indicator</Link>
                  </Button>
                  <Button asChild size="sm" className="text-xs h-8">
                    <Link to="/shield/incident-kit">File Incident Dossier</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
