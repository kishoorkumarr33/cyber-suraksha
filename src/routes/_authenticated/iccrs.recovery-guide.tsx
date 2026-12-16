import { createFileRoute, useSearch, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  CheckSquare,
  Square,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  AlertOctagon,
  Phone,
  CreditCard,
  UserX,
  Wifi,
  HelpCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/iccrs/recovery-guide")({
  validateSearch: (s: Record<string, unknown>) => ({
    type: (s["type"] as string) || "",
  }),
  head: () => ({
    meta: [
      { title: "Victim Recovery Guide — CyberSuraksha ICCRS" },
      {
        name: "description",
        content:
          "Step-by-step incident recovery checklist for UPI fraud, phishing, identity theft and more.",
      },
    ],
  }),
  component: RecoveryGuide,
});

// ── guide data ──────────────────────────────────────────────────────────────
type Step = {
  id: string;
  urgent: boolean;
  title: string;
  detail: string;
  link?: { label: string; href: string };
};

type Guide = {
  icon: React.ElementType;
  color: string;
  title: string;
  subtitle: string;
  steps: Step[];
};

const GUIDES: Record<string, Guide> = {
  upi_fraud: {
    icon: CreditCard,
    color: "text-red-500",
    title: "UPI / Financial Fraud",
    subtitle: "Someone transferred money without your consent via UPI, NEFT or credit card.",
    steps: [
      {
        id: "u1",
        urgent: true,
        title: "Call the national helpline 1930 immediately",
        detail:
          "The Cyber Crime Helpline can freeze the suspect account if you report within the first few hours. Have the transaction ID ready.",
        link: { label: "helpline1930.gov.in", href: "https://helpline1930.gov.in" },
      },
      {
        id: "u2",
        urgent: true,
        title: "Freeze your account at the bank / UPI app",
        detail:
          "Call your bank's 24×7 helpline or log in to the UPI app and disable UPI temporarily. Block the debit card if applicable.",
      },
      {
        id: "u3",
        urgent: true,
        title: "File a complaint on Cyber Crime Portal",
        detail:
          "Submit the complaint at cybercrime.gov.in. Choose 'Financial Fraud'. Attach bank statements and transaction screenshots.",
        link: { label: "cybercrime.gov.in", href: "https://cybercrime.gov.in" },
      },
      {
        id: "u4",
        urgent: false,
        title: "Collect transaction records",
        detail:
          "Export the UPI transaction history (PDF from bank or UPI app). Note recipient UPI IDs, phone numbers and timestamps.",
      },
      {
        id: "u5",
        urgent: false,
        title: "File an FIR at the nearest police station",
        detail:
          "Take printed bank statements and the Cyber Crime Portal complaint number. An FIR is often required for the bank dispute process.",
      },
      {
        id: "u6",
        urgent: false,
        title: "Raise a chargeback with your bank",
        detail:
          "Write to your bank's grievance officer (Level 1). If unresolved, escalate to the Banking Ombudsman within 30 days.",
        link: { label: "RBI Ombudsman", href: "https://cms.rbi.org.in" },
      },
      {
        id: "u7",
        urgent: false,
        title: "Change UPI PIN and app passwords",
        detail:
          "Reset UPI PIN, change your net banking password and enable two-factor authentication on all financial apps.",
      },
    ],
  },

  phishing: {
    icon: Wifi,
    color: "text-orange-500",
    title: "Phishing / Social Engineering",
    subtitle: "You clicked a suspicious link or gave your credentials to a fake site.",
    steps: [
      {
        id: "p1",
        urgent: true,
        title: "Disconnect from the network immediately",
        detail:
          "Switch off Wi-Fi and mobile data on the affected device to stop any ongoing data exfiltration.",
      },
      {
        id: "p2",
        urgent: true,
        title: "Change all shared passwords from a clean device",
        detail:
          "Use a different, unaffected device to change email, banking and social media passwords. Enable 2FA everywhere.",
      },
      {
        id: "p3",
        urgent: true,
        title: "Alert your bank if you entered card / banking details",
        detail:
          "Immediately call the bank's 24×7 helpline. Ask them to mark your card for fraud alert or block it temporarily.",
      },
      {
        id: "p4",
        urgent: false,
        title: "Report the phishing link",
        detail:
          "Forward phishing emails to report@phishing.gov.in and submit the URL to the Cyber Crime Portal.",
        link: { label: "cybercrime.gov.in", href: "https://cybercrime.gov.in" },
      },
      {
        id: "p5",
        urgent: false,
        title: "Scan the device for malware",
        detail:
          "Run a full scan with updated antivirus software. Consider a factory reset if the device was heavily compromised.",
      },
      {
        id: "p6",
        urgent: false,
        title: "Preserve evidence",
        detail:
          "Take screenshots of the phishing page, SMS, email or WhatsApp message before deleting. Save them securely.",
      },
      {
        id: "p7",
        urgent: false,
        title: "Monitor account activity for 30 days",
        detail:
          "Check for new accounts opened in your name, credit bureau enquiries or unfamiliar transactions.",
        link: { label: "CIBIL free report", href: "https://cibil.com" },
      },
    ],
  },

  identity_theft: {
    icon: UserX,
    color: "text-purple-500",
    title: "Identity Theft",
    subtitle: "Someone is misusing your personal information, Aadhaar, PAN or bank account.",
    steps: [
      {
        id: "i1",
        urgent: true,
        title: "Lock your Aadhaar biometric on UIDAI",
        detail:
          "Log in to myaadhaar.uidai.gov.in and lock your biometric data to prevent further misuse.",
        link: { label: "myaadhaar.uidai.gov.in", href: "https://myaadhaar.uidai.gov.in" },
      },
      {
        id: "i2",
        urgent: true,
        title: "Report to Aadhaar helpline 1947",
        detail:
          "Call 1947 to report fraudulent Aadhaar usage and request a review of linked services.",
      },
      {
        id: "i3",
        urgent: false,
        title: "File a complaint on Cyber Crime Portal",
        detail:
          "Select 'Identity Theft' and attach proof of the fraudulent use (screenshots, letters, notices).",
        link: { label: "cybercrime.gov.in", href: "https://cybercrime.gov.in" },
      },
      {
        id: "i4",
        urgent: false,
        title: "Pull your credit report",
        detail:
          "Check for loans or credit cards opened fraudulently in your name. Dispute errors with the credit bureau.",
        link: { label: "CIBIL free report", href: "https://cibil.com" },
      },
      {
        id: "i5",
        urgent: false,
        title: "Notify affected institutions",
        detail:
          "Alert your bank, telecom provider and any company where your PAN or Aadhaar was misused.",
      },
      {
        id: "i6",
        urgent: false,
        title: "File an FIR",
        detail:
          "Take the Cyber Crime complaint number and identity proof documents to the nearest police station for an FIR.",
      },
    ],
  },

  malware_attack: {
    icon: AlertOctagon,
    color: "text-yellow-500",
    title: "Malware / APK Attack",
    subtitle: "You installed a suspicious app or your device is behaving abnormally.",
    steps: [
      {
        id: "m1",
        urgent: true,
        title: "Switch the device to airplane mode",
        detail:
          "Cut all connectivity immediately to stop malware from sending data or receiving commands.",
      },
      {
        id: "m2",
        urgent: true,
        title: "Uninstall the suspicious app",
        detail:
          "Remove the app in safe mode if needed (hold power button → safe mode). This prevents it running in the background.",
      },
      {
        id: "m3",
        urgent: true,
        title: "Change passwords for accounts accessed on the device",
        detail:
          "Do this from a clean, separate device. Prioritise email, banking and UPI accounts.",
      },
      {
        id: "m4",
        urgent: false,
        title: "Run a malware scan or perform factory reset",
        detail:
          "Backup essential files first, then factory reset the device. Some advanced malware survives ordinary scans.",
      },
      {
        id: "m5",
        urgent: false,
        title: "Upload the APK to CyberSuraksha APK Checker",
        detail:
          "If you still have the APK file, submit it for AI analysis to generate a report for investigators.",
        link: { label: "APK Checker", href: "/tools/apk-checker" },
      },
      {
        id: "m6",
        urgent: false,
        title: "File a Cyber Crime complaint",
        detail:
          "Report the app name, download source and device model to build a record against this malware campaign.",
        link: { label: "cybercrime.gov.in", href: "https://cybercrime.gov.in" },
      },
    ],
  },

  social_media_scam: {
    icon: Phone,
    color: "text-blue-500",
    title: "Social Media Scam / Harassment",
    subtitle: "Someone is impersonating you, extorting you, or harassing you online.",
    steps: [
      {
        id: "s1",
        urgent: true,
        title: "Do not pay any extortion demand",
        detail:
          "Paying does not guarantee content will be removed. It typically invites further demands.",
      },
      {
        id: "s2",
        urgent: true,
        title: "Screenshot all evidence before reporting",
        detail:
          "Report and block the account on the platform, but save screenshots first. Reporting may cause the account to be deleted.",
      },
      {
        id: "s3",
        urgent: false,
        title: "Use the platform's 'Report' feature",
        detail:
          "Each platform (Instagram, WhatsApp, Facebook, X) has a reporting process that can freeze or remove the offending account.",
      },
      {
        id: "s4",
        urgent: false,
        title: "File a complaint on Cyber Crime Portal",
        detail:
          "Choose 'Cyber Bullying / Stalking / Sexting' or 'Online Harassment'. Attach screenshots.",
        link: { label: "cybercrime.gov.in", href: "https://cybercrime.gov.in" },
      },
      {
        id: "s5",
        urgent: false,
        title: "Secure your account",
        detail:
          "Change passwords, enable 2FA, review third-party app permissions and deauthorise unknown devices.",
      },
      {
        id: "s6",
        urgent: false,
        title: "Request content removal from platform",
        detail:
          "Most platforms have a legal content removal request process for impersonation and intimate image abuse.",
      },
    ],
  },

  other: {
    icon: HelpCircle,
    color: "text-slate-500",
    title: "General Cyber Crime",
    subtitle: "Your incident does not fit the specific categories above.",
    steps: [
      {
        id: "o1",
        urgent: true,
        title: "Preserve all evidence immediately",
        detail:
          "Screenshot messages, capture URLs, export logs. Evidence that is not preserved early may be lost.",
      },
      {
        id: "o2",
        urgent: true,
        title: "File a complaint on Cyber Crime Portal",
        detail: "Describe the incident in detail. You can always come back and add more evidence.",
        link: { label: "cybercrime.gov.in", href: "https://cybercrime.gov.in" },
      },
      {
        id: "o3",
        urgent: false,
        title: "Call the Cyber Crime Helpline 1930",
        detail:
          "Available 24×7 for guidance on what steps to take next for your specific situation.",
      },
      {
        id: "o4",
        urgent: false,
        title: "Consult the Cyber Law Guide",
        detail: "Review the relevant IT Act / BNS sections that may apply to your situation.",
        link: { label: "Cyber Law Guide", href: "/legal" },
      },
      {
        id: "o5",
        urgent: false,
        title: "File an FIR at your local police station",
        detail: "Bring your Cyber Crime complaint number, printed evidence and ID proof.",
      },
    ],
  },
};

