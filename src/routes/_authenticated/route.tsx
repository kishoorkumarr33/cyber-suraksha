import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    // 0. Public tools (URL Checker, APK Checker) can be accessed by everyone without login
    if (location.pathname.startsWith("/tools/")) {
      return { user: null };
    }

    // 1. Check local demo session
    if (typeof window !== "undefined") {
      const demoUser = localStorage.getItem("cybersuraksha_demo_user");
      if (demoUser) {
        try {
          const parsed = JSON.parse(demoUser);
          if (parsed?.user) return { user: parsed.user };
        } catch {
          // Fall through
        }
      }
    }

    // 2. Check Supabase session
    try {
      const { data, error } = await supabase.auth.getUser();
      if (!error && data?.user) {
        return { user: data.user };
      }
    } catch {
      // Ignored
    }

    throw redirect({ to: "/auth" });
  },
  component: () => <Outlet />,
});
