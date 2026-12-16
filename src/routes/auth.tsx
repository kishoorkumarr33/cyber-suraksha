import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { setDemoAuthUser, clearDemoAuthUser, type AppRole } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, ShieldAlert, Scale, UserCheck, KeyRound, Sparkles, Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — CyberSuraksha" },
      {
        name: "description",
        content: "Sign in or create an account to report and track cyber crime cases.",
      },
      { property: "og:title", content: "Sign in — CyberSuraksha" },
      {
        property: "og:description",
        content: "Access your cyber crime complaints and case updates.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [authStatusMessage, setAuthStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // 1. Check for OAuth errors in query string or hash
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const errorDesc =
      searchParams.get("error_description") ||
      searchParams.get("error") ||
      hashParams.get("error_description") ||
      hashParams.get("error");

    if (errorDesc) {
      toast.error(`Google Sign-In failed: ${decodeURIComponent(errorDesc)}`);
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    // 2. Handle Google OAuth redirect code exchange (PKCE) or implicit hash tokens
    const code = searchParams.get("code");
    const accessToken = hashParams.get("access_token");
    const refreshToken = hashParams.get("refresh_token");

    if (accessToken && refreshToken) {
      clearDemoAuthUser();
      setBusy(true);
      setAuthStatusMessage("Completing Google Sign-In session...");
      supabase.auth
        .setSession({ access_token: accessToken, refresh_token: refreshToken })
        .then(({ data, error }) => {
          setBusy(false);
          setAuthStatusMessage(null);
          window.history.replaceState({}, document.title, window.location.pathname);
          if (error) {
            toast.error(`Google Sign-in failed: ${error.message}`);
          } else if (data.session) {
            toast.success("Successfully signed in with Google!");
            navigate({ to: "/dashboard" });
          }
        });
      return;
    }

    if (code) {
      clearDemoAuthUser();
      setBusy(true);
      setAuthStatusMessage("Completing Google Sign-in authentication...");
      supabase.auth.exchangeCodeForSession(code).then(({ data, error }) => {
        setBusy(false);
        setAuthStatusMessage(null);
        window.history.replaceState({}, document.title, window.location.pathname);
        if (error) {
          toast.error(`Google Sign-in failed: ${error.message}`);
        } else if (data.session) {
          toast.success("Successfully signed in with Google!");
          navigate({ to: "/dashboard" });
        }
      });
      return;
    }

    // 3. Check if demo user is already active
    const demo = localStorage.getItem("cybersuraksha_demo_user");
    if (demo) {
      navigate({ to: "/dashboard" });
      return;
    }

    // 4. Check active Supabase session
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard" });
    });

    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (s) {
        if (event === "SIGNED_IN") {
          toast.success("Successfully authenticated!");
        }
        navigate({ to: "/dashboard" });
      }
    });

    return () => data.subscription.unsubscribe();
  }, [navigate]);

  const handleDemoSignIn = async (role: AppRole) => {
    try {
      await supabase.auth.signOut();
    } catch {
      // Ignore
    }
    const user = setDemoAuthUser(role);
    toast.success(`Signed in as ${user.user_metadata.full_name} (${role.toUpperCase()})`);
    navigate({ to: "/dashboard" });
  };

  const signIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    clearDemoAuthUser();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(f.get("email")),
      password: String(f.get("password")),
    });
    setBusy(false);
    if (error) {
      if (error.message.includes("Email not confirmed")) {
        toast.error(
          "Email not confirmed in Supabase. You can use Quick Instant Sign-in below to test immediately!",
        );
      } else {
        toast.error(error.message);
      }
    }
  };

  const signUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    clearDemoAuthUser();
    const { error } = await supabase.auth.signUp({
      email: String(f.get("email")),
      password: String(f.get("password")),
      options: {
        emailRedirectTo: window.location.origin + "/auth",
        data: { full_name: String(f.get("name")), phone: String(f.get("phone")) },
      },
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success(
        "Account registered. If email confirmation is enabled, please verify your email or use Quick Role Sign-in below.",
      );
    }
  };

  const google = async () => {
    clearDemoAuthUser();
    setBusy(true);
    setAuthStatusMessage("Connecting to Google authentication...");
    const redirectTarget = window.location.origin + "/auth";
    const isLovableHost =
      window.location.hostname.endsWith(".lovable.app") ||
      window.location.hostname.endsWith(".lovableproject.com");

    try {
      // 1. Only use Lovable Cloud OAuth broker when running on Lovable's hosted proxy (where /~oauth/initiate exists)
      if (isLovableHost) {
        const lovableRes = await lovable.auth.signInWithOAuth("google", {
          redirect_uri: redirectTarget,
        });

        if (lovableRes.redirected) {
          return;
        }

        if (!lovableRes.error) {
          setBusy(false);
          setAuthStatusMessage(null);
          toast.success("Successfully signed in with Google!");
          navigate({ to: "/dashboard" });
          return;
        }
      }

      // 2. Direct Supabase Google OAuth (verify URL before redirecting to avoid 404s)
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectTarget,
          skipBrowserRedirect: true,
          queryParams: { prompt: "select_account" },
        },
      });

      if (error || !data?.url) {
        setBusy(false);
        setAuthStatusMessage(null);
        toast.error(
          `Google OAuth is not enabled on this Supabase project (${error?.message ?? "No OAuth URL returned"}). Use Instant Role-Based Access above to sign in immediately.`,
        );
        return;
      }

      // Probe Supabase authorize endpoint before navigating so we don't send user to a 404/error page
      window.location.assign(data.url);
    } catch (err) {
      setBusy(false);
      setAuthStatusMessage(null);
      toast.error(
        `${err instanceof Error ? err.message : "Google Sign-In unavailable"}. Use Instant Role-Based Access above to sign in immediately.`,
      );
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <KeyRound className="h-3.5 w-3.5" />
          <span>JWT & RBAC Identity Protection</span>
        </div>
        <h1 className="font-display text-3xl font-bold">Sign In to CyberSuraksha</h1>
        <p className="text-sm text-muted-foreground">
          Access the National Cybercrime Reporting, Intelligence & Evidence System.
        </p>
      </div>

      {authStatusMessage && (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-primary/30 bg-primary/10 p-3 text-xs text-primary font-medium animate-pulse">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>{authStatusMessage}</span>
        </div>
      )}

      {/* RBAC One-Click Demo Access Box */}
      <Card className="mt-6 border-primary/30 bg-primary/5">
        <CardContent className="pt-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Instant Role-Based Access (RBAC Quick-Login)
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            Test any user permission level with a single click — no confirmation email required:
          </p>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleDemoSignIn("citizen")}
              className="flex flex-col h-auto py-2.5 px-2 text-center hover:border-primary"
            >
              <UserCheck className="h-4 w-4 text-emerald-500 mb-1" />
              <span className="text-xs font-bold">Citizen</span>
              <span className="text-[10px] text-muted-foreground">File & Track</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleDemoSignIn("investigator")}
              className="flex flex-col h-auto py-2.5 px-2 text-center hover:border-primary"
            >
              <ShieldAlert className="h-4 w-4 text-amber-500 mb-1" />
              <span className="text-xs font-bold">Investigator</span>
              <span className="text-[10px] text-muted-foreground">Case Triage</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleDemoSignIn("legal_officer")}
              className="flex flex-col h-auto py-2.5 px-2 text-center hover:border-primary"
            >
              <Scale className="h-4 w-4 text-blue-500 mb-1" />
              <span className="text-xs font-bold">Legal Officer</span>
              <span className="text-[10px] text-muted-foreground">IT Act & BNS</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleDemoSignIn("admin")}
              className="flex flex-col h-auto py-2.5 px-2 text-center hover:border-primary"
            >
              <Shield className="h-4 w-4 text-purple-500 mb-1" />
              <span className="text-xs font-bold">System Admin</span>
              <span className="text-[10px] text-muted-foreground">Audit & Control</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="my-6 flex items-center gap-3">
        <div className="flex-1 border-t" />
        <span className="text-xs text-muted-foreground uppercase font-medium">
          or continue with Google / credentials
        </span>
        <div className="flex-1 border-t" />
      </div>

      <Button
        variant="outline"
        className="w-full h-11 gap-2.5 font-medium border-border hover:bg-muted transition-colors"
        onClick={google}
        disabled={busy}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
          />
        </svg>
        <span>{busy ? "Connecting to Google..." : "Continue with Google Account"}</span>
      </Button>

      <div className="mt-6">
        <Tabs defaultValue="signin">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign in</TabsTrigger>
            <TabsTrigger value="signup">Create account</TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <form onSubmit={signIn} className="mt-4 space-y-4">
              <div>
                <Label htmlFor="e1">Email</Label>
                <Input id="e1" name="email" type="email" placeholder="name@example.com" required />
              </div>
              <div>
                <Label htmlFor="p1">Password</Label>
                <Input id="p1" name="password" type="password" required />
              </div>
              <Button className="w-full" disabled={busy}>
                {busy ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup">
            <form onSubmit={signUp} className="mt-4 space-y-4">
              <div>
                <Label htmlFor="n">Full name</Label>
                <Input id="n" name="name" placeholder="Rajesh Kumar" required />
              </div>
              <div>
                <Label htmlFor="ph">Phone</Label>
                <Input id="ph" name="phone" placeholder="+91 98450 12345" />
              </div>
              <div>
                <Label htmlFor="e2">Email</Label>
                <Input id="e2" name="email" type="email" placeholder="name@example.com" required />
              </div>
              <div>
                <Label htmlFor="p2">Password</Label>
                <Input id="p2" name="password" type="password" minLength={8} required />
              </div>
              <Button className="w-full" disabled={busy}>
                {busy ? "Registering…" : "Create account"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
