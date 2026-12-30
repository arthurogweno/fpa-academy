import React, { useEffect, useMemo, useState } from "react";
import { ledger, prices } from "../../content/modules/1.1-expert-excel/calcs";
import { Segmented, Button } from "./ui";
import { prefersReducedMotion } from "../lib/spring";

const kes = (n: number) => n.toLocaleString("en-KE");
const Frame = ({ caption, children, label }: { caption: string; children: React.ReactNode; label: string }) => (
  <figure className="illus" style={{ margin: 0 }} aria-label={label}>{children}<figcaption className="cap">{caption}</figcaption></figure>
);

// 1 ---------- Reference locks ----------
function RefLock({ caption }: { caption: string }) {
  const P = [145, 160, 310], Q = [100, 250, 40];
  const [locks, setLocks] = useState({ aCol: true, aRow: false, bCol: false, bRow: true });
  const [sel, setSel] = useState<[number, number]>([2, 2]); // row, col index into the 3×3 result grid
  const colL = (i: number) => "BCD"[i];
  const ref1 = { col: locks.aCol ? -1 : sel[1] - 1, row: locks.aRow ? 0 : sel[0] };
  const ref2 = { col: locks.bCol ? 0 : sel[1], row: locks.bRow ? -1 : sel[0] - 1 };
  const copied = `${locks.aCol ? "$" : ""}${ref1.col === -1 ? "A" : colL(ref1.col)}${locks.aRow ? "$" : ""}${ref1.row + 2}*${locks.bCol ? "$" : ""}${colL(ref2.col)}${locks.bRow ? "$" : ""}${ref2.row + 2}`;
  const ok = ref1.col === -1 && ref1.row === sel[0] && ref2.row === -1 && ref2.col === sel[1];
  const L = ({ on, k }: { on: boolean; k: keyof typeof locks }) => (
    <button className={`lock ${on ? "" : "off"}`} onClick={() => setLocks({ ...locks, [k]: !on })} aria-pressed={on} aria-label={`Toggle $ lock (${k})`}>$</button>
  );
  const result = P[sel[0]] * Q[sel[1]];
  const hit = (r: number, c: number) => (r === ref1.row && c === ref1.col) || (r === ref2.row && c === ref2.col);
  return (
    <Frame caption={caption} label="Interactive: reference locks">
      <div className="formula" aria-live="polite">
        ={" "}<L on={locks.aCol} k="aCol" />A<L on={locks.aRow} k="aRow" />2 * <L on={locks.bCol} k="bCol" />B<L on={locks.bRow} k="bRow" />1
        <span className="muted" style={{ marginLeft: 12 }}>copied to {colL(sel[1])}{sel[0] + 2} → ={copied}</span>
      </div>
      <div className="illus-grid" style={{ gridTemplateColumns: "56px repeat(3, 1fr)", marginTop: 12 }}>
        <div className="cell cell--head">Price ↓ Qty →</div>
        {Q.map((q, c) => <div key={c} className={`cell cell--input ${hit(-1, c) ? "cell--hit" : ""}`}>{q}</div>)}
        {P.map((p, r) => (
          <React.Fragment key={r}>
            <div className={`cell cell--input ${hit(r, -1) ? "cell--hit" : ""}`}>{p}</div>
            {Q.map((q, c) => (
              <button key={c} className={`cell ${sel[0] === r && sel[1] === c ? "cell--found" : ""}`} style={{ border: 0, cursor: "pointer" }}
                onClick={() => setSel([r, c])} aria-label={`Show the formula copied to ${colL(c)}${r + 2}`}>
                {kes(p * q)}
              </button>
            ))}
          </React.Fragment>
        ))}
      </div>
      <p className="t-subhead" style={{ marginTop: 10 }} aria-live="polite">
        {ok ? <span style={{ color: "var(--balanced)", fontWeight: 600 }}>✓ Correct: {colL(sel[1])}{sel[0] + 2} = {kes(result)}</span>
          : <span style={{ color: "var(--red-fill)", fontWeight: 600 }}>✗ This copy points at the wrong cells, so the answer is wrong. Fix the $ locks.</span>}
      </p>
    </Frame>
  );
}

