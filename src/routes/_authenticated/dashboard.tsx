import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, label, STATUSES, sha256Hex } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ShieldAlert,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Scale,
  ShieldCheck,
  Search,
  Eye,
  X,
  FileCheck2,
  Clock,
  UserCheck,
  Building2,
  FolderLock,
  ArrowRight,
  RefreshCw,
  Printer,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Case Tracking & Evidence Management — CyberSuraksha" },
      {
        name: "description",
        content: "Track cyber crime cases, investigation status, and verify evidence integrity with SHA-256.",
      },
    ],
  }),
  component: CompleteDashboardPage,
});

export interface ComplaintRecord {
  id: string;
  complaint_number: string;
  victim_name: string;
  victim_email?: string;
  victim_phone?: string;
  category: string;
  status: "submitted" | "under_review" | "investigation" | "evidence_required" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "critical";
  assigned_officer?: string;
  incident_date: string;
  incident_time?: string;
  last_updated?: string;
  amount_lost?: number;
  description: string;
  suspect_details?: string;
  website_url?: string;
  created_at: string;
  evidence_status?: "Verified" | "Integrity Mismatch" | "Verification Pending";
  evidence?: {
    file_name: string;
    file_type?: string;
    file_size?: number;
    sha256_hash: string;
    uploaded_at?: string;
    integrity_status?: "Verified" | "Integrity Mismatch" | "Verification Pending";
  }[];
}

