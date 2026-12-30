import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp, content, moduleById, lessonById } from "../state";
import { Button, Ring, Toolbar, ListRow, MasteryChecks, Balances, Icon, go, VideoCard, AskClaude, Sheet, Empty } from "../ui";
import { ILLUSTRATIONS, LookupFlow } from "../illustrations";
import { GenericIllustration, StepsDiagram } from "../generic";
import { checks, checksDone, isBalanced, phaseExamAvailable, phaseExamPassed, coolOffRemaining, MIN_PRACTICE, type ModuleStatus } from "../../lib/gating";
import { buildXlsx } from "../../lib/xlsx";
import { saveFile, CAN_PRINT, PREVIEW } from "../platform";
import { prefersReducedMotion } from "../../lib/spring";
import type { Module } from "../../lib/types";

const statusLabel: Record<ModuleStatus, string> = { balanced: "Balances", available: "Up next", locked: "Locked", manual: "Unlocked by you", outline: "Outline" };

export function Path() {
  const { data, statuses } = useApp();
  return (
    <div className="screen">
      <header className="page-head"><div><div className="eyebrow">18 MONTHS · 22 MODULES</div><h1 className="t-large-title">Path</h1></div></header>
      {content.phases.map((ph) => {
        const mods = content.modules.filter((m) => m.phase === ph.n);
        const done = mods.filter((m) => statuses[m.id] === "balanced").length;
        const examOpen = phaseExamAvailable(ph.n, content.modules, statuses);
        const examPassed = phaseExamPassed(ph.n, data.phaseExams);
        return (
          <section key={ph.n} aria-labelledby={`ph-${ph.n}`} style={{ marginBottom: 8 }}>
            <div className="list-section-header row row--between" style={{ textTransform: "none" }}>
              <span id={`ph-${ph.n}`} style={{ textTransform: "uppercase" }}>Phase {ph.n} · {ph.title}</span>
              <span>{ph.dates} · {done}/{mods.length}</span>
            </div>
            <div className="list">
              {mods.map((m) => {
                const st = statuses[m.id];
                const p = data.moduleProgress[m.id];
                const c = checks(m as Module, p);
                const n = checksDone(c);
                const left = Math.max(0, Math.round(m.hours * (1 - n / 4)));
                return (
                  <ListRow key={m.id}
                    lead={st === "balanced" ? <Icon.check /> : st === "locked" ? <Icon.lock /> : m.id}
                    done={st === "balanced"}
                    disabled={st === "locked"}
                    title={<>{m.id} {m.title}</>}
                    sub={<>{statusLabel[st]} · {st === "balanced" ? `${m.hours} h` : `~${left} h left`}</>}
                    trail={st === "locked" ? undefined : <Ring value={n / 4} size={32} stroke={4} done={st === "balanced"} title={`${n} of 4 checks`} />}
                    onClick={() => go(`module/${m.id}`)}
                    label={`Module ${m.id} ${m.title}, ${statusLabel[st]}`}
                  />
                );
              })}
              <ListRow lead={examPassed ? <Icon.check /> : <Icon.flag />} done={examPassed} disabled={!examOpen && !examPassed}
                title={`Phase ${ph.n} exam`} sub={examPassed ? "Passed" : examOpen ? "Ready: 85% to pass" : "Unlocks when every module in this phase balances"}
                onClick={() => go(`phase/${ph.n}`)} />
            </div>
          </section>
        );
      })}
      <section aria-label="Capstone" style={{ marginTop: 24 }}>
        <div className="list-section-header">Finish line</div>
        <div className="list">
          <ListRow lead={<Icon.flag />} title="Capstone and readiness" sub="Board memo, interview readiness and the six signs you're ready to apply" onClick={() => go("capstone")} />
        </div>
      </section>
    </div>
  );
}