// 2 ---------- Lookup flow (also driven by the explainer) ----------
export function LookupFlow({ caption, controlled }: { caption?: string; controlled?: Record<string, unknown> }) {
  const codes = [...prices.map((p) => p.code), "0IL"];
  const [value, setValue] = useState("OIL");
  const [scan, setScan] = useState(-1);
  const reduced = prefersReducedMotion();
  const target = prices.findIndex((p) => p.code === value);
  useEffect(() => {
    if (controlled) return;
    if (reduced) { setScan(target < 0 ? prices.length : target); return; }
    setScan(-1);
    let i = -1;
    const id = setInterval(() => { i++; setScan(i); if (i >= (target < 0 ? prices.length : target)) clearInterval(id); }, 420);
    return () => clearInterval(id);
  }, [value, controlled, reduced, target]);
  const st = controlled ?? { value, scan, found: scan >= target && target >= 0 ? target : -1, highlightCol: scan >= 0 ? (scan >= target && target >= 0 ? "price" : "code") : null, showFormula: 4 };
  const s = st as { value: string; scan: number; found: number; highlightCol: string | null; showFormula?: number; result?: string };
  const res = s.result ?? (s.found >= 0 ? `KES ${prices[s.found].price}` : s.scan >= prices.length ? "Code missing" : "…");
  const arg = (n: number) => (s.showFormula ?? 0) >= n ? "arg-on" : "";
  return (
    <Frame caption={caption ?? ""} label="Interactive: how XLOOKUP finds a row">
      {!controlled && <Segmented label="Lookup value" value={value} onChange={setValue} options={codes.map((c) => ({ value: c, label: c === "0IL" ? "0IL (typo)" : c }))} />}
      <div className="formula" style={{ marginTop: 12 }}>
        =XLOOKUP(<span className={arg(1)}>"{s.value}"</span>, <span className={arg(2)}>Prices[Code]</span>, <span className={arg(3)}>Prices[Price]</span>, <span className={arg(4)}>"Code missing"</span>)
      </div>
      <div className="illus-grid" style={{ gridTemplateColumns: "64px 1fr 64px 80px", marginTop: 12 }} role="table" aria-label="Price list">
        {["Code", "Item", "Unit", "Price"].map((h) => <div key={h} className="cell cell--head" role="columnheader">{h}</div>)}
        {prices.map((p, i) => {
          const scanned = i <= s.scan && i !== s.found;
          return (
            <React.Fragment key={p.code}>
              <div role="cell" className={`cell cell--label ${s.highlightCol === "code" && i === s.scan && i !== s.found ? "cell--scan" : ""} ${i === s.found ? "cell--found" : ""} ${scanned && s.found >= 0 ? "cell--dim" : ""}`}>{p.code}</div>
              <div role="cell" className={`cell cell--label ${scanned && s.found >= 0 ? "cell--dim" : ""}`}>{p.item}</div>
              <div role="cell" className={`cell cell--label ${scanned && s.found >= 0 ? "cell--dim" : ""}`}>{p.unit}</div>
              <div role="cell" className={`cell ${s.highlightCol === "price" ? "cell--hit" : ""} ${i === s.found && s.highlightCol === "price" ? "cell--found" : ""}`}>{p.price}</div>
            </React.Fragment>
          );
        })}
      </div>
      <p className="t-headline" style={{ marginTop: 12 }} aria-live="polite">Result: <span style={{ color: res === "Code missing" ? "var(--red-fill)" : "var(--balanced)" }}>{res}</span></p>
    </Frame>
  );
}

