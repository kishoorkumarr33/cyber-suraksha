import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useRef, useId } from "react";
import {
  FolderArchive,
  Mic,
  MicOff,
  Upload,
  Hash,
  Calendar,
  FileText,
  Printer,
  CheckCircle2,
  AlertCircle,
  Building2,
  ExternalLink,
  Sparkles,
  Languages,
  Download,
  ShieldCheck,
  Clock,
  CreditCard,
  User,
  ArrowRight,
  ArrowLeft,
  Mail,
  MapPin,
  ShieldAlert,
  Copy,
  Check,
  RotateCcw,
  FileCheck2,
  AlertTriangle,
  Scale,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { sha256Hex } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/shield/incident-kit")({
  head: () => ({
    meta: [
      { title: "One-Tap Cyber Incident Kit & Handover Dossier — CyberShield Connect" },
      {
        name: "description",
        content:
          "Generate a court-admissible evidence package with SHA-256 hashes, Indian Evidence Act Sec 65B certificate, and Tamil/English voice intake.",
      },
    ],
  }),
  component: IncidentKit,
});

interface EvidenceFile {
  name: string;
  size: number;
  type: string;
  hash: string;
  timestamp: string;
}

const CATEGORIES_LIST = [
  "UPI Fraud / Unauthorized Transfer",
  "Electricity / Utility Bill APK Scam",
  "Part-Time Job / Telegram Task Investment Scam",
  "Bank Phishing / KYC Expiry Spoofing",
  "Sextortion / Video Call Extortion",
  "Fake Instant Loan App Harassment",
  "Social Media Identity Theft / Impersonation",
  "Crypto & Forex Trading Fraud",
  "Lottery / Customs Gift Courier Scam",
  "SIM Swap & AePS Biometric Fraud",
  "Credit / Debit Card Online Skimming",
  "Other Cybercrime / Digital Threat",
];

