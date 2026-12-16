import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Search,
  BellRing,
  FolderArchive,
  Mic,
  PhoneCall,
  ExternalLink,
  Network,
  SlidersHorizontal,
  Sparkles,
  ArrowRight,
  Lock,
  Building2,
  FileCheck2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SecurityAwarenessShowcase } from "@/components/SecurityAwarenessShowcase";

export const Route = createFileRoute("/shield/")({
  head: () => ({
    meta: [
      { title: "CyberShield Connect — Public-to-Government Cyber Threat & Victim Response" },
      {
        name: "description",
        content:
          "Public safety alerts, before-you-pay scam check, voice-assisted incident reporting, and investigator case correlation.",
      },
      { property: "og:title", content: "CyberShield Connect" },
      {
        property: "og:description",
        content: "India-aligned cyber threat intelligence and victim response platform.",
      },
    ],
  }),
  component: CyberShieldIndex,
});

function CyberShieldIndex() {
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-primary/10 via-background to-accent/10 p-8 sm:p-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-xs font-semibold backdrop-blur">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>National Cybercrime Ecosystem Extension</span>
              <Badge variant="outline" className="text-[10px] ml-1">
                Prototype v2.0
              </Badge>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight">
              CyberShield <span className="text-primary">Connect</span>
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              A public-to-government cyber threat intelligence and victim assistance platform.
              Bridging ordinary citizens, victims, and authorized investigators through verified
              threat signals, early scam-wave detection, and structured legal handover.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" className="gap-2">
                <Link to="/shield/checker">
                  <Search className="h-4 w-4" /> Before-You-Pay Checker
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="gap-2">
                <Link to="/shield/incident-kit">
                  <FolderArchive className="h-4 w-4" /> One-Tap Incident Kit
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="gap-2">
                <Link to="/shield/alerts">
                  <BellRing className="h-4 w-4 text-amber-500" /> Live Threat Waves
                </Link>
              </Button>
            </div>
          </div>

          {/* Quick Helpline Box */}
          <div className="w-full md:w-80 rounded-xl border bg-card p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                National Helpline
              </span>
              <Badge variant="destructive" className="animate-pulse">
                Active 24/7
              </Badge>
            </div>
            <div className="rounded-lg bg-destructive/10 p-4 border border-destructive/20 text-center space-y-1">
              <div className="text-3xl font-black text-destructive tracking-wider">1930</div>
              <div className="text-xs font-medium text-destructive/80">
                National Cyber Crime Reporting Helpline
              </div>
            </div>
            <p className="text-xs text-muted-foreground leading-normal">
              For online financial frauds, immediately dial <strong>1930</strong> or register at{" "}
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noreferrer"
                className="underline font-semibold text-primary inline-flex items-center gap-0.5"
              >
                cybercrime.gov.in <ExternalLink className="h-2.5 w-2.5" />
              </a>{" "}
              to freeze fraudulent transactions within the golden hour.
            </p>
          </div>
        </div>
      </div>

      {/* 4 Citizen & Public User Modules */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge className="bg-primary/20 text-primary border-primary/30">Public Safety</Badge>
          <h2 className="font-display text-2xl font-bold">Citizen & Public User Modules</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="hover:shadow-md transition-shadow border-primary/20 bg-card">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-2">
                <Search className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Before-You-Pay Checker</CardTitle>
              <CardDescription className="text-xs">
                Inspect suspicious UPI IDs, Phone Numbers, QR codes, or URLs before transferring
                money.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="link" className="px-0 text-primary gap-1">
                <Link to="/shield/checker">
                  Check Indicator <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-primary/20 bg-card">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 mb-2">
                <FolderArchive className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">One-Tap Incident Kit</CardTitle>
              <CardDescription className="text-xs">
                Guided evidence package with local SHA-256 hashes, timeline, and Sec 65B police
                handover format.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="link" className="px-0 text-emerald-600 gap-1">
                <Link to="/shield/incident-kit">
                  Generate Dossier <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-primary/20 bg-card">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500 mb-2">
                <BellRing className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Scam-Wave Bulletin</CardTitle>
              <CardDescription className="text-xs">
                Privacy-safe anonymized alerts detecting sudden surges in new scam campaigns across
                regions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="link" className="px-0 text-amber-600 gap-1">
                <Link to="/shield/alerts">
                  View Surge Alerts <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-md transition-shadow border-primary/20 bg-card">
            <CardHeader className="pb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-500 mb-2">
                <Mic className="h-5 w-5" />
              </div>
              <CardTitle className="text-lg">Tamil + English Voice Intake</CardTitle>
              <CardDescription className="text-xs">
                Voice-guided speech intake in Tamil and English, converting spoken reports into
                structured complaints.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="link" className="px-0 text-purple-600 gap-1">
                <Link to="/shield/incident-kit">
                  Speak Incident <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Interactive Security & Awareness Animation */}
      <div className="-mx-4">
        <SecurityAwarenessShowcase />
      </div>

      {/* Law Enforcement & Investigator Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="border-border">
            Authorized Access
          </Badge>
          <h2 className="font-display text-2xl font-bold">
            Investigator & Law Enforcement Modules
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="bg-muted/40">
            <CardHeader className="pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-foreground mb-1">
                <Network className="h-4 w-4" />
              </div>
              <CardTitle className="text-base">Cross-Complaint Link Graph</CardTitle>
              <CardDescription className="text-xs">
                Maps shared UPI IDs, mobile numbers, and URLs linking separate victim reports into
                crime syndicate clusters.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="secondary" size="sm" className="w-full">
                <Link to="/iccrs/link-graph">Open Cluster Graph</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-muted/40">
            <CardHeader className="pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-foreground mb-1">
                <SlidersHorizontal className="h-4 w-4" />
              </div>
              <CardTitle className="text-base">Explainable AI Case Triage</CardTitle>
              <CardDescription className="text-xs">
                0-100 composite priority scoring engine with ongoing financial loss factor
                breakdowns and officer override.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="secondary" size="sm" className="w-full">
                <Link to="/iccrs/risk-score">View Triage Scores</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-muted/40">
            <CardHeader className="pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-background text-foreground mb-1">
                <FileCheck2 className="h-4 w-4" />
              </div>
              <CardTitle className="text-base">Evidence Handover & Chain of Custody</CardTitle>
              <CardDescription className="text-xs">
                Tamper-evident verification of SHA-256 evidence hashes and Section 65B electronic
                certificates.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="secondary" size="sm" className="w-full">
                <Link to="/dashboard">Investigator Records</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Public Disclaimer & Compliment to Government */}
      <div className="rounded-xl border bg-muted/30 p-6 text-xs text-muted-foreground space-y-2">
        <div className="flex items-center gap-2 font-semibold text-foreground text-sm">
          <Building2 className="h-4 w-4 text-primary" /> Indian Cybercrime Ecosystem Co-existence
          Statement
        </div>
        <p>
          <strong>CyberShield Connect</strong> is an auxiliary cyber threat intelligence and victim
          assistance system designed to complement, not replace, official Government of India
          cybercrime portals (such as <strong>cybercrime.gov.in</strong> and the{" "}
          <strong>1930 Financial Fraud Helpline</strong> operated by I4C, Ministry of Home Affairs).
        </p>
        <p>
          Threat risk ratings are generated through algorithmic correlation of reported indicators
          and technical heuristic checks. Reports submitted here serve as structured evidence kits
          to aid citizens in lodging formal FIRs with law enforcement agencies under the Bharatiya
          Nyaya Sanhita (BNS) and the Information Technology Act, 2000.
        </p>
      </div>
    </div>
  );
}
