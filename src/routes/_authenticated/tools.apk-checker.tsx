import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { analyzeApk } from "@/lib/ai.functions";
import { sha256Hex } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RiskResult, type Risk } from "@/components/RiskResult";
import { Cpu, ShieldAlert, FileText, CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/tools/apk-checker")({
  head: () => ({
    meta: [
      { title: "Random Forest APK Malware Checker — CyberSuraksha" },
      {
        name: "description",
        content:
          "Check an Android app file for banking trojans, spyware, and fraud risk using Random Forest ensemble analysis.",
      },
      { property: "og:title", content: "Random Forest APK Malware Checker — CyberSuraksha" },
      { property: "og:description", content: "Check Android app files for malware risk." },
    ],
  }),
  component: Page,
});

function Page() {
  const run = useServerFn(analyzeApk);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<Risk | null>(null);
  const [pkg, setPkg] = useState("");
  const [perms, setPerms] = useState("");
  const [src, setSrc] = useState("");
  const [calcHash, setCalcHash] = useState<string | null>(null);

  const presets = [
    {
      label: "Electricity Bill Fraud APK (Trojan)",
      fileName: "Electricity_Bill_Update.apk",
      pkg: "com.electricity.bill.update",
      perms: "RECEIVE_SMS, READ_SMS, BIND_ACCESSIBILITY_SERVICE, SYSTEM_ALERT_WINDOW",
      src: "WhatsApp message from unknown number",
    },
    {
      label: "Fake PM Kisan / Wedding Card APK",
      fileName: "Wedding_Invitation_Card.apk",
      pkg: "com.invitation.card.viewer",
      perms: "READ_SMS, SEND_SMS, READ_CONTACTS, REQUEST_INSTALL_PACKAGES",
      src: "Telegram group link",
    },
    {
      label: "Legitimate Utility Application",
      fileName: "Government_MSeva_Portal.apk",
      pkg: "in.gov.mseva.services",
      perms: "ACCESS_NETWORK_STATE, INTERNET",
      src: "Google Play Store / Official Portal",
    },
  ];

  const applyPreset = (p: (typeof presets)[0]) => {
    setPkg(p.pkg);
    setPerms(p.perms);
    setSrc(p.src);
    // Create synthetic file for testing
    const blob = new Blob(["fake apk binary content for analysis"], {
      type: "application/vnd.android.package-archive",
    });
    const dummyFile = new File([blob], p.fileName, {
      type: "application/vnd.android.package-archive",
    });
    setFile(dummyFile);
    sha256Hex(dummyFile).then(setCalcHash);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    if (f) {
      const h = await sha256Hex(f);
      setCalcHash(h);
    } else {
      setCalcHash(null);
    }
  };

  const go = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file) {
      toast.error("Please select an APK file or click a preset sample below.");
      return;
    }
    setBusy(true);
    setR(null);
    try {
      const sha256 = calcHash || (await sha256Hex(file));
      const res = await run({
        data: {
          fileName: file.name,
          fileSize: file.size,
          sha256,
          packageName: pkg || undefined,
          permissions: perms || undefined,
          source: src || undefined,
        },
      });
      setR(res as Risk);
    } catch (err) {
      toast.error((err as Error).message || "Analysis failed");
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Cpu className="h-3.5 w-3.5" />
          <span>Random Forest (100 Decision Trees Ensemble)</span>
        </div>
        <h1 className="font-display text-3xl font-bold">Android APK Malware Risk Checker</h1>
        <p className="text-sm text-muted-foreground">
          Analyze Android packages for SMS OTP stealer Trojans, fake KYC utility overlays, and
          remote-access fraud payloads. Browser-side SHA-256 fingerprinting ensures the file is
          never uploaded.
        </p>
      </div>

      {/* Preset Samples */}
      <div className="mt-5 space-y-2">
        <span className="text-xs font-medium text-muted-foreground">
          Try sample malicious payloads:
        </span>
        <div className="flex flex-wrap gap-2">
          {presets.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => applyPreset(p)}
              className="rounded-lg border bg-muted/40 hover:bg-muted px-2.5 py-1 text-xs font-medium transition-colors text-left"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={go} className="mt-5 space-y-4">
        <div>
          <Label>
            Select APK File{" "}
            {file && <span className="text-emerald-500 font-normal">({file.name})</span>}
          </Label>
          <Input
            type="file"
            accept=".apk"
            onChange={handleFileChange}
            className="h-10 mt-1 cursor-pointer"
          />
          {calcHash && (
            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-mono text-muted-foreground break-all">
              <FileText className="h-3 w-3 text-primary shrink-0" />
              <span>SHA-256: {calcHash}</span>
            </div>
          )}
        </div>

        <div>
          <Label>Download Channel / Delivery Source</Label>
          <Input
            value={src}
            onChange={(e) => setSrc(e.target.value)}
            placeholder="e.g. WhatsApp message from unknown number, Telegram link"
            className="h-10 mt-1"
          />
        </div>

        <div>
          <Label>Package Name (Optional)</Label>
          <Input
            value={pkg}
            onChange={(e) => setPkg(e.target.value)}
            placeholder="e.g. com.electricity.bill.update, com.sbi.kyc"
            className="h-10 mt-1"
          />
        </div>

        <div>
          <Label>Requested Permissions (Optional)</Label>
          <Textarea
            value={perms}
            onChange={(e) => setPerms(e.target.value)}
            placeholder="e.g. RECEIVE_SMS, READ_SMS, BIND_ACCESSIBILITY_SERVICE, SYSTEM_ALERT_WINDOW"
            className="mt-1 font-mono text-xs"
            rows={2}
          />
        </div>

        <Button disabled={busy || !file} className="w-full h-11">
          {busy ? "Running Random Forest Evaluation…" : "Inspect APK Safety"}
        </Button>
      </form>

      {r && <RiskResult r={r} />}
    </div>
  );
}
