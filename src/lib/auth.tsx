import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type AppRole = "citizen" | "investigator" | "legal_officer" | "admin";

export interface DemoUserProfile {
  id: string;
  email: string;
  user_metadata: {
    full_name: string;
    phone?: string;
    role: AppRole;
  };
}

export function setDemoAuthUser(role: AppRole = "citizen") {
  const roleNames: Record<AppRole, string> = {
    citizen: "Rajesh Kumar (Citizen)",
    investigator: "Inspector Vikram Shinde (Cyber PS)",
    legal_officer: "Adv. Ananya Sen (Legal Officer)",
    admin: "Command Center Admin (CyberSuraksha)",
  };

  const demoUser = {
    id: `demo-${role}-uuid-12345678`,
    email: `${role}@cybersuraksha.gov.in`,
    app_metadata: { role, provider: "demo" },
    user_metadata: {
      full_name: roleNames[role],
      role,
      phone: "+91 98765 43210",
    },
    created_at: new Date().toISOString(),
  };

  localStorage.setItem(
    "cybersuraksha_demo_user",
    JSON.stringify({ user: demoUser, roles: [role] }),
  );
  window.dispatchEvent(new Event("cybersuraksha-auth-change"));
  return demoUser;
}

export function clearDemoAuthUser() {
  localStorage.removeItem("cybersuraksha_demo_user");
  window.dispatchEvent(new Event("cybersuraksha-auth-change"));
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const checkDemoOrSupabase = async () => {
      // 1. Check if demo session exists
      const demoRaw =
        typeof window !== "undefined" ? localStorage.getItem("cybersuraksha_demo_user") : null;
      if (demoRaw) {
        try {
          const parsed = JSON.parse(demoRaw);
          if (active && parsed?.user) {
            setUser(parsed.user as User);
            setRoles(parsed.roles || ["citizen"]);
            setLoading(false);
            return;
          }
        } catch {
          // Fall through
        }
      }

      // 2. Fall back to Supabase session
      try {
        const { data } = await supabase.auth.getSession();
        const u = data.session?.user ?? null;
        if (active) {
          setUser(u);
          if (u) {
            try {
              const { data: roleData } = await supabase
                .from("user_roles")
                .select("role")
                .eq("user_id", u.id);
              if (active) setRoles((roleData ?? []).map((r) => r.role as AppRole));
            } catch {
              if (active) setRoles(["citizen"]);
            }
          } else {
            setRoles([]);
          }
          setLoading(false);
        }
      } catch {
        if (active) setLoading(false);
      }
    };

    checkDemoOrSupabase();

    const handleAuthEvent = () => checkDemoOrSupabase();
    window.addEventListener("cybersuraksha-auth-change", handleAuthEvent);

    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      if (s?.user) {
        setUser(s.user);
        setLoading(false);
      } else {
        checkDemoOrSupabase();
      }
    });

    return () => {
      active = false;
      window.removeEventListener("cybersuraksha-auth-change", handleAuthEvent);
      sub.subscription.unsubscribe();
    };
  }, []);

  const isStaff = roles.some((r) => r !== "citizen");
  return {
    user,
    roles,
    isStaff,
    isAdmin: roles.includes("admin"),
    isInvestigator: roles.includes("investigator"),
    isLegalOfficer: roles.includes("legal_officer"),
    loading,
  };
}

export const CATEGORIES = [
  "phishing",
  "online_fraud",
  "upi_fraud",
  "credit_card_fraud",
  "social_media_scam",
  "identity_theft",
  "cyber_bullying",
  "ransomware",
  "malware_attack",
  "fake_job_scam",
  "investment_scam",
  "crypto_scam",
  "apk_malware",
  "other",
] as const;

export const STATUSES = [
  "submitted",
  "under_review",
  "investigation_started",
  "evidence_verification",
  "legal_processing",
  "court_proceedings",
  "closed",
] as const;

export const label = (s: string) => s.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

// SHA-256 Digital Evidence Integrity Verification
export async function sha256Hex(file: File | ArrayBuffer): Promise<string> {
  const buf = file instanceof File ? await file.arrayBuffer() : file;
  const hashBuf = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