export function ModuleView({ id }: { id: string }) {
  const app = useApp();
  const { data, statuses, patchProgress, log, toast, balancedJustNow, now } = app;
  const mod = moduleById(id);
  const [unlock, setUnlock] = useState(false);
  if (!mod) return <div className="screen"><Empty title="Module not found" body="That module doesn't exist." /></div>;
  const st = statuses[mod.id];
  const p = data.moduleProgress[mod.id];
  const c = checks(mod, p);
  const balanced = isBalanced(c);
  const cool = coolOffRemaining(p?.examLastFailAt, now());
  const locked = st === "locked";
  const prev = content.modules.find((m) => m.order === mod.order - 1);
  return (
    <div className="screen">
      <Toolbar title={`Module ${mod.id}`} back={{ label: "Path", to: "path" }} />
      <div className="stack-lg" style={{ marginTop: 16 }}>
        <section className="card card--hero stack">
          <div className="eyebrow">PHASE {mod.phase} · {mod.hours} HOURS</div>
          <h1 className="t-title-1" style={{ fontWeight: 700 }}>{mod.title}</h1>
          <p className="muted">{mod.objective.charAt(0).toUpperCase() + mod.objective.slice(1)}.</p>
          <MasteryChecks c={c} moment={balancedJustNow === mod.id} />
          <div className="ledger-total">
            <span className="t-subhead muted">{checksDone(c)} of 4 checks</span>
            {balanced ? <Balances moment={balancedJustNow === mod.id} /> : <span className="t-subhead muted">Not yet balanced</span>}
          </div>
        </section>

        {(locked || st === "outline") && (
          <div className="locked-note">
            {locked ? <Icon.lock /> : <Icon.book />}
            <div className="grow stack">
              <p>{locked
                ? <>Unlocks when <b>{prev?.id} {prev?.title}</b> balances{prev && prev.phase !== mod.phase ? ` and you pass the Phase ${prev.phase} exam` : ""}.</>
                : <>The lessons for this module are written in Stage 3. Here's what it will cover and how it's assessed.</>}</p>
              {locked && <Button small onClick={() => setUnlock(true)}><Icon.unlock /> Unlock Anyway</Button>}
            </div>
          </div>
        )}
        {p?.manualUnlock && <p className="t-footnote muted">Unlocked by you on {new Date(p.manualUnlock.at).toLocaleDateString("en-GB")}: "{p.manualUnlock.reason}"</p>}

        {mod.status === "ready" && !locked ? (
          <>
            <section aria-label="Lessons">
              <div className="list-section-header">Learn · {mod.lessons.length} lessons</div>
              <div className="list">
                {mod.lessons.map((l) => {
                  const done = p?.lessonsDone.includes(l.id);
                  return <ListRow key={l.id} lead={done ? <Icon.check /> : l.n} done={done} title={l.title} sub={`${l.minutes} min`} onClick={() => go(`lesson/${l.id}`)} />;
                })}
                {mod.explainer && <ListRow lead={<Icon.play />} title={mod.explainer.title} sub={`Animated explainer · ${Math.round(mod.explainer.duration / 60 * 10) / 10} min`} onClick={() => go(`explainer/${mod.id}`)} />}
              </div>
            </section>
            <section aria-label="Practise">
              <div className="list-section-header">Practise</div>
              <div className="list">
                <ListRow lead={<Icon.practise />} title="Practice questions" sub={`${Math.min(p?.practiceCount ?? 0, MIN_PRACTICE)}/${MIN_PRACTICE} answered for the check · ${mod.questions.length} in the bank`} done={c.practise} onClick={() => go(`quiz/learn/${mod.id}`)} />
                <ListRow lead={<Icon.cards />} title="Flashcards" sub={p?.cardsReviewed ? "Reviewed. Keep them coming back on schedule." : `${mod.flashcards.length} cards, review once for the check`} done={p?.cardsReviewed} onClick={() => go(`cards/${mod.id}`)} />
              </div>
            </section>
            <section aria-label="Do it">
              <div className="list-section-header">Do it</div>
              <div className="list">
                <ListRow lead={<Icon.calc />} title={mod.exercise?.title ?? "Practical task"} sub={c.doIt ? "Done" : `${p?.exerciseTicks.length ?? 0}/${mod.exercise?.rubric.length ?? 0} rubric items ticked`} done={c.doIt} onClick={() => go(`doit/${mod.id}`)} />
              </div>
            </section>
            <section className="card stack" aria-label="Proof of mastery">
              <div className="eyebrow">PROOF OF MASTERY</div>
              <p>{mod.examSize} questions, timed, across every objective. <b>80% to pass.</b> Feedback comes at the end.</p>
              {p?.examBest ? <p className="t-subhead">Best so far: <b className="num">{Math.round(p.examBest * 100)}%</b></p> : null}
              {cool > 0
                ? <p className="t-subhead muted">Retake opens in {Math.ceil(cool / 3_600_000)} h. Meanwhile, <button className="btn--plain" style={{ border: 0, background: "none", color: "var(--accent-text)", padding: 0, cursor: "pointer", font: "inherit" }} onClick={() => go(`quiz/weak/${mod.id}`)}>practise your weak spots</button>.</p>
                : <Button kind="prominent" onClick={() => go(`quiz/exam/${mod.id}`)}>{c.exam ? "Retake Exam" : "Take Exam"}</Button>}
              <p className="t-footnote muted">Your plan's real-world proof: {mod.proof}.</p>
            </section>
          </>
        ) : (
          <section aria-label="Outline">
            <div className="list-section-header">What this module covers</div>
            <div className="card stack">
              <p><b>Objective:</b> {mod.objective}</p>
              <p><b>Primary resource:</b> <span dangerouslySetInnerHTML={{ __html: mod.resource }} /></p>
              <p><b>Exercise:</b> {mod.exerciseSummary}</p>
              <p><b>Proof of mastery:</b> {mod.proof}</p>
            </div>
          </section>
        )}
        <p className="t-footnote muted">Study once, use twice: {mod.cpaLink}.</p>
      </div>
      {unlock && <UnlockSheet onClose={() => setUnlock(false)} onConfirm={async (reason) => {
        await patchProgress(mod.id, { manualUnlock: { at: Date.now(), reason } });
        await log("unlock-anyway", `${mod.id}: ${reason}`);
        toast(`Module ${mod.id} unlocked. Logged in your activity log.`);
        setUnlock(false);
      }} what={`Module ${mod.id}`} />}
    </div>
  );
}

