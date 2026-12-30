import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { scaleBand, scaleLinear } from "d3-scale";
import { animateSpring, SPRING_DEFAULT, SPRING_SHEET, project, rubberband, velocityFromHistory, prefersReducedMotion, type SpringHandle } from "../lib/spring";
import type { Checks } from "../lib/gating";
import { PREVIEW, CAN_EMBED_VIDEO } from "./platform";

// ---------- Icons: custom inline SVG set, 1.75 px stroke to match body text weight ----------
const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round" } as const;
export const Icon = {
  today: (p: { filled?: boolean }) => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill={p.filled ? "currentColor" : "none"} opacity={p.filled ? 0.15 : 1} /><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>,
  path: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M5 19V9m0 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm14 10v-4m0 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM12 19v-8m0 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" /></svg>,
  practise: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="3" /><path d="m8.5 12 2.3 2.3L15.5 9.6" /></svg>,
  projects: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H10l2 2h5.5A2.5 2.5 0 0 1 20 9.5v7A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5Z" /></svg>,
  progress: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M5 19V13M10 19V9M15 19v-4M20 19V6" /></svg>,
  chevron: () => <svg viewBox="0 0 24 24" {...P} className="chev" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>,
  back: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="m15 5-7 7 7 7" /></svg>,
  check: () => <svg viewBox="0 0 24 24" {...P} strokeWidth={2.5} aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>,
  lock: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" /></svg>,
  unlock: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5" /><path d="M8.5 10.5V8a3.5 3.5 0 0 1 6.6-1.6" /></svg>,
  play: () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l12-7.2a1 1 0 0 0 0-1.72l-12-7.2A1 1 0 0 0 7 4.8Z" fill="currentColor" /></svg>,
  pause: () => <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" /></svg>,
  close: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>,
  spark: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></svg>,
  download: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M12 4v11m0 0 4-4m-4 4-4-4M5 19h14" /></svg>,
  flag: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M6 21V4m0 0h11l-2 4 2 4H6" /></svg>,
  timer: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><circle cx="12" cy="13" r="7.5" /><path d="M12 9.5V13l2 1.5M10 3h4" /></svg>,
  mic: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>,
  book: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5ZM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5Z" /></svg>,
  pencil: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16Z" /></svg>,
  calc: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5" /><path d="M8.5 7.5h7M8.5 12h1M12 12h1M15 12h.5M8.5 16h1M12 16h1M15 16h.5" /></svg>,
  cards: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><rect x="3.5" y="6.5" width="13" height="13" rx="2.5" /><path d="M8 4h10a2.5 2.5 0 0 1 2.5 2.5V16" /></svg>,
  settings: () => <svg viewBox="0 0 24 24" {...P} aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" /></svg>,
};

