import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth, clearDemoAuthUser } from "@/lib/auth";
import { ThemeToggle } from "@/components/ThemeToggle";

const linkCls = "text-sm font-bold text-muted-foreground hover:text-primary transition-colors";
const active = { className: "text-primary font-black" };

export function SiteHeader() {
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();

  const signOut = async () => {
    clearDemoAuthUser();
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur shadow-xs transition-colors duration-200 print:hidden">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link to="/" className="flex items-center text-xl font-display font-black tracking-tight text-foreground hover:text-primary transition-colors">
          Cyber<span className="text-primary">Suraksha</span>
        </Link>
        <nav className="hidden flex-1 items-center gap-5 md:flex">
          <Link
            to="/shield"
            className="text-sm font-bold text-primary hover:underline flex items-center gap-1 transition-colors"
            activeProps={active}
          >
            <ShieldCheck className="h-4 w-4" /> CyberShield
          </Link>
          <Link to="/shield/checker" className={linkCls} activeProps={active}>
            Scam Checker
          </Link>
          <Link to="/shield/alerts" className={linkCls} activeProps={active}>
            Threat Alerts
          </Link>
          <Link to="/legal" className={linkCls} activeProps={active}>
            Cyber Law
          </Link>
          <Link to="/tools/url-checker" className={linkCls} activeProps={active}>
            URL Checker
          </Link>
          <Link to="/tools/apk-checker" className={linkCls} activeProps={active}>
            APK Checker
          </Link>
          {user && (
            <Link to="/dashboard" className={linkCls} activeProps={active}>
              Dashboard
            </Link>
          )}
          {user && (
            <Link to="/iccrs" className={linkCls} activeProps={active}>
              ICCRS
            </Link>
          )}
          {isAdmin && (
            <a href="/admin" className={linkCls}>
              Admin
            </a>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2.5">
          <ThemeToggle />
          {user ? (
            <>
              <span className="hidden text-xs font-semibold text-muted-foreground sm:inline">{user.email}</span>
              <Button size="sm" variant="outline" className="font-bold border-border bg-card text-foreground hover:bg-accent" onClick={signOut}>
                Sign out
              </Button>
            </>
          ) : (
            <Button size="sm" className="btn-red-black-gradient font-bold" asChild>
              <Link to="/auth">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