export function UnlockSheet({ onClose, onConfirm, what }: { onClose: () => void; onConfirm: (reason: string) => void; what: string }) {
  const [reason, setReason] = useState("");
  return (
    <Sheet title="Unlock Anyway" onClose={onClose} actions={<Button kind="plain" disabled={reason.trim().length < 4} onClick={() => onConfirm(reason.trim())}><b>Unlock</b></Button>}>
      <p className="muted">Unlocking {what} skips the mastery gate. It's recorded with today's date and your reason in the activity log.</p>
      <label className="lbl" htmlFor="ul-r">Reason (one line)</label>
      <input id="ul-r" className="field" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Covered this in my CPA studies" />
    </Sheet>
  );
}

// ---------- Lesson ----------
const LAYERS: { key: string; label: string }[] = [
  { key: "one", label: "One sentence" }, { key: "simply", label: "Simply" }, { key: "illus", label: "Illustration" },
  { key: "deep", label: "Deep dive" }, { key: "worked", label: "Worked example" }, { key: "mistakes", label: "Mistakes" },
  { key: "watch", label: "Watch" }, { key: "doit", label: "Do it" }, { key: "terms", label: "Key terms" },
];

export function LessonView({ id }: { id: string }) {
  const { data, patchProgress, toast } = useApp();
  const found = lessonById(id);
  const [seen, setSeen] = useState<Set<string>>(new Set(["one"]));
  const [term, setTerm] = useState<string | null>(null);
  const refs = useRef<Record<string, HTMLElement | null>>({});
  useEffect(() => {
    window.scrollTo(0, 0);
    const io = new IntersectionObserver((es) => {
      setSeen((s) => { const n = new Set(s); es.forEach((e) => e.isIntersecting && n.add((e.target as HTMLElement).dataset.layer!)); return n; });
    }, { rootMargin: "0px 0px -30% 0px" });
    Object.values(refs.current).forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [id]);
  if (!found) return <div className="screen"><Empty title="Lesson not found" body="That lesson doesn't exist." /></div>;
  const { mod, lesson } = found;
  const p = data.moduleProgress[mod.id];
  const done = p?.lessonsDone.includes(lesson.id);
  const allSeen = LAYERS.every((l) => seen.has(l.key));
  const Bespoke = ILLUSTRATIONS[lesson.illustration.id];
  const spec = mod.illustrations?.[lesson.illustration.id];
  const nextL = mod.lessons.find((l) => l.n === lesson.n + 1);
  const L = (key: string, n: number, title: string, body: React.ReactNode) => (
    <section className="layer" id={`layer-${key}`} data-layer={key} ref={(el) => { refs.current[key] = el; }} aria-labelledby={`h-${key}`}>
      <h2 id={`h-${key}`}><span className="n">{String.fromCharCode(96 + n)}</span>{title}</h2>
      {body}
    </section>
  );
  const askPrompt = `I'm studying FP&A (Module ${mod.id} ${mod.title}, lesson "${lesson.title}"). I'm an accountant in Kenya on the CPA track. Explain this lesson's key idea again in a different way, give me one new worked example in KES, then ask me two questions to check I understand. Key terms: ${lesson.keyTerms.map((k) => k.term).join(", ")}.`;
  const markDone = async () => {
    await patchProgress(mod.id, { lessonsDone: [...new Set([...(p?.lessonsDone ?? []), lesson.id])] });
    toast(`Lesson ${lesson.n} done.`);
    go(nextL ? `lesson/${nextL.id}` : `module/${mod.id}`);
  };
  return (
    <div className="screen">
      <Toolbar title={`Lesson ${lesson.n} of ${mod.lessons.length}`} back={{ label: mod.id, to: `module/${mod.id}` }}
        right={<AskClaude prompt={askPrompt} toast={toast} label="Ask" />} />
      <article className="lesson stack-lg" style={{ marginTop: 16 }}>
        <header className="stack">
          <div className="eyebrow">{lesson.minutes} MIN · LESSON {lesson.n}</div>
          <h1 className="t-title-1" style={{ fontWeight: 700 }}>{lesson.title}</h1>
        </header>
        <nav className="layer-nav no-print" aria-label="Lesson sections">
          {LAYERS.map((l) => <a key={l.key} href={`#layer-${l.key}`} onClick={(e) => { e.preventDefault(); refs.current[l.key]?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" }); }} className={seen.has(l.key) ? "is-seen" : ""}>{l.label}</a>)}
        </nav>
        {L("one", 1, "In one sentence", <div className="one-sentence prose" dangerouslySetInnerHTML={{ __html: lesson.oneSentence }} />)}
        {L("simply", 2, "Explain it simply", <div className="prose" dangerouslySetInnerHTML={{ __html: lesson.simply }} />)}
        {L("illus", 3, "Illustration", Bespoke ? <Bespoke caption={lesson.illustration.caption} /> : spec ? <GenericIllustration key={lesson.id} spec={spec} caption={lesson.illustration.caption} /> : null)}
        {L("deep", 4, "Deep dive", <div className="prose" dangerouslySetInnerHTML={{ __html: lesson.deepDive }} />)}
        {L("worked", 5, "Worked example (KES)", <div className="prose card" dangerouslySetInnerHTML={{ __html: lesson.worked }} />)}
        {L("mistakes", 6, "Common mistakes and interviews", <div className="stack"><div className="prose" dangerouslySetInnerHTML={{ __html: lesson.mistakes }} /><div className="card"><div className="eyebrow" style={{ marginBottom: 6 }}>HOW IT SHOWS UP IN INTERVIEWS</div><div className="prose" dangerouslySetInnerHTML={{ __html: lesson.interviews }} /></div></div>)}
        {L("watch", 7, "Watch", <div className="stack">{lesson.videos.map((v) => <VideoCard key={v.youtubeId ?? v.url} v={v} />)}<p className="t-footnote muted">{PREVIEW ? "In this preview, videos open on YouTube. The installed app plays them in the lesson." : "Videos load from YouTube only when you tap play, and need internet."}</p></div>)}
        {L("doit", 8, "Do it", <div className="stack"><div className="prose" dangerouslySetInnerHTML={{ __html: lesson.doIt }} /><Button onClick={() => go(`doit/${mod.id}`)}><Icon.download /> Open Starter Workbook</Button></div>)}
        {L("terms", 9, "Key terms", <div className="stack">
          <div className="terms">{lesson.keyTerms.map((k) => <button key={k.term} className="term pressable" aria-expanded={term === k.term} onClick={() => setTerm(term === k.term ? null : k.term)}>{k.term}</button>)}</div>
          {term && <div className="term-def" aria-live="polite"><b>{term}:</b> {lesson.keyTerms.find((k) => k.term === term)?.def}</div>}
          <div className="row no-print" style={{ flexWrap: "wrap" }}>
            {CAN_PRINT && <Button small onClick={() => window.print()}>Print One-Page Summary</Button>}
          </div>
          <div className="print-only"><h2>Summary: {lesson.title}</h2><div dangerouslySetInnerHTML={{ __html: lesson.oneSentence }} /><ul>{lesson.keyTerms.map((k) => <li key={k.term}><b>{k.term}</b>: {k.def}</li>)}</ul></div>
        </div>)}
        <div className="card stack no-print">
          {done ? <p className="balances"><Icon.check /> Lesson done</p> : !allSeen && <p className="t-subhead muted">Scroll through every section to finish the lesson ({seen.size}/{LAYERS.length} seen).</p>}
          <div className="row" style={{ flexWrap: "wrap" }}>
            {!done && <Button kind="prominent" disabled={!allSeen} onClick={markDone}>Mark Lesson Done</Button>}
            {done && nextL && <Button kind="prominent" onClick={() => go(`lesson/${nextL.id}`)}>Next: Lesson {nextL.n}</Button>}
            {done && !nextL && <Button kind="prominent" onClick={() => go(`quiz/learn/${mod.id}`)}>Start Practising</Button>}
          </div>
        </div>
      </article>
    </div>
  );
}

// ---------- Animated explainer: play / pause / scrub, interruptible, captions + optional narration ----------
export function ExplainerView({ id }: { id: string }) {
  const { data, patchSettings } = useApp();
  const mod = moduleById(id);
  const ex = mod?.explainer;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = useRef(0);
  const spoken = useRef(-1);
  const track = useRef<HTMLDivElement>(null);
  const reduced = prefersReducedMotion();
  const stepIdx = ex ? Math.max(0, ex.steps.findLastIndex((s) => s.at <= t)) : 0;
  const step = ex?.steps[stepIdx];
  useEffect(() => {
    if (!playing || !ex) return;
    let raf = 0; last.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - last.current) / 1000; last.current = now;
      setT((x) => { const n = Math.min(ex.duration, x + dt); if (n >= ex.duration) setPlaying(false); return n; });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, ex]);
  useEffect(() => {
    if (!playing || !data.settings.narration || !step || spoken.current === stepIdx || typeof speechSynthesis === "undefined") return;
    spoken.current = stepIdx;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(step.narration); u.rate = 1; u.lang = "en-GB";
    speechSynthesis.speak(u);
  }, [stepIdx, playing, step, data.settings.narration]);
  useEffect(() => () => { if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); }, []);
  if (!mod || !ex) return <div className="screen"><Empty title="No explainer" body="This module has no animated explainer yet." /></div>;
  const seek = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    const nt = Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * ex.duration;
    setT(nt); spoken.current = -1; if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
  };
  const pct = (t / ex.duration) * 100;
  return (
    <div className="screen">
      <Toolbar title={ex.title} back={{ label: mod.id, to: `module/${mod.id}` }} />
      <div className="stack-lg" style={{ marginTop: 16, maxWidth: 720 }}>
        <div className="player">
          {ex.illustration === "lookup-flow"
            ? <LookupFlow controlled={step?.state} />
            : mod.illustrations?.[ex.illustration]?.kind === "steps"
              ? <StepsDiagram spec={mod.illustrations[ex.illustration] as import("../../lib/types").StepsSpec} step={Number((step?.state as { step?: number })?.step ?? stepIdx)} />
              : null}
          <div className="caption-box" aria-live="polite">{step?.caption}</div>
          <div className="scrubber" ref={track} role="slider" aria-label="Explainer position" aria-valuemin={0} aria-valuemax={ex.duration} aria-valuenow={Math.round(t)}
            aria-valuetext={`${Math.round(t)} of ${ex.duration} seconds`} tabIndex={0}
            onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); seek(e.clientX); }}
            onPointerMove={(e) => { if (e.buttons) seek(e.clientX); }}
            onKeyDown={(e) => { if (e.key === "ArrowRight") setT(Math.min(ex.duration, t + 5)); if (e.key === "ArrowLeft") setT(Math.max(0, t - 5)); if (e.key === " ") { e.preventDefault(); setPlaying(!playing); } }}>
            <div className="track" />
            <div className="fill" style={{ width: `${pct}%` }} />
            {ex.steps.map((s) => <span key={s.at} className="tickmark" style={{ left: `${(s.at / ex.duration) * 100}%` }} />)}
            <div className="knob" style={{ left: `${pct}%` }} />
          </div>
          <div className="row row--between">
            <span className="t-footnote muted num">{Math.floor(t / 60)}:{String(Math.floor(t % 60)).padStart(2, "0")} / {Math.floor(ex.duration / 60)}:{String(ex.duration % 60).padStart(2, "0")}</span>
            <div className="row">
              <Button small onClick={() => { const i = Math.max(0, stepIdx - 1); setT(ex.steps[i].at); spoken.current = -1; }} aria-label="Previous step">‹ Step</Button>
              <Button kind="prominent" small onClick={() => { if (t >= ex.duration) setT(0); setPlaying(!playing); }} aria-label={playing ? "Pause" : "Play"}>{playing ? <Icon.pause /> : <Icon.play />}{playing ? "Pause" : "Play"}</Button>
              <Button small onClick={() => { const i = Math.min(ex.steps.length - 1, stepIdx + 1); setT(ex.steps[i].at); spoken.current = -1; }} aria-label="Next step">Step ›</Button>
            </div>
          </div>
        </div>
        <label className="row card" style={{ cursor: "pointer" }}>
          <span className="grow">Narration (uses your device's voice)</span>
          <button className="switch" role="switch" aria-checked={data.settings.narration} aria-label="Narration" onClick={() => patchSettings({ narration: !data.settings.narration })} />
        </label>
        {reduced && <p className="t-footnote muted">Reduce motion is on: the explainer steps between frames instead of animating.</p>}
        <details className="card"><summary style={{ cursor: "pointer", fontWeight: 600, minHeight: 32 }}>Transcript</summary>
          <ol className="prose" style={{ marginTop: 8 }}>{ex.steps.map((s) => <li key={s.at}>{s.narration}</li>)}</ol>
        </details>
      </div>
    </div>
  );
}

