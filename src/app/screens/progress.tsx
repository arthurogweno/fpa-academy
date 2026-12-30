import React, { useRef, useState } from "react";
import { useApp, content, ALLOWED_EMAIL, loadAllModules } from "../state";
import { Button, Toolbar, ListRow, Icon, go, Sheet, HoursChart, RadarChart, Segmented, Ring } from "../ui";
import { monthEnd, fmtDate, weekStart, addDays, fmtHours, daysBetween } from "../../lib/time";
import { toBackupJSON, fromBackupJSON, type Rec } from "../../lib/store";
import { GoogleSync, syncOnce, SCOPES } from "../../lib/sync";
import { sheetRows } from "../sheetRows";
import type { ProjectState } from "../../lib/types";
import { phaseExamPassed } from "../../lib/gating";
import { saveFile, CAN_SYNC } from "../platform";

// ---------- Projects ----------
const STATUS: Record<ProjectState["status"], string> = { "not-started": "Not started", "in-progress": "In progress", published: "Published" };
export function Projects() {
  const { data } = useApp();
  return (
    <div className="screen">
      <header className="page-head"><div><div className="eyebrow">YOUR PORTFOLIO</div><h1 className="t-large-title">Projects</h1></div></header>
      <p className="muted" style={{ marginBottom: 16 }}>Seven projects on free public data. Together they prove every core FP&amp;A skill to a hiring manager in 5 minutes.</p>
      <div className="list">
        {content.projects.map((p) => {
          const st = data.projects[String(p.n)];
          return <ListRow key={p.n} lead={st?.status === "published" ? <Icon.check /> : p.n} done={st?.status === "published"} title={p.title} sub={`${STATUS[st?.status ?? "not-started"]} · target ${p.when}`} onClick={() => go(`project/${p.n}`)} />;
        })}
      </div>
    </div>
  );
}