// 3 ---------- SUMIFS filter ----------
function SumifsFilter({ caption }: { caption: string }) {
  const kitchens = ["All", ...new Set(ledger.map((r) => r.kitchen))];
  const cats = ["All", ...new Set(ledger.map((r) => r.category))];
  const [k, setK] = useState("Kayole"), [c, setC] = useState("Food");
  const hit = (r: typeof ledger[number]) => (k === "All" || r.kitchen === k) && (c === "All" || r.category === c);
  const total = ledger.filter(hit).reduce((a, r) => a + r.amount, 0);
  const n = ledger.filter(hit).length;
  const crit = [k !== "All" && `Ledger[Kitchen], "${k}"`, c !== "All" && `Ledger[Category], "${c}"`].filter(Boolean).join(", ");
  return (
    <Frame caption={caption} label="Interactive: SUMIFS conditions">
      <div className="stack">
        <Segmented label="Kitchen" value={k} onChange={setK} options={kitchens.map((x) => ({ value: x, label: x }))} />
        <Segmented label="Category" value={c} onChange={setC} options={cats.map((x) => ({ value: x, label: x }))} />
      </div>
      <div className="formula" style={{ marginTop: 12 }}>=SUMIFS(Ledger[Amount]{crit ? ", " + crit : ""})</div>
      <div className="illus-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", marginTop: 12, maxHeight: 260, overflowY: "auto" }}>
        {ledger.map((r) => (
          <React.Fragment key={r.id}>
            <div className={`cell cell--label ${hit(r) ? "cell--hit" : "cell--dim"}`}>{r.kitchen}</div>
            <div className={`cell cell--label ${hit(r) ? "cell--hit" : "cell--dim"}`}>{r.category}</div>
            <div className={`cell ${hit(r) ? "cell--hit" : "cell--dim"}`}>{kes(r.amount)}</div>
          </React.Fragment>
        ))}
      </div>
      <p className="t-headline" style={{ marginTop: 12 }} aria-live="polite">{n} rows match → KES {kes(total)}</p>
    </Frame>
  );
}

// 4 ---------- Spill range ----------
function SpillRange({ caption }: { caption: string }) {
  const [t, setT] = useState(10000);
  const rows = useMemo(() => ledger.filter((r) => r.amount > t).sort((a, b) => b.amount - a.amount), [t]);
  return (
    <Frame caption={caption} label="Interactive: a spilled FILTER result">
      <label className="lbl" htmlFor="spill-t">Threshold: KES {kes(t)}</label>
      <input id="spill-t" className="range" type="range" min={0} max={23000} step={500} value={t} onChange={(e) => setT(Number(e.target.value))} />
      <div className="formula">=SORT(FILTER(Ledger, Ledger[Amount]&gt;{t}, "None"), 5, -1)</div>
      <div className="illus-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr", marginTop: 12 }} aria-live="polite">
        {rows.length === 0 && <div className="cell cell--spill cell--label" style={{ gridColumn: "1 / -1" }}>None</div>}
        {rows.map((r) => (
          <React.Fragment key={r.id}>
            <div className="cell cell--spill cell--label">{r.kitchen}</div>
            <div className="cell cell--spill cell--label">{r.category}</div>
            <div className="cell cell--spill">{kes(r.amount)}</div>
          </React.Fragment>
        ))}
      </div>
      <p className="t-subhead muted" style={{ marginTop: 8 }}>{rows.length} row{rows.length === 1 ? "" : "s"} spilled from one formula.</p>
    </Frame>
  );
}

