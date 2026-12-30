/** Data-driven illustrations: interactive calculators and step-through diagrams, defined in content JSON. */
import React, { useMemo, useState } from "react";
import { evaluateAll } from "../lib/expr";
import type { CalcSpec, StepsSpec, IllustrationSpec } from "../lib/types";
import { Button } from "./ui";

/** Chart labels: whole numbers for large values, up to 2 decimals for small ones (e.g. KES millions). */
const lbl = (v: number) => (Math.abs(v) < 100 ? v.toLocaleString("en-KE", { maximumFractionDigits: 2 }) : Math.round(v).toLocaleString("en-KE"));

export function fmtOut(v: number, f: CalcSpec["outputs"][number]["format"]): string {
  if (!isFinite(v)) return "—";
  const sign = v < 0 ? "−" : "";
  const a = Math.abs(v);
  switch (f) {
    case "kes": return `${sign}KES ${a.toLocaleString("en-KE", { maximumFractionDigits: a < 100 ? 2 : 0 })}`;
    case "pct": return `${sign}${(a * 100).toFixed(1)}%`;
    case "int": return `${sign}${Math.round(a).toLocaleString("en-KE")}`;
    case "x": return `${sign}${a.toFixed(2)}×`;
    case "years": return `${sign}${a.toFixed(1)} years`;
    case "days": return `${sign}${Math.round(a)} days`;
    default: return `${sign}${a.toLocaleString("en-KE", { maximumFractionDigits: 2 })}`;
  }
}

export function CalcIllustration({ spec, caption }: { spec: CalcSpec; caption: string }) {
  const [vals, setVals] = useState<Record<string, number>>(() => Object.fromEntries(spec.inputs.map((i) => [i.id, i.value])));
  const out = useMemo(() => { try { return evaluateAll(spec.formulas, vals); } catch { return {} as Record<string, number>; } }, [spec, vals]);
  const reset = () => setVals(Object.fromEntries(spec.inputs.map((i) => [i.id, i.value])));
  const chart = spec.chart;
  const chartVals = chart?.items.map((it) => ({ label: it.label, v: out[it.id] ?? 0 })) ?? [];
  // Scale so every bar fits: for waterfalls, include every running total, not just the items.
  const runs = chartVals.reduce<number[]>((a, c) => [...a, (a[a.length - 1] ?? 0) + c.v], []);
  const maxAbs = Math.max(1, ...chartVals.map((c) => Math.abs(c.v)), ...(chart?.type === "waterfall" ? runs.map(Math.abs) : [0]));
  let running = 0;
  return (
    <figure className="illus" style={{ margin: 0 }} aria-label="Interactive calculator">
      {spec.formula && <div className="formula" style={{ whiteSpace: "normal" }}>{spec.formula}</div>}
      <div className="stack" style={{ marginTop: 8 }}>
        {spec.inputs.map((i) => (
          <div key={i.id}>
            <label className="lbl" htmlFor={`in-${i.id}`} style={{ display: "flex", justifyContent: "space-between", margin: "8px 4px 2px" }}>
              <span>{i.label}</span><span className="num" style={{ color: "var(--accent-text)" }}>{(i.unit === "%" ? (vals[i.id] * 100).toFixed(1) + "%" : vals[i.id].toLocaleString("en-KE"))}{i.unit && i.unit !== "%" ? ` ${i.unit}` : ""}</span>
            </label>
            <input id={`in-${i.id}`} className="range" type="range" min={i.min} max={i.max} step={i.step} value={vals[i.id]} onChange={(e) => setVals({ ...vals, [i.id]: Number(e.target.value) })} />
          </div>
        ))}
      </div>
      <div className="list" style={{ margin: "12px 0 0" }} aria-live="polite">
        {spec.outputs.map((o) => {
          const v = out[o.id];
          const color = o.good === "pos" ? (v >= 0 ? "var(--balanced)" : "var(--red-fill)") : o.good === "neg" ? (v <= 0 ? "var(--balanced)" : "var(--red-fill)") : "var(--label)";
          return <div key={o.id} className="list-row"><span className="grow">{o.label}</span><b className="num" style={{ color }}>{fmtOut(v ?? NaN, o.format)}</b></div>;
        })}
      </div>
      {chart && (
        <div className="stack" style={{ marginTop: 12 }} role="img" aria-label={chartVals.map((c) => `${c.label} ${lbl(c.v)}`).join(", ")}>
          {chartVals.map((c) => {
            const start = chart.type === "waterfall" ? running : 0;
            if (chart.type === "waterfall") running += c.v;
            const left = chart.type === "waterfall" ? (Math.min(start, start + c.v) / maxAbs) * 50 + 50 : c.v < 0 ? 50 - (Math.abs(c.v) / maxAbs) * 50 : 50;
            const width = (Math.abs(c.v) / maxAbs) * 50;
            return (
              <div key={c.label} className="row" style={{ gap: 8 }}>
                <span className="t-footnote" style={{ width: 96, flex: "none" }}>{c.label}</span>
                <span style={{ position: "relative", flex: 1, height: 18, background: "var(--fill-2)", borderRadius: 4 }}>
                  <span style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 1, background: "var(--separator)" }} />
                  <span style={{ position: "absolute", left: `${Math.max(0, left)}%`, width: `${Math.min(100, width)}%`, top: 2, bottom: 2, borderRadius: 3, background: c.v >= 0 ? "var(--accent)" : "var(--red-fill)" }} />
                </span>
                <span className="t-footnote num" style={{ width: 86, textAlign: "right", flex: "none" }}>{lbl(c.v)}</span>
              </div>
            );
          })}
          {chart.type === "waterfall" && chart.total && <div className="row row--between t-subhead"><b>{chart.total}</b><b className="num">{lbl(running)}</b></div>}
        </div>
      )}
      <div className="row" style={{ marginTop: 8 }}><Button small kind="plain" onClick={reset}>Reset</Button></div>
      <figcaption className="cap">{caption}</figcaption>
    </figure>
  );
}