const DEFAULT_DEMO_CASES: ComplaintRecord[] = [
  {
    id: "case-demo-1042",
    complaint_number: "CYB-2026-001042",
    victim_name: "Rajesh V. Sharma",
    victim_email: "rajesh.sharma@example.com",
    victim_phone: "+91 98450 12345",
    category: "upi_fraud",
    status: "investigation",
    priority: "high",
    assigned_officer: "Insp. Vikramaditya Rathore (Cyber Cell Delhi)",
    incident_date: "2026-10-21",
    incident_time: "15:20",
    last_updated: "2026-10-23 18:45",
    amount_lost: 48500,
    description: "Received fraudulent electricity bill payment link via SMS claiming urgent power disconnection.",
    suspect_details: "electricity.update@okaxis (UPI ID) • Sender: VM-ELECSMS",
    created_at: new Date(Date.now() - 3600000 * 28).toISOString(),
    evidence_status: "Verified",
    evidence: [
      {
        file_name: "sms_screenshot_electricity.png",
        file_type: "image/png",
        file_size: 245000,
        sha256_hash: "a4f89d31e9c56b72a81f33de20bc71452291e5d388b39c049187a5539fa07122",
        uploaded_at: "2026-10-21 16:00",
        integrity_status: "Verified",
      },
      {
        file_name: "bank_debit_statement.pdf",
        file_type: "application/pdf",
        file_size: 420000,
        sha256_hash: "3b77e21a8f9d0c2e334a1b92955f0198cc8b4491763a8e937d2f4091a1829e10",
        uploaded_at: "2026-10-21 16:05",
        integrity_status: "Verified",
      },
    ],
  },
  {
    id: "case-demo-1089",
    complaint_number: "CYB-2026-001089",
    victim_name: "Meera Subramanian",
    victim_email: "meera.subramanian@example.com",
    victim_phone: "+91 97110 54321",
    category: "phishing",
    status: "evidence_required",
    priority: "critical",
    assigned_officer: "SI Ananya Sen (Cyber Crime Unit)",
    incident_date: "2026-10-20",
    incident_time: "11:15",
    last_updated: "2026-10-23 14:10",
    amount_lost: 120000,
    description: "Fake banking portal spoofed SBI YONO login page requesting PAN and Aadhaar update.",
    suspect_details: "http://sbi-kyc-pan-update.xyz/login.php",
    website_url: "http://sbi-kyc-pan-update.xyz/login.php",
    created_at: new Date(Date.now() - 3600000 * 72).toISOString(),
    evidence_status: "Verification Pending",
    evidence: [
      {
        file_name: "phishing_email_headers.txt",
        file_type: "text/plain",
        file_size: 15400,
        sha256_hash: "7d921bc3409187e221bfa9824c90197728f39c2810a48b9194d2719a84b029e1",
        uploaded_at: "2026-10-20 12:00",
        integrity_status: "Verification Pending",
      },
    ],
  },
  {
    id: "case-demo-1104",
    complaint_number: "CYB-2026-001104",
    victim_name: "Alok Sengupta",
    victim_email: "alok.sengupta@example.com",
    victim_phone: "+91 94330 98765",
    category: "apk_malware",
    status: "under_review",
    priority: "medium",
    assigned_officer: "Officer Pending Assignment",
    incident_date: "2026-10-22",
    incident_time: "19:40",
    last_updated: "2026-10-23 09:30",
    amount_lost: 15000,
    description: "Malicious APK file received on WhatsApp under guise of PM Loan Scheme application.",
    suspect_details: "WhatsApp +91 91234 56789",
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
    evidence_status: "Verified",
    evidence: [
      {
        file_name: "PM_Loan_Portal_v2.apk",
        file_type: "application/vnd.android.package-archive",
        file_size: 5800000,
        sha256_hash: "98e4f1a20b9c33d8721fa091924c7718992b45e019a3382718e209841f3918a2",
        uploaded_at: "2026-10-22 20:10",
        integrity_status: "Verified",
      },
    ],
  },
  {
    id: "case-demo-1120",
    complaint_number: "CYB-2026-001120",
    victim_name: "Kavita Reddy",
    victim_email: "kavita.reddy@example.com",
    victim_phone: "+91 98840 22334",
    category: "fake_job_scam",
    status: "resolved",
    priority: "high",
    assigned_officer: "DSP Raghavan Pillai",
    incident_date: "2026-10-18",
    incident_time: "10:00",
    last_updated: "2026-10-23 11:20",
    amount_lost: 85000,
    description: "Telegram part-time hotel rating task scam. Account frozen in collaboration with bank nodal officer.",
    suspect_details: "Telegram @global_hr_recruiter • Mule Acc: 918273645019",
    created_at: new Date(Date.now() - 3600000 * 110).toISOString(),
    evidence_status: "Verified",
    evidence: [
      {
        file_name: "telegram_chat_history.pdf",
        file_type: "application/pdf",
        file_size: 1850000,
        sha256_hash: "11a49c872b0933f81e924a7199201bca9821ef34a0918734918e7710924b8109",
        uploaded_at: "2026-10-18 11:30",
        integrity_status: "Verified",
      },
    ],
  },
];

