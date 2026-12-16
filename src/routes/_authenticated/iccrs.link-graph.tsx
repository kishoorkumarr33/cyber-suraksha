import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useRef, useCallback, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { label } from "@/lib/auth";
import { GitFork, Info, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/iccrs/link-graph")({
  head: () => ({
    meta: [
      { title: "Cybercrime Link Graph — CyberSuraksha ICCRS" },
      {
        name: "description",
        content:
          "Discover hidden connections between cybercrime complaints through shared phone numbers, emails, URLs and UPI IDs.",
      },
    ],
  }),
  component: LinkGraph,
});

// ── types ──────────────────────────────────────────────────────────────────
type Complaint = {
  id: string;
  complaint_number: string;
  victim_name: string;
  category: string;
  priority: string;
  suspect_mobile: string | null;
  suspect_email: string | null;
  website_url: string | null;
  suspect_details: string | null;
};

type Node = {
  id: string;
  kind: "complaint" | "indicator";
  label: string;
  sub?: string;
  priority?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

type Edge = {
  source: string;
  target: string;
  kind: string;
};

// ── colour helpers ──────────────────────────────────────────────────────────
const PRIORITY_CLR: Record<string, string> = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#22c55e",
};

const IND_CLR: Record<string, string> = {
  phone: "#8b5cf6",
  email: "#06b6d4",
  url: "#f43f5e",
  upi: "#10b981",
};

// ── indicator extraction ────────────────────────────────────────────────────
function extractIndicators(c: Complaint): { key: string; kind: string }[] {
  const out: { key: string; kind: string }[] = [];
  if (c.suspect_mobile) out.push({ key: c.suspect_mobile.trim(), kind: "phone" });
  if (c.suspect_email) out.push({ key: c.suspect_email.trim().toLowerCase(), kind: "email" });
  if (c.website_url) {
    try {
      const host = new URL(c.website_url).hostname.replace(/^www\./, "");
      out.push({ key: host, kind: "url" });
    } catch {
      out.push({ key: c.website_url.trim(), kind: "url" });
    }
  }
  // extract UPI IDs from suspect_details
  const upiRe = /[\w.\-@]+@[a-z]+/gi;
  const matches = c.suspect_details?.match(upiRe) ?? [];
  matches.forEach((m) => out.push({ key: m.toLowerCase(), kind: "upi" }));
  return out;
}

// ── force layout (very simplified) ─────────────────────────────────────────
function runForce(nodes: Node[], edges: Edge[], steps = 120) {
  const W = 900,
    H = 620;
  const k = Math.sqrt((W * H) / Math.max(nodes.length, 1)) * 0.6;
  for (let s = 0; s < steps; s++) {
    // repulsion
    for (let i = 0; i < nodes.length; i++) {
      const ni = nodes[i];
      if (!ni) continue;
      for (let j = i + 1; j < nodes.length; j++) {
        const nj = nodes[j];
        if (!nj) continue;
        const dx = nj.x - ni.x || 0.1;
        const dy = nj.y - ni.y || 0.1;
        const d = Math.sqrt(dx * dx + dy * dy) || 1;
        const f = (k * k) / d;
        ni.vx -= (dx / d) * f * 0.04;
        ni.vy -= (dy / d) * f * 0.04;
        nj.vx += (dx / d) * f * 0.04;
        nj.vy += (dy / d) * f * 0.04;
      }
    }
    // attraction
    edges.forEach((e) => {
      const s = nodes.find((n) => n.id === e.source);
      const t = nodes.find((n) => n.id === e.target);
      if (!s || !t) return;
      const dx = t.x - s.x;
      const dy = t.y - s.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const f = (d * d) / k;
      s.vx += (dx / d) * f * 0.04;
      s.vy += (dy / d) * f * 0.04;
      t.vx -= (dx / d) * f * 0.04;
      t.vy -= (dy / d) * f * 0.04;
    });
    // damping + bounds
    nodes.forEach((n) => {
      n.vx *= 0.8;
      n.vy *= 0.8;
      n.x = Math.max(60, Math.min(W - 60, n.x + n.vx));
      n.y = Math.max(40, Math.min(H - 40, n.y + n.vy));
    });
  }
}

