import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { legalAssist } from "@/lib/ai.functions";
import { useAuth } from "@/lib/auth";
import { INDIAN_CYBER_LAWS, type LawSectionItem } from "@/lib/ml-models";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Scale, BookOpen, Search, ShieldCheck, ArrowRight, Sparkles } from "lucide-react";
import { ModelBenchmarkTables } from "@/components/ModelBenchmarkTables";

export const Route = createFileRoute("/legal")({
  head: () => ({
    meta: [
      { title: "Indian Cyber Law Guide & AI Legal Assistant — CyberSuraksha" },
      {
        name: "description",
        content:
          "Search IT Act 2000 and BNS 2023 sections on cyber offences, punishments and fines, and ask the legal information assistant.",
      },
      { property: "og:title", content: "Indian Cyber Law Guide — CyberSuraksha" },
      { property: "og:description", content: "IT Act and BNS cyber offence sections explained." },
    ],
  }),
  component: Legal,
});

type Answer = {
  answer: string;
  sections?: { law: string; section: string; why: string }[];
  next_steps?: string[];
};

function Legal() {
  const { user } = useAuth();
  const ask = useServerFn(legalAssist);
  const [q, setQ] = useState("");
  const [question, setQuestion] = useState("");
  const [ans, setAns] = useState<Answer | null>(null);
  const [busy, setBusy] = useState(false);

  const { data: laws = INDIAN_CYBER_LAWS } = useQuery<LawSectionItem[]>({
    queryKey: ["laws"],
    initialData: INDIAN_CYBER_LAWS,
    staleTime: 1000 * 60 * 10,
    queryFn: async () => {
      try {
        const { data, error } = await supabase.from("law_sections").select("*").order("law_name");
        if (!error && data && data.length > 0) {
          // Merge DB rows with local INDIAN_CYBER_LAWS so keywords & sections are always complete
          const dbRows = data as unknown as LawSectionItem[];
          const seen = new Set(dbRows.map((d) => `${d.law_name}:${d.section_number}`));
          const extra = INDIAN_CYBER_LAWS.filter(
            (l) => !seen.has(`${l.law_name}:${l.section_number}`),
          );
          return [...dbRows, ...extra];
        }
      } catch {
        // Fallback to local static laws
      }
      return INDIAN_CYBER_LAWS;
    },
  });

  const sampleQuestions = [
    "Someone created a fake profile with my photos on Instagram and is demanding money. Which sections apply?",
    "Lost money via an unauthorized UPI collect request disguised as a refund. How does Section 66D protect me?",
    "A caller posed as a police officer on a video call and threatened digital arrest.",
  ];

  const term = q.toLowerCase();
  const list = laws.filter(
    (l) =>
      !term ||
      [
        l.title,
        l.offence,
        l.section_number,
        l.law_name,
        ...(l.keywords || []),
        ...(l.related_crimes || []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(term),
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setBusy(true);
    setAns(null);
    try {
      const res = await ask({ data: { question: question.trim() } });
      setAns(res as Answer);
    } catch (err) {
      toast.error((err as Error).message || "Legal assistant lookup failed");
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          <Scale className="h-3.5 w-3.5" />
          <span>Statutory Penal Provisions: IT Act 2000 & BNS 2023</span>
        </div>
        <h1 className="font-display text-3xl font-bold">Indian Cyber Law & Legal Assistant</h1>
        <p className="text-sm text-muted-foreground max-w-3xl">
          Comprehensive statutory repository of cyber offences under the Information Technology Act,
          2000 and the Bharatiya Nyaya Sanhita (BNS), 2023, along with court procedure and
          punishment matrices.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_390px]">
        <div>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search offence, section or keyword e.g. 66D, cheating, upi, phishing, identity theft..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className="pl-9 h-11"
            />
          </div>

          <div className="mt-4 space-y-3">
            {list.map((l) => (
              <div
                key={l.id || l.section_number}
                className="rounded-lg border bg-card p-4 shadow-sm hover:border-primary/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary">
                    {l.law_name} · Section {l.section_number}
                  </span>
                  {l.jurisdiction && (
                    <Badge
                      variant="outline"
                      className="text-[10px] text-muted-foreground font-mono"
                    >
                      {l.jurisdiction}
                    </Badge>
                  )}
                </div>
                <h3 className="mt-1 font-display font-bold text-base">{l.title}</h3>
                <p className="mt-1 text-sm text-foreground/90 leading-relaxed">{l.offence}</p>

                <div className="mt-3 rounded-md bg-muted/40 p-2.5 text-xs grid grid-cols-1 sm:grid-cols-2 gap-2 border">
                  <div>
                    <strong className="text-foreground">Punishment: </strong>
                    <span className="text-muted-foreground">{l.punishment}</span>
                  </div>
                  {l.fine && (
                    <div>
                      <strong className="text-foreground">Fine: </strong>
                      <span className="text-muted-foreground">{l.fine}</span>
                    </div>
                  )}
                </div>

                {l.procedure_overview && (
                  <p className="mt-2 text-xs text-muted-foreground italic">
                    <strong>Investigation Procedure: </strong> {l.procedure_overview}
                  </p>
                )}
              </div>
            ))}
            {!list.length && (
              <div className="rounded-lg border p-8 text-center text-sm text-muted-foreground">
                No matching legal sections found for "{q}".
              </div>
            )}
          </div>
        </div>

        <aside className="h-fit rounded-lg border bg-card p-5 lg:sticky lg:top-20 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h2 className="font-display text-lg font-bold">Ask AI Legal Assistant</h2>
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Query our legal advisory model on applicable penal sections, bail/cognizance status, and
            step-by-step reporting guidance.
          </p>

          <form onSubmit={submit} className="space-y-3">
            <Textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={4}
              placeholder="Describe what occurred, e.g. Someone is demanding money using morphed photos from an unverified Instagram account..."
              required
            />
            <Button className="w-full h-10" disabled={busy || !question.trim()}>
              {busy ? "Analyzing Legal Penalties…" : "Consult Legal Assistant"}
            </Button>
          </form>

          {/* Preset Sample Queries */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] font-semibold text-muted-foreground">
              Quick sample scenarios:
            </span>
            <div className="space-y-1">
              {sampleQuestions.map((sq, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={async () => {
                    setQuestion(sq);
                    setBusy(true);
                    setAns(null);
                    try {
                      const res = await ask({ data: { question: sq } });
                      setAns(res as Answer);
                    } catch (err) {
                      toast.error((err as Error).message || "Legal assistant lookup failed");
                    }
                    setBusy(false);
                  }}
                  className="w-full text-left rounded border bg-muted/30 hover:bg-muted p-2 text-[11px] text-muted-foreground hover:text-foreground transition-colors line-clamp-2"
                >
                  "{sq}"
                </button>
              ))}
            </div>
          </div>

          {ans && (
            <div className="mt-4 space-y-3 rounded-lg border border-primary/20 bg-primary/5 p-4 text-xs animate-in fade-in duration-300">
              <strong className="text-primary font-bold text-sm block">Statutory Guidance:</strong>
              <p className="leading-relaxed">{ans.answer}</p>

              {ans.sections?.map((s, idx) => (
                <div key={idx} className="rounded bg-background border p-2.5 space-y-1">
                  <strong className="text-foreground text-xs block">
                    {s.law} — {s.section}
                  </strong>
                  <p className="text-muted-foreground text-[11px] leading-relaxed">{s.why}</p>
                </div>
              ))}

              {!!ans.next_steps?.length && (
                <div className="border-t pt-2 space-y-1">
                  <strong className="text-foreground text-xs block">Required Action Steps:</strong>
                  <ul className="list-disc pl-4 space-y-1 text-muted-foreground">
                    {ans.next_steps.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* Model Benchmark & Legal Section Mapping Accuracy Tables */}
      <div className="mt-12">
        <ModelBenchmarkTables showDetection={true} showLegal={true} />
      </div>
    </div>
  );
}
