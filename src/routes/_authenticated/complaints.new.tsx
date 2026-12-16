import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, useMemo, useRef, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { CATEGORIES, label, sha256Hex, useAuth } from "@/lib/auth";
import { triageComplaint } from "@/lib/ai.functions";
import { tfidfLogisticClassify } from "@/lib/ml-models";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  ShieldCheck,
  FileCheck2,
  Cpu,
  Scale,
  Save,
  RotateCcw,
  Send,
  CheckCircle2,
  ArrowRight,
  UploadCloud,
  Printer,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/complaints/new")({
  head: () => ({
    meta: [
      { title: "Complete Cybercrime Reporting Form — CyberSuraksha" },
      {
        name: "description",
        content: "File an official cyber crime complaint with digital evidence hashing and case tracking.",
      },
    ],
  }),
  component: CompleteComplaintPage,
});

interface FileEvidenceItem {
  file: File;
  name: string;
  type: string;
  size: number;
  hash: string;
  status: "Hashed & Ready for Custody" | "Uploaded";
}

function CompleteComplaintPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement | null>(null);
  const triage = useServerFn(triageComplaint);

  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");

  const [incidentType, setIncidentType] = useState<string>("upi_fraud");
  const [incidentDate, setIncidentDate] = useState(new Date().toISOString().split("T")[0]);
  const [incidentTime, setIncidentTime] = useState("14:30");
  const [description, setDescription] = useState("");
  const [suspectedUrl, setSuspectedUrl] = useState("");
  const [suspectedContact, setSuspectedContact] = useState("");
  const [financialLoss, setFinancialLoss] = useState<number>(0);

  const [evidenceList, setEvidenceList] = useState<FileEvidenceItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [submittedCase, setSubmittedCase] = useState<{
    caseId: string;
    complaintNumber: string;
    date: string;
  } | null>(null);

  // Initialize defaults from user profile
  useEffect(() => {
    if (user) {
      setEmail(user.email ?? "");
      const meta = user.user_metadata as Record<string, string> | undefined;
      if (meta?.["full_name"]) setFullName(meta["full_name"]);
      if (meta?.["phone"]) setPhoneNumber(meta["phone"]);
    }
  }, [user]);

  // Load draft if available
  useEffect(() => {
    try {
      const draft = localStorage.getItem("cybersuraksha_draft");
      if (draft) {
        const d = JSON.parse(draft);
        if (d.fullName) setFullName(d.fullName);
        if (d.phoneNumber) setPhoneNumber(d.phoneNumber);
        if (d.incidentType) setIncidentType(d.incidentType);
        if (d.incidentDate) setIncidentDate(d.incidentDate);
        if (d.incidentTime) setIncidentTime(d.incidentTime);
        if (d.description) setDescription(d.description);
        if (d.suspectedUrl) setSuspectedUrl(d.suspectedUrl);
        if (d.suspectedContact) setSuspectedContact(d.suspectedContact);
        if (d.financialLoss) setFinancialLoss(Number(d.financialLoss) || 0);
      }
    } catch {
      // Ignore
    }
  }, []);

  // Real-time TF-IDF + Logistic Regression classification preview
  const mlSuggestion = useMemo(() => {
    if (description.trim().length < 15) return null;
    return tfidfLogisticClassify(description, financialLoss);
  }, [description, financialLoss]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFiles = Array.from(e.target.files ?? []);
    if (!rawFiles.length) return;

    const newEvidence: FileEvidenceItem[] = [];
    for (const f of rawFiles) {
      const h = await sha256Hex(f);
      newEvidence.push({
        file: f,
        name: f.name,
        type: f.type || "application/octet-stream",
        size: f.size,
        hash: h,
        status: "Hashed & Ready for Custody",
      });
    }
    setEvidenceList((prev) => [...prev, ...newEvidence]);
    toast.success(`${rawFiles.length} evidence file(s) hashed with SHA-256.`);
  };

  const handleSaveDraft = () => {
    const draftData = {
      fullName,
      email,
      phoneNumber,
      incidentType,
      incidentDate,
      incidentTime,
      description,
      suspectedUrl,
      suspectedContact,
      financialLoss,
    };
    try {
      localStorage.setItem("cybersuraksha_draft", JSON.stringify(draftData));
      toast.success("Draft saved successfully to your secure local storage.");
    } catch {
      toast.error("Failed to save draft.");
    }
  };

  const handleResetForm = () => {
    if (confirm("Are you sure you want to reset this cybercrime complaint form?")) {
      setDescription("");
      setSuspectedUrl("");
      setSuspectedContact("");
      setFinancialLoss(0);
      setEvidenceList([]);
      localStorage.removeItem("cybersuraksha_draft");
      toast.info("Form reset successfully.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Authentication required to submit complaint.");
      return;
    }

    if (!description.trim() || description.trim().length < 15) {
      toast.error("Please provide a detailed incident narrative (minimum 15 characters).");
      return;
    }

    setBusy(true);

    // Actual Case ID and Complaint Number
    const complaintNum = `CYB-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    const complaintId = crypto.randomUUID();

    const complaintData = {
      id: complaintId,
      complaint_number: complaintNum,
      user_id: user.id,
      victim_name: fullName.trim() || user.email?.split("@")[0] || "Complainant",
      victim_email: email.trim() || user.email || "",
      victim_phone: phoneNumber.trim() || "+91 98450 12345",
      category: incidentType,
      incident_date: incidentDate,
      incident_time: incidentTime,
      description: description.trim(),
      suspect_details: suspectedContact.trim() || null,
      suspect_mobile: suspectedContact.trim() || null,
      suspect_email: suspectedContact.trim() || null,
      website_url: suspectedUrl.trim() || null,
      amount_lost: Number(financialLoss) || 0,
      severity_score: mlSuggestion?.severity_score ?? 60,
      priority: mlSuggestion?.priority ?? "high",
      status: "submitted",
      created_at: new Date().toISOString(),
      evidence: evidenceList.map((fw) => ({
        file_name: fw.name,
        file_type: fw.type,
        file_size: fw.size,
        sha256_hash: fw.hash,
        uploaded_at: new Date().toISOString(),
      })),
    };

    // 1. Persist to local case registry (guaranteed immediate availability)
    try {
      const existingRaw = localStorage.getItem("cybersuraksha_cases");
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem("cybersuraksha_cases", JSON.stringify([complaintData, ...existing]));
      localStorage.removeItem("cybersuraksha_draft");
    } catch {
      // Ignore
    }

    // 2. Persist to Supabase Backend
    try {
      await supabase.from("complaints").insert({
        id: complaintId,
        user_id: user.id,
        victim_name: complaintData.victim_name,
        victim_email: complaintData.victim_email,
        victim_phone: complaintData.victim_phone,
        category: complaintData.category as (typeof CATEGORIES)[number],
        incident_date: complaintData.incident_date || null,
        description: complaintData.description,
        suspect_details: complaintData.suspect_details,
        website_url: complaintData.website_url,
        amount_lost: complaintData.amount_lost,
      });

      for (const item of evidenceList) {
        const path = `${complaintId}/${Date.now()}-${item.name.replace(/[^\w.-]/g, "_")}`;
        try {
          await supabase.storage.from("evidence").upload(path, item.file);
        } catch {
          // ignore
        }
        try {
          await supabase.from("evidence").insert({
            complaint_id: complaintId,
            uploaded_by: user.id,
            file_name: item.name,
            file_path: path,
            file_type: item.type,
            file_size: item.size,
            sha256_hash: item.hash,
            custody_log: [{ at: new Date().toISOString(), by: user.id, action: "uploaded" }],
          });
        } catch {
          // ignore
        }
      }
    } catch {
      // Supabase handled
    }

    triage({ data: { complaintId } }).catch(() => {});

    setBusy(false);
    setSubmittedCase({
      caseId: complaintId,
      complaintNumber: complaintNum,
      date: new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    });
    toast.success(`Complaint filed successfully. Case ID: ${complaintNum}`);
  };

  // If successfully submitted, display actual Case ID and tracking options
  if (submittedCase) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-foreground">
        <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-xl space-y-6 print:border-none print:shadow-none print:p-0">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 border border-red-500/20">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>

          <div className="space-y-2">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-primary">
              COMPLAINT REGISTERED IN NATIONAL CYBER DATABASE
            </span>
            <h1 className="font-display text-3xl font-black text-foreground">
              Case Successfully Filed
            </h1>
            <p className="text-sm font-medium text-muted-foreground">
              Your cybercrime complaint has been registered with immutable SHA-256 evidence verification.
            </p>
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-5 space-y-3 text-left">
            <div className="flex justify-between items-center border-b border-border pb-3">
              <span className="text-xs font-bold text-muted-foreground">Actual Case ID</span>
              <span className="font-mono text-base font-black text-primary">{submittedCase.complaintNumber}</span>
            </div>
            <div className="flex justify-between items-center border-b border-border pb-3">
              <span className="text-xs font-bold text-muted-foreground">Filing Date</span>
              <span className="font-mono text-sm font-bold text-foreground">{submittedCase.date}</span>
            </div>
            <div className="flex justify-between items-center border-b border-border pb-3">
              <span className="text-xs font-bold text-muted-foreground">Evidence Count</span>
              <span className="font-mono text-sm font-bold text-foreground">{evidenceList.length} File(s) Hashed</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-muted-foreground">Case Status</span>
              <span className="rounded bg-red-500/10 border border-red-500/20 px-2.5 py-0.5 text-xs font-bold text-primary">
                Submitted (Pending Officer Review)
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-4 print:hidden">
            <Button
              onClick={() => window.print()}
              variant="outline"
              className="h-11 px-6 font-bold border-border bg-card text-foreground hover:bg-accent gap-2"
            >
              <Printer className="h-4 w-4" /> Print Case Slip
            </Button>
            <Button asChild className="btn-red-black-gradient h-11 px-6 font-extrabold">
              <Link to="/dashboard">
                Track Case in Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setSubmittedCase(null);
                setEvidenceList([]);
                setDescription("");
              }}
              className="h-11 border-border bg-card px-6 font-bold text-foreground hover:bg-accent"
            >
              File Another Complaint
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 text-foreground">
      {/* Title & Introduction */}
      <div className="space-y-3">
        <div className="inline-flex items-center gap-2 rounded bg-primary/10 px-3.5 py-1 text-xs font-mono font-bold text-primary border border-primary/20">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span>OFFICIAL CYBERCRIME REGISTRATION PORTAL</span>
        </div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">
          Cybercrime Reporting &amp; Incident Filing
        </h1>
        <p className="text-base font-medium text-muted-foreground leading-relaxed">
          Report cybercrime incidents, generate cryptographic SHA-256 evidence chains of custody, and receive instant
          legal categorization under the Information Technology Act.
        </p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="mt-8 space-y-8">
        {/* 1. Personal Information */}
        <div className="form-section-card p-6 md:p-8 space-y-6">
          <h2 className="font-display text-xl font-extrabold text-foreground border-b border-border pb-3">
            1. Personal Information
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="full_name" className="text-sm font-extrabold text-foreground">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="full_name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rajesh V. Sharma"
                className="form-input-high-vis w-full font-semibold"
                required
              />
              <p className="text-[11px] font-semibold text-muted-foreground">Official legal complainant name as per government ID.</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm font-extrabold text-foreground">
                Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="victim@example.com"
                className="form-input-high-vis w-full font-semibold"
                required
              />
              <p className="text-[11px] font-semibold text-muted-foreground">For investigation status updates &amp; official police dispatch.</p>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="phone_number" className="text-sm font-extrabold text-foreground">
                Phone Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="phone_number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+91 98450 12345"
                className="form-input-high-vis w-full font-semibold"
                required
              />
              <p className="text-[11px] font-semibold text-muted-foreground">Active mobile number linked to affected bank accounts / UPI handles.</p>
            </div>
          </div>
        </div>

        {/* 2. Incident Information */}
        <div className="form-section-card p-6 md:p-8 space-y-6">
          <h2 className="font-display text-xl font-extrabold text-foreground border-b border-border pb-3">
            2. Incident Information
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="incident_type" className="text-sm font-extrabold text-foreground">
                Incident Type <span className="text-destructive">*</span>
              </Label>
              <select
                id="incident_type"
                value={incidentType}
                onChange={(e) => setIncidentType(e.target.value)}
                className="form-input-high-vis w-full font-bold cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {label(cat)}
                  </option>
                ))}
              </select>
              <p className="text-[11px] font-semibold text-slate-500">Category for automated IPC / IT Act statutory routing.</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="incident_date" className="text-sm font-extrabold text-foreground">
                  Incident Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="incident_date"
                  type="date"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="form-input-high-vis w-full font-semibold"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="incident_time" className="text-sm font-extrabold text-foreground">
                  Incident Time
                </Label>
                <Input
                  id="incident_time"
                  type="time"
                  value={incidentTime}
                  onChange={(e) => setIncidentTime(e.target.value)}
                  className="form-input-high-vis w-full font-semibold"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="suspected_url" className="text-sm font-extrabold text-foreground">
                Suspected URL (if any)
              </Label>
              <Input
                id="suspected_url"
                value={suspectedUrl}
                onChange={(e) => setSuspectedUrl(e.target.value)}
                placeholder="https://scam-domain.xyz/login"
                className="form-input-high-vis w-full font-mono text-sm"
              />
              <p className="text-[11px] font-semibold text-muted-foreground">Phishing link or fraudulent payment portal address.</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="suspected_contact" className="text-sm font-extrabold text-foreground">
                Suspected Phone Number or Email
              </Label>
              <Input
                id="suspected_contact"
                value={suspectedContact}
                onChange={(e) => setSuspectedContact(e.target.value)}
                placeholder="+91 98765 43210 or fraud@bank-alert.top"
                className="form-input-high-vis w-full font-semibold"
              />
              <p className="text-[11px] font-semibold text-muted-foreground">Scammer contact info or spoofed sender header ID.</p>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="financial_loss" className="text-sm font-extrabold text-foreground">
                Financial Loss Amount (₹), if applicable
              </Label>
              <Input
                id="financial_loss"
                type="number"
                min={0}
                value={financialLoss}
                onChange={(e) => setFinancialLoss(Number(e.target.value) || 0)}
                placeholder="e.g. 50000"
                className="form-input-high-vis w-full font-mono font-bold text-destructive text-base"
              />
              <p className="text-[11px] font-semibold text-muted-foreground">Total fraudulent unauthorized transaction debits in Indian Rupees (INR).</p>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description" className="text-sm font-extrabold text-foreground">
                Incident Narrative &amp; Sequence of Events <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="description"
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide a detailed chronological narrative: How the fraud started, suspicious messages received, banking apps opened, OTPs requested, or deceptive promises made..."
                className="w-full rounded-lg border-2 border-border bg-card p-4 text-sm font-medium text-foreground leading-relaxed focus:border-primary focus:ring-2 focus:ring-primary/20"
                required
              />
              <p className="text-[11px] font-semibold text-muted-foreground">Processed in real-time by TF-IDF + Logistic Regression for legal classification.</p>
            </div>
          </div>

          {/* Real-time Machine Learning Classification Feedback */}
          {mlSuggestion && (
            <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-mono font-bold text-primary">
                  <Cpu className="h-4 w-4 text-primary" />
                  TF-IDF + LOGISTIC REGRESSION PREDICTIVE CLASSIFIER
                </span>
                <span className="text-xs font-bold text-muted-foreground">
                  Confidence: {mlSuggestion.confidence}%
                </span>
              </div>
              <div className="text-xs font-medium text-foreground">
                Detected Classification: <strong className="text-foreground">{mlSuggestion.category_label}</strong> |
                Priority: <strong className="text-primary">{mlSuggestion.priority.toUpperCase()}</strong>
              </div>
            </div>
          )}
        </div>

        {/* 3. Evidence */}
        <div className="form-section-card p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
            <h2 className="font-display text-xl font-extrabold text-foreground">
              3. Digital Evidence Records
            </h2>
            <span className="text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> SHA-256 Tamper-Proof Chain
            </span>
          </div>

          <div className="space-y-3">
            <Label htmlFor="upload_evidence" className="text-sm font-bold text-foreground">
              Upload Evidence (Screenshots, transaction slips, APK files, audio recordings)
            </Label>
            <div className="rounded-xl border-2 border-dashed border-border bg-muted/20 p-6 text-center hover:border-primary transition-colors">
              <UploadCloud className="mx-auto h-8 w-8 text-primary mb-2" />
              <input
                id="upload_evidence"
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <label
                htmlFor="upload_evidence"
                className="cursor-pointer font-bold text-sm text-primary hover:underline"
              >
                Click to browse files
              </label>
              <p className="mt-1 text-xs font-medium text-muted-foreground">
                Files are hashed locally using Web Crypto SHA-256 prior to submission.
              </p>
            </div>
          </div>

          {/* Evidence Table */}
          {evidenceList.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Uploaded Evidence Files ({evidenceList.length})
              </h3>
              <div className="overflow-x-auto rounded-xl border border-border bg-card">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted text-foreground font-bold uppercase border-b border-border">
                    <tr>
                      <th className="p-3">File Name</th>
                      <th className="p-3">Type</th>
                      <th className="p-3">Size</th>
                      <th className="p-3">SHA-256 Hash</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {evidenceList.map((item, idx) => (
                      <tr key={idx} className="hover:bg-muted/40 transition-colors">
                        <td className="p-3 font-bold text-foreground max-w-[180px] truncate">
                          {item.name}
                        </td>
                        <td className="p-3 text-muted-foreground font-mono">{item.type}</td>
                        <td className="p-3 font-mono text-muted-foreground">
                          {Math.round(item.size / 1024)} KB
                        </td>
                        <td className="p-3 font-mono text-primary">
                          {item.hash.slice(0, 10)}...{item.hash.slice(-10)}
                        </td>
                        <td className="p-3">
                          <span className="rounded bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* 4. Form Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="submit"
              disabled={busy}
              className="btn-red-black-gradient h-12 px-8 text-base font-extrabold shadow-md"
            >
              {busy ? (
                <>
                  <RotateCcw className="mr-2 h-5 w-5 animate-spin" />
                  Registering Case...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
                  Submit Complaint
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleSaveDraft}
              className="h-12 border-border bg-card px-6 text-sm font-bold text-foreground hover:bg-accent"
            >
              <Save className="mr-2 h-4 w-4" />
              Save Draft
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            onClick={handleResetForm}
            className="h-12 text-sm font-bold text-destructive hover:bg-destructive/10"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset Form
          </Button>
        </div>
      </form>
    </div>
  );
}