// ── component ────────────────────────────────────────────────────────────────
function LinkGraph() {
  const [selected, setSelected] = useState<Node | null>(null);
  const [zoom, setZoom] = useState(1);
  const svgRef = useRef<SVGSVGElement>(null);

  const { data: complaints = [], isLoading } = useQuery({
    queryKey: ["complaints-graph"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("complaints")
        .select(
          "id, complaint_number, victim_name, category, priority, suspect_mobile, suspect_email, website_url, suspect_details",
        )
        .order("created_at", { ascending: false })
        .limit(120);
      if (error) throw error;
      return data as Complaint[];
    },
  });

  // ── build graph ─────────────────────────────────────────────────────────
  const { nodes, edges, linkedPairs } = useCallback(() => {
    const indicatorMap = new Map<string, string[]>(); // indicator key → complaint ids
    const indicatorKind = new Map<string, string>();

    complaints.forEach((c) => {
      extractIndicators(c).forEach(({ key, kind }) => {
        if (!key) return;
        const list = indicatorMap.get(key) ?? [];
        list.push(c.id);
        indicatorMap.set(key, list);
        indicatorKind.set(key, kind);
      });
    });

    const nodes: Node[] = [];
    const edges: Edge[] = [];
    const linkedPairs = new Set<string>();
    const W = 900,
      H = 620;

    // complaint nodes
    complaints.forEach((c, i) => {
      const angle = (i / complaints.length) * 2 * Math.PI;
      nodes.push({
        id: c.id,
        kind: "complaint",
        label: c.complaint_number,
        sub: label(c.category),
        priority: c.priority,
        x: W / 2 + Math.cos(angle) * 280 + (Math.random() - 0.5) * 30,
        y: H / 2 + Math.sin(angle) * 240 + (Math.random() - 0.5) * 30,
        vx: 0,
        vy: 0,
      });
    });

    // indicator nodes for shared indicators only
    indicatorMap.forEach((cIds, key) => {
      if (cIds.length < 2) return;
      const kind = indicatorKind.get(key) ?? "phone";
      nodes.push({
        id: `ind:${key}`,
        kind: "indicator",
        label: key.length > 20 ? key.slice(0, 18) + "…" : key,
        sub: kind,
        x: W / 2 + (Math.random() - 0.5) * 200,
        y: H / 2 + (Math.random() - 0.5) * 160,
        vx: 0,
        vy: 0,
      });
      cIds.forEach((cId) => {
        edges.push({ source: cId, target: `ind:${key}`, kind });
      });
      // track linked pairs
      for (let i = 0; i < cIds.length; i++)
        for (let j = i + 1; j < cIds.length; j++)
          linkedPairs.add([cIds[i], cIds[j]].sort().join("|"));
    });

    runForce(nodes, edges);
    return { nodes, edges, linkedPairs };
  }, [complaints])();

  // ── pan/drag ─────────────────────────────────────────────────────────────
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragging = useRef<{
    startX: number;
    startY: number;
    panStart: { x: number; y: number };
  } | null>(null);

  const onMouseDown = (e: React.MouseEvent) => {
    if ((e.target as SVGElement).closest(".graph-node")) return;
    dragging.current = { startX: e.clientX, startY: e.clientY, panStart: { ...pan } };
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragging.current) return;
    setPan({
      x: dragging.current.panStart.x + (e.clientX - dragging.current.startX),
      y: dragging.current.panStart.y + (e.clientY - dragging.current.startY),
    });
  };
  const onMouseUp = () => {
    dragging.current = null;
  };

  const reset = () => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  // ── selected node connections ────────────────────────────────────────────
  const connectedIds = new Set<string>();
  if (selected) {
    edges.forEach((e) => {
      if (e.source === selected.id) connectedIds.add(e.target);
      if (e.target === selected.id) connectedIds.add(e.source);
    });
  }

  const linkedCount = linkedPairs.size;
  const sharedNodes = nodes.filter((n) => n.kind === "indicator");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <GitFork className="h-6 w-6 text-accent" />
            <h1 className="font-display text-3xl font-bold">AI Cybercrime Link Graph</h1>
          </div>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Connections between complaints sharing the same phone number, email, website or UPI ID.
            Clusters may indicate coordinated scam campaigns.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => setZoom((z) => Math.min(z + 0.2, 3))}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setZoom((z) => Math.max(z - 0.2, 0.3))}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button size="sm" variant="outline" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { k: "Total complaints", v: complaints.length },
          { k: "Shared indicators", v: sharedNodes.length },
          { k: "Linked pairs", v: linkedCount },
          { k: "Unique connections", v: edges.length },
        ].map(({ k, v }) => (
          <div key={k} className="rounded-lg border bg-card p-3">
            <div className="text-xs text-muted-foreground">{k}</div>
            <div className="font-display text-2xl font-bold">{v}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {/* Graph canvas */}
        <div
          className="relative overflow-hidden rounded-xl border bg-card"
          style={{ height: 620, cursor: "grab" }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        >
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              Building link graph…
            </div>
          )}
          {!isLoading && nodes.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-center text-muted-foreground">
              <GitFork className="h-10 w-10 opacity-30" />
              <p>No complaints yet. File a complaint to see the link graph.</p>
            </div>
          )}
          {!isLoading && sharedNodes.length === 0 && complaints.length > 0 && (
            <div className="absolute top-4 left-4 right-4 rounded-lg border border-yellow-500/40 bg-yellow-500/10 p-3 text-sm text-yellow-700 dark:text-yellow-300">
              <Info className="inline h-4 w-4 mr-1" />
              No shared indicators found yet. Connections appear when multiple complaints share the
              same phone, email, URL or UPI ID.
            </div>
          )}
          <svg
            ref={svgRef}
            width="100%"
            height="100%"
            viewBox="0 0 900 620"
            className="select-none"
          >
            <g
              transform={`translate(${pan.x},${pan.y}) scale(${zoom})`}
              style={{ transformOrigin: "450px 310px" }}
            >
              {/* Edges */}
              <g>
                {edges.map((e, i) => {
                  const s = nodes.find((n) => n.id === e.source);
                  const t = nodes.find((n) => n.id === e.target);
                  if (!s || !t) return null;
                  const isHighlighted =
                    selected && (e.source === selected.id || e.target === selected.id);
                  return (
                    <line
                      key={i}
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke={isHighlighted ? (IND_CLR[e.kind] ?? "#7c3aed") : "#e2e8f0"}
                      strokeWidth={isHighlighted ? 2 : 1}
                      strokeOpacity={selected && !isHighlighted ? 0.15 : 0.7}
                    />
                  );
                })}
              </g>
              {/* Nodes */}
              <g>
                {nodes.map((n) => {
                  const isSelected = selected?.id === n.id;
                  const isConnected = connectedIds.has(n.id);
                  const dim = !!selected && !isSelected && !isConnected;
                  if (n.kind === "complaint") {
                    const clr = PRIORITY_CLR[n.priority ?? "low"] ?? "#64748b";
                    return (
                      <g
                        key={n.id}
                        className="graph-node"
                        style={{ cursor: "pointer", opacity: dim ? 0.2 : 1 }}
                        onClick={() => setSelected(isSelected ? null : n)}
                        transform={`translate(${n.x},${n.y})`}
                      >
                        <circle
                          r={isSelected ? 18 : 13}
                          fill={clr}
                          stroke={isSelected ? "#fff" : "transparent"}
                          strokeWidth={2}
                          style={{ transition: "r 0.15s" }}
                        />
                        <text
                          textAnchor="middle"
                          dy="4"
                          fontSize={8}
                          fill="#fff"
                          fontWeight="600"
                          style={{ pointerEvents: "none" }}
                        >
                          {n.label.replace("CS-", "")}
                        </text>
                      </g>
                    );
                  } else {
                    const clr = IND_CLR[n.sub ?? "phone"] ?? "#7c3aed";
                    return (
                      <g
                        key={n.id}
                        className="graph-node"
                        style={{ cursor: "pointer", opacity: dim ? 0.2 : 1 }}
                        onClick={() => setSelected(isSelected ? null : n)}
                        transform={`translate(${n.x},${n.y})`}
                      >
                        <rect
                          x={-34}
                          y={-11}
                          width={68}
                          height={22}
                          rx={6}
                          fill={clr}
                          stroke={isSelected ? "#fff" : "transparent"}
                          strokeWidth={2}
                          fillOpacity={0.9}
                        />
                        <text
                          textAnchor="middle"
                          dy="4"
                          fontSize={7.5}
                          fill="#fff"
                          fontWeight="600"
                          style={{ pointerEvents: "none" }}
                        >
                          {n.label}
                        </text>
                      </g>
                    );
                  }
                })}
              </g>
            </g>
          </svg>
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Legend */}
          <div className="rounded-xl border bg-card p-4">
            <h3 className="mb-3 text-sm font-semibold">Legend</h3>
            <div className="space-y-2 text-xs">
              <p className="font-medium text-muted-foreground uppercase tracking-wide">
                Complaint priority
              </p>
              {Object.entries(PRIORITY_CLR).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2">
                  <span className="inline-block h-3 w-3 rounded-full" style={{ background: v }} />
                  <span className="capitalize">{k}</span>
                </div>
              ))}
              <p className="mt-3 font-medium text-muted-foreground uppercase tracking-wide">
                Shared indicator
              </p>
              {Object.entries(IND_CLR).map(([k, v]) => (
                <div key={k} className="flex items-center gap-2">
                  <span className="inline-block h-3 w-5 rounded" style={{ background: v }} />
                  <span className="capitalize">{k}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Selected node detail */}
          {selected ? (
            <div className="rounded-xl border bg-card p-4">
              <h3 className="mb-1 text-sm font-semibold">
                {selected.kind === "complaint" ? "Complaint" : "Shared Indicator"}
              </h3>
              <p className="font-display font-bold">{selected.label}</p>
              {selected.sub && (
                <p className="mt-0.5 text-xs text-muted-foreground capitalize">{selected.sub}</p>
              )}
              {selected.kind === "complaint" && (
                <Link
                  to="/dashboard"
                  className="mt-3 inline-block text-xs text-accent underline-offset-2 hover:underline"
                >
                  Open complaint →
                </Link>
              )}
              <div className="mt-3 space-y-1">
                <p className="text-xs font-medium text-muted-foreground">Connected to:</p>
                {Array.from(connectedIds).map((cid) => {
                  const cn = nodes.find((n) => n.id === cid);
                  return cn ? (
                    <div key={cid} className="text-xs rounded bg-muted px-2 py-1">
                      {cn.label}
                      {cn.sub ? ` (${cn.sub})` : ""}
                    </div>
                  ) : null;
                })}
                {connectedIds.size === 0 && (
                  <p className="text-xs text-muted-foreground">No connections found</p>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">
              <Info className="mb-1 h-4 w-4" />
              Click any node to see its connections and details.
            </div>
          )}

          {/* Shared indicators summary */}
          {sharedNodes.length > 0 && (
            <div className="rounded-xl border bg-card p-4">
              <h3 className="mb-2 text-sm font-semibold">Flagged Indicators</h3>
              <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
                {sharedNodes.map((n) => {
                  const count = edges.filter((e) => e.source === n.id || e.target === n.id).length;
                  const clr = IND_CLR[n.sub ?? "phone"] ?? "#7c3aed";
                  return (
                    <button
                      key={n.id}
                      onClick={() => setSelected(selected?.id === n.id ? null : n)}
                      className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs hover:bg-muted"
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className="inline-block h-2 w-2 rounded-full flex-shrink-0"
                          style={{ background: clr }}
                        />
                        <span className="truncate max-w-[160px]">{n.label}</span>
                      </span>
                      <span className="ml-2 font-bold text-muted-foreground">{count} cases</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
