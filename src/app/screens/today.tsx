import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp, content } from "../state";
import { Button, Ring, Sheet, Segmented, go, Icon, ListRow, MasteryChecks } from "../ui";
import { nextModule, checks } from "../../lib/gating";
import { dayIndex, weekStart, eatDate, streak, monthEnd, daysBetween, fmtDate, fmtHours, addDays } from "../../lib/time";
import { isDue } from "../../lib/fsrs";
import type { Rec } from "../../lib/store";

export function useWeek() {
  const { data, now } = useApp();
  const ws = weekStart(now());
  const minutes = Object.values(data.sessions).filter((s) => s.date >= ws).reduce((a, s) => a + s.minutes, 0);
  const days = new Set([...Object.values(data.sessions).map((s) => s.date), ...Object.values(data.attempts).map((a) => eatDate(a.startedAt))]);
  return { minutes, streak: streak(days, eatDate(now())), weekStart: ws };
}

export function nextMilestone(startDate: string, done: Record<string, { done: boolean }>, today: string) {
  for (const c of content.checkpoints) {
    if (done[String(c.month)]?.done) continue;
    const due = monthEnd(startDate, c.month);
    return { ...c, due, days: daysBetween(today, due) };
  }
  return null;
}

export function Today() {
  const app = useApp();
  const { data, statuses, today, now } = app;
  const [sheet, setSheet] = useState<null | "timer" | "journal">(null);
  const mod = nextModule(content.modules, statuses);
  const week = useWeek();
  const dow = dayIndex(now());
  const plan = content.timetable[dow];
  const ms = nextMilestone(data.settings.startDate, data.checkpoints, today);
  const dueCards = Object.values(data.cards).filter((c) => isDue(c, now())).length
    + (mod ? mod.flashcards.filter((f) => !data.cards[f.id]).length : 0);
  const started = today >= data.settings.startDate;
  const p = mod ? data.moduleProgress[mod.id] : undefined;
  const nextLesson = mod?.lessons.find((l) => !p?.lessonsDone.includes(l.id));
  const ch = mod ? checks(mod, p) : null;

  let action = { label: "Open Path", to: "path", detail: "" };
  if (mod && mod.status === "ready") {
    if (nextLesson) action = { label: `Start Lesson ${nextLesson.n}`, to: `lesson/${nextLesson.id}`, detail: nextLesson.title };
    else if (!ch?.practise) action = { label: "Practise", to: `quiz/learn/${mod.id}`, detail: "Answer 20 questions and review the flashcards" };
    else if (!ch?.doIt) action = { label: "Do It", to: `doit/${mod.id}`, detail: mod.exercise?.title ?? "" };
    else if (!ch?.exam) action = { label: "Take Exam", to: `module/${mod.id}`, detail: "Proof of mastery, 80% to pass" };
  } else if (mod) action = { label: "View Module", to: `module/${mod.id}`, detail: "Written in Stage 3" };

  return (
    <div className="screen">
      <header className="page-head">
        <div><div className="eyebrow">{fmtDate(today, { weekday: "long", day: "numeric", month: "long" })}</div><h1 className="t-large-title">Today</h1></div>
        <button className="icon-btn" onClick={() => go("settings")} aria-label="Settings and sync"><Icon.settings /></button>
      </header>

      <div className="stack-lg">
        {!started && (
          <div className="card stack">
            <div className="eyebrow">BEFORE YOU START</div>
            <p>Phase 1 starts on <b>{fmtDate(data.settings.startDate, { weekday: "long", day: "numeric", month: "long" })}</b>. You can start early. Everything here works from today.</p>
          </div>
        )}

        <section className="card card--hero card--accent stack" aria-label="Next task">
          <div className="row row--between">
            <span className="eyebrow">NEXT · {plan.day.toUpperCase()}{plan.fpa === 0 ? " · CPA DAY" : ` · ${plan.fpa} H FP&A`}</span>
            {mod && <span className="badge badge--ink">Module {mod.id}</span>}
          </div>
          {mod ? (
            <>
              <h3>{mod.title}</h3>
              {action.detail && <p className="muted">{action.detail}</p>}
              {ch && <MasteryChecks c={ch} />}
              {plan.fpa === 0 && <p className="t-subhead muted">Today's timetable is CPA. A 15-minute habit below keeps your streak alive.</p>}
              <div className="row" style={{ flexWrap: "wrap" }}>
                <Button kind="prominent" onClick={() => go(action.to)}>{action.label}</Button>
                <Button onClick={() => setSheet("timer")} aria-label="Focus timer"><Icon.timer /> Timer</Button>
              </div>
            </>
          ) : <p>Every module balances. Time for the capstone.</p>}
        </section>

        <div className="grid-2">
          <div className="card row">
            <Ring value={week.minutes / 600} size={56} stroke={6} done={week.minutes >= 600} title={`${fmtHours(week.minutes)} of 10 hours this week`} />
            <div className="stat"><span className="big num">{fmtHours(week.minutes)}</span><span className="unit">of 10 h this week</span></div>
          </div>
          <div className="card stat">
            <span className="big num">{week.streak}</span>
            <span className="unit">day streak</span>
          </div>
        </div>

        {ms && (
          <button className="card pressable row" style={{ width: "100%", border: 0, textAlign: "left", cursor: "pointer" }} onClick={() => go("progress")}>
            <div className="grow">
              <div className="eyebrow">NEXT MILESTONE · MONTH {ms.month}</div>
              <p style={{ marginTop: 4 }}>{ms.text}</p>
            </div>
            <div className="center"><div className="stat"><span className="big num">{Math.max(0, ms.days)}</span><span className="unit">days</span></div></div>
          </button>
        )}

        <Habit />

        <div className="list">
          <ListRow lead={<Icon.cards />} title="Flashcards" sub={dueCards ? `${dueCards} due today` : "Nothing due. Nice."} onClick={() => go("cards")} />
          <ListRow lead={<Icon.pencil />} title="Journal" sub={data.journal[today] ? "Today's insight is written" : "Write today's one-paragraph insight"} done={!!data.journal[today]} onClick={() => setSheet("journal")} />
          <ListRow lead={<Icon.timer />} title="Log study time" sub="Start a timer or add minutes by hand" onClick={() => setSheet("timer")} />
        </div>
      </div>

      {sheet === "timer" && <TimerSheet onClose={() => setSheet(null)} defaultModule={mod?.id ?? "1.1"} />}
      {sheet === "journal" && <JournalSheet onClose={() => setSheet(null)} date={today} />}
    </div>
  );
}

// ---------- Daily habit (15 minutes) ----------
type HabitKind = "read" | "maths" | "write";
function Habit() {
  const [kind, setKind] = useState<HabitKind>("maths");
  return (
    <section className="card stack" aria-label="Daily habit">
      <div className="row row--between"><span className="eyebrow">DAILY HABIT · 15 MIN</span></div>
      <Segmented label="Habit" full value={kind} onChange={setKind} options={[{ value: "read", label: "Read" }, { value: "maths", label: "Maths" }, { value: "write", label: "Write" }]} />
      {kind === "read" && <ReadHabit />}
      {kind === "maths" && <MathsDrill />}
      {kind === "write" && <p className="muted">Write one paragraph: what happened, why, so what. Open <b>Journal</b> below; post your best one to LinkedIn on Sunday.</p>}
    </section>
  );
}

const READS = [
  "One section of Safaricom's FY26 annual report: the segment results (M-PESA, mobile data, voice, Ethiopia).",
  "EABL's latest results announcement: what moved revenue, margin and cash?",
  "KCB's latest results: net interest income vs cost of risk. What's the story?",
  "Equity Group's latest investor presentation: pick one chart and explain it in two sentences.",
  "CBK weekly bulletin: Treasury bill rates and the shilling. What changed this week, and who does it affect?",
  "A global earnings-call transcript (any big company): find the one number management kept repeating.",
];
function ReadHabit() {
  const { today } = useApp();
  const i = Math.abs([...today].reduce((a, c) => a + c.charCodeAt(0), 0)) % READS.length;
  return <p>{READS[i]} <span className="muted">Then estimate one ratio before you calculate it.</span></p>;
}

function makeProblem(seed: number) {
  const r = (n: number) => { seed = (seed * 9301 + 49297) % 233280; return Math.floor((seed / 233280) * n); };
  const kinds = [
    () => { const base = (r(40) + 10) * 100_000, pct = [5, 10, 12, 15, 18, 20, 25, 30][r(8)]; return { q: `${pct}% of KES ${base.toLocaleString("en-KE")}?`, a: (base * pct) / 100 }; },
    () => { const prev = (r(50) + 20) * 10_000, g = [4, 6, 8, 10, 12, 15][r(6)]; const now = prev * (1 + g / 100); return { q: `Revenue grew from KES ${prev.toLocaleString("en-KE")} to KES ${now.toLocaleString("en-KE")}. Growth %?`, a: g }; },
    () => { const rev = (r(40) + 10) * 1_000_000, m = [20, 25, 30, 35, 40][r(5)]; return { q: `Revenue KES ${(rev / 1e6).toFixed(0)}m, gross margin ${m}%. Gross profit (KES m)?`, a: (rev * m) / 100 / 1e6 }; },
    () => { const meals = (r(30) + 20) * 100, cpm = [18, 20, 22, 25][r(4)]; return { q: `${meals.toLocaleString("en-KE")} meals a day at KES ${cpm} per meal. Daily cost (KES)?`, a: meals * cpm }; },
    () => { const b = (r(20) + 5) * 10_000, a = b + (r(20) - 10) * 1_000; return { q: `Budget KES ${b.toLocaleString("en-KE")}, actual KES ${a.toLocaleString("en-KE")}. Variance (actual − budget)?`, a: a - b }; },
  ];
  return kinds[r(kinds.length)]();
}
function MathsDrill() {
  const { toast } = useApp();
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 100000));
  const [ans, setAns] = useState("");
  const [shown, setShown] = useState<null | boolean>(null);
  const p = useMemo(() => makeProblem(seed), [seed]);
  const check = () => {
    const n = Number(ans.replace(/[^\d.-]/g, ""));
    const ok = Math.abs(n - p.a) <= Math.max(0.5, Math.abs(p.a) * 0.01);
    setShown(ok);
    if (ok) toast("Right. Next one.");
  };
  return (
    <div className="stack">
      <p className="t-headline">{p.q}</p>
      <div className="row">
        <input className="field grow" inputMode="decimal" value={ans} onChange={(e) => setAns(e.target.value)} onKeyDown={(e) => e.key === "Enter" && check()} placeholder="Estimate, then type it" aria-label="Your answer" />
        <Button kind="prominent" onClick={check}>Check</Button>
      </div>
      {shown !== null && <p aria-live="polite" style={{ color: shown ? "var(--balanced)" : "var(--label)" }}>{shown ? "✓ Correct" : `Answer: ${p.a.toLocaleString("en-KE")}`}</p>}
      <Button kind="plain" onClick={() => { setSeed(seed + 1); setAns(""); setShown(null); }}>Next Problem</Button>
    </div>
  );
}

