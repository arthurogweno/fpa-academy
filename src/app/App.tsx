import React, { useEffect } from "react";
import { AppProvider, useApp, useModules, content, prefetchModules } from "./state";
import { nextModule } from "../lib/gating";
import { Icon, useRoute, go, Toast } from "./ui";
import { Today, Onboarding } from "./screens/today";
import { InstallBar } from "./install";
import { Path, ModuleView, LessonView, ExplainerView, DoItView } from "./screens/learn";
import { PractiseHub, Quiz, Flashcards, Interview, Cases, CaseView } from "./screens/practice";
import { Projects, ProjectDetail, Progress, Settings, Capstone } from "./screens/progress";

const TABS = [
  { key: "today", label: "Today", icon: Icon.today, match: ["today", "settings"] },
  { key: "path", label: "Path", icon: Icon.path, match: ["path", "module", "lesson", "explainer", "doit", "phase", "capstone"] },
  { key: "practise", label: "Practise", icon: Icon.practise, match: ["practise", "quiz", "cards", "interview", "cases", "case"] },
  { key: "projects", label: "Projects", icon: Icon.projects, match: ["projects", "project"] },
  { key: "progress", label: "Progress", icon: Icon.progress, match: ["progress"] },
];

/** Which modules' full content a route needs (lessons, questions, cards, illustrations). */
function modulesFor([a, b, c]: string[]): string[] {
  const all = content.modules.map((m) => m.id);
  switch (a) {
    case "lesson": return b ? [b.split("-")[0]] : [];
    case "module": case "explainer": case "doit": return b ? [b] : [];
    case "quiz": return !c || c === "all" ? all : [c];
    case "phase": return content.modules.filter((m) => String(m.phase) === b).map((m) => m.id);
    case "cards": return b ? [b] : all;
    default: return [];
  }
}

function Screen({ r }: { r: string[] }) {
  const { ready, failed } = useModules(modulesFor(r));
  if (failed) return <div className="screen"><div className="card stack" style={{ marginTop: 24 }}><p className="t-headline">Couldn't load this module</p><p className="muted">You're offline and this module hasn't been opened on this device yet. Connect once to download it; after that it works offline.</p></div></div>;
  if (!ready) return <div className="screen" aria-busy="true"><p className="muted" style={{ marginTop: 24 }}>Loading…</p></div>;
  return <Route r={r} />;
}

function Route({ r }: { r: string[] }) {
  const [a, b, c] = r;
  switch (a) {
    case "today": return <Today />;
    case "path": return <Path />;
    case "module": return <ModuleView id={b} />;
    case "lesson": return <LessonView id={b} />;
    case "explainer": return <ExplainerView id={b} />;
    case "doit": return <DoItView id={b} />;
    case "phase": return <Quiz key={`phase-${b}`} mode="phase" scope={b} />;
    case "quiz": return <Quiz key={r.join("/")} mode={b as "learn" | "exam" | "weak"} scope={c} />;
    case "practise": return <PractiseHub />;
    case "cards": return <Flashcards key={b ?? "all"} scope={b} />;
    case "interview": return <Interview />;
    case "cases": return <Cases />;
    case "case": return <CaseView n={b} />;
    case "capstone": return <Capstone />;
    case "projects": return <Projects />;
    case "project": return <ProjectDetail n={b} />;
    case "progress": return <Progress />;
    case "settings": return <Settings />;
    default: return <Today />;
  }
}

function Shell() {
  const { ready, data, toastMsg, statuses } = useApp();
  const r = useRoute();
  // After the first screen is up, fetch module content in the background, starting with the next module.
  useEffect(() => { if (ready) prefetchModules(nextModule(content.modules, statuses)?.id); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const inExam = (r[0] === "quiz" && r[1] === "exam") || r[0] === "phase";
  useEffect(() => { window.scrollTo(0, 0); }, [r.join("/")]);
  if (!ready) return <div className="screen" aria-busy="true" />;
  if (!data.settings.onboarded) return <><InstallBar /><Onboarding /><Toast msg={toastMsg} /></>;
  const active = TABS.find((t) => t.match.includes(r[0]))?.key ?? "today";
  return (
    <div className="shell">
      <nav className="sidebar glass" aria-label="Sections">
        <div className="brand"><span className="brand-mark"><span className="logo">F&amp;A</span> FP&amp;A Academy</span></div>
        {TABS.map((t) => (
          <button key={t.key} className="sidebar-item" aria-current={active === t.key ? "page" : undefined} onClick={() => go(t.key)}><t.icon />{t.label}</button>
        ))}
      </nav>
      <main className="main" id="main">
        <Screen r={r} />
      </main>
      {!inExam && (
        <nav className="tabbar glass" aria-label="Sections">
          {TABS.map((t) => (
            <button key={t.key} className="tab" aria-current={active === t.key ? "page" : undefined} onClick={() => go(t.key)}>
              <t.icon />{t.label}
            </button>
          ))}
        </nav>
      )}
      <InstallBar />
      <Toast msg={toastMsg} />
    </div>
  );
}

export function App() {
  return <AppProvider><Shell /></AppProvider>;
}