export function StepsDiagram({ spec, step }: { spec: StepsSpec; step: number }) {
  const s = spec.steps[Math.max(0, Math.min(spec.steps.length - 1, step))];
  const node = (id: string) => spec.nodes.find((n) => n.id === id)!;
  return (
    <svg viewBox={`0 0 ${spec.width} ${spec.height}`} width="100%" role="img" aria-label={s.caption} style={{ display: "block" }}>
      <defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--label-2)" /></marker></defs>
      {spec.edges.map((e, i) => {
        const a = node(e.from), b = node(e.to);
        const aw = a.w ?? 120, ah = a.h ?? 48, bw = b.w ?? 120, bh = b.h ?? 48;
        const ax = a.x + aw / 2, ay = a.y + ah / 2, bx = b.x + bw / 2, by = b.y + bh / 2;
        const dx = bx - ax, dy = by - ay;
        const t1 = Math.min(Math.abs((aw / 2) / (dx || 1e-9)), Math.abs((ah / 2) / (dy || 1e-9)));
        const t2 = Math.min(Math.abs((bw / 2) / (dx || 1e-9)), Math.abs((bh / 2) / (dy || 1e-9)));
        const on = s.active.includes(e.from) && s.active.includes(e.to);
        return (
          <g key={i}>
            <line x1={ax + dx * t1} y1={ay + dy * t1} x2={bx - dx * t2} y2={by - dy * t2} stroke={on ? "var(--accent)" : "var(--label-3)"} strokeWidth={on ? 2.5 : 1.5} markerEnd="url(#arr)" />
            {e.label && <text x={(ax + bx) / 2} y={(ay + by) / 2 - 6} textAnchor="middle" fontSize="11" fill={on ? "var(--accent-text)" : "var(--label-2)"}>{e.label}</text>}
          </g>
        );
      })}
      {spec.nodes.map((n) => {
        const w = n.w ?? 120, h = n.h ?? 48, on = s.active.includes(n.id), val = s.values?.[n.id];
        return (
          <g key={n.id}>
            <rect x={n.x} y={n.y} width={w} height={h} rx={10} fill={on ? "var(--accent-soft)" : "var(--fill-2)"} stroke={on ? "var(--accent)" : "transparent"} strokeWidth={2} />
            <text x={n.x + w / 2} y={n.y + (val ? h / 2 - 4 : h / 2 + 4)} textAnchor="middle" fontSize="12.5" fontWeight={600} fill="var(--label)">{n.label}</text>
            {val && <text x={n.x + w / 2} y={n.y + h / 2 + 13} textAnchor="middle" fontSize="12" fontWeight={700} fill={val.startsWith("−") || val.startsWith("-") ? "var(--red-fill)" : "var(--balanced)"}>{val}</text>}
          </g>
        );
      })}
    </svg>
  );
}

export function StepsIllustration({ spec, caption }: { spec: StepsSpec; caption: string }) {
  const [i, setI] = useState(0);
  return (
    <figure className="illus" style={{ margin: 0 }} aria-label="Step-through diagram">
      <StepsDiagram spec={spec} step={i} />
      <p className="t-callout" style={{ marginTop: 10, minHeight: "2.8em", fontWeight: 500 }} aria-live="polite">{spec.steps[i].caption}</p>
      <div className="row row--between">
        <span className="t-footnote muted">Step {i + 1} of {spec.steps.length}</span>
        <div className="row">
          <Button small onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0}>‹ Back</Button>
          <Button small kind="prominent" onClick={() => setI(Math.min(spec.steps.length - 1, i + 1))} disabled={i === spec.steps.length - 1}>Next ›</Button>
        </div>
      </div>
      <figcaption className="cap">{caption}</figcaption>
    </figure>
  );
}

export function GenericIllustration({ spec, caption }: { spec: IllustrationSpec; caption: string }) {
  return spec.kind === "calc" ? <CalcIllustration spec={spec} caption={caption} /> : <StepsIllustration spec={spec} caption={caption} />;
}