const GUIDE_ORDER = [
  "upi_fraud",
  "phishing",
  "identity_theft",
  "malware_attack",
  "social_media_scam",
  "other",
];
const GUIDE_LABELS: Record<string, string> = {
  upi_fraud: "UPI / Financial Fraud",
  phishing: "Phishing",
  identity_theft: "Identity Theft",
  malware_attack: "Malware / APK",
  social_media_scam: "Social Media Scam",
  other: "Other",
};

// ── component ────────────────────────────────────────────────────────────────
function RecoveryGuide() {
  const search = useSearch({ from: "/_authenticated/iccrs/recovery-guide" });
  const [selectedType, setSelectedType] = useState<string>(search.type || "");
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [showUrgent, setShowUrgent] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const guide = selectedType ? GUIDES[selectedType] : null;
  const urgentSteps = guide?.steps.filter((s) => s.urgent) ?? [];
  const otherSteps = guide?.steps.filter((s) => !s.urgent) ?? [];
  const total = guide?.steps.length ?? 0;
  const done = guide?.steps.filter((s) => checked.has(s.id)).length ?? 0;

  const toggle = (id: string) =>
    setChecked((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const StepRow = ({ s }: { s: Step }) => (
    <div
      key={s.id}
      className={`flex gap-3 rounded-lg border p-3 transition ${checked.has(s.id) ? "opacity-50" : ""}`}
    >
      <button
        onClick={() => toggle(s.id)}
        className="mt-0.5 flex-shrink-0"
        id={`step-${s.id}`}
        aria-label={checked.has(s.id) ? "Mark incomplete" : "Mark complete"}
      >
        {checked.has(s.id) ? (
          <CheckSquare className="h-5 w-5 text-green-500" />
        ) : (
          <Square className="h-5 w-5 text-muted-foreground" />
        )}
      </button>
      <div className="min-w-0">
        <p className={`font-medium text-sm ${s.urgent ? "text-red-600 dark:text-red-400" : ""}`}>
          {s.urgent && (
            <span className="mr-1 text-xs font-bold uppercase tracking-wide">[URGENT]</span>
          )}
          {s.title}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">{s.detail}</p>
        {s.link && (
          <a
            href={s.link.href}
            target={s.link.href.startsWith("/") ? "_self" : "_blank"}
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1 text-xs text-accent underline-offset-2 hover:underline"
          >
            {s.link.label}
            {!s.link.href.startsWith("/") && <ExternalLink className="h-3 w-3" />}
          </a>
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold">Smart Victim Recovery Guide</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose the type of incident you experienced. The guide gives you prioritised, actionable
          steps to take right now.
        </p>
      </div>

      {/* Type selector */}
      <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {GUIDE_ORDER.map((type) => {
          const g = GUIDES[type]!;
          const Icon = g.icon;
          return (
            <button
              key={type}
              id={`guide-type-${type}`}
              onClick={() => {
                setSelectedType(type);
                setChecked(new Set());
              }}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm text-left transition hover:border-accent ${selectedType === type ? "border-accent bg-accent/10 font-semibold" : "bg-card"}`}
            >
              <Icon className={`h-4 w-4 flex-shrink-0 ${g.color}`} />
              <span>{GUIDE_LABELS[type]}</span>
            </button>
          );
        })}
      </div>

      {!guide ? (
        <div className="rounded-xl border bg-card p-12 text-center text-muted-foreground">
          <HelpCircle className="mx-auto mb-3 h-10 w-10 opacity-30" />
          <p className="text-base font-medium">Select the type of incident above</p>
          <p className="mt-1 text-sm">You'll get a personalised step-by-step recovery checklist.</p>
          <div className="mt-6 flex justify-center">
            <Button asChild>
              <Link to="/complaints/new">File a complaint first</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div>
          {/* Guide header */}
          <div
            className={`mb-4 rounded-xl border-2 border-dashed p-4 ${guide.color.replace("text-", "border-")}/40 bg-card`}
          >
            <div className="flex items-start gap-3">
              <guide.icon className={`h-6 w-6 flex-shrink-0 mt-0.5 ${guide.color}`} />
              <div>
                <h2 className="font-display text-xl font-bold">{guide.title}</h2>
                <p className="text-sm text-muted-foreground">{guide.subtitle}</p>
              </div>
            </div>
            {/* Progress */}
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Recovery progress</span>
                <span className="font-bold">
                  {done} / {total} steps
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-2 rounded-full bg-green-500 transition-all duration-500"
                  style={{ width: `${total ? (done / total) * 100 : 0}%` }}
                />
              </div>
              {done === total && total > 0 && (
                <p className="mt-1 text-xs text-green-600 font-medium">
                  ✓ All steps completed. Well done!
                </p>
              )}
            </div>
          </div>

          {/* Urgent steps */}
          {urgentSteps.length > 0 && (
            <div className="mb-4">
              <button
                className="flex w-full items-center justify-between mb-2"
                onClick={() => setShowUrgent((v) => !v)}
              >
                <span className="text-sm font-semibold text-red-600 dark:text-red-400 uppercase tracking-wide">
                  ⚡ Urgent — Do These First ({urgentSteps.length})
                </span>
                {showUrgent ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {showUrgent && (
                <div className="space-y-2">
                  {urgentSteps.map((s) => (
                    <StepRow key={s.id} s={s} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Other steps */}
          {otherSteps.length > 0 && (
            <div>
              <button
                className="flex w-full items-center justify-between mb-2"
                onClick={() => setShowAll((v) => !v)}
              >
                <span className="text-sm font-semibold uppercase tracking-wide">
                  Follow-up Steps ({otherSteps.length})
                </span>
                {showAll ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              {showAll && (
                <div className="space-y-2">
                  {otherSteps.map((s) => (
                    <StepRow key={s.id} s={s} />
                  ))}
                </div>
              )}
              {!showAll && (
                <button
                  onClick={() => setShowAll(true)}
                  className="text-xs text-accent underline-offset-2 hover:underline"
                >
                  Show {otherSteps.length} follow-up steps →
                </button>
              )}
            </div>
          )}

          {/* Reset + File complaint */}
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setChecked(new Set())}>
              Reset checklist
            </Button>
            <Button size="sm" asChild>
              <Link to="/complaints/new">File a complaint</Link>
            </Button>
          </div>

          {/* Disclaimer */}
          <p className="mt-4 text-xs text-muted-foreground border-t pt-4">
            ⚠️ This guide provides general information and is not legal advice. Steps are based on
            official Indian Cyber Crime portals and are intended to help victims take useful action.
            Always consult an authorised investigator or legal professional for case-specific
            guidance.
          </p>
        </div>
      )}
    </div>
  );
}