export function ProjectDetail({ n }: { n: string }) {
  const { data, put, toast } = useApp();
  const p = content.projects.find((x) => String(x.n) === n);
  const st: ProjectState = data.projects[n] ?? { id: n, status: "not-started", ticks: [], links: [], updatedAt: 0 };
  const [link, setLink] = useState("");
  if (!p) return null;
  const criteria = p.excellent.split(/;\s*/).filter(Boolean);
  const save = (patch: Partial<ProjectState>) => put("projects", { ...st, ...patch } as unknown as Rec);
  return (
    <div className="screen">
      <Toolbar title={`Project ${p.n}`} back={{ label: "Projects", to: "projects" }} />
      <div className="stack-lg" style={{ marginTop: 16, maxWidth: 720 }}>
        <header className="stack"><div className="eyebrow">TARGET {p.when.toUpperCase()}</div><h1 className="t-title-1" style={{ fontWeight: 700 }}>{p.title}</h1><p>{p.brief}</p></header>
        <Segmented label="Status" full value={st.status} onChange={(v) => save({ status: v })} options={[{ value: "not-started", label: "Not started" }, { value: "in-progress", label: "In progress" }, { value: "published", label: "Published" }]} />
        <div className="card stack"><div className="eyebrow">DATA SOURCES</div><p dangerouslySetInnerHTML={{ __html: p.data }} /></div>
        <div className="card stack"><div className="eyebrow">DELIVERABLES</div><p>{p.deliverables}</p></div>
        <section aria-label="Excellent looks like">
          <div className="list-section-header">"Excellent" looks like</div>
          <div className="list">{criteria.map((c, i) => (
            <label key={i} className="list-row" style={{ cursor: "pointer" }}>
              <input type="checkbox" checked={st.ticks.includes(i)} style={{ width: 22, height: 22, accentColor: "var(--balanced)" }}
                onChange={() => save({ ticks: st.ticks.includes(i) ? st.ticks.filter((x) => x !== i) : [...st.ticks, i] })} />
              <span className="grow">{c.charAt(0).toUpperCase() + c.slice(1)}</span>
            </label>))}
          </div>
        </section>
        <section aria-label="Links to your published work" className="stack">
          <div className="list-section-header">Links to your published work</div>
          {st.links.length > 0 && <div className="list">{st.links.map((l) => <ListRow key={l} title={<a href={l} target="_blank" rel="noopener" className="wrap">{l}</a>} trail={<button className="icon-btn" aria-label="Remove link" onClick={() => save({ links: st.links.filter((x) => x !== l) })}><Icon.close /></button>} />)}</div>}
          <div className="row"><input className="field grow" type="url" placeholder="https://github.com/…" value={link} onChange={(e) => setLink(e.target.value)} aria-label="Add a link" />
            <Button onClick={() => { if (!/^https?:\/\//.test(link)) { toast("Links start with https://"); return; } save({ links: [...st.links, link] }); setLink(""); }}>Add</Button></div>
        </section>
      </div>
    </div>
  );
}

// ---------- Progress ----------
export function Progress() {
  const { data, put, now, today } = useApp();
  const [rubricOpen, setRubricOpen] = useState(false);
  const ws = weekStart(now());
  const weeks = Array.from({ length: 8 }, (_, k) => addDays(ws, -7 * (7 - k)));
  const hours = weeks.map((w) => ({ label: `${Number(w.slice(8, 10))}/${Number(w.slice(5, 7))}`, hours: Object.values(data.sessions).filter((s) => s.date >= w && s.date < addDays(w, 7)).reduce((a, s) => a + s.minutes, 0) / 60 }));
  const totalMin = Object.values(data.sessions).reduce((a, s) => a + s.minutes, 0);
  const latestQ = Object.values(data.rubric).sort((a, b) => b.id.localeCompare(a.id))[0];
  const qIdx = Math.max(0, content.rubricQuarters.indexOf(latestQ?.id ?? content.rubricQuarters[0]));
  const targets = content.rubric.map((r) => r.targets[qIdx] ?? 0);
  const byModule = content.modules.map((m) => ({ m, min: Object.values(data.sessions).filter((s) => s.moduleId === m.id).reduce((a, s) => a + s.minutes, 0) })).filter((x) => x.min > 0);
  const exams = Object.values(data.attempts).filter((a) => a.score !== undefined && a.mode !== "learn").sort((a, b) => b.startedAt - a.startedAt);
  const logs = Object.values(data.log).sort((a, b) => b.at - a.at).slice(0, 20);
  const behind = 10 - (hours.at(-1)?.hours ?? 0);
  return (
    <div className="screen">
      <header className="page-head">
        <div><div className="eyebrow">{fmtHours(totalMin)} HOURS LOGGED IN TOTAL</div><h1 className="t-large-title">Progress</h1></div>
        <button className="icon-btn" onClick={() => go("settings")} aria-label="Settings and sync"><Icon.settings /></button>
      </header>
      <div className="stack-lg">
        <section className="card stack" aria-label="Hours per week">
          <p className="t-headline">{behind > 0 ? `${fmtHours(Math.round(behind * 60))} hours to go this week` : "This week's 10 hours are done"}</p>
          <HoursChart data={hours} target={10} />
        </section>

        <section className="card stack" aria-label="Quarterly rubric">
          <div className="row row--between"><p className="t-headline">Self-assessment {latestQ ? `· ${latestQ.id}` : ""}</p><Button small onClick={() => setRubricOpen(true)}>Score {latestQ ? "Again" : "Now"}</Button></div>
          {latestQ ? <RadarChart dims={content.rubric.map((r) => r.name)} scores={latestQ.scores} targets={targets} /> : <p className="muted">Score yourself on 7 dimensions each quarter. The green dashed line shows the target for that quarter.</p>}
        </section>

        <section aria-label="Checkpoints">
          <div className="list-section-header">Monthly checkpoints</div>
          <div className="list">
            {content.checkpoints.map((c) => {
              const due = monthEnd(data.settings.startDate, c.month);
              const st = data.checkpoints[String(c.month)];
              const late = !st?.done && due < today;
              return (
                <label key={c.month} className="list-row" style={{ cursor: "pointer" }}>
                  <input type="checkbox" checked={!!st?.done} style={{ width: 22, height: 22, accentColor: "var(--balanced)", flex: "none" }}
                    onChange={() => put("checkpoints", { id: String(c.month), done: !st?.done, updatedAt: 0 } as Rec)} aria-label={`Month ${c.month} done`} />
                  <span className="grow"><span style={{ display: "block" }}>{c.text}</span><span className="sub">Month {c.month} · by {fmtDate(due, { day: "numeric", month: "short", year: "numeric" })}{late ? " · overdue" : ""}</span></span>
                </label>
              );
            })}
          </div>
        </section>

        {byModule.length > 0 && <section aria-label="Hours by module"><div className="list-section-header">Hours by module</div>
          <div className="list">{byModule.map(({ m, min }) => <ListRow key={m.id} title={`${m.id} ${m.title}`} sub={`${fmtHours(min)} of ${m.hours} h planned`} trail={<Ring value={min / 60 / m.hours} size={30} stroke={4} />} />)}</div></section>}

        <section aria-label="Exam history"><div className="list-section-header">Exam history</div>
          <div className="list">{exams.length ? exams.map((a) => <ListRow key={a.id} title={`${a.mode === "phase" ? "Phase" : "Module"} ${a.scope}`} sub={new Date(a.startedAt).toLocaleDateString("en-GB", { dateStyle: "medium" })} trail={<span className={`badge ${(a.score ?? 0) >= (a.mode === "phase" ? 0.85 : 0.8) ? "badge--ok" : ""}`}>{Math.round((a.score ?? 0) * 100)}%</span>} />) : <ListRow title="No exams yet" />}</div></section>

        <ForecastLog />

        <section aria-label="Activity log"><div className="list-section-header">Activity log</div>
          <div className="list">{logs.length ? logs.map((l) => <ListRow key={l.id} title={l.detail} sub={`${l.kind} · ${new Date(l.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}`} />) : <ListRow title="Nothing logged yet" sub="Exams, balanced modules and every “Unlock anyway” are recorded here." />}</div></section>
      </div>
      {rubricOpen && <RubricSheet onClose={() => setRubricOpen(false)} />}
    </div>
  );
}

function ForecastLog() {
  const { data, put } = useApp();
  const [what, setWhat] = useState(""), [pred, setPred] = useState("");
  const rows = Object.values(data.forecastLog).sort((a, b) => b.date.localeCompare(a.date));
  const scored = rows.filter((r) => r.actual !== undefined && r.predicted);
  const mape = scored.length ? scored.reduce((a, r) => a + Math.abs((r.actual! - r.predicted) / r.predicted), 0) / scored.length : null;
  return (
    <section aria-label="Forecast-accuracy log" className="stack">
      <div className="list-section-header">Forecast-accuracy log {mape !== null ? `· average error ${(mape * 100).toFixed(1)}%` : ""}</div>
      <div className="card stack">
        <p className="t-subhead muted">Before results come out, predict one number (e.g. Safaricom's next M-PESA revenue). Add the actual later. Elite forecasters track their error.</p>
        <div className="row"><input className="field grow" placeholder="What are you forecasting?" value={what} onChange={(e) => setWhat(e.target.value)} aria-label="What" />
          <input className="field" style={{ width: 120 }} inputMode="decimal" placeholder="Prediction" value={pred} onChange={(e) => setPred(e.target.value)} aria-label="Prediction" />
          <Button onClick={() => { if (!what || !pred) return; const t = Date.now(); put("forecastLog", { id: `f-${t}`, date: new Date(t).toISOString().slice(0, 10), what, predicted: Number(pred), updatedAt: t } as Rec); setWhat(""); setPred(""); }}>Add</Button></div>
      </div>
      {rows.length > 0 && <div className="list">{rows.map((r) => (
        <div key={r.id} className="list-row"><span className="grow"><span style={{ display: "block" }}>{r.what}</span><span className="sub">Predicted {r.predicted.toLocaleString("en-KE")} · {r.date}</span></span>
          <input className="field" style={{ width: 120 }} inputMode="decimal" placeholder="Actual" defaultValue={r.actual ?? ""} aria-label={`Actual for ${r.what}`}
            onBlur={(e) => { const v = e.target.value === "" ? undefined : Number(e.target.value); put("forecastLog", { ...r, actual: v } as unknown as Rec); }} /></div>))}</div>}
    </section>
  );
}

function RubricSheet({ onClose }: { onClose: () => void }) {
  const { data, put, toast } = useApp();
  const [q, setQ] = useState(content.rubricQuarters[0]);
  const [scores, setScores] = useState<number[]>(data.rubric[q]?.scores ?? content.rubric.map(() => 0));
  const qi = content.rubricQuarters.indexOf(q);
  return (
    <Sheet title="Quarterly Rubric" onClose={onClose} actions={<Button kind="plain" onClick={async () => { await put("rubric", { id: q, scores, updatedAt: 0 } as Rec); toast(`Saved ${q}.`); onClose(); }}><b>Save</b></Button>}>
      <label className="lbl" htmlFor="rq">Quarter</label>
      <select id="rq" className="field" value={q} onChange={(e) => { setQ(e.target.value); setScores(data.rubric[e.target.value]?.scores ?? content.rubric.map(() => 0)); }}>
        {content.rubricQuarters.map((x) => <option key={x}>{x}</option>)}
      </select>
      {content.rubric.map((r, i) => (
        <div key={r.name} style={{ marginTop: 16 }}>
          <div className="row row--between"><b>{r.name}</b><span className="t-footnote muted">target {r.targets[qi]}</span></div>
          <p className="t-footnote muted" style={{ margin: "4px 0 8px" }}>5 means: {r.five}</p>
          <Segmented label={r.name} full value={String(scores[i] || "")} onChange={(v) => setScores(scores.map((s, j) => (j === i ? Number(v) : s)))} options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }))} />
        </div>
      ))}
    </Sheet>
  );
}