// ---------- Sheets ----------
export function TimerSheet({ onClose, defaultModule }: { onClose: () => void; defaultModule: string }) {
  const { put, toast, now } = useApp();
  const [moduleId, setModuleId] = useState(defaultModule);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [manual, setManual] = useState("");
  const startRef = useRef(0);
  useEffect(() => {
    if (!running) return;
    startRef.current = Date.now() - elapsed * 1000;
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 500);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  const save = async (minutes: number, source: "timer" | "manual") => {
    if (minutes < 1) { toast("Less than a minute. Nothing logged."); return; }
    const t = now();
    await put("sessions", { id: `s-${t}`, date: eatDate(t), moduleId, minutes, source, updatedAt: t } as Rec);
    toast(`Logged ${minutes} min on ${moduleId}.`);
    onClose();
  };
  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0"), ss = String(elapsed % 60).padStart(2, "0");
  return (
    <Sheet title="Focus Timer" onClose={onClose}>
      <label className="lbl" htmlFor="tm-mod">Module</label>
      <select id="tm-mod" className="field" value={moduleId} onChange={(e) => setModuleId(e.target.value)}>
        {content.modules.map((m) => <option key={m.id} value={m.id}>{m.id} {m.title}</option>)}
      </select>
      <div className="center" style={{ margin: "24px 0" }}><span className="bigscore num" aria-live="off">{mm}:{ss}</span></div>
      <div className="row" style={{ justifyContent: "center" }}>
        <Button kind="prominent" onClick={() => setRunning(!running)}>{running ? "Pause" : elapsed ? "Resume" : "Start"}</Button>
        <Button kind="success" disabled={elapsed < 60} onClick={() => save(Math.round(elapsed / 60), "timer")}>Save {Math.round(elapsed / 60)} min</Button>
      </div>
      <label className="lbl" htmlFor="tm-man">Or add minutes by hand</label>
      <div className="row">
        <input id="tm-man" className="field grow" inputMode="numeric" value={manual} onChange={(e) => setManual(e.target.value)} placeholder="e.g. 45" />
        <Button onClick={() => save(Number(manual) || 0, "manual")}>Add</Button>
      </div>
    </Sheet>
  );
}

export function JournalSheet({ onClose, date }: { onClose: () => void; date: string }) {
  const { data, put, toast } = useApp();
  const e = data.journal[date];
  const [what, setWhat] = useState(e?.what ?? ""), [why, setWhy] = useState(e?.why ?? ""), [so, setSo] = useState(e?.soWhat ?? "");
  const words = `${what} ${why} ${so}`.trim().split(/\s+/).filter(Boolean).length;
  const save = async () => { await put("journal", { id: date, date, what, why, soWhat: so, updatedAt: 0 } as Rec); toast("Insight saved."); onClose(); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(`${what.trim()} ${why.trim()} ${so.trim()}`.trim()); toast("Copied for LinkedIn."); } catch { toast("Couldn't copy."); }
  };
  return (
    <Sheet title="Today's Insight" onClose={onClose} actions={<Button kind="plain" onClick={save}><b>Save</b></Button>}>
      <label className="lbl" htmlFor="j1">What happened</label>
      <textarea id="j1" className="field" value={what} onChange={(e) => setWhat(e.target.value)} placeholder="Safaricom's M-PESA revenue grew 13.4% in FY26…" />
      <label className="lbl" htmlFor="j2">Why</label>
      <textarea id="j2" className="field" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Because transaction volumes and merchant payments…" />
      <label className="lbl" htmlFor="j3">So what</label>
      <textarea id="j3" className="field" value={so} onChange={(e) => setSo(e.target.value)} placeholder="Which means for banks and fintechs…" />
      <div className="row row--between" style={{ marginTop: 12 }}>
        <span className="t-footnote muted">{words} words · aim for 60–120</span>
        <Button small onClick={copy}>Copy for LinkedIn</Button>
      </div>
      <p className="t-footnote muted" style={{ marginTop: 8 }}>Earlier entries: {Object.keys(data.journal).length}. Last: {Object.keys(data.journal).sort().at(-1) ?? "none yet"}.</p>
    </Sheet>
  );
}

