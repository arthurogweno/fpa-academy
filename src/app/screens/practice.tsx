import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp, content, moduleById, allQuestions } from "../state";
import { Button, Toolbar, ListRow, Icon, go, AskClaude, Empty } from "../ui";
import { buildExam, mark, weakSpots, breakdown, shuffle, mulberry32 } from "../../lib/exam";
import { newCard, review, isDue, intervalDays, type Grade, type CardState } from "../../lib/fsrs";
import { coolOffRemaining, phaseExamAvailable } from "../../lib/gating";
import { animateSpring, SPRING_MOMENTUM, SPRING_DEFAULT, project, velocityFromHistory, prefersReducedMotion, type SpringHandle } from "../../lib/spring";
import type { Question, Attempt, Flashcard } from "../../lib/types";
import type { Rec } from "../../lib/store";
import { CAN_RECORD } from "../platform";

export function PractiseHub() {
  const { data, now, statuses } = useApp();
  const ready = content.modules.filter((m) => m.status === "ready" && statuses[m.id] !== "locked");
  const due = Object.values(data.cards).filter((c) => isDue(c, now())).length;
  const weak = Object.values(data.questionStats).filter((s) => s.wrong > 0).length;
  const attempts = Object.values(data.attempts).filter((a) => a.mode !== "learn" && a.score !== undefined).sort((a, b) => b.startedAt - a.startedAt).slice(0, 5);
  return (
    <div className="screen">
      <header className="page-head"><div><div className="eyebrow">KEEP IT · PROVE IT</div><h1 className="t-large-title">Practise</h1></div></header>
      <div className="list">
        <ListRow lead={<Icon.cards />} title="Flashcards" sub={due ? `${due} due now` : "Spaced repetition (FSRS). Nothing due."} onClick={() => go("cards")} />
        <ListRow lead={<Icon.flag />} title="Weak spots" sub={weak ? `${weak} questions you've missed` : "Questions you miss land here"} onClick={() => go("quiz/weak/all")} />
        <ListRow lead={<Icon.mic />} title="Interview bank" sub={`${content.interview.length} questions with model answers`} onClick={() => go("interview")} />
        <ListRow lead={<Icon.timer />} title="Case studies" sub={`${content.cases.length} timed 90-minute cases`} onClick={() => go("cases")} />
      </div>
      <div className="list-section-header">By module</div>
      <div className="list">
        {ready.map((m) => <ListRow key={m.id} lead={m.id} title={m.title} sub={`${m.questions.length} questions · Learn mode`} onClick={() => go(`quiz/learn/${m.id}`)} />)}
        {ready.length === 0 && <ListRow title="No modules open yet" />}
      </div>
      {attempts.length > 0 && <>
        <div className="list-section-header">Recent exams</div>
        <div className="list">{attempts.map((a) => <ListRow key={a.id} title={`${a.mode === "phase" ? "Phase" : "Module"} ${a.scope}`} sub={new Date(a.startedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} trail={<span className={`badge ${a.score! >= 0.8 ? "badge--ok" : ""}`}>{Math.round(a.score! * 100)}%</span>} />)}</div>
      </>}
    </div>
  );
}

// ---------- Quiz engine (learn | exam | weak | phase) ----------
type Mode = "learn" | "exam" | "weak" | "phase";

export function Quiz({ mode, scope }: { mode: Mode; scope: string }) {
  const app = useApp();
  const { data, put, patchProgress, toast, log, now, statuses } = app;
  const mod = moduleById(scope);
  const seed = useRef(Date.now() % 100000);
  const questions: Question[] = useMemo(() => {
    if (mode === "exam" && mod) return buildExam(mod.questions, mod.examSize, seed.current);
    if (mode === "phase") {
      const bank = content.modules.filter((m) => m.phase === Number(scope)).flatMap((m) => m.questions);
      return buildExam(bank, 40, seed.current);
    }
    if (mode === "weak") {
      const bank = scope === "all" ? allQuestions() : mod?.questions ?? [];
      return weakSpots(bank, data.questionStats, 15);
    }
    return mod ? shuffle(mod.questions, mulberry32(seed.current)) : [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, scope]);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selfScores, setSelfScores] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [flags, setFlags] = useState<Set<string>>(new Set());
  const [finished, setFinished] = useState<null | Attempt>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const started = useRef(Date.now());
  const qStart = useRef(Date.now());
  const timeLimit = mode === "exam" ? questions.length * 90 : mode === "phase" ? questions.length * 90 : 0;
  const [left, setLeft] = useState(timeLimit);
  const timed = mode === "exam" || mode === "phase";
  useEffect(() => {
    if (!timed || finished) return;
    const id = setInterval(() => setLeft(Math.max(0, timeLimit - Math.floor((Date.now() - started.current) / 1000))), 500);
    return () => clearInterval(id);
  }, [timed, finished, timeLimit]);
  useEffect(() => { if (timed && left === 0 && !finished && questions.length) submit(); /* time's up */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const backTo = mode === "phase" ? "path" : mod ? `module/${mod.id}` : "practise";
  if (mode === "phase" && !phaseExamAvailable(Number(scope), content.modules, statuses) && !data.phaseExams[`phase-${scope}`]?.manualUnlock)
    return <div className="screen"><Toolbar title={`Phase ${scope} exam`} back={{ label: "Path", to: "path" }} /><div style={{ marginTop: 16 }}><Empty title="Not open yet" body={`The Phase ${scope} exam opens when every module in the phase balances.`} action={<Button onClick={async () => { await put("phaseExams", { id: `phase-${scope}`, best: 0, manualUnlock: { at: Date.now(), reason: "Unlocked from exam screen" }, updatedAt: 0 } as Rec); await log("unlock-anyway", `Phase ${scope} exam`); }}>Unlock Anyway</Button>} /></div></div>;
  if (mode === "exam" && mod && coolOffRemaining(data.moduleProgress[mod.id]?.examLastFailAt, now()) > 0 && !finished)
    return <div className="screen"><Toolbar title="Exam" back={{ label: mod.id, to: backTo }} /><div style={{ marginTop: 16 }}><Empty title="Cool-off period" body="You can retake the exam 24 hours after a failed attempt. Use the time on your weak spots." action={<Button kind="prominent" onClick={() => go(`quiz/weak/${mod.id}`)}>Practise Weak Spots</Button>} /></div></div>;
  if (!questions.length) return <div className="screen"><Toolbar title="Practise" back={{ label: "Back", to: "practise" }} /><div style={{ marginTop: 16 }}><Empty title={mode === "weak" ? "No weak spots yet" : "No questions"} body={mode === "weak" ? "Questions you get wrong will appear here." : "This module's questions are written in Stage 3."} /></div></div>;

  const q = questions[i];
  const given = answers[q.id];
  const isRevealed = mode !== "exam" && mode !== "phase" && revealed[q.id];
  const selfMarked = q.type === "case" || q.type === "excel";

  const recordStat = async (qq: Question, correct: boolean) => {
    const s = data.questionStats[qq.id] ?? { id: qq.id, right: 0, wrong: 0, updatedAt: 0 };
    await put("questionStats", { ...s, right: s.right + (correct ? 1 : 0), wrong: s.wrong + (correct ? 0 : 1), lastWrongAt: correct ? s.lastWrongAt : Date.now() } as Rec);
  };
  const checkLearn = async () => {
    const correct = selfMarked ? (selfScores[q.id] ?? 0) >= 0.6 : mark(q, given ?? "");
    setRevealed({ ...revealed, [q.id]: true });
    await recordStat(q, correct);
    if (mod && (mode === "learn" || mode === "weak")) {
      const p = data.moduleProgress[mod.id];
      await patchProgress(mod.id, { practiceCount: (p?.practiceCount ?? 0) + 1 });
    } else if (mode === "weak") {
      const owner = moduleById(q.moduleId);
      if (owner) await patchProgress(owner.id, { practiceCount: (data.moduleProgress[owner.id]?.practiceCount ?? 0) + 1 });
    }
  };
  async function submit() {
    const results = questions.map((qq) => ({ qid: qq.id, given: answers[qq.id] ?? "", correct: mark(qq, answers[qq.id] ?? ""), ms: 0 }));
    const sc = results.filter((r) => r.correct).length / results.length;
    const at = Date.now();
    const attempt: Attempt = { id: `a-${at}`, mode, scope, startedAt: started.current, endedAt: at, questionIds: questions.map((x) => x.id), answers: results, score: sc, updatedAt: at };
    await put("attempts", attempt as unknown as Rec);
    for (const r of results) await recordStat(questions.find((x) => x.id === r.qid)!, r.correct);
    if (mode === "exam" && mod) {
      const p = data.moduleProgress[mod.id];
      const pass = sc >= mod.passMark;
      await patchProgress(mod.id, { examBest: Math.max(p?.examBest ?? 0, sc), examLastFailAt: pass ? undefined : at });
      await log("exam", `Module ${mod.id}: ${Math.round(sc * 100)}% ${pass ? "passed" : "not passed"}`);
    }
    if (mode === "phase") {
      const id = `phase-${scope}`, cur = data.phaseExams[id];
      const pass = sc >= 0.85;
      await put("phaseExams", { ...(cur ?? { id, best: 0 }), id, best: Math.max(cur?.best ?? 0, sc), passedAt: pass ? at : cur?.passedAt, lastFailAt: pass ? cur?.lastFailAt : at } as Rec);
      await log("phase-exam", `Phase ${scope}: ${Math.round(sc * 100)}%`);
    }
    setFinished(attempt);
  }

  if (finished) return <Results attempt={finished} questions={questions} backTo={backTo} passMark={mode === "phase" ? 0.85 : mod?.passMark ?? 0.8} mode={mode} />;

  const title = mode === "exam" ? `Exam · ${scope}` : mode === "phase" ? `Phase ${scope} exam` : mode === "weak" ? "Weak spots" : `Practise · ${scope}`;
  const ask = `I'm practising FP&A (Module ${q.moduleId}). Question: ${q.prompt.replace(/`/g, "")}\n${q.options ? q.options.map((o) => `${o.id}) ${o.text.replace(/`/g, "")}`).join("\n") : ""}\nMy answer: ${given ?? "(none)"}. The correct answer is ${q.options?.find((o) => o.correct)?.text.replace(/`/g, "") ?? q.answer?.value ?? q.modelAnswer}. Explain why, step by step, in simple words, then give me one similar question to try.`;
  const answeredCount = questions.filter((x) => answers[x.id] !== undefined || selfScores[x.id] !== undefined).length;

  return (
    <div className="screen">
      <Toolbar title={title} back={{ label: timed ? "Exit" : "Back", to: backTo }}
        right={timed ? <span className="timer" aria-label="Time left">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span> : <AskClaude prompt={ask} toast={toast} label="Ask" />} />
      <div className="stack-lg" style={{ marginTop: 16, maxWidth: 720 }}>
        <div className="stack">
          <div className="row row--between t-footnote muted"><span>Question {i + 1} of {questions.length}</span><span>{q.objective} · {"●".repeat(q.difficulty)}{"○".repeat(3 - q.difficulty)}</span></div>
          <div className="progress-bar"><span style={{ width: `${((i + 1) / questions.length) * 100}%` }} /></div>
        </div>
        {q.type === "spot-error" && <span className="badge badge--warn" style={{ alignSelf: "flex-start" }}>Spot the error</span>}
        <div className="q-prompt prose" data-qid={q.id} dangerouslySetInnerHTML={{ __html: md(q.prompt) }} />

        {q.options && (
          <div className="options" role="radiogroup" aria-label="Answer options">
            {q.options.map((o, k) => {
              const sel = given === o.id;
              const cls = isRevealed ? (o.correct ? "is-right" : sel ? "is-wrong" : "") : sel ? "is-selected" : "";
              return (
                <button key={o.id} role="radio" aria-checked={sel} className={`option pressable ${cls}`} disabled={isRevealed}
                  onClick={() => { setAnswers({ ...answers, [q.id]: o.id }); qStart.current = Date.now(); }}>
                  <span className="key">{"ABCD"[k]}</span>
                  <span className="grow"><span dangerouslySetInnerHTML={{ __html: md(o.text) }} />{isRevealed && (o.correct || sel) && <span className="why">{o.why}</span>}</span>
                </button>
              );
            })}
          </div>
        )}
        {q.type === "numeric" && (
          <div className="stack">
            <label className="lbl" htmlFor="num-a" style={{ margin: 0 }}>Your answer{q.answer?.unit ? ` (${q.answer.unit})` : ""}</label>
            <input id="num-a" className="field" inputMode="decimal" value={given ?? ""} disabled={isRevealed} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Enter" && !timed && !isRevealed) checkLearn(); }} placeholder="Type a number" />
          </div>
        )}
        {selfMarked && (
          <div className="stack">
            <textarea className="field" style={{ minHeight: 140 }} placeholder={q.type === "excel" ? "Paste your formulas or describe what you built" : "Write your answer"} value={given ?? ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} aria-label="Your answer" />
            {!revealed[q.id] ? <Button onClick={() => setRevealed({ ...revealed, [q.id]: true })}>Show Model Answer and Rubric</Button> : (
              <div className="card stack">
                <div className="eyebrow">MODEL ANSWER</div><div className="prose" dangerouslySetInnerHTML={{ __html: md(q.modelAnswer ?? "") }} />
                <div className="eyebrow">MARK YOURSELF</div>
                {q.rubric!.map((r, k) => {
                  const key = `${q.id}:${k}`;
                  const on = answers[key] === "1";
                  return <label key={k} className="row" style={{ minHeight: 44, cursor: "pointer" }}><input type="checkbox" checked={on} style={{ width: 22, height: 22, accentColor: "var(--balanced)" }} onChange={() => {
                    const next = { ...answers, [key]: on ? "0" : "1" };
                    setAnswers(next);
                    setSelfScores({ ...selfScores, [q.id]: q.rubric!.filter((_, j) => next[`${q.id}:${j}`] === "1").length / q.rubric!.length });
                  }} /><span>{r}</span></label>;
                })}
                <p className="t-subhead">Self-score: <b>{Math.round((selfScores[q.id] ?? 0) * 100)}%</b> (60% counts as correct)</p>
              </div>
            )}
          </div>
        )}

        {isRevealed && !selfMarked && (
          <div className={`feedback ${mark(q, given ?? "") ? "feedback--right" : "feedback--wrong"}`} aria-live="polite">
            <p className="verdict">{mark(q, given ?? "") ? <><Icon.check /> Correct</> : <>✗ Not quite</>}</p>
            {q.type === "numeric" && <p className="t-subhead" style={{ marginTop: 4 }}>Answer: <b className="num">{q.answer!.value.toLocaleString("en-KE")}{q.answer!.unit === "%" ? "%" : q.answer!.unit ? ` ${q.answer!.unit}` : ""}</b></p>}
            <p style={{ marginTop: 6 }} dangerouslySetInnerHTML={{ __html: md(q.explanation) }} />
          </div>
        )}

        {timed && (
          <div className="qnav" aria-label="Question navigator">
            {questions.map((x, k) => <button key={x.id} className={`${answers[x.id] !== undefined ? "is-answered" : ""} ${k === i ? "is-current" : ""} ${flags.has(x.id) ? "is-flagged" : ""}`} onClick={() => setI(k)} aria-label={`Question ${k + 1}${answers[x.id] !== undefined ? ", answered" : ""}${flags.has(x.id) ? ", flagged" : ""}`}>{k + 1}</button>)}
          </div>
        )}

        <div className="row" style={{ flexWrap: "wrap" }}>
          {i > 0 && <Button onClick={() => setI(i - 1)}>Previous</Button>}
          {timed && <Button kind="plain" onClick={() => { const f = new Set(flags); f.has(q.id) ? f.delete(q.id) : f.add(q.id); setFlags(f); }}><Icon.flag /> {flags.has(q.id) ? "Unflag" : "Flag"}</Button>}
          <span className="grow" />
          {!timed && !isRevealed && !selfMarked && <Button kind="prominent" disabled={given === undefined || given === ""} onClick={checkLearn}>Check</Button>}
          {!timed && selfMarked && revealed[q.id] && <Button kind="prominent" onClick={async () => { await checkLearn(); next(); }}>Save and Next</Button>}
          {!timed && isRevealed && !selfMarked && (i < questions.length - 1 ? <Button kind="prominent" onClick={next}>Next</Button> : <Button kind="prominent" onClick={() => go(backTo)}>Done</Button>)}
          {timed && (i < questions.length - 1 ? <Button kind="prominent" onClick={() => setI(i + 1)}>Next</Button> : <Button kind="prominent" onClick={() => { if (answeredCount < questions.length && !confirmSubmit) { setConfirmSubmit(true); return; } submit(); }}>{confirmSubmit ? "Submit Anyway" : "Submit Exam"}</Button>)}
        </div>
        {timed && confirmSubmit && answeredCount < questions.length && <p className="t-subhead" role="alert" style={{ color: "var(--red-fill)" }}>{questions.length - answeredCount} question{questions.length - answeredCount === 1 ? " is" : "s are"} unanswered. Unanswered questions count as wrong.</p>}
        {!timed && <p className="t-footnote muted">{mode === "learn" && mod ? `Practice check: ${Math.min(data.moduleProgress[mod.id]?.practiceCount ?? 0, 20)}/20 answered.` : ""}</p>}
      </div>
    </div>
  );
  function next() { if (i < questions.length - 1) setI(i + 1); else go(backTo); }
}

function Results({ attempt, questions, backTo, passMark, mode }: { attempt: Attempt; questions: Question[]; backTo: string; passMark: number; mode: Mode }) {
  const [review, setReview] = useState(false);
  const correct = Object.fromEntries(attempt.answers.map((a) => [a.qid, a.correct]));
  const bd = breakdown(questions, correct);
  const pass = (attempt.score ?? 0) >= passMark;
  return (
    <div className="screen">
      <Toolbar title="Results" back={{ label: "Done", to: backTo }} />
      <div className="stack-lg" style={{ marginTop: 16, maxWidth: 720 }}>
        <section className="card card--hero center stack">
          <div className="bigscore num" style={{ color: pass ? "var(--balanced)" : "var(--label)" }}>{Math.round((attempt.score ?? 0) * 100)}%</div>
          <p className="t-headline">{pass ? "Passed. The exam check balances." : `Not yet. ${Math.round(passMark * 100)}% needed.`}</p>
          <p className="muted">{attempt.answers.filter((a) => a.correct).length} of {questions.length} correct{pass ? "" : ". The retake opens in 24 hours. Your weak spots are ready now."}</p>
        </section>
        <section aria-label="By objective">
          <div className="list-section-header">By objective, weakest first</div>
          <div className="list">{bd.map((b) => <ListRow key={b.objective} title={b.objective} sub={`${b.right}/${b.total} correct`} trail={<span className={`badge ${b.pct >= 0.8 ? "badge--ok" : "badge--warn"}`}>{Math.round(b.pct * 100)}%</span>} />)}</div>
        </section>
        <div className="row" style={{ flexWrap: "wrap" }}>
          <Button kind="prominent" onClick={() => go(mode === "phase" ? "quiz/weak/all" : `quiz/weak/${questions[0]?.moduleId ?? "all"}`)}>Practise Weak Spots</Button>
          <Button onClick={() => setReview(!review)}>{review ? "Hide Answers" : "Review Answers"}</Button>
        </div>
        {review && <div className="stack">{questions.map((q, k) => {
          const a = attempt.answers.find((x) => x.qid === q.id)!;
          const right = q.options?.find((o) => o.correct);
          return (
            <div key={q.id} className={`feedback ${a.correct ? "feedback--right" : "feedback--wrong"}`}>
              <p className="verdict">{a.correct ? <Icon.check /> : "✗"} {k + 1}.</p>
              <div className="prose" style={{ marginTop: 4 }} dangerouslySetInnerHTML={{ __html: md(q.prompt) }} />
              <p className="t-subhead" style={{ marginTop: 6 }}>Your answer: {q.options ? (q.options.find((o) => o.id === a.given)?.text ?? "—") : a.given || "—"} · Correct: {right ? right.text : q.answer?.value.toLocaleString("en-KE")}</p>
              {!a.correct && <p className="t-subhead" style={{ marginTop: 6 }}>{q.options?.find((o) => o.id === a.given)?.why ?? ""} {q.explanation}</p>}
            </div>
          );
        })}</div>}
      </div>
    </div>
  );
}

/** Tiny inline markdown for question text: `code`, **bold**. */
export function md(s: string) {
  const esc = s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return esc.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br/>");
}

// ---------- Flashcards with flick-to-grade (momentum projection + spring) ----------
export function Flashcards({ scope }: { scope?: string }) {
  const { data, put, patchProgress, toast, now } = useApp();
  const pool: Flashcard[] = (scope ? moduleById(scope)?.flashcards : content.modules.filter((m) => m.status === "ready").flatMap((m) => m.flashcards)) ?? [];
  const queue = useMemo(() => pool.filter((f) => !data.cards[f.id] || isDue(data.cards[f.id], now())).slice(0, 30),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scope]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [doneCount, setDone] = useState(0);
  const el = useRef<HTMLDivElement>(null);
  const x = useRef(0);
  const spring = useRef<SpringHandle | null>(null);
  const drag = useRef<{ sx: number; start: number; hist: { t: number; y: number }[]; moved: boolean } | null>(null);
  const reduced = prefersReducedMotion();
  const card = queue[idx];
  const apply = (v: number) => {
    x.current = v;
    if (!el.current) return;
    el.current.style.transform = `translateX(${v}px) rotate(${v / 30}deg)`;
    const l = el.current.querySelector<HTMLElement>(".hint-l"), r = el.current.querySelector<HTMLElement>(".hint-r");
    if (l) l.style.opacity = String(Math.min(1, Math.max(0, -v / 120)));
    if (r) r.style.opacity = String(Math.min(1, Math.max(0, v / 120)));
  };
  const grade = async (g: Grade, velocity = 0) => {
    if (!card) return;
    const prev: CardState = data.cards[card.id] ?? newCard(card.id, now());
    const nextC = review(prev, g, now());
    await put("cards", nextC as unknown as Rec);
    const modId = card.moduleId;
    const p = data.moduleProgress[modId];
    if (!p?.cardsReviewed && pool.filter((f) => f.moduleId === modId).every((f) => f.id === card.id || data.cards[f.id])) {
      await patchProgress(modId, { cardsReviewed: true });
      toast(`All ${modId} flashcards reviewed. Practise check updated.`);
    }
    const out = g === 1 ? -600 : 600;
    const finish = () => { setDone((d) => d + 1); setFlipped(false); setIdx((i) => i + 1); apply(0); };
    if (reduced) finish();
    else { spring.current?.stop(); spring.current = animateSpring(x.current, out, SPRING_MOMENTUM, apply, { velocity, onSettle: finish }); }
  };
  if (!pool.length) return <div className="screen"><Toolbar title="Flashcards" back={{ label: "Practise", to: "practise" }} /><div style={{ marginTop: 16 }}><Empty title="No cards yet" body="Cards appear as modules open." /></div></div>;
  if (!card) return (
    <div className="screen"><Toolbar title="Flashcards" back={{ label: scope ?? "Practise", to: scope ? `module/${scope}` : "practise" }} />
      <div style={{ marginTop: 16 }}><Empty title={doneCount ? `${doneCount} reviewed` : "Nothing due"} body="Cards come back on a schedule worked out from how well you knew them (FSRS, 90% retention)." action={<Button onClick={() => go(scope ? `module/${scope}` : "practise")}>Done</Button>} /></div></div>
  );
  const st = data.cards[card.id];
  const preview = (g: Grade) => { const r = review(st ?? newCard(card.id, now()), g, now()); return g === 1 ? "10 min" : `${intervalDays(r.stability)} d`; };
  return (
    <div className="screen">
      <Toolbar title={`Flashcards${scope ? ` · ${scope}` : ""}`} back={{ label: scope ?? "Practise", to: scope ? `module/${scope}` : "practise" }} right={<span className="t-footnote muted num">{idx + 1}/{queue.length}</span>} />
      <div className="stack-lg" style={{ marginTop: 16, maxWidth: 560, marginInline: "auto" }}>
        <div className="flash-stage">
          <div ref={el} className="flash" role="button" tabIndex={0} aria-label={flipped ? `Answer: ${card.back}` : `Question: ${card.front}. Press to reveal the answer.`}
            onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); spring.current?.stop(); drag.current = { sx: e.clientX, start: x.current, hist: [{ t: e.timeStamp, y: e.clientX }], moved: false }; }}
            onPointerMove={(e) => { const d = drag.current; if (!d) return; const dx = e.clientX - d.sx; if (Math.abs(dx) > 10) d.moved = true; if (!d.moved) return; d.hist.push({ t: e.timeStamp, y: e.clientX }); if (d.hist.length > 6) d.hist.shift(); apply(d.start + dx); }}
            onPointerUp={() => {
              const d = drag.current; drag.current = null; if (!d) return;
              if (!d.moved) { setFlipped((f) => !f); return; }
              const v = velocityFromHistory(d.hist), end = x.current + project(v);
              if (flipped && end < -140) grade(1, v);
              else if (flipped && end > 140) grade(3, v);
              else spring.current = animateSpring(x.current, 0, SPRING_DEFAULT, apply, { velocity: v, reduced });
            }}
            onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlipped(!flipped); } }}>
            <span className="side-label">{flipped ? "Answer" : "Question"} · {card.moduleId}</span>
            {flipped && <><span className="hint-l">Again</span><span className="hint-r">Good</span></>}
            <div className="face" dangerouslySetInnerHTML={{ __html: md(flipped ? card.back : card.front) }} />
            {!flipped && <p className="t-footnote muted" style={{ marginTop: 16 }}>Tap to reveal</p>}
          </div>
        </div>
        {flipped ? (
          <>
            <div className="grades">
              {([[1, "Again"], [2, "Hard"], [3, "Good"], [4, "Easy"]] as [Grade, string][]).map(([g, l]) => (
                <Button key={g} kind={g === 3 ? "prominent" : "tinted"} onClick={() => grade(g)}>{l}<small style={g === 3 ? { color: "rgba(255,255,255,0.85)" } : undefined}>{preview(g)}</small></Button>
              ))}
            </div>
            <p className="t-footnote muted center">Or flick the card: left for Again, right for Good.</p>
          </>
        ) : <Button block onClick={() => setFlipped(true)}>Show Answer</Button>}
      </div>
    </div>
  );
}

// ---------- Interview bank (local recording) ----------
const MODEL_ANSWERS: Record<number, string> = {
  0: "Start with the income statement: revenue less costs gives net income. Net income flows to retained earnings on the balance sheet and is the first line of the cash flow statement. The cash flow statement adjusts for non-cash items (depreciation) and working-capital changes, then adds investing and financing flows; the ending cash equals cash on the balance sheet. Assets = liabilities + equity in every period.",
  1: "Income statement: depreciation up 10, so pre-tax income falls 10; at a 30% tax rate, net income falls 7. Cash flow: net income −7, add back depreciation +10, so cash rises 3 (lower tax paid). Balance sheet: PP&E −10, cash +3, so assets −7; retained earnings −7, so equity −7. It balances.",
  2: "Break revenue into drivers: volume × price (or customers × ARPU, meals × price). Forecast each driver from history, management plans and market data, sense-check against capacity and the economy, and show a range (base/upside/downside). State the key assumptions clearly.",
  3: "A budget is a fixed annual target used for accountability. A forecast is the latest view of the outcome. A rolling forecast always looks the same distance ahead (e.g. 12 months) and is updated monthly. Use budgets for targets and resource allocation, rolling forecasts for decisions in a changing environment.",
  4: "Gross profit on budget while revenue is 5% under means costs of sales were also lower, so gross margin improved: a richer product mix, lower input prices, or volume shortfall in low-margin lines. Check mix and price/volume analysis before calling it good news.",
  5: "Price variance = (actual price − budget price) × actual volume. Volume variance = (actual volume − budget volume) × budget price × budget mix. Mix variance captures the change in product mix at budget prices. Together they bridge budget revenue to actual.",
  6: "Cost per meal (unit cost), meals served vs plan (volume/coverage), food cost as % of total cost (efficiency), kitchen utilisation, donor funding coverage in months (cash runway), and the % of meals delivered on time (quality). Each has an owner and a target.",
  7: "Integrity checks (balance sheet balances, cash ties, sub-totals add up), consistent row formulas, no hard-codes, sense checks on growth and margins against history, a review of the biggest movements, and a second pair of eyes on the inputs.",
  8: "Use STAR: Situation, Task, Action, Result. Pick a real example (e.g. a petty-cash reconciliation that revealed a coding error, or a cost-per-meal analysis that changed a purchasing decision) and quantify the result.",
  9: "Forecast receipts by source and timing (donor tranches, customer terms), payments by type (payroll dates, supplier terms, rent, tax), and roll the opening balance forward week by week. Flag the lowest point and covenant/headroom, and update weekly against actuals.",
  10: "WACC = weighted cost of equity and after-tax cost of debt. Kenya's WACC is higher because of higher risk-free rates (Treasury yields), a country risk premium, currency risk and higher borrowing costs.",
  11: "I use AI to draft formulas, code and first-draft commentary, and to stress-test my logic. I check every output against source data, recalculate key numbers, never paste confidential data into public tools, and own the final answer.",
};
export function Interview() {
  const { toast, adapter } = useApp();
  const [open, setOpen] = useState<number | null>(null);
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [urls, setUrls] = useState<Record<number, string>>({});
  useEffect(() => { (async () => {
    const all = await adapter.all("recordings");
    const m: Record<number, string> = {};
    for (const r of all) m[Number(r.id)] = URL.createObjectURL(r.blob as Blob);
    setUrls(m);
  })(); }, [adapter]);
  const start = async (k: number) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream); const chunks: Blob[] = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: mr.mimeType });
        await adapter.put("recordings", { id: String(k), blob, updatedAt: Date.now() } as unknown as Rec);
        setUrls((u) => ({ ...u, [k]: URL.createObjectURL(blob) })); setRec(null);
        toast("Saved on this device only.");
      };
      mr.start(); setRec(mr);
    } catch { toast("Microphone not available or not allowed."); }
  };
  return (
    <div className="screen">
      <Toolbar title="Interview Bank" back={{ label: "Practise", to: "practise" }} />
      <p className="muted" style={{ margin: "16px 0" }}>Answer out loud in under 2 minutes, with numbers. {CAN_RECORD ? "Recordings stay on this device and are never synced." : "Recording works in the installed app; here, answer out loud and compare with the model answer."}</p>
      <div className="stack">
        {content.interview.map((q, k) => (
          <div key={k} className="card stack">
            <p className="t-headline">{k + 1}. {q}</p>
            <div className="row" style={{ flexWrap: "wrap" }}>
              {CAN_RECORD && (rec ? <Button kind="destructive" small onClick={() => rec.stop()}><Icon.mic /> Stop</Button> : <Button small onClick={() => start(k)}><Icon.mic /> Record Answer</Button>)}
              <Button kind="plain" small onClick={() => setOpen(open === k ? null : k)}>{open === k ? "Hide" : "Show"} Model Answer</Button>
            </div>
            {urls[k] && <audio controls src={urls[k]} style={{ width: "100%" }} aria-label={`Your recorded answer to question ${k + 1}`} />}
            {open === k && <p className="t-subhead" style={{ background: "var(--fill-2)", padding: 12, borderRadius: 12 }}>{MODEL_ANSWERS[k] ?? "Model answer written in Stage 4."}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Cases() {
  const [active, setActive] = useState<number | null>(null);
  const [left, setLeft] = useState(90 * 60);
  useEffect(() => { if (active === null) return; setLeft(90 * 60); const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000); return () => clearInterval(id); }, [active]);
  return (
    <div className="screen">
      <Toolbar title="Case Studies" back={{ label: "Practise", to: "practise" }} right={active !== null ? <span className="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}</span> : undefined} />
      <p className="muted" style={{ margin: "16px 0" }}>From your plan. 90 minutes each, timed. Full datasets and model answers arrive in Stage 4; for now, build them in Excel from the brief and time yourself.</p>
      <div className="list">{content.cases.map((c, k) => <ListRow key={k} lead={k + 1} title={c} sub={active === k ? "Timer running" : "Tap to start the 90-minute timer"} onClick={() => setActive(active === k ? null : k)} />)}</div>
    </div>
  );
}