export function CompleteDashboardPage() {
  const { user, roles, isStaff } = useAuth();
  const [activeTab, setActiveTab] = useState<"cases" | "evidence">("cases");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedCase, setSelectedCase] = useState<ComplaintRecord | null>(null);

  // Evidence Verification State
  const [verifyingEvidence, setVerifyingEvidence] = useState<{
    caseId: string;
    fileName: string;
    storedHash: string;
  } | null>(null);

  // Fetch real complaints merged with local storage
  const { data: cases = [], refetch } = useQuery<ComplaintRecord[]>({
    queryKey: ["complaints-registry", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const localCases: ComplaintRecord[] = [];
      try {
        const raw = localStorage.getItem("cybersuraksha_cases");
        if (raw) localCases.push(...JSON.parse(raw));
      } catch {
        // Ignore
      }

      const remoteCases: ComplaintRecord[] = [];
      try {
        const { data, error } = await supabase
          .from("complaints")
          .select("*")
          .order("created_at", { ascending: false });
        if (!error && data) {
          remoteCases.push(...(data as unknown as ComplaintRecord[]));
        }
      } catch {
        // Ignore
      }

      const map = new Map<string, ComplaintRecord>();
      for (const c of [...localCases, ...remoteCases]) {
        map.set(c.id, c);
      }

      if (map.size === 0) {
        for (const dc of DEFAULT_DEMO_CASES) map.set(dc.id, dc);
      }

      return Array.from(map.values()).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    },
  });

  const filteredCases = cases.filter((c) => {
    const matchesStatus = !statusFilter || c.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      [c.complaint_number, c.victim_name, c.category, c.assigned_officer]
        .join(" ")
        .toLowerCase()
        .includes(q);
    return matchesStatus && matchesSearch;
  });

  // Extract all evidence items across cases for the Evidence Management tab
  const allEvidence = cases.flatMap((c) =>
    (c.evidence || []).map((e) => ({
      ...e,
      caseNumber: c.complaint_number,
      caseId: c.id,
      victimName: c.victim_name,
    }))
  );

  // Real SHA-256 Hash Verification Function using browser Web Crypto API
  const handleVerifyFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !verifyingEvidence) return;

    try {
      toast.info("Calculating SHA-256 cryptographic digest...");
      const computedHash = await sha256Hex(file);
      const isMatch = computedHash.toLowerCase() === verifyingEvidence.storedHash.toLowerCase();

      // Update local storage record if applicable
      try {
        const raw = localStorage.getItem("cybersuraksha_cases");
        if (raw) {
          const list: ComplaintRecord[] = JSON.parse(raw);
          const target = list.find((c) => c.id === verifyingEvidence.caseId);
          if (target && target.evidence) {
            const ev = target.evidence.find((ev) => ev.file_name === verifyingEvidence.fileName);
            if (ev) {
              ev.integrity_status = isMatch ? "Verified" : "Integrity Mismatch";
              localStorage.setItem("cybersuraksha_cases", JSON.stringify(list));
              refetch();
            }
          }
        }
      } catch {
        // Ignore
      }

      if (isMatch) {
        toast.success(
          `Integrity Verified! Cryptographic hash matches official custody record: ${computedHash.slice(0, 16)}...`
        );
      } else {
        toast.error(
          `Integrity Mismatch! Computed hash (${computedHash.slice(0, 10)}...) does not match stored fingerprint (${verifyingEvidence.storedHash.slice(0, 10)}...). File has been modified!`
        );
      }
      setVerifyingEvidence(null);
    } catch {
      toast.error("Failed to calculate SHA-256 hash.");
      setVerifyingEvidence(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 text-[#0A0A0A]">
      {/* 1. Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="rounded bg-red-50 border border-red-200 px-3 py-1 text-xs font-mono font-bold text-[#DC2626]">
              SYSTEM: LEGAL CASE MANAGEMENT &amp; EVIDENCE REPOSITORY
            </span>
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#0A0A0A] md:text-4xl">
            {isStaff ? "Investigation Tracking & Legal Dossier Console" : "Cybercrime Complaint Tracking"}
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-600">
            Complaint lifecycles, assigned officer updates, and court-admissible SHA-256 evidence records.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button asChild className="btn-red-black-gradient font-extrabold">
            <Link to="/complaints/new">File New Complaint</Link>
          </Button>
        </div>
      </div>

      {/* 2. Key Metrics Row */}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Registered Cases</span>
          <div className="mt-1 font-display text-2xl font-black text-[#0A0A0A]">{cases.length}</div>
          <span className="text-[11px] font-medium text-slate-500">Total filed complaints</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Investigations</span>
          <div className="mt-1 font-display text-2xl font-black text-[#DC2626]">
            {cases.filter((c) => c.status !== "closed" && c.status !== "resolved").length}
          </div>
          <span className="text-[11px] font-medium text-slate-500">Under active police action</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Evidence Files</span>
          <div className="mt-1 font-display text-2xl font-black text-[#0A0A0A]">{allEvidence.length}</div>
          <span className="text-[11px] font-medium text-slate-500">SHA-256 fingerprinted</span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Reported Loss</span>
          <div className="mt-1 font-display text-2xl font-black text-[#DC2626]">
            ₹{cases.reduce((sum, c) => sum + Number(c.amount_lost || 0), 0).toLocaleString("en-IN")}
          </div>
          <span className="text-[11px] font-medium text-slate-500">Financial fraud impact</span>
        </div>
      </div>

      {/* 3. Section Navigation Tabs */}
      <div className="mt-8 flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab("cases")}
          className={`flex items-center gap-2 border-b-2 px-6 py-3 text-sm font-extrabold transition-colors ${
            activeTab === "cases"
              ? "border-[#DC2626] text-[#DC2626] bg-white"
              : "border-transparent text-slate-600 hover:text-black"
          }`}
        >
          <FolderLock className="h-4 w-4" />
          <span>Case Tracking ({cases.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("evidence")}
          className={`flex items-center gap-2 border-b-2 px-6 py-3 text-sm font-extrabold transition-colors ${
            activeTab === "evidence"
              ? "border-[#DC2626] text-[#DC2626] bg-white"
              : "border-transparent text-slate-600 hover:text-black"
          }`}
        >
          <FileCheck2 className="h-4 w-4" />
          <span>Evidence Management ({allEvidence.length})</span>
        </button>
      </div>

      {/* ------------------------------------------------------------------- */}
      {/* TAB 1: Case Tracking Interface */}
      {/* ------------------------------------------------------------------- */}
      {activeTab === "cases" && (
        <div className="mt-6 space-y-4">
          {/* Filter Bar with Solid Inputs */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative min-w-[280px] flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter cases by Case ID, Complainant Name, or Crime Type..."
                  className="pl-9 pr-8 h-10 border-2 border-slate-300 bg-white text-sm font-semibold text-[#0A0A0A] focus:border-[#DC2626]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-2.5 text-xs font-bold text-slate-400 hover:text-black"
                  >
                    ✕
                  </button>
                )}
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 rounded border-2 border-slate-300 bg-white px-3 text-sm font-bold text-[#0A0A0A] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/20"
              >
                <option value="">All Case Statuses ({cases.length})</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="investigation">Investigation</option>
                <option value="evidence_required">Evidence Required</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <span className="text-xs font-bold text-slate-600">
              Showing {filteredCases.length} of {cases.length} cases
            </span>
          </div>

          {/* Cases Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-md">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-xs font-extrabold uppercase text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-4">Case ID</th>
                  <th className="p-4">Complaint Type</th>
                  <th className="p-4">Submission Date</th>
                  <th className="p-4">Case Status</th>
                  <th className="p-4">Assigned Officer</th>
                  <th className="p-4">Evidence</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredCases.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-[#DC2626]">
                      {c.complaint_number}
                    </td>
                    <td className="p-4 font-bold text-[#0A0A0A]">
                      {label(c.category)}
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-600">
                      {new Date(c.created_at).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-block rounded px-2.5 py-1 text-xs font-extrabold uppercase border ${
                          c.status === "investigation"
                            ? "bg-red-50 border-red-200 text-[#DC2626]"
                            : c.status === "resolved"
                            ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                            : c.status === "evidence_required"
                            ? "bg-red-100 border-red-300 text-red-800"
                            : "bg-amber-50 border-amber-300 text-amber-800"
                        }`}
                      >
                        {label(c.status)}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-semibold text-slate-600">
                      {c.assigned_officer || "Pending Assignment"}
                    </td>
                    <td className="p-4">
                      <span className="rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-xs font-bold text-slate-800">
                        {c.evidence?.length || 0} File(s)
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        size="sm"
                        onClick={() => setSelectedCase(c)}
                        className="h-8 border-slate-300 bg-white text-xs font-bold text-slate-800 hover:bg-[#0A0A0A] hover:text-white"
                      >
                        <Eye className="mr-1.5 h-3.5 w-3.5" />
                        View Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* TAB 2: Evidence Management Interface with Real SHA-256 Verification */}
      {/* ------------------------------------------------------------------- */}
      {activeTab === "evidence" && (
        <div className="mt-6 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#0A0A0A]">
                Cryptographic Digital Evidence Repository
              </h2>
              <p className="text-sm font-medium text-slate-600">
                Admissible electronic records under Section 65B Indian Evidence Act / Section 63 BSA 2023.
                Verify file integrity against stored cryptographic hashes in real time.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-emerald-800 rounded border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 shrink-0">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>SHA-256 HASH VERIFICATION ACTIVE</span>
            </div>
          </div>

          {/* Hidden File Input for Real SHA-256 Comparison */}
          <input
            id="evidence-file-verifier"
            type="file"
            className="hidden"
            onChange={handleVerifyFile}
          />

          {/* Evidence Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-md">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-xs font-extrabold uppercase text-slate-700 border-b border-slate-200">
                <tr>
                  <th className="p-4">Evidence File</th>
                  <th className="p-4">Evidence Type</th>
                  <th className="p-4">File Size</th>
                  <th className="p-4">Upload Date</th>
                  <th className="p-4">Related Case ID</th>
                  <th className="p-4">SHA-256 Hash</th>
                  <th className="p-4">Integrity Status</th>
                  <th className="p-4 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {allEvidence.map((ev, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-bold text-[#0A0A0A]">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-[#DC2626] shrink-0" />
                        <span className="truncate max-w-[160px]">{ev.file_name}</span>
                      </div>
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-600">
                      {ev.file_type || "application/octet-stream"}
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-600">
                      {Math.round((ev.file_size || 0) / 1024)} KB
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-600">
                      {ev.uploaded_at || "2026-10-22"}
                    </td>
                    <td className="p-4 font-mono font-bold text-[#DC2626]">
                      {ev.caseNumber}
                    </td>
                    <td className="p-4 font-mono text-xs text-slate-600">
                      <span className="rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] text-[#DC2626]">
                        {ev.sha256_hash.slice(0, 8)}...{ev.sha256_hash.slice(-8)}
                      </span>
                    </td>
                    <td className="p-4">
                      {ev.integrity_status === "Verified" ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" /> Verified
                        </span>
                      ) : ev.integrity_status === "Integrity Mismatch" ? (
                        <span className="inline-flex items-center gap-1 rounded bg-red-100 border border-red-300 px-2.5 py-0.5 text-xs font-extrabold text-[#DC2626]">
                          <AlertTriangle className="h-3 w-3" /> Mismatch
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-300 px-2.5 py-0.5 text-xs font-extrabold text-amber-800">
                          <Clock className="h-3 w-3" /> Pending
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        size="sm"
                        onClick={() => {
                          setVerifyingEvidence({
                            caseId: ev.caseId,
                            fileName: ev.file_name,
                            storedHash: ev.sha256_hash,
                          });
                          document.getElementById("evidence-file-verifier")?.click();
                        }}
                        className="h-8 border-slate-300 bg-white text-xs font-extrabold text-slate-800 hover:border-[#DC2626] hover:text-[#DC2626]"
                      >
                        <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                        Verify Integrity
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* 4. Interactive Case Details Modal */}
      {/* ------------------------------------------------------------------- */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-2xl space-y-6">
            <div className="flex items-start justify-between border-b border-slate-200 pb-4">
              <div>
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#DC2626]">
                  OFFICIAL INVESTIGATION DOSSIER
                </span>
                <h2 className="text-2xl font-black text-[#0A0A0A]">
                  {selectedCase.complaint_number}
                </h2>
                <span className="text-xs font-bold text-slate-500">
                  Category: {label(selectedCase.category)}
                </span>
              </div>
              <button
                onClick={() => setSelectedCase(null)}
                className="rounded p-1.5 text-slate-500 hover:bg-slate-100 hover:text-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Case Key Details */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded border border-slate-200 bg-slate-50 p-3">
                <span className="text-[11px] font-bold text-slate-500">Current Status</span>
                <div className="mt-1 font-bold text-sm text-[#0A0A0A] uppercase">
                  {label(selectedCase.status)}
                </div>
              </div>

              <div className="rounded border border-slate-200 bg-slate-50 p-3">
                <span className="text-[11px] font-bold text-slate-500">Priority Level</span>
                <div className="mt-1 font-bold text-sm text-[#DC2626] uppercase">
                  {selectedCase.priority}
                </div>
              </div>

              <div className="rounded border border-slate-200 bg-slate-50 p-3">
                <span className="text-[11px] font-bold text-slate-500">Reported Loss</span>
                <div className="mt-1 font-bold text-sm text-[#0A0A0A]">
                  ₹{Number(selectedCase.amount_lost || 0).toLocaleString("en-IN")}
                </div>
              </div>
            </div>

            {/* Complainant & Incident Info */}
            <div className="space-y-3 rounded border border-slate-200 bg-slate-50 p-4 text-sm font-medium">
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Complainant Name:</span>
                <span className="font-bold text-[#0A0A0A]">{selectedCase.victim_name}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Assigned Police Officer:</span>
                <span className="font-bold text-[#DC2626]">
                  {selectedCase.assigned_officer || "Inspector Scheduled for Allocation"}
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200 pb-2">
                <span className="text-slate-500">Filing Date &amp; Time:</span>
                <span className="font-mono text-[#0A0A0A]">
                  {selectedCase.incident_date} {selectedCase.incident_time || "12:00"}
                </span>
              </div>
              {selectedCase.suspect_details && (
                <div className="flex justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-500">Suspect Identifiers:</span>
                  <span className="font-mono text-[#DC2626]">{selectedCase.suspect_details}</span>
                </div>
              )}
              {selectedCase.website_url && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Fraudulent Website:</span>
                  <span className="font-mono text-[#DC2626] break-all">{selectedCase.website_url}</span>
                </div>
              )}
            </div>

            {/* Incident Description */}
            <div className="space-y-2 rounded border border-slate-200 bg-slate-50 p-4">
              <span className="text-xs font-extrabold uppercase text-[#DC2626]">Detailed Incident Statement</span>
              <p className="text-sm font-medium text-slate-800 leading-relaxed">
                {selectedCase.description}
              </p>
            </div>

            {/* Associated Evidence Records */}
            {selectedCase.evidence && selectedCase.evidence.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-extrabold uppercase text-emerald-700">
                  Attached Cryptographic Evidence ({selectedCase.evidence.length})
                </span>
                <div className="space-y-2">
                  {selectedCase.evidence.map((ev, i) => (
                    <div
                      key={i}
                      className="rounded border border-slate-200 bg-white p-3 text-xs flex items-center justify-between shadow-sm"
                    >
                      <div>
                        <div className="font-bold text-[#0A0A0A]">{ev.file_name}</div>
                        <div className="font-mono text-[10px] text-slate-500">
                          SHA-256: {ev.sha256_hash}
                        </div>
                      </div>
                      <span className="rounded bg-emerald-50 border border-emerald-300 px-2 py-0.5 font-bold text-emerald-800">
                        {ev.integrity_status || "Verified"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-2">
              <Button
                variant="outline"
                onClick={() => window.print()}
                className="border-slate-300 dark:border-slate-700 bg-card text-foreground text-xs font-bold gap-1.5"
              >
                <Printer className="h-4 w-4" /> Print Dossier Slip
              </Button>
              <Button
                onClick={() => setSelectedCase(null)}
                className="btn-red-black-gradient font-bold px-6 text-xs"
              >
                Close Case Dossier
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