// 5 ---------- EOMONTH calendar ----------
const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
const addD = (s: string, n: number) => new Date(Date.parse(s + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
const fmt = (s: string) => new Date(s + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
function EomonthCalendar({ caption }: { caption: string }) {
  const [day, setDay] = useState(17);
  const [terms, setTerms] = useState<"net" | "eom">("net");
  const inv = iso(2027, 0, day), eom = iso(2027, 1, 0), report = "2027-02-28";
  const due = terms === "net" ? addD(inv, 30) : addD(eom, 30);
  const overdue = Math.max(0, Math.round((Date.parse(report) - Date.parse(due)) / 864e5));
  const months = [0, 1, 2].map((m) => ({ m, days: new Date(Date.UTC(2027, m + 1, 0)).getUTCDate(), start: (new Date(Date.UTC(2027, m, 1)).getUTCDay() + 6) % 7 }));
  const tag = (d: string) => d === inv ? "cell--input" : d === due ? "cell--found" : d === eom ? "cell--hit" : d === report ? "cell--scan" : "";
  return (
    <Frame caption={caption} label="Interactive: payment terms and month-ends">
      <label className="lbl" htmlFor="inv-d">Invoice date: {fmt(inv)}</label>
      <input id="inv-d" className="range" type="range" min={1} max={31} value={day} onChange={(e) => setDay(Number(e.target.value))} />
      <Segmented label="Terms" full value={terms} onChange={setTerms} options={[{ value: "net", label: "Net 30" }, { value: "eom", label: "30 days EOM" }]} />
      <div className="grid-2" style={{ marginTop: 12, gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
        {months.map(({ m, days, start }) => (
          <div key={m}>
            <div className="t-footnote muted" style={{ fontWeight: 600, marginBottom: 4 }}>{["January", "February", "March"][m]} 2027</div>
            <div className="illus-grid" style={{ gridTemplateColumns: "repeat(7, 1fr)" }}>
              {Array.from({ length: start }, (_, i) => <span key={"b" + i} />)}
              {Array.from({ length: days }, (_, i) => { const d = iso(2027, m, i + 1); return <span key={d} className={`cell ${tag(d)}`} style={{ minHeight: 22, padding: 2, justifyContent: "center", fontSize: 11 }}>{i + 1}</span>; })}
            </div>
          </div>
        ))}
      </div>
      <div className="formula" style={{ marginTop: 12, whiteSpace: "normal" }}>
        Month end: {fmt(eom)} · Due: <b>{fmt(due)}</b> · On {fmt(report)}: <b>{overdue ? `${overdue} days overdue` : "not yet due"}</b>
      </div>
      <p className="t-caption-1 muted" style={{ marginTop: 6 }}>Ink = invoice · ink outline = month end · green = due date · orange = report date</p>
    </Frame>
  );
}

// 6 ---------- Checks panel ----------
function ChecksPanel({ caption }: { caption: string }) {
  const [typo, setTypo] = useState(false), [dropped, setDropped] = useState(false);
  const rows = ledger.filter((r) => !(dropped && r.id === 12)).map((r) => r.id === 3 && typo ? { ...r, amount: 23100 } : r);
  const ledgerTotal = rows.reduce((a, r) => a + r.amount, 0);
  const cats = ["Food", "Gas", "Transport", "Repairs"];
  const reportTotals = cats.map((c) => ledger.filter((r) => r.category === c).reduce((a, r) => a + r.amount, 0)); // the report you were sent
  const diff = reportTotals.reduce((a, b) => a + b, 0) - ledgerTotal;
  const kitchenDiff = 0;
  const allOk = Math.abs(diff) < 0.01 && Math.abs(kitchenDiff) < 0.01;
  return (
    <Frame caption={caption} label="Interactive: model checks">
      <div className="row" style={{ flexWrap: "wrap", gap: 8 }}>
        <Button small kind={typo ? "prominent" : "tinted"} aria-pressed={typo} onClick={() => setTypo(!typo)}>Typo: 21,300 → 23,100</Button>
        <Button small kind={dropped ? "prominent" : "tinted"} aria-pressed={dropped} onClick={() => setDropped(!dropped)}>Drop Kayole Gas row</Button>
      </div>
      <div className="list" style={{ marginTop: 12, marginBottom: 0 }}>
        <div className="list-row"><span className="grow">Ledger total</span><span className="num">KES {kes(ledgerTotal)}</span></div>
        <div className="list-row"><span className="grow">Category report total</span><span className="num">KES {kes(reportTotals.reduce((a, b) => a + b, 0))}</span></div>
        <div className="list-row"><span className="grow">Check: report − ledger</span>
          <span className={`badge ${Math.abs(diff) < 0.01 ? "badge--ok" : "badge--warn"}`}>{Math.abs(diff) < 0.01 ? "0 ✓" : kes(diff)}</span></div>
        {Math.abs(diff) > 0.01 && <div className="list-row"><span className="grow t-subhead muted">{Math.abs(diff) % 9 === 0 ? `${kes(Math.abs(diff))} ÷ 9 = ${kes(Math.abs(diff) / 9)}: suspect swapped digits.` : `${kes(Math.abs(diff))}: look for a payment of exactly this amount.`}</span></div>}
      </div>
      <p className="t-headline" style={{ marginTop: 12, color: allOk ? "var(--balanced)" : "var(--red-fill)" }} aria-live="polite">Master check: {allOk ? "✓ Balances" : "✗ Doesn't balance"}</p>
    </Frame>
  );
}

export const ILLUSTRATIONS: Record<string, (p: { caption: string }) => React.ReactElement> = {
  "ref-lock": RefLock, "lookup-flow": (p) => <LookupFlow caption={p.caption} />, "sumifs-filter": SumifsFilter,
  "spill-range": SpillRange, "eomonth-calendar": EomonthCalendar, "checks-panel": ChecksPanel,
};