// ---------- Router: URL hash in the PWA; in memory in the preview (its frame passes only #name) ----------
let memPath = "today";
const ROUTE_EVENT = "fpa:route";
const currentPath = () => PREVIEW ? memPath : (location.hash.replace(/^#\/?/, "") || "today");
export function useRoute(): string[] {
  const get = () => currentPath().split("/").map(decodeURIComponent);
  const [r, setR] = useState(get);
  useEffect(() => {
    const f = () => setR(get());
    addEventListener("hashchange", f); addEventListener(ROUTE_EVENT, f);
    return () => { removeEventListener("hashchange", f); removeEventListener(ROUTE_EVENT, f); };
  }, []);
  return r;
}
export const go = (path: string) => {
  if (PREVIEW) { memPath = path; dispatchEvent(new Event(ROUTE_EVENT)); return; }
  location.hash = "#/" + path;
};

// ---------- Pressable: feedback on pointer-down, commit on release ----------
export function usePress() {
  const [pressed, setPressed] = useState(false);
  return {
    pressed,
    handlers: {
      onPointerDown: () => setPressed(true),
      onPointerUp: () => setPressed(false),
      onPointerLeave: () => setPressed(false),
      onPointerCancel: () => setPressed(false),
    },
  };
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "prominent" | "tinted" | "plain" | "destructive" | "success"; block?: boolean; small?: boolean };
export function Button({ kind = "tinted", block, small, className = "", children, ...rest }: BtnProps) {
  const { pressed, handlers } = usePress();
  return (
    <button {...handlers} {...rest} className={`btn btn--${kind} pressable ${block ? "btn--block" : ""} ${small ? "btn--sm" : ""} ${pressed ? "is-pressed" : ""} ${className}`}>
      {children}
    </button>
  );
}

export function Toolbar({ title, back, right }: { title: string; back?: { label: string; to: string }; right?: React.ReactNode }) {
  return (
    <div className="toolbar glass">
      <div className="side">
        {back && <button className="back" onClick={() => go(back.to)} aria-label={`Back to ${back.label}`}><Icon.back />{back.label}</button>}
      </div>
      <div className="title" role="heading" aria-level={1}>{title}</div>
      <div className="side">{right}</div>
    </div>
  );
}

export function ListRow({ title, sub, lead, trail, onClick, done, disabled, label }: {
  title: React.ReactNode; sub?: React.ReactNode; lead?: React.ReactNode; trail?: React.ReactNode;
  onClick?: () => void; done?: boolean; disabled?: boolean; label?: string;
}) {
  const { pressed, handlers } = usePress();
  const inner = (
    <>
      {lead !== undefined && <span className={`lead ${done ? "is-done" : ""}`}>{lead}</span>}
      <span className="grow"><span className="title" style={{ display: "block" }}>{title}</span>{sub && <span className="sub" style={{ display: "block" }}>{sub}</span>}</span>
      {trail}
      {onClick && <Icon.chevron />}
    </>
  );
  if (!onClick) return <div className="list-row">{inner}</div>;
  return (
    <button className={`list-row pressable ${pressed ? "is-pressed" : ""}`} onClick={onClick} {...handlers} aria-disabled={disabled || undefined} aria-label={label}>
      {inner}
    </button>
  );
}

export function Ring({ value, size = 44, stroke = 5, label, done, title }: { value: number; size?: number; stroke?: number; label?: React.ReactNode; done?: boolean; title?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <span className={`ring ${done ? "is-done" : ""}`} style={{ width: size, height: size }} role="img" aria-label={title ?? `${Math.round(v * 100)}%`}>
      <svg width={size} height={size}>
        <circle className="track" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} />
        <circle className="bar" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c * (1 - v)} />
      </svg>
      {label !== undefined && <span className="label">{label}</span>}
    </span>
  );
}

/** The signature element: four mastery checks, like a model's integrity checks. */
export function MasteryChecks({ c, moment }: { c: Checks; moment?: boolean }) {
  const items: [keyof Checks, string][] = [["learn", "Learn"], ["practise", "Practise"], ["doIt", "Do it"], ["exam", "Exam"]];
  return (
    <div className={`checks ${moment ? "balance-moment" : ""}`} role="list" aria-label="Mastery checks">
      {items.map(([k, label]) => (
        <span key={k} role="listitem" className={`check ${c[k] ? "is-on" : ""}`}>
          {c[k] ? <Icon.check /> : <span aria-hidden="true">○</span>} {label}
          <span className="visually-hidden">{c[k] ? " passed" : " not yet"}</span>
        </span>
      ))}
    </div>
  );
}