// ---------- Do it ----------
export function DoItView({ id }: { id: string }) {
  const { data, patchProgress, toast } = useApp();
  const mod = moduleById(id);
  const ex = mod?.exercise;
  const p = mod ? data.moduleProgress[mod.id] : undefined;
  const ticks = new Set(p?.exerciseTicks ?? []);
  const [busy, setBusy] = useState(false);
  const allTicked = ex ? ex.rubric.every((_, i) => ticks.has(i)) : false;
  const download = useMemo(() => async () => {
    if (!ex) return;
    setBusy(true);
    try {
      const bytes = await buildXlsx(ex.workbook);
      toast(await saveFile(ex.workbook.fileName, bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"));
    } finally { setBusy(false); }
  }, [ex, toast]);
  if (!mod || !ex) return <div className="screen"><Empty title="No practical task" body="This module's task is written in Stage 3." /></div>;
  return (
    <div className="screen">
      <Toolbar title="Do It" back={{ label: mod.id, to: `module/${mod.id}` }} />
      <div className="stack-lg" style={{ marginTop: 16, maxWidth: 720 }}>
        <header className="stack"><div className="eyebrow">PRACTICAL TASK · MODULE {mod.id}</div><h1 className="t-title-1" style={{ fontWeight: 700 }}>{ex.title}</h1></header>
        <div className="prose card" dangerouslySetInnerHTML={{ __html: ex.brief }} />
        <Button kind="prominent" onClick={download} disabled={busy}><Icon.download /> {busy ? "Preparing…" : "Download Starter .xlsx"}</Button>
        <p className="t-footnote muted">Generated on your device, with live formulas. Opens in Excel or Google Sheets.</p>
        <section aria-label="Self-check rubric">
          <div className="list-section-header">Self-check rubric</div>
          <div className="list">
            {ex.rubric.map((r, i) => (
              <label key={i} className="list-row" style={{ cursor: "pointer" }}>
                <input type="checkbox" checked={ticks.has(i)} style={{ width: 22, height: 22, accentColor: "var(--balanced)" }}
                  onChange={() => { const n = new Set(ticks); n.has(i) ? n.delete(i) : n.add(i); patchProgress(mod.id, { exerciseTicks: [...n].sort(), exerciseDone: n.size === ex.rubric.length ? (p?.exerciseDone ?? false) : false }); }} />
                <span className="grow">{r}</span>
              </label>
            ))}
          </div>
        </section>
        {p?.exerciseDone
          ? <p className="balances"><Icon.check /> Do-it check passed</p>
          : <Button kind="success" disabled={!allTicked} onClick={() => { patchProgress(mod.id, { exerciseDone: true }); toast("Do-it check passed."); go(`module/${mod.id}`); }}>Mark Task Done</Button>}
      </div>
    </div>
  );
}

