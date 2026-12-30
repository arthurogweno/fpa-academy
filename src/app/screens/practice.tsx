import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp, content, moduleById, allQuestions } from "../state";
import { Button, Toolbar, ListRow, Icon, go, AskClaude, Empty, fmtTime } from "../ui";
import { buildXlsx } from "../../lib/xlsx";
import { buildExam, buildPhaseExam, mark, weakSpots, breakdown, shuffle, mulberry32 } from "../../lib/exam";
import { newCard, review, isDue, intervalDays, type Grade, type CardState } from "../../lib/fsrs";
import { coolOffRemaining, phaseExamAvailable } from "../../lib/gating";
import { animateSpring, SPRING_MOMENTUM, SPRING_DEFAULT, project, velocityFromHistory, prefersReducedMotion, type SpringHandle } from "../../lib/spring";
import type { Question, Attempt, Flashcard } from "../../lib/types";
import type { Rec } from "../../lib/store";
import { CAN_RECORD, saveFile } from "../platform";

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
        <ListRow lead={<Icon.mic />} title="Interview bank" sub={`${content.interviewBank.length} questions with model answers and rubrics`} onClick={() => go("interview")} />
        <ListRow lead={<Icon.timer />} title="Case studies" sub={`${content.caseStudies.length} timed cases with workbooks and model answers`} onClick={() => go("cases")} />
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
      const banks = content.modules.filter((m) => m.phase === Number(scope)).map((m) => m.questions);
      return buildPhaseExam(banks, 40, seed.current);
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
  if (mode === "phase" && coolOffRemaining(data.phaseExams[`phase-${scope}`]?.lastFailAt, now()) > 0 && !data.phaseExams[`phase-${scope}`]?.passedAt && !finished)
    return <div className="screen"><Toolbar title={`Phase ${scope} exam`} back={{ label: "Path", to: "path" }} /><div style={{ marginTop: 16 }}><Empty title="Cool-off period" body={`You can retake the Phase ${scope} exam 24 hours after a failed attempt. Your weak spots are ready now.`} action={<Button kind="prominent" onClick={() => go("quiz/weak/all")}>Practise Weak Spots</Button>} /></div></div>;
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

// ---------- Interview bank (2-minute answers, local recording, self-scoring) ----------
const CATS: { value: string; label: string }[] = [
  { value: "all", label: "All" }, { value: "plan", label: "Plan's 12" }, { value: "technical", label: "Technical" },
  { value: "planning", label: "Planning" }, { value: "analysis", label: "Analysis" }, { value: "valuation", label: "Valuation" },
  { value: "tools", label: "Tools" }, { value: "behavioural", label: "Behavioural" }, { value: "sector", label: "Sector" }, { value: "career", label: "Career" },
];
const LIMIT = 120;

function RubricTicks({ id, rubric }: { id: string; rubric: string[] }) {
  const { data, put } = useApp();
  const cur = data.practiceScores[id];
  const ticks = new Set(cur?.ticks ?? []);
  return (
    <div className="list" aria-label="Self-check">
      {rubric.map((r, i) => (
        <label key={i} className="list-row" style={{ cursor: "pointer" }}>
          <input type="checkbox" checked={ticks.has(i)} style={{ width: 22, height: 22, accentColor: "var(--balanced)" }}
            onChange={() => { const n = new Set(ticks); n.has(i) ? n.delete(i) : n.add(i); put("practiceScores", { ...(cur ?? { id, attempts: 0 }), id, ticks: [...n].sort(), lastAt: Date.now() } as unknown as Rec); }} />
          <span className="grow">{r}</span>
        </label>
      ))}
    </div>
  );
}