export function Balances({ moment }: { moment?: boolean }) {
  return (
    <span className={`balances ${moment ? "balance-moment" : ""}`} style={{ flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
      <span className="row" style={{ gap: 6 }}><Icon.check /> Balances</span>
      <span className="rule" aria-hidden="true" />
    </span>
  );
}

export function Segmented<T extends string>({ value, options, onChange, full, label }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; full?: boolean; label: string }) {
  return (
    <div className={`segmented ${full ? "segmented--full" : ""}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} aria-pressed={o.value === value} onClick={() => onChange(o.value)}>{o.label}</button>
      ))}
    </div>
  );
}

// ---------- Sheet: drag to dismiss with velocity hand-off and rubber-banding (apple-motion §2–6, §9) ----------
export function Sheet({ title, onClose, children, actions }: { title: string; onClose: () => void; children: React.ReactNode; actions?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const spring = useRef<SpringHandle | null>(null);
  const y = useRef(0);
  const drag = useRef<{ startY: number; startVal: number; hist: { t: number; y: number }[] } | null>(null);
  const reduced = prefersReducedMotion();
  const apply = (v: number) => { y.current = v; if (ref.current) ref.current.style.transform = `translateY(${v}px)`; };

  useLayoutEffect(() => {
    const h = ref.current?.offsetHeight ?? 400;
    apply(reduced ? 0 : h);
    spring.current = animateSpring(reduced ? 0 : h, 0, SPRING_DEFAULT, apply, { reduced });
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("input, textarea, button:not(.sheet-grabber-hit)")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    addEventListener("keydown", onKey);
    return () => { removeEventListener("keydown", onKey); spring.current?.stop(); prev?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const close = useCallback((velocity = 0) => {
    const h = ref.current?.offsetHeight ?? 400;
    if (reduced) { onClose(); return; }
    spring.current?.stop();
    spring.current = animateSpring(y.current, h + 40, SPRING_SHEET, apply, { velocity, onSettle: onClose });
  }, [onClose, reduced]);

  const onDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    spring.current?.stop(); // grab mid-flight: start from the presentation value
    drag.current = { startY: e.clientY, startVal: y.current, hist: [{ t: e.timeStamp, y: e.clientY }] };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    d.hist.push({ t: e.timeStamp, y: e.clientY }); if (d.hist.length > 6) d.hist.shift();
    const raw = d.startVal + (e.clientY - d.startY);
    apply(raw < 0 ? -rubberband(-raw, ref.current?.offsetHeight ?? 400) : raw);
  };
  const onUp = () => {
    const d = drag.current; if (!d) return; drag.current = null;
    const v = velocityFromHistory(d.hist);
    const h = ref.current?.offsetHeight ?? 400;
    const projected = y.current + project(v);
    if (projected > h * 0.5) close(v);
    else { spring.current = animateSpring(y.current, 0, SPRING_SHEET, apply, { velocity: v }); }
  };

  return (
    <>
      <div className="scrim" onClick={() => close()} aria-hidden="true" />
      <div className="sheet-wrap">
        <div className="sheet" ref={ref} role="dialog" aria-modal="true" aria-label={title}>
          <div className="sheet-grabber-hit" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            <div className="sheet-grabber" />
          </div>
          <div className="sheet-head">
            <Button kind="plain" onClick={() => close()}>Cancel</Button>
            <h2>{title}</h2>
            <span style={{ minWidth: 64, display: "flex", justifyContent: "flex-end" }}>{actions}</span>
          </div>
          {children}
        </div>
      </div>
    </>
  );
}

export function Toast({ msg }: { msg: string | null }) {
  return <div aria-live="polite" role="status">{msg && <div className="toast">{msg}</div>}</div>;
}

// ---------- Video: facade first, so nothing loads from YouTube until tapped ----------
export function VideoCard({ v }: { v: { youtubeId?: string; url?: string; title: string; channel: string; start: number; end: number; why: string } }) {
  const [on, setOn] = useState(false);
  if (!v.youtubeId && v.url) return (
    <div className="video">
      <a className="video-facade" href={v.url} target="_blank" rel="noopener" style={{ textDecoration: "none", aspectRatio: "auto", minHeight: 96, padding: "16px 14px 44px" }} aria-label={`Open: ${v.title}`}>
        <span className="vt">{v.title}</span>
      </a>
      <div className="meta"><div className="row row--between"><span className="t-footnote muted">{v.channel} · free</span><a className="t-footnote" href={v.url} target="_blank" rel="noopener">Open</a></div>
        <p className="t-subhead" style={{ marginTop: 6 }}>{v.why}</p></div>
    </div>
  );
  const params = new URLSearchParams({ autoplay: "1", rel: "0", modestbranding: "1" });
  if (v.start) params.set("start", String(v.start));
  if (v.end) params.set("end", String(v.end));
  const range = v.start || v.end ? `${fmtTime(v.start)}${v.end ? `–${fmtTime(v.end)}` : ""}` : "Full video";
  return (
    <div className="video">
      {on && CAN_EMBED_VIDEO
        ? <iframe src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?${params}`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        : CAN_EMBED_VIDEO
          ? <button className="video-facade" onClick={() => setOn(true)} aria-label={`Play video: ${v.title}`}>
              <span className="play"><Icon.play /></span>
              <span className="vt">{v.title}</span>
            </button>
          : <a className="video-facade" href={`https://www.youtube.com/watch?v=${v.youtubeId}${v.start ? `&t=${v.start}s` : ""}`} target="_blank" rel="noopener" aria-label={`Watch on YouTube: ${v.title}`} style={{ textDecoration: "none" }}>
              <span className="play"><Icon.play /></span>
              <span className="vt">{v.title}</span>
            </a>}
      <div className="meta">
        <div className="row row--between"><span className="t-footnote muted">{v.channel} · {range}</span>
          <a className="t-footnote" href={`https://www.youtube.com/watch?v=${v.youtubeId}${v.start ? `&t=${v.start}s` : ""}`} target="_blank" rel="noopener">Open in YouTube</a></div>
        <p className="t-subhead" style={{ marginTop: 6 }}>{v.why}</p>
      </div>
    </div>
  );
}
export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

// ---------- Ask Claude: copies a ready-made prompt, no API keys ----------
export function AskClaude({ prompt, toast, label = "Ask Claude" }: { prompt: string; toast: (m: string) => void; label?: string }) {
  return (
    <Button kind="plain" small onClick={async () => {
      try { await navigator.clipboard.writeText(prompt); toast("Prompt copied. Paste it into the Claude app."); }
      catch { toast("Couldn't copy. Your browser blocked the clipboard."); }
    }} aria-label={`${label}: copy a prompt for the Claude app`}><Icon.spark /> {label}</Button>
  );
}

// ---------- Charts ----------
export function HoursChart({ data, target }: { data: { label: string; hours: number }[]; target: number }) {
  const W = 320, H = 150, m = { t: 8, r: 8, b: 22, l: 26 };
  const x = scaleBand<string>().domain(data.map((d) => d.label)).range([m.l, W - m.r]).padding(0.3);
  const y = scaleLinear().domain([0, Math.max(target, ...data.map((d) => d.hours)) * 1.15]).nice().range([H - m.b, m.t]);
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Hours per week: ${data.map((d) => `${d.label} ${d.hours.toFixed(1)}`).join(", ")}. Target ${target}.`}>
      {y.ticks(4).map((t) => <g key={t}><line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="var(--separator)" strokeWidth={0.5} /><text x={m.l - 4} y={y(t) + 3} textAnchor="end">{t}</text></g>)}
      <line x1={m.l} x2={W - m.r} y1={y(target)} y2={y(target)} stroke="var(--balanced)" strokeDasharray="4 3" />
      <text x={W - m.r} y={y(target) - 4} textAnchor="end" style={{ fill: "var(--balanced)" }}>target {target}h</text>
      {data.map((d) => <g key={d.label}><rect className="bar" x={x(d.label)} width={x.bandwidth()} y={y(d.hours)} height={y(0) - y(d.hours)} rx={3} /><text x={(x(d.label) ?? 0) + x.bandwidth() / 2} y={H - 6} textAnchor="middle">{d.label}</text></g>)}
    </svg>
  );
}

export function RadarChart({ dims, scores, targets }: { dims: string[]; scores: number[]; targets: number[] }) {
  const S = 300, c = S / 2, R = 100, n = dims.length;
  const pt = (i: number, v: number) => { const a = (Math.PI * 2 * i) / n - Math.PI / 2; return [c + Math.cos(a) * (R * v) / 5, c + Math.sin(a) * (R * v) / 5]; };
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).join(",")).join(" ");
  return (
    <svg className="chart" viewBox={`0 0 ${S} ${S}`} width="100%" style={{ maxWidth: 360 }} role="img"
      aria-label={dims.map((d, i) => `${d}: ${scores[i] ?? 0} of 5 (target ${targets[i]})`).join("; ")}>
      {[1, 2, 3, 4, 5].map((l) => <polygon key={l} className="radar-grid" points={poly(Array(n).fill(l))} strokeWidth={0.5} />)}
      <polygon className="radar-target" points={poly(targets)} />
      <polygon className="radar-area" points={poly(scores.map((s) => s || 0))} />
      {dims.map((d, i) => { const [x, y] = pt(i, 6.3); return <text key={d} x={x} y={y} textAnchor="middle" dominantBaseline="middle">{d.split(" ")[0]}</text>; })}
    </svg>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return <div className="card center stack" style={{ padding: 28 }}><h3>{title}</h3><p className="muted">{body}</p>{action}</div>;
}