// ---------- Settings & sync ----------
declare global { interface Window { google?: { accounts: { oauth2: { initTokenClient: (o: { client_id: string; scope: string; callback: (r: { access_token?: string; error?: string }) => void }) => { requestAccessToken: (o?: { prompt?: string }) => void } } } } } }
function loadGIS(): Promise<void> {
  if (window.google?.accounts) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://accounts.google.com/gsi/client"; s.onload = () => res(); s.onerror = () => rej(new Error("Couldn't load Google sign-in (are you offline?)")); document.head.appendChild(s); });
}

export function Settings() {
  const app = useApp();
  const { data, patchSettings, put, toast, exportAll, importAll } = app;
  const [clientId, setClientId] = useState(data.settings.googleClientId ?? "");
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const meta = data.syncMeta;
  const doSync = async () => {
    if (!clientId) { toast("Add your Google OAuth client ID first (see SETUP.md)."); return; }
    setBusy(true);
    try {
      await patchSettings({ googleClientId: clientId });
      await loadGIS();
      const token = await new Promise<string>((res, rej) => {
        const c = window.google!.accounts.oauth2.initTokenClient({ client_id: clientId, scope: SCOPES, callback: (r) => r.access_token ? res(r.access_token) : rej(new Error(r.error ?? "Sign-in cancelled")) });
        c.requestAccessToken({ prompt: meta.lastSyncAt ? "" : "consent" });
      });
      const local = await exportAll();
      await loadAllModules(); // the Sheet's Weak spots tab needs every module's question objectives
      const r = await syncOnce({ sync: new GoogleSync(token), allowedEmail: ALLOWED_EMAIL, local, driveFileId: meta.driveFileId, sheetId: meta.sheetId, sheetRows });
      await importAll(r.merged, "merge");
      await put("syncMeta", { ...meta, id: "sync", lastSyncAt: Date.now(), driveFileId: r.driveFileId, sheetId: r.sheetId, lastError: undefined } as unknown as Rec);
      toast("Synced to Google Drive and your progress Sheet.");
    } catch (e) {
      await put("syncMeta", { ...meta, id: "sync", lastError: (e as Error).message } as unknown as Rec);
      toast((e as Error).message);
    } finally { setBusy(false); }
  };
  return (
    <div className="screen">
      <Toolbar title="Settings" back={{ label: "Today", to: "today" }} />
      <div className="stack-lg" style={{ marginTop: 16, maxWidth: 640 }}>
        <section aria-label="Programme">
          <div className="list-section-header">Programme</div>
          <div className="card stack">
            <label className="lbl" htmlFor="st-start" style={{ marginTop: 0 }}>Start date</label>
            <input id="st-start" type="date" className="field" value={data.settings.startDate} onChange={(e) => patchSettings({ startDate: e.target.value })} />
            <p className="t-footnote muted">Programme ends {fmtDate(monthEnd(data.settings.startDate, 18), { day: "numeric", month: "long", year: "numeric" })} · {daysBetween(data.settings.startDate, monthEnd(data.settings.startDate, 18))} days.</p>
          </div>
        </section>
        <section aria-label="Google sync">
          <div className="list-section-header">Google sync · {ALLOWED_EMAIL}</div>
          <div className="card stack">
            <p className="t-subhead">Backs up everything to a hidden file in your Google Drive, and keeps a readable <b>"FP&amp;A Academy — Progress"</b> Sheet. Only {ALLOWED_EMAIL} can sync. Free; one-time setup in <b>SETUP.md</b>.</p>
            <label className="lbl" htmlFor="st-cid">Google OAuth client ID</label>
            <input id="st-cid" className="field" value={clientId} onChange={(e) => setClientId(e.target.value)} placeholder="1234…apps.googleusercontent.com" />
            {!CAN_SYNC && <p className="t-subhead" style={{ color: "var(--red-fill)" }}>Google sync works in the installed app, not in this preview (the preview can't reach Google).</p>}
            <Button kind="prominent" onClick={doSync} disabled={busy || !CAN_SYNC}>{busy ? "Syncing…" : meta.lastSyncAt ? "Sync Now" : "Sign In and Sync"}</Button>
            <p className="t-footnote muted">{meta.lastSyncAt ? `Last synced ${new Date(meta.lastSyncAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}.` : "Not synced yet. The app works fully without it."}{meta.lastError ? ` Last error: ${meta.lastError}` : ""}</p>
          </div>
        </section>
        <section aria-label="Backup">
          <div className="list-section-header">Backup</div>
          <div className="card stack">
            <div className="row" style={{ flexWrap: "wrap" }}>
              <Button onClick={async () => {
                toast(await saveFile(`fpa-academy-backup-${new Date().toISOString().slice(0, 10)}.json`, toBackupJSON(await exportAll(), Date.now()), "application/json"));
              }}><Icon.download /> Export Backup</Button>
              <Button onClick={() => file.current?.click()}>Import Backup</Button>
              <input ref={file} type="file" accept="application/json" hidden onChange={async (e) => {
                const f = e.target.files?.[0]; if (!f) return;
                try { await importAll(fromBackupJSON(await f.text()), "merge"); toast("Backup merged."); } catch (err) { toast((err as Error).message); }
              }} />
            </div>
            <p className="t-footnote muted">Importing merges by date: the newest version of each record wins. Nothing is deleted.</p>
          </div>
        </section>
        <section aria-label="About">
          <div className="list-section-header">About</div>
          <div className="card stack">
            <p className="t-subhead">Curriculum: your 18-month FP&amp;A plan ({content.modules.length} modules, built {new Date(content.generatedAt).toLocaleDateString("en-GB")}). Design follows Apple's Human Interface Guidelines (apple-look skill) and Apple's fluid-motion principles (apple-motion skill).</p>
          </div>
        </section>
      </div>
    </div>
  );
}

// ---------- Capstone and readiness ----------
export function Capstone() {
  const { data, put, statuses, toast } = useApp();
  const [reviewer, setReviewer] = useState(data.projects["7"]?.reviewer ?? "");
  const balanced = content.modules.filter((m) => statuses[m.id] === "balanced").length;
  const phasesPassed = content.phases.filter((ph) => phaseExamPassed(ph.n, data.phaseExams)).length;
  const p7: ProjectState = data.projects["7"] ?? { id: "7", status: "not-started", ticks: [], links: [], updatedAt: 0 };
  const p7Criteria = content.projects.find((p) => p.n === 7)!.excellent.split(/;\s*/).filter(Boolean).length;
  const boardReady = p7.status === "published" && p7.ticks.length >= p7Criteria && !!p7.reviewer;
  const published = content.projects.filter((p) => data.projects[String(p.n)]?.status === "published").length;
  const planQs = content.interviewBank.filter((q) => q.fromPlan);
  const answered = planQs.filter((q) => (data.practiceScores[q.id]?.bestSeconds ?? 999) <= 120 && (data.practiceScores[q.id]?.ticks.length ?? 0) === q.rubric.length).length;
  const casesDone = content.caseStudies.filter((c) => (data.practiceScores[c.id]?.ticks.length ?? 0) === c.rubric.length).length;
  const mocks = data.practiceScores["mocks"]?.attempts ?? 0;
  const self = new Set(data.practiceScores["readiness"]?.ticks ?? []);
  // The plan's six signs: 0 projects, 1 model in 4 h, 2 PL-300, 3 real deliverable, 4 interview answers, 5 mentor
  const auto: Record<number, boolean> = { 0: published === 7, 4: answered === planQs.length };
  const signs = content.readiness.map((t, i) => ({ t, auto: i in auto, met: i in auto ? auto[i] : self.has(i) }));
  const ready = signs.every((s) => s.met) && mocks >= 10 && boardReady;
  const tick = (i: number) => { const n = new Set(self); n.has(i) ? n.delete(i) : n.add(i); put("practiceScores", { id: "readiness", ticks: [...n].sort(), attempts: 0 } as unknown as Rec); };
  return (
    <div className="screen">
      <Toolbar title="Capstone" back={{ label: "Path", to: "path" }} />
      <div className="stack-lg" style={{ marginTop: 16, maxWidth: 720 }}>
        <header className="stack"><div className="eyebrow">THE FINISH LINE</div><h1 className="t-title-1" style={{ fontWeight: 700 }}>Capstone and readiness</h1>
          <p className="muted">Everything the plan says must be true before you apply, in one place. Items marked "auto" update from your work in the app.</p></header>
        {ready && <p className="balances"><Icon.check /> Ready to apply. Every signal is met.</p>}
        <section aria-label="Programme"><div className="list-section-header">The programme</div>
          <div className="list">
            <ListRow lead={<Ring value={balanced / content.modules.length} size={32} stroke={4} done={balanced === content.modules.length} />} title={`${balanced} of ${content.modules.length} modules balance`} sub="Learn · Practise · Do it · Exam" onClick={() => go("path")} />
            <ListRow lead={<Ring value={phasesPassed / content.phases.length} size={32} stroke={4} done={phasesPassed === content.phases.length} />} title={`${phasesPassed} of ${content.phases.length} phase exams passed`} sub="85% or more, 40 questions across every module in the phase" onClick={() => go("path")} />
          </div></section>
        <section aria-label="Board memo"><div className="list-section-header">Capstone: project 7 board memo</div>
          <div className="list">
            <ListRow lead={boardReady ? <Icon.check /> : 7} done={boardReady} title="Board-style investment memo" sub={`${STATUS[p7.status]} · ${p7.ticks.length} of ${p7Criteria} "excellent" points`} onClick={() => go("project/7")} />
            <ListRow lead="4.3" title="Module 4.3: the ten-kitchens case" sub="Lessons, model, risks and the memo structure" onClick={() => go("module/4.3")} />
          </div>
          <div className="card stack" style={{ marginTop: 12 }}>
            <label htmlFor="rev" className="t-subhead"><b>Rated board-ready by</b> (a finance professional you trust)</label>
            <div className="row"><input id="rev" className="field grow" value={reviewer} placeholder="Name and role" onChange={(e) => setReviewer(e.target.value)} />
              <Button small onClick={async () => { await put("projects", { ...p7, reviewer: reviewer.trim() || undefined, reviewedAt: reviewer.trim() ? new Date().toISOString().slice(0, 10) : undefined } as unknown as Rec); toast(reviewer.trim() ? "Review recorded." : "Review cleared."); }}>Save</Button></div>
            {p7.reviewer && <p className="t-footnote muted">Recorded {p7.reviewedAt}: {p7.reviewer}</p>}
          </div></section>
        <section aria-label="Interview readiness"><div className="list-section-header">Interview readiness</div>
          <div className="list">
            <ListRow lead={<Ring value={answered / planQs.length} size={32} stroke={4} done={answered === planQs.length} />} title={`${answered} of ${planQs.length} plan questions in under 2 minutes`} sub="With every rubric point met" onClick={() => go("interview")} />
            <ListRow lead={<Ring value={casesDone / content.caseStudies.length} size={32} stroke={4} done={casesDone === content.caseStudies.length} />} title={`${casesDone} of ${content.caseStudies.length} timed cases`} sub="Every rubric point met" onClick={() => go("cases")} />
            <ListRow lead={<Ring value={Math.min(1, mocks / 10)} size={32} stroke={4} done={mocks >= 10} />} title={`${mocks} of 10 mock interviews`} sub="With a peer or mentor, scored and logged"
              trail={<Button small onClick={(e) => { e.stopPropagation(); put("practiceScores", { id: "mocks", ticks: [], attempts: mocks + 1, lastAt: Date.now() } as unknown as Rec); toast(`Mock interview ${mocks + 1} logged.`); }}>Log One</Button>} />
          </div></section>
        <section aria-label="Signs you're ready to apply"><div className="list-section-header">Signs you're ready to apply (from your plan)</div>
          <div className="list">{signs.map((s, i) => (
            <label key={i} className="list-row" style={{ cursor: s.auto ? "default" : "pointer" }}>
              <input type="checkbox" checked={s.met} disabled={s.auto} onChange={() => tick(i)} style={{ width: 22, height: 22, accentColor: "var(--balanced)" }} />
              <span className="grow">{s.t}</span>{s.auto && <span className="badge">auto</span>}
            </label>))}
          </div></section>
      </div>
    </div>
  );
}