function IncidentKit() {
  const [step, setStep] = useState<number>(1);
  const [docketNumber] = useState<string>(() => `CYB-DOSS-2026-${Math.floor(100000 + Math.random() * 900000)}`);

  // Form State: Complainant / Victim Details
  const [victimName, setVictimName] = useState("");
  const [victimPhone, setVictimPhone] = useState("");
  const [victimEmail, setVictimEmail] = useState("");
  const [victimLocation, setVictimLocation] = useState("Chennai, Tamil Nadu");
  const [victimIdRef, setVictimIdRef] = useState("");

  // Form State: Incident & Financial Details
  const [incidentCategory, setIncidentCategory] = useState("UPI Fraud / Unauthorized Transfer");
  const [incidentDate, setIncidentDate] = useState(() => new Date().toISOString().slice(0, 16));
  const [financialLoss, setFinancialLoss] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [suspectIndicator, setSuspectIndicator] = useState("");
  const [incidentStory, setIncidentStory] = useState("");

  // Voice & Speech Recognition State
  const [isRecording, setIsRecording] = useState(false);
  const [speechLang, setSpeechLang] = useState<"ta-IN" | "en-IN">("ta-IN");
  const [voiceNotice, setVoiceNotice] = useState<string>("");
  const recognitionRef = useRef<any>(null);

  // Evidence files & hashes
  const [evidenceList, setEvidenceList] = useState<EvidenceFile[]>([]);
  const [hashingBusy, setHashingBusy] = useState(false);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  // Speech Recognition Handler
  const toggleRecording = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceNotice(
        "Speech recognition is not supported in this browser. You can type directly into the box.",
      );
      toast.info("Speech recognition not supported in this browser. Please type directly.");
      return;
    }

    if (isRecording) {
      if (recognitionRef.current) recognitionRef.current.stop();
      setIsRecording(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = speechLang;
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsRecording(true);
        setVoiceNotice(
          speechLang === "ta-IN"
            ? "குரல் பதிவு தொடங்கப்பட்டது... உங்கள் புகாரை தமிழில் விவரிக்கவும்."
            : "Voice recording active... Describe the cyber incident clearly.",
        );
      };

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setIncidentStory((prev) => (prev ? prev + " " + transcript : transcript));
      };

      recognition.onerror = (e: any) => {
        setVoiceNotice(`Speech recognition notice: ${e.error || "Permission required"}`);
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setVoiceNotice("Could not access microphone. Please type your incident details below.");
      setIsRecording(false);
    }
  };

  // Evidence File Upload & Local SHA-256 Hashing
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setHashingBusy(true);
    const newItems: EvidenceFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file) continue;
      const buffer = await file.arrayBuffer();
      const hash = await sha256Hex(buffer);
      newItems.push({
        name: file.name,
        size: file.size,
        type: file.type || "unknown/binary",
        hash,
        timestamp: new Date().toISOString(),
      });
    }

    setEvidenceList((prev) => [...prev, ...newItems]);
    setHashingBusy(false);
    toast.success(`${files.length} file(s) hashed cryptographically with SHA-256.`);
  };

  // Sample Presets for Fast Demo
  const loadSample = (lang: "ta" | "en") => {
    setVictimName("Karthik Ramanathan");
    setVictimPhone("+91 94441 23456");
    setVictimEmail("karthik.ramanathan@example.com");
    setVictimLocation("Chennai, Tamil Nadu");
    setVictimIdRef("Aadhaar ending in 8192");
    setFinancialLoss("45000");
    setTransactionRef("UPI/UTR: 429381048291 (HDFC to OKAXIS)");
    setSuspectIndicator("electricity.disconnection.update@okaxis / +91 98450 12345");

    if (lang === "ta") {
      setIncidentCategory("Electricity / Utility Bill APK Scam");
      setIncidentStory(
        "நேற்று மாலை எனது தொலைபேசிக்கு மின்சார வாரியத்தில் இருந்து வந்தது போல் ஒரு குறுஞ்செய்தி (SMS) வந்தது. அதில் கடந்த மாத மின் கட்டணம் செலுத்தப்படாததால் இன்றிரவு 9:30 மணிக்கு மின் இணைப்பு துண்டிக்கப்படும் என எச்சரிக்கப்பட்டது. அதில் கொடுக்கப்பட்டிருந்த கைபேசி எண்ணை தொடர்புகொண்டபோது, அவர்கள் 'TNEB Bill Update' என்ற APK செயலியை நிறுவச் சொன்னார்கள். செயலியை நிறுவிய 10 நிமிடங்களில் எனது வங்கிக் கணக்கில் இருந்து ₹45,000 அனுமதியின்றி எடுக்கப்பட்டது.",
      );
    } else {
      setIncidentCategory("Part-Time Job / Telegram Task Investment Scam");
      setIncidentStory(
        "Received WhatsApp message offering freelance YouTube channel review jobs paying ₹200 per video. After completing 3 trial tasks, they paid ₹600. Then added me to a Telegram VIP group and requested ₹45,000 for a 'crypto liquidity trading package' promising 30% instant profit. Upon sending the money via UPI to okaxis handle, the admins deleted the group and blocked my number.",
      );
    }
    toast.success(`Loaded ${lang === "ta" ? "Tamil" : "English"} incident preset.`);
  };

  const handleResetForm = () => {
    if (confirm("Reset all user and incident details?")) {
      setVictimName("");
      setVictimPhone("");
      setVictimEmail("");
      setVictimLocation("");
      setVictimIdRef("");
      setFinancialLoss("");
      setTransactionRef("");
      setSuspectIndicator("");
      setIncidentStory("");
      setEvidenceList([]);
      toast.info("Form cleared.");
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    toast.success(`Copied ${label} to clipboard.`);
    setTimeout(() => setCopiedHash(null), 2500);
  };

  const printDossier = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      {/* ----------------------------------------------------------------- */}
      {/* TOP HEADER & ACTION PRESETS (Hidden on Print) */}
      {/* ----------------------------------------------------------------- */}
      <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-300">
            <FolderArchive className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>INDIAN CYBER CRIME CELL STANDARDIZED EVIDENCE FORMAT</span>
          </div>
          <h1 className="font-display text-3xl font-black tracking-tight text-foreground sm:text-4xl mt-2">
            One-Tap Cyber Incident Kit &amp; Legal Handover
          </h1>
          <p className="mt-1 text-sm font-medium text-muted-foreground max-w-2xl">
            Complete the complainant &amp; incident details below to produce a tamper-evident,
            court-admissible dossier with client-side SHA-256 hashes and Section 65B Indian Evidence Act certification.
          </p>
        </div>

        {/* Quick Demo Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadSample("en")}
            className="h-9 border-slate-300 dark:border-slate-700 bg-card text-xs font-bold text-foreground hover:bg-accent"
          >
            Load English Demo
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => loadSample("ta")}
            className="h-9 border-slate-300 dark:border-slate-700 bg-card text-xs font-bold text-foreground hover:bg-accent"
          >
            தமிழில் மாதிரி (Tamil Demo)
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleResetForm}
            className="h-9 text-xs font-bold text-muted-foreground hover:text-destructive"
            title="Clear Form"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* HIGH-VISIBILITY 3-STEP PROGRESS STEPPER (Hidden on Print) */}
      {/* ----------------------------------------------------------------- */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 print:hidden">
        <button
          type="button"
          onClick={() => setStep(1)}
          className={`flex items-center gap-3 rounded-xl p-3.5 text-left transition-all border-2 ${
            step === 1
              ? "border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary/20"
              : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent"
          }`}
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-black shrink-0 ${
              step === 1 ? "bg-white text-primary" : "bg-muted text-foreground"
            }`}
          >
            1
          </span>
          <div>
            <div className="text-xs font-black tracking-wide uppercase">Step 1</div>
            <div className="text-sm font-extrabold truncate">User Details &amp; Incident</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStep(2)}
          className={`flex items-center gap-3 rounded-xl p-3.5 text-left transition-all border-2 ${
            step === 2
              ? "border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary/20"
              : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent"
          }`}
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-black shrink-0 ${
              step === 2 ? "bg-white text-primary" : "bg-muted text-foreground"
            }`}
          >
            2
          </span>
          <div>
            <div className="text-xs font-black tracking-wide uppercase">Step 2</div>
            <div className="text-sm font-extrabold truncate">Evidence Hashing (SHA-256)</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStep(3)}
          className={`flex items-center gap-3 rounded-xl p-3.5 text-left transition-all border-2 ${
            step === 3
              ? "border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary/20"
              : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent"
          }`}
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-black shrink-0 ${
              step === 3 ? "bg-white text-primary" : "bg-muted text-foreground"
            }`}
          >
            3
          </span>
          <div>
            <div className="text-xs font-black tracking-wide uppercase">Step 3</div>
            <div className="text-sm font-extrabold truncate">Handover Dossier &amp; Print</div>
          </div>
        </button>
      </div>

      {/* ----------------------------------------------------------------- */}
      {/* STEP 1: USER DETAILS & INCIDENT INTAKE FORM (High Contrast & Ordered Textures) */}
      {/* ----------------------------------------------------------------- */}
      {step === 1 && (
        <div className="space-y-6 print:hidden">
          {/* 1. Complainant / Victim Identification Section */}
          <div className="form-section-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <User className="h-4 w-4" />
                </div>
                <h2 className="font-display text-lg font-black text-foreground">
                  1. Complainant / Victim Identification
                </h2>
              </div>
              <Badge variant="outline" className="text-xs font-bold border-primary/30 text-primary">
                Official Complainant Info
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="form-label-high-vis">
                  <span>Full Legal Name</span>
                  <span className="text-destructive font-black">*</span>
                </label>
                <div className="relative">
                  <Input
                    placeholder="e.g. Karthik Ramanathan"
                    value={victimName}
                    onChange={(e) => setVictimName(e.target.value)}
                    className="form-input-high-vis w-full pl-9"
                    required
                  />
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Official name as stated in government-issued photo identity proof.
                </p>
              </div>

              {/* Mobile Phone */}
              <div className="space-y-1.5">
                <label className="form-label-high-vis">
                  <span>Contact Mobile Number</span>
                  <span className="text-destructive font-black">*</span>
                </label>
                <div className="relative">
                  <Input
                    placeholder="+91 94441 23456"
                    value={victimPhone}
                    onChange={(e) => setVictimPhone(e.target.value)}
                    className="form-input-high-vis w-full pl-9"
                    required
                  />
                  <span className="absolute left-3 top-2.5 font-mono text-xs font-bold text-muted-foreground">
                    📱
                  </span>
                </div>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Active phone number linked to the defrauded bank / UPI account.
                </p>
              </div>

              {/* Email Address */}
              <div className="space-y-1.5">
                <label className="form-label-high-vis">
                  <span>Email Address</span>
                </label>
                <div className="relative">
                  <Input
                    type="email"
                    placeholder="complainant@example.com"
                    value={victimEmail}
                    onChange={(e) => setVictimEmail(e.target.value)}
                    className="form-input-high-vis w-full pl-9"
                  />
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  For formal police correspondence and cyber portal case updates.
                </p>
              </div>

              {/* State / Jurisdiction */}
              <div className="space-y-1.5">
                <label className="form-label-high-vis">
                  <span>State / Police Jurisdiction</span>
                </label>
                <div className="relative">
                  <Input
                    placeholder="e.g. Chennai, Tamil Nadu"
                    value={victimLocation}
                    onChange={(e) => setVictimLocation(e.target.value)}
                    className="form-input-high-vis w-full pl-9"
                  />
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Determines the designated territorial Cyber Crime Police Station.
                </p>
              </div>

              {/* Identity Proof Ref */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="form-label-high-vis">
                  <span>Government ID Reference (Aadhaar / PAN / Voter ID - Optional)</span>
                </label>
                <div className="relative">
                  <Input
                    placeholder="e.g. Aadhaar ending in 8192 or PAN: ABCDE1234F"
                    value={victimIdRef}
                    onChange={(e) => setVictimIdRef(e.target.value)}
                    className="form-input-high-vis w-full pl-9 font-mono"
                  />
                  <ShieldCheck className="absolute left-3 top-3 h-4 w-4 text-emerald-600" />
                </div>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Provides verified complainant standing under Section 65B Indian Evidence Act.
                </p>
              </div>
            </div>
          </div>

          {/* 2. Incident Classification & Timeline Section */}
          <div className="form-section-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Calendar className="h-4 w-4" />
                </div>
                <h2 className="font-display text-lg font-black text-foreground">
                  2. Incident Classification &amp; Chronology
                </h2>
              </div>
              <Badge variant="outline" className="text-xs font-bold border-amber-500/30 text-amber-700 dark:text-amber-400">
                Statutory Routing
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Category Dropdown */}
              <div className="space-y-1.5">
                <label className="form-label-high-vis">
                  <span>Incident Category</span>
                  <span className="text-destructive font-black">*</span>
                </label>
                <select
                  value={incidentCategory}
                  onChange={(e) => setIncidentCategory(e.target.value)}
                  className="form-input-high-vis w-full font-bold cursor-pointer"
                >
                  {CATEGORIES_LIST.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Legal classification under the Information Technology Act &amp; BNS.
                </p>
              </div>

              {/* Date & Time */}
              <div className="space-y-1.5">
                <label className="form-label-high-vis">
                  <span>Incident Date &amp; Time</span>
                  <span className="text-destructive font-black">*</span>
                </label>
                <div className="relative">
                  <Input
                    type="datetime-local"
                    value={incidentDate}
                    onChange={(e) => setIncidentDate(e.target.value)}
                    className="form-input-high-vis w-full pl-9 font-medium"
                    required
                  />
                  <Clock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Exact timestamp when the fraudulent transaction or scam contact occurred.
                </p>
              </div>
            </div>

            {/* Golden Hour Urgency Protocol Banner */}
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 flex items-start gap-3">
              <ShieldAlert className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed space-y-1">
                <span className="font-black text-destructive uppercase tracking-wide">
                  Golden Hour Bank Freeze Protocol (1930 Helpline):
                </span>
                <p className="text-foreground/90 font-medium">
                  If the fraudulent transaction occurred within the last <strong>2 to 24 hours</strong>,
                  dial <strong>1930</strong> immediately with your transaction UTR number to trigger the NPCI
                  inter-bank automated fund freeze before the suspect can withdraw cash.
                </p>
              </div>
            </div>
          </div>

          {/* 3. Financial Loss & Suspect Digital Footprints */}
          <div className="form-section-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <CreditCard className="h-4 w-4" />
                </div>
                <h2 className="font-display text-lg font-black text-foreground">
                  3. Financial Audit &amp; Suspect Footprints
                </h2>
              </div>
              <Badge variant="outline" className="text-xs font-bold border-destructive/30 text-destructive">
                Disputed Transaction Data
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {/* Financial Loss */}
              <div className="space-y-1.5">
                <label className="form-label-high-vis">
                  <span>Total Financial Loss (INR ₹)</span>
                  <span className="text-destructive font-black">*</span>
                </label>
                <div className="relative">
                  <Input
                    placeholder="e.g. 45000 (Enter 0 if non-financial)"
                    value={financialLoss}
                    onChange={(e) => setFinancialLoss(e.target.value)}
                    className="form-input-high-vis w-full pl-9 font-bold font-mono text-destructive text-base"
                  />
                  <span className="absolute left-3 top-2.5 font-bold text-destructive">₹</span>
                </div>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Total cumulative unauthorized debit across all bank accounts / credit cards.
                </p>
              </div>

              {/* Transaction Ref / UTR */}
              <div className="space-y-1.5">
                <label className="form-label-high-vis">
                  <span>Transaction ID / Bank UTR Reference</span>
                </label>
                <div className="relative">
                  <Input
                    placeholder="e.g. UPI/429381048291 or IMPS/NEFT UTR"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    className="form-input-high-vis w-full pl-9 font-mono"
                  />
                  <Hash className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Found on your bank SMS alert or transaction statement. Critical for 1930 freezing.
                </p>
              </div>

              {/* Suspect Indicators */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="form-label-high-vis">
                  <span>Suspect Footprint (UPI VPA / Mobile / Telegram Handle / Fraud URL / APK Name)</span>
                </label>
                <div className="relative">
                  <Input
                    placeholder="e.g. electricity.disconnection.update@okaxis / +91 98450 12345 / @cyber_scam_vip"
                    value={suspectIndicator}
                    onChange={(e) => setSuspectIndicator(e.target.value)}
                    className="form-input-high-vis w-full pl-9 font-mono"
                  />
                  <AlertCircle className="absolute left-3 top-3 h-4 w-4 text-destructive" />
                </div>
                <p className="text-[11px] font-semibold text-muted-foreground">
                  Any digital identifier used by the perpetrator (phone, virtual payment address, domain, or app).
                </p>
              </div>
            </div>
          </div>

          {/* 4. Incident Narrative & Multilingual Voice Intake */}
          <div className="form-section-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-black text-foreground">
                    4. Statement of Facts &amp; Voice Intake
                  </h2>
                  <span className="text-xs font-semibold text-muted-foreground">
                    Bilingual Voice Recording (Tamil / English) &amp; Chronology
                  </span>
                </div>
              </div>

              {/* Speech Controls */}
              <div className="flex items-center gap-2">
                <select
                  value={speechLang}
                  onChange={(e) => setSpeechLang(e.target.value as any)}
                  className="h-8 rounded-lg border border-border bg-card px-2 text-xs font-bold text-foreground"
                >
                  <option value="ta-IN">தமிழ் (Tamil)</option>
                  <option value="en-IN">English (India)</option>
                </select>

                <Button
                  type="button"
                  size="sm"
                  variant={isRecording ? "destructive" : "outline"}
                  onClick={toggleRecording}
                  className="h-8 gap-1.5 text-xs font-extrabold border-slate-300 dark:border-slate-700"
                >
                  {isRecording ? (
                    <MicOff className="h-3.5 w-3.5 animate-pulse" />
                  ) : (
                    <Mic className="h-3.5 w-3.5 text-primary" />
                  )}
                  {isRecording ? "Stop Recording" : "Speak Incident"}
                </Button>
              </div>
            </div>

            {voiceNotice && (
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-foreground flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary shrink-0" />
                <span className="font-medium">{voiceNotice}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="form-label-high-vis">
                <span>Detailed Chronological Narrative</span>
                <span className="text-destructive font-black">*</span>
              </label>
              <Textarea
                rows={7}
                placeholder="Describe how the cyber incident unfolded: What communication was received, instructions given by the fraudster, malicious apps installed, OTPs requested, or payment requests made..."
                value={incidentStory}
                onChange={(e) => setIncidentStory(e.target.value)}
                className="w-full rounded-lg border-2 border-border bg-card p-4 font-sans text-sm font-medium leading-relaxed text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                required
              />
              <div className="flex justify-between items-center text-[11px] font-semibold text-muted-foreground pt-1">
                <span>Admissible as victim deposition under Section 161 CrPC / Section 175 Bharatiya Nagarik Suraksha Sanhita.</span>
                <span className="font-mono">{incidentStory.length} characters</span>
              </div>
            </div>

            {/* Step 1 Completion Action */}
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs font-bold text-muted-foreground">
                All details entered are processed client-side with zero remote data leakage.
              </span>
              <Button
                onClick={() => setStep(2)}
                className="btn-red-black-gradient h-11 px-6 font-black gap-2"
              >
                Continue to Evidence Hashing <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* STEP 2: EVIDENCE HASHING (SHA-256) */}
      {/* ----------------------------------------------------------------- */}
      {step === 2 && (
        <div className="form-section-card p-6 sm:p-8 space-y-6 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-primary">
                <Hash className="h-4 w-4 text-primary" />
                <span>CRYPTOGRAPHIC CHAIN OF CUSTODY (SHA-256)</span>
              </div>
              <h2 className="font-display text-2xl font-black text-foreground mt-1">
                Step 2: Client-Side SHA-256 Evidence Hashing
              </h2>
              <p className="text-xs font-medium text-muted-foreground mt-0.5">
                Upload bank transaction slips, screenshots of phishing chats, or APK packages. Hashes are computed
                locally in browser memory before any upload, guaranteeing that electronic evidence cannot be tampered with.
              </p>
            </div>
            <Badge variant="outline" className="border-emerald-500/40 text-emerald-700 dark:text-emerald-400 font-mono text-xs font-bold">
              IEA Section 65B Format
            </Badge>
          </div>

          {/* Upload Dropzone */}
          <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-8 text-center space-y-4 hover:border-primary transition-colors">
            <Upload className="mx-auto h-10 w-10 text-primary" />
            <div className="space-y-1">
              <p className="text-base font-extrabold text-foreground">Select Evidence Files to Compute SHA-256</p>
              <p className="text-xs font-medium text-muted-foreground">
                Screenshots (PNG/JPG), Bank PDFs, Audio Calls, or Malware APKs
              </p>
            </div>
            <input
              type="file"
              multiple
              onChange={handleFileUpload}
              disabled={hashingBusy}
              className="mx-auto block text-xs file:mr-4 file:py-2.5 file:px-5 file:rounded-lg file:border-0 file:text-xs file:font-black file:bg-primary file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
            />
            {hashingBusy && (
              <p className="text-xs text-primary animate-pulse font-bold">
                Computing cryptographic SHA-256 check-values in Web Crypto memory...
              </p>
            )}
          </div>

          {/* Hashed Evidence Artifacts Register */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                Attached Digital Evidence Artifacts ({evidenceList.length})
              </span>
              <span className="text-xs font-semibold text-muted-foreground">
                Immutable SHA-256 Checksum Register
              </span>
            </div>

            {evidenceList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center text-xs font-semibold text-muted-foreground space-y-2">
                <FileCheck2 className="mx-auto h-6 w-6 text-muted-foreground" />
                <p>No digital evidence files attached yet.</p>
                <p className="text-[11px] text-muted-foreground">
                  You can attach evidence now or continue directly to preview and print the official handover dossier.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {evidenceList.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-border bg-card p-4 text-xs space-y-2 shadow-xs transition-colors"
                  >
                    <div className="flex items-center justify-between font-bold text-foreground">
                      <div className="flex items-center gap-2 truncate max-w-md">
                        <FileText className="h-4 w-4 text-primary shrink-0" />
                        <span className="truncate">{item.name}</span>
                      </div>
                      <span className="text-muted-foreground font-mono">
                        {(item.size / 1024).toFixed(1)} KB
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 rounded-lg bg-muted/50 p-2 font-mono text-[11px] text-primary break-all border border-border">
                      <div className="flex items-center gap-1.5 truncate">
                        <Hash className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                        <span className="truncate">{item.hash}</span>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(item.hash, "SHA-256 hash")}
                        className="h-6 px-2 text-[10px] font-bold shrink-0 hover:bg-card"
                      >
                        {copiedHash === item.hash ? (
                          <Check className="h-3 w-3 text-emerald-600" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                      </Button>
                    </div>

                    <div className="flex justify-between text-[10px] font-medium text-muted-foreground">
                      <span>MIME: {item.type}</span>
                      <span>Timestamp: {new Date(item.timestamp).toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center justify-between border-t border-border pt-4">
            <Button
              variant="outline"
              onClick={() => setStep(1)}
              className="gap-2 text-xs font-bold border-border"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Details
            </Button>
            <Button
              onClick={() => setStep(3)}
              className="btn-red-black-gradient h-11 px-6 font-black gap-2"
            >
              Generate Court Dossier <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------------- */}
      {/* STEP 3: OFFICIAL HANDOVER DOSSIER ("Show the details clear visible and print alignment to change with proper") */}
      {/* ----------------------------------------------------------------- */}
      {step === 3 && (
        <div className="space-y-6">
          {/* Action Toolbar (Screen Only - Hidden in Print) */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm print:hidden">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <h2 className="text-base font-black text-foreground">
                  Official Electronic Evidence Dossier Generated
                </h2>
              </div>
              <p className="text-xs font-semibold text-muted-foreground">
                Docket Reference: <span className="font-mono font-bold text-primary">{docketNumber}</span> &bull; Ready for Police Handover or PDF Export.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep(2)}
                className="h-9 text-xs font-bold border-border"
              >
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Edit Evidence
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setStep(1)}
                className="h-9 text-xs font-bold border-border"
              >
                Edit Form
              </Button>
              <Button
                size="sm"
                onClick={printDossier}
                className="btn-red-black-gradient h-9 px-4 text-xs font-black gap-2 shadow-md"
              >
                <Printer className="h-4 w-4" /> Print / Save as PDF
              </Button>
            </div>
          </div>

          {/* ============================================================= */}
          {/* PRINTABLE LEGAL DOCUMENT DOSSIER (Full Visibility & Pristine Print Alignment) */}
          {/* ============================================================= */}
          <div className="printable-court-dossier rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-card p-6 sm:p-10 shadow-lg space-y-7 print:border-none print:shadow-none print:p-0 print:m-0 print:space-y-5">
            {/* 1. Official Dossier Header */}
            <div className="border-b-2 border-black dark:border-white pb-5 text-center space-y-2">
              <div className="inline-flex items-center justify-center gap-2 rounded border border-black/20 dark:border-white/20 bg-muted/40 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-foreground">
                <Building2 className="h-3 w-3" />
                <span>Republic of India &bull; National Cyber Crime Reporting Ecosystem</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black font-display uppercase tracking-tight text-foreground">
                Cyber Crime Electronic Evidence Handover Dossier
              </h2>
              <p className="text-xs font-bold text-muted-foreground">
                Statutory Certificate Under Section 65B of Indian Evidence Act, 1872 &amp; Section 63 of Bharatiya Sakshya Adhiniyam, 2023
              </p>
            </div>

            {/* 2. Metadata Docket Bar */}
            <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-4 text-xs grid grid-cols-2 sm:grid-cols-4 gap-3 print:bg-white print:border-black print:p-2.5">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">
                  Dossier Docket ID
                </span>
                <span className="font-mono text-xs font-black text-primary print:text-black">
                  {docketNumber}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">
                  Date of Handover
                </span>
                <span className="font-bold text-foreground">
                  {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">
                  Evidence Status
                </span>
                <span className="font-bold text-emerald-700 dark:text-emerald-400 print:text-black">
                  SHA-256 Immutable
                </span>
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">
                  Urgency Rating
                </span>
                <span className="font-bold text-destructive print:text-black">
                  {financialLoss && Number(financialLoss) > 0 ? "High Priority / Financial Loss" : "Standard Inquiry"}
                </span>
              </div>
            </div>

            {/* 3. Section A: Complainant / Victim Identification (Clear Aligned Key-Values) */}
            <div className="print-section space-y-2">
              <div className="flex items-center justify-between border-b border-border pb-1">
                <h3 className="text-xs font-black uppercase tracking-wider text-primary print:text-black flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" /> Part I: Complainant / Victim Identification
                </h3>
                <span className="text-[10px] font-semibold text-muted-foreground">Complainant Standing Declared</span>
              </div>

              <div className="rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-card">
                  <div className="p-3">
                    <span className="text-[10px] font-black uppercase text-muted-foreground block">
                      Full Legal Complainant Name
                    </span>
                    <div className="text-sm font-black text-foreground mt-0.5">
                      {victimName || "Not Provided"}
                    </div>
                  </div>
                  <div className="p-3">
                    <span className="text-[10px] font-black uppercase text-muted-foreground block">
                      Contact Mobile Number
                    </span>
                    <div className="text-sm font-black font-mono text-foreground mt-0.5">
                      {victimPhone || "Not Provided"}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-card">
                  <div className="p-3">
                    <span className="text-[10px] font-black uppercase text-muted-foreground block">
                      Email Address
                    </span>
                    <div className="font-bold text-foreground mt-0.5">
                      {victimEmail || "Not Provided"}
                    </div>
                  </div>
                  <div className="p-3">
                    <span className="text-[10px] font-black uppercase text-muted-foreground block">
                      State / Police Jurisdiction
                    </span>
                    <div className="font-bold text-foreground mt-0.5">
                      {victimLocation || "Not Provided"}
                    </div>
                  </div>
                  <div className="p-3">
                    <span className="text-[10px] font-black uppercase text-muted-foreground block">
                      Government ID Reference
                    </span>
                    <div className="font-bold font-mono text-foreground mt-0.5">
                      {victimIdRef || "Declared on Personal Affirmation"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Section B: Incident Categorization & Audit Footprints */}
            <div className="print-section space-y-2">
              <div className="flex items-center justify-between border-b border-border pb-1">
                <h3 className="text-xs font-black uppercase tracking-wider text-primary print:text-black flex items-center gap-1.5">
                  <Scale className="h-3.5 w-3.5" /> Part II: Incident Classification &amp; Audit Trail
                </h3>
                <span className="text-[10px] font-semibold text-muted-foreground">NPCI &amp; Statutory Footprints</span>
              </div>

              <div className="rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-card">
                  <div className="p-3">
                    <span className="text-[10px] font-black uppercase text-muted-foreground block">
                      Incident Classification
                    </span>
                    <div className="font-black text-foreground mt-0.5">
                      {incidentCategory}
                    </div>
                  </div>
                  <div className="p-3">
                    <span className="text-[10px] font-black uppercase text-muted-foreground block">
                      Date &amp; Time of Incident
                    </span>
                    <div className="font-bold text-foreground mt-0.5">
                      {new Date(incidentDate).toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="p-3 bg-red-50/40 dark:bg-red-950/20 print:bg-white">
                    <span className="text-[10px] font-black uppercase text-destructive block">
                      Total Disputed Financial Loss
                    </span>
                    <div className="text-base font-black text-destructive print:text-black mt-0.5 font-mono">
                      ₹ {financialLoss || "0"} INR
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-card">
                  <div className="p-3">
                    <span className="text-[10px] font-black uppercase text-muted-foreground block">
                      Transaction ID / Bank UTR Reference
                    </span>
                    <div className="font-mono text-xs font-black text-foreground mt-0.5 break-all">
                      {transactionRef || "N/A (Non-Transactional Fraud)"}
                    </div>
                  </div>
                  <div className="p-3">
                    <span className="text-[10px] font-black uppercase text-destructive block">
                      Perpetrator / Suspect Identifiers (UPI / Phone / Link)
                    </span>
                    <div className="font-mono text-xs font-black text-destructive print:text-black mt-0.5 break-all">
                      {suspectIndicator || "Under Investigation"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Section C: Chronological Statement of Facts */}
            <div className="print-section space-y-2">
              <h3 className="text-xs font-black uppercase tracking-wider text-primary print:text-black border-b border-border pb-1 flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5" /> Part III: Chronological Modus Operandi &amp; Statement of Facts
              </h3>
              <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 p-4 text-xs leading-relaxed whitespace-pre-wrap font-sans text-foreground print:bg-white print:border-black print:text-black print:p-3">
                {incidentStory || "No descriptive narrative provided."}
              </div>
            </div>

            {/* 6. Section D: Cryptographic Evidence Log (SHA-256 Hashes) */}
            <div className="print-section space-y-2">
              <div className="flex items-center justify-between border-b border-border pb-1">
                <h3 className="text-xs font-black uppercase tracking-wider text-primary print:text-black flex items-center gap-1.5">
                  <Hash className="h-3.5 w-3.5" /> Part IV: Digital Evidence Integrity Register (SHA-256 Hashes)
                </h3>
                <span className="text-[10px] font-semibold text-muted-foreground">
                  Attached Files: {evidenceList.length}
                </span>
              </div>

              {evidenceList.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs font-semibold text-muted-foreground">
                  No external digital files attached. Primary complaint narrative attested.
                </div>
              ) : (
                <div className="rounded-xl border border-slate-300 dark:border-slate-700 overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-100 dark:bg-slate-800/80 font-black uppercase text-[10px] text-foreground border-b border-slate-300 dark:border-slate-700 print:bg-slate-100">
                      <tr>
                        <th className="p-2.5 w-12 text-center">Item</th>
                        <th className="p-2.5">File Name</th>
                        <th className="p-2.5 w-24">Size</th>
                        <th className="p-2.5 w-32">Format</th>
                        <th className="p-2.5">SHA-256 Cryptographic Checksum</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {evidenceList.map((e, idx) => (
                        <tr key={idx} className="hover:bg-muted/40 transition-colors">
                          <td className="p-2.5 font-bold text-center text-muted-foreground">
                            {idx + 1}
                          </td>
                          <td className="p-2.5 font-bold text-foreground">
                            {e.name}
                          </td>
                          <td className="p-2.5 font-mono text-muted-foreground">
                            {(e.size / 1024).toFixed(1)} KB
                          </td>
                          <td className="p-2.5 font-mono text-muted-foreground text-[10px]">
                            {e.type}
                          </td>
                          <td className="p-2.5 hash-cell font-mono text-[10px] font-bold text-primary print:text-black break-all">
                            {e.hash}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* 7. Section E: Statutory Attestation under Section 65B IEA / Section 63 BSA */}
            <div className="print-signature-block rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-4 text-[11px] leading-relaxed text-muted-foreground print:bg-white print:border-black print:text-black space-y-3">
              <div className="font-black text-foreground uppercase tracking-wider text-[11px] border-b pb-1.5 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Statutory Certificate of Electronic Records (Section 65B IEA / Section 63 BSA 2023)</span>
              </div>
              <p>
                1. I hereby certify that the electronic communications, transaction receipts, messages, and files described
                herein were retrieved from computer and mobile systems operated regularly by me during the ordinary course of lawful activity.
              </p>
              <p>
                2. Throughout the material time, the operating devices functioned properly, and the cryptographic SHA-256 checksums
                recorded above establish that the electronic evidence has remained whole, untampered with, and pristine since production.
              </p>

              {/* Dual Signature Block */}
              <div className="grid grid-cols-2 gap-8 pt-8 border-t border-slate-300 dark:border-slate-700 print:border-black text-foreground font-semibold">
                {/* Complainant Signature */}
                <div className="space-y-1">
                  <div className="text-[10px] font-black uppercase text-muted-foreground">Complainant Verification:</div>
                  <div className="pt-8 border-b-2 border-black dark:border-white w-48"></div>
                  <div className="text-xs font-black text-foreground">{victimName || "Signature of Complainant"}</div>
                  <div className="text-[10px] text-muted-foreground font-mono">
                    Date: {new Date().toLocaleDateString("en-IN")} &bull; Place: {victimLocation || "India"}
                  </div>
                </div>

                {/* Receiving Police Station Officer */}
                <div className="space-y-1 text-right">
                  <div className="text-[10px] font-black uppercase text-muted-foreground">Receiving Officer / Cyber Cell:</div>
                  <div className="pt-8 border-b-2 border-black dark:border-white w-48 ml-auto"></div>
                  <div className="text-xs font-black text-foreground">Officer In-Charge &bull; General Diary / FIR Entry</div>
                  <div className="text-[10px] text-muted-foreground font-mono">
                    Cyber Crime Police Station Stamp &amp; Signature
                  </div>
                </div>
              </div>
            </div>

            {/* 8. Immediate Action Guidance (Hidden in Print) */}
            <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-xs space-y-2.5 print:hidden">
              <div className="font-black text-destructive flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" /> Next Steps to Freeze Funds &amp; Lodge Official FIR:
              </div>
              <ol className="list-decimal list-inside space-y-1.5 font-medium text-foreground/90">
                <li>
                  <strong>Golden Hour (Within 2 Hours):</strong> Dial <strong className="text-destructive">1930</strong> immediately
                  and state the UTR transaction number:{" "}
                  <span className="font-mono font-bold text-foreground bg-muted px-1.5 py-0.5 rounded">
                    {transactionRef || "N/A"}
                  </span>
                  .
                </li>
                <li>
                  <strong>Online Registration:</strong> Submit this dossier PDF at{" "}
                  <a
                    href="https://cybercrime.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="underline font-black text-primary"
                  >
                    cybercrime.gov.in
                  </a>{" "}
                  under Financial Fraud complaints.
                </li>
                <li>
                  <strong>Police Station Submission:</strong> Print this document (using the button above) and present it
                  directly to your nearest Cyber Crime Police Station along with your official bank statement.
                </li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