export function Interview() {
  const { toast, adapter, data, put } = useApp();
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState<{ id: string; started: number; rec?: MediaRecorder } | null>(null);
  const [tick, setTick] = useState(0);
  const [urls, setUrls] = useState<Record<string, string>>({});
  useEffect(() => { (async () => {
    const all = await adapter.all("recordings");
    const m: Record<string, string> = {};
    for (const r of all) m[String(r.id)] = URL.createObjectURL(r.blob as Blob);
    setUrls(m);
  })(); }, [adapter]);
  useEffect(() => { if (!active) return; const t = setInterval(() => setTick((x) => x + 1), 250); return () => clearInterval(t); }, [active]);
  const elapsed = active ? Math.floor((Date.now() - active.started) / 1000) : 0;
  void tick;
  const stop = async () => {
    if (!active) return;
    const secs = Math.max(1, Math.floor((Date.now() - active.started) / 1000));
    active.rec?.stop();
    const cur = data.practiceScores[active.id];
    await put("practiceScores", { ...(cur ?? { id: active.id, ticks: [] }), id: active.id, attempts: (cur?.attempts ?? 0) + 1, lastSeconds: secs, bestSeconds: Math.min(cur?.bestSeconds ?? Infinity, secs), lastAt: Date.now() } as unknown as Rec);
    toast(secs <= LIMIT ? `Answered in ${fmtTime(secs)}. Now check it against the model answer.` : `${fmtTime(secs)}: over two minutes. Tighten it and try again.`);
    setOpen(active.id); setActive(null);
  };
  useEffect(() => { if (active && elapsed >= LIMIT + 30) stop(); /* hard stop at 2:30 */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed]);
  const start = async (id: string) => {
    let rec: MediaRecorder | undefined;
    if (CAN_RECORD) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        rec = new MediaRecorder(stream); const chunks: Blob[] = [];
        rec.ondataavailable = (e) => chunks.push(e.data);
        rec.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(chunks, { type: rec!.mimeType });
          await adapter.put("recordings", { id, blob, updatedAt: Date.now() } as unknown as Rec);
          setUrls((u) => ({ ...u, [id]: URL.createObjectURL(blob) }));
        };
        rec.start();
      } catch { toast("Microphone not available; timing your answer only."); }
    }
    setActive({ id, started: Date.now(), rec });
  };
  const bank = content.interviewBank.filter((q) => cat === "all" || (cat === "plan" ? q.fromPlan : q.category === cat));
  const planDone = content.interviewBank.filter((q) => q.fromPlan && (data.practiceScores[q.id]?.bestSeconds ?? 999) <= LIMIT && (data.practiceScores[q.id]?.ticks.length ?? 0) === q.rubric.length).length;
  return (
    <div className="screen">
      <Toolbar title="Interview Bank" back={{ label: "Practise", to: "practise" }} right={active ? <span className="timer" aria-label="Answer time">{fmtTime(elapsed)}</span> : undefined} />
      <p className="muted" style={{ margin: "16px 0 8px" }}>Answer out loud in under 2 minutes, with numbers, then tick the rubric honestly. {CAN_RECORD ? "Recordings stay on this device and are never synced." : "Recording works in the installed app; here the timer still runs."}</p>
      <p className="t-subhead" style={{ marginBottom: 12 }}><b>{planDone} of 12</b> plan questions answered in under 2 minutes with every rubric point met (a readiness signal).</p>
      <div className="chips" role="group" aria-label="Filter questions" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {CATS.map((c) => <Button key={c.value} small kind={cat === c.value ? "prominent" : "tinted"} aria-pressed={cat === c.value} onClick={() => setCat(c.value)}>{c.label}</Button>)}
      </div>
      <div className="stack">
        {bank.map((q) => {
          const sc = data.practiceScores[q.id];
          const running = active?.id === q.id;
          return (
            <div key={q.id} className="card stack">
              <div className="row row--between" style={{ alignItems: "baseline" }}>
                <span className="eyebrow">{q.fromPlan ? "PLAN" : q.category.toUpperCase()} · MODULE {q.moduleId}</span>
                {sc?.bestSeconds !== undefined && <span className={`badge ${sc.bestSeconds <= LIMIT ? "badge--ok" : ""}`}>best {fmtTime(sc.bestSeconds)}</span>}
              </div>
              <p className="t-headline">{q.n}. {q.prompt}</p>
              <div className="row" style={{ flexWrap: "wrap" }}>
                {running ? <Button kind="destructive" small onClick={stop}><Icon.mic /> Stop · {fmtTime(Math.max(0, LIMIT - elapsed))} left</Button>
                  : <Button small disabled={!!active} onClick={() => start(q.id)}><Icon.mic /> {CAN_RECORD ? "Record 2-Minute Answer" : "Start 2-Minute Answer"}</Button>}
                <Button kind="plain" small onClick={() => setOpen(open === q.id ? null : q.id)}>{open === q.id ? "Hide" : "Show"} Model Answer</Button>
                <Button kind="plain" small onClick={() => go(`module/${q.moduleId}`)}>Module {q.moduleId}</Button>
              </div>
              {urls[q.id] && <audio controls src={urls[q.id]} style={{ width: "100%" }} aria-label={`Your recorded answer to question ${q.n}`} />}
              {open === q.id && <>
                <div className="prose" style={{ background: "var(--fill-2)", padding: 12, borderRadius: 12 }} dangerouslySetInnerHTML={{ __html: q.answer }} />
                <div className="list-section-header">Your answer had…</div>
                <RubricTicks id={q.id} rubric={q.rubric} />
              </>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- Case studies (90-minute timed, starter workbook, model answer) ----------
export function Cases() {
  const { data } = useApp();
  return (
    <div className="screen">
      <Toolbar title="Case Studies" back={{ label: "Practise", to: "practise" }} />
      <p className="muted" style={{ margin: "16px 0" }}>The four cases from your plan. 90 minutes each, timed, with a starter workbook and a model answer to mark yourself against.</p>
      <div className="list">{content.caseStudies.map((c) => {
        const sc = data.practiceScores[c.id];
        return <ListRow key={c.id} lead={c.n} title={c.title} sub={sc?.attempts ? `${sc.ticks.length} of ${c.rubric.length} rubric points · ${sc.attempts} attempt${sc.attempts > 1 ? "s" : ""}` : `${c.minutes} minutes`} done={!!sc && sc.ticks.length === c.rubric.length} onClick={() => go(`case/${c.n}`)} />;
      })}</div>
    </div>
  );
}

export function CaseView({ n }: { n: string }) {
  const { data, put, toast } = useApp();
  const c = content.caseStudies.find((x) => String(x.n) === n);
  const [started, setStarted] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [, setTick] = useState(0);
  useEffect(() => { if (!started) return; const t = setInterval(() => setTick((x) => x + 1), 1000); return () => clearInterval(t); }, [started]);
  if (!c) return <div className="screen"><Empty title="Case not found" body="Go back to Case Studies." /></div>;
  const left = started ? Math.max(0, c.minutes * 60 - Math.floor((Date.now() - started) / 1000)) : c.minutes * 60;
  const cur = data.practiceScores[c.id];
  const download = async () => {
    setBusy(true);
    try { toast(await saveFile(c.workbook.fileName, await buildXlsx(c.workbook), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")); } finally { setBusy(false); }
  };
  const finish = async () => {
    const secs = started ? Math.floor((Date.now() - started) / 1000) : 0;
    await put("practiceScores", { ...(cur ?? { id: c.id, ticks: [] }), id: c.id, attempts: (cur?.attempts ?? 0) + 1, lastSeconds: secs, lastAt: Date.now() } as unknown as Rec);
    setStarted(null); setShowAnswer(true);
  };
  return (
    <div className="screen">
      <Toolbar title={`Case ${c.n}`} back={{ label: "Cases", to: "cases" }} right={started ? <span className="timer" aria-label="Time left">{fmtTime(left)}</span> : undefined} />
      <div className="stack-lg" style={{ marginTop: 16, maxWidth: 720 }}>
        <header className="stack"><div className="eyebrow">CASE STUDY · {c.minutes} MINUTES</div><h1 className="t-title-1" style={{ fontWeight: 700 }}>{c.title}</h1></header>
        <div className="prose card" dangerouslySetInnerHTML={{ __html: c.brief }} />
        <div className="row" style={{ flexWrap: "wrap" }}>
          <Button onClick={download} disabled={busy}><Icon.download /> {busy ? "Preparing…" : "Download Case Workbook"}</Button>
          {started ? <Button kind="success" onClick={finish}>I'm Done: Show Model Answer</Button>
            : <Button kind="prominent" onClick={() => { setStarted(Date.now()); setShowAnswer(false); }}><Icon.timer /> Start {c.minutes}-Minute Timer</Button>}
        </div>
        {!started && !showAnswer && <Button kind="plain" small onClick={() => setShowAnswer(true)}>Show model answer without timing</Button>}
        {showAnswer && <>
          <section className="card prose" aria-label="Model answer" dangerouslySetInnerHTML={{ __html: c.answer }} />
          <div className="list-section-header">Mark yourself: your answer had…</div>
          <RubricTicks id={c.id} rubric={c.rubric} />
        </>}
      </div>
    </div>
  );
}
