import { createMiddleware } from "@tanstack/react-start";
import { supabase } from "./client";

export const attachSupabaseAuth = createMiddleware({ type: "function" }).client(
  async ({ next }) => {
    let token: string | undefined;
    try {
      const { data } = await supabase.auth.getSession();
      token = data.session?.access_token;
    } catch {
      // Ignore
    }

    if (!token && typeof window !== "undefined") {
      const demoUser = localStorage.getItem("cybersuraksha_demo_user");
      if (demoUser) {
        try {
          const parsed = JSON.parse(demoUser);
          const role = parsed.roles?.[0] || "citizen";
          token = `demo_cybersuraksha_${role}_token_session`;
        } catch {
          token = "demo_cybersuraksha_citizen_token_session";
        }
      }
    }

    return next({
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  },
);