export function Onboarding() {
  const { patchSettings, data } = useApp();
  const [start, setStart] = useState(data.settings.startDate);
  return (
    <div className="screen" style={{ maxWidth: 560 }}>
      <div className="stack-lg" style={{ paddingTop: 40 }}>
        <span className="brand-mark"><span className="logo">F&amp;A</span> FP&amp;A Academy</span>
        <h1 className="t-large-title" style={{ fontWeight: 700 }}>From accountant to elite FP&amp;A in 18 months.</h1>
        <p className="muted">22 modules in 4 phases, built from your plan. Each module balances like a model: <b>Learn · Practise · Do it · Exam</b>. When all four checks pass, the next module unlocks.</p>
        <div className="card stack">
          <label className="lbl" htmlFor="ob-start" style={{ marginTop: 0 }}>Programme start date</label>
          <input id="ob-start" className="field" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          <p className="t-footnote muted">Milestones and countdowns are worked out from this date. You can change it later in Settings.</p>
        </div>
        <div className="card stack">
          <p className="t-subhead">Everything saves on this device and works offline. To back up to <b>aa.ogweno@gmail.com</b>, connect Google later in Settings. It's optional.</p>
        </div>
        <Button kind="prominent" block onClick={() => patchSettings({ startDate: start, onboarded: true })}>Get Started</Button>
        <p className="t-footnote muted center">Week 1 tip: you start on {fmtDate(addDays(start, 0), { weekday: "long", day: "numeric", month: "short" })} with Module 1.1, Expert Excel.</p>
      </div>
    </div>
  );
}

