# CareerTrial — Member 2: Software engineer simulation

Dec 19, 2026 · @Kush

## Your part

You build the software engineer simulation: a module that drops the student into a fake company’s engineering team and has them do the real work. They handle a feature request, fix a production issue and deploy a change, all inside the browser with no real servers.

**The fake company:** *ChaiCart*, a food-delivery app. The student is a new junior engineer. Their teammates (product manager, senior engineer, code reviewer) are AI characters.

**Remember who the player is:** a Class 8–12 student who has probably never written production code. Level 1 is reading and spotting, not writing. Real code editing starts at Level 2, with small changes, tests that explain themselves and a mentor who explains without solving.

Your module plugs into Member 1’s platform through the shared contract below. Until merge, run it at `/dev/swe` through `DevHost`.

## Shared contract (identical in all three docs)

All three parts live in one Next.js repo. Each member touches only their own folder and imports shared types from `src/contracts`. Agree on this in a one-hour kickoff together, commit it, then freeze it: any change needs all three to agree.

**Repo layout**

```text
src/
  contracts/index.ts     shared types (Member 1 commits at kickoff, then frozen)
  contracts/devHost.tsx  tiny host that runs any module standalone
  platform/              Member 1
  sims/swe/              Member 2  (index.ts default-exports a CareerModule)
  sims/sales/            Member 3  (index.ts default-exports a CareerModule)
  sims/registry.ts       import sweModule, salesModule; export [sweModule, salesModule]
app/
  (platform pages)       Member 1
  api/llm/route.ts       Member 1  shared LLM route
  api/voice/*            Member 3  speech-to-text and text-to-speech
  dev/swe/page.tsx       Member 2  renders <DevHost module={sweModule} />
  dev/sales/page.tsx     Member 3  renders <DevHost module={salesModule} />
```

**Types**

```ts
// src/contracts/index.ts — FROZEN after kickoff
import type { ComponentType } from 'react';

export type CareerId = 'swe' | 'sales';
export type Duration = 'day' | 'week';
export type Locale = 'en' | 'hi';
export type SkillTag = string; // 'debugging', 'communication', 'objection-handling'

export interface Scenario {
  id: string;              // 'swe-l3-prod-incident-day'
  careerId: CareerId;
  level: number;           // 1 = fully guided … 4 = independent
  title: string;
  duration: Duration;      // 'day' = 1 session, 'week' = 5 sessions
  locale: Locale;
  intro: { role: string; company: string; brief: string };
  sessions: Session[];
  whyCollege: WhyCollegeLink[];
}

export interface Session {
  id: string;
  label: string;           // 'Your day' or 'Monday'
  events: SimEvent[];      // ordered by atMinute
}

export interface SimEvent {
  id: string;
  type: string;            // module-defined: 'pm_message', 'alert', 'call' …
  atMinute: number;        // sim minutes from session start
  skills: SkillTag[];
  mentorHints?: string[];  // revealed one at a time on request
  payload: Record<string, unknown>; // typed inside the module
}

export interface WhyCollegeLink {
  skill: SkillTag;
  subject: string;         // 'Data Structures'
  where: string;           // 'B.Tech CSE, Year 2'
  note: string;            // one line tying the task to the subject
}

export interface TelemetryEvent {
  ts: number;
  scenarioId: string;
  sessionId: string;
  eventId: string;
  kind: 'started' | 'action' | 'hint_used' | 'completed' | 'abandoned';
  data?: Record<string, unknown>;
}

export interface TaskResult {
  eventId: string;
  skills: SkillTag[];
  outcome: 'success' | 'partial' | 'fail' | 'skipped';
  score: number;           // 0–100
  timeSec: number;
  hintsUsed: number;
  note?: string;           // one plain sentence: what the student did
}

export interface SessionResult {
  scenarioId: string;
  sessionId: string;
  tasks: TaskResult[];
}

export interface MentorApi {
  ask(question: string, ctx: { scenarioId: string; eventId: string }): Promise<string>;
}

export interface SimModuleProps {
  scenario: Scenario;
  session: Session;
  locale: Locale;
  mentor: MentorApi;
  onTelemetry(e: TelemetryEvent): void;
  onComplete(r: SessionResult): void;
}

export interface CareerModule {
  careerId: CareerId;
  displayName: string;     // 'Software Engineer'
  tagline: string;         // 'Ship features, fix production, deploy'
  scenarios: Scenario[];
  Component: ComponentType<SimModuleProps>;
}

// Shared LLM route, POST /api/llm
export interface LlmRequest {
  system: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  json?: boolean;          // true = reply must be valid JSON
}
export interface LlmResponse { text: string }
```

**Rules**

1. Never import from another member’s folder. Only `src/contracts` is shared.
2. A module owns timing *inside* a session (when events fire). The platform owns timing *between* sessions (week mode) and everything after `onComplete`.
3. A module calls `onTelemetry` for every meaningful action and calls `onComplete` exactly once per session.
4. Modules never show career advice or verdicts. Scores describe tasks, not people.
5. Every LLM call goes through `POST /api/llm`. Voice calls use `/api/voice/*` (Member 3).
6. Styling: Tailwind + shadcn/ui, default theme. Modules render inside a full-width container the shell provides; no global CSS.
7. Until merge, Members 2 and 3 run their module through `DevHost`. It logs telemetry to the console and answers mentor questions with a stub.

## Levels

| Level | Scenario | What the student does | Skills | Demo priority |
| --- | --- | --- | --- | --- |
| 1 | First day: read the code | The mentor explains what code and a bug are. The student reads a 15-line order-total function and clicks the line that causes wrong totals | code-reading, attention-to-detail | Must |
| 2 | Feature request | The AI product manager asks: “Customers want to see estimated delivery time on the order page.” The student asks clarifying questions in chat, then edits a small function in the editor and runs the tests until they pass | requirements, coding, testing | Must |
| 3 | Prod incident | 2:14 PM alert: “Orders failing, error rate 32%.” The student checks a metrics chart, filters logs, spots that deploy #482 set `PAYMENT_TIMEOUT_MS` to 0, chooses rollback or hotfix, and writes a three-line update to the team | debugging, systems-thinking, communication | Must (hero demo) |
| 4 | Deployment | The student ships their Level 2 feature: reads two AI code-review comments (one valid, one nitpick), fixes a failing CI test, deploys to 10% of users, watches metrics, then promotes to 100% | code-review, ci-cd, judgement | Should |

**How each level teaches**

- Before the task: a 30-second “what is this?” card (what a production incident is, what a deploy is).
- During: `mentorHints` that go from a nudge to an almost-answer, three per task.
- After: a one-line note in `TaskResult.note` describing what they did (“Found the bad config in 4 minutes and rolled back”). No judgement of ability.

**Day and week modes**

- **Day mode:** each level is one session that reads as a workday. Standup message at 9:30, the task, an interruption, then an end-of-day wrap-up.
- **Week mode (one scenario, `swe-week`):** Monday the feature request arrives; Tuesday they build it; Wednesday the prod incident hits mid-task; Thursday code review and CI; Friday deploy and a short retro. Ship this after the day-mode levels work.

**Why-college links**

| Skill | Subject | Where |
| --- | --- | --- |
| code-reading, coding | Programming Fundamentals | B.Tech CSE, Year 1 |
| debugging | Data Structures; Operating Systems | B.Tech CSE, Years 2–3 |
| testing, ci-cd, code-review | Software Engineering | B.Tech CSE, Year 3 |
| systems-thinking | Computer Networks; Distributed Systems | B.Tech CSE, Years 3–4 |
| requirements, communication | Software Engineering; Professional Communication | B.Tech, Years 1–3 |

## Tech, fake data and scoring

**Folder**

```text
src/sims/swe/
  index.ts            default export: CareerModule (careerId 'swe')
  SweSim.tsx          the Component: reads session.events, renders the right panel
  scenarios/*.ts      one file per Scenario (data, not code)
  panels/             ChatPanel, CodeEditor, TestRunner, MetricsChart,
                      LogViewer, DeployList, PullRequest, Pipeline
  runner/worker.ts    Web Worker that runs student code + tests
  data/               fake codebase files, logs.json, metrics.json, deploys.json
  scoring.ts          pure functions: events + actions -> TaskResult
```

**Event types** (in `SimEvent.type`, payloads typed inside your folder): `standup`, `pm_message`, `spot_bug`, `code_task`, `alert`, `incident_decision`, `team_update`, `code_review`, `ci_fix`, `canary_deploy`, `wrap_up`.

**Key pieces**

- **Editor:** `@monaco-editor/react`, JavaScript only, files from `data/`.
- **Running code:** a Web Worker with a 2-second timeout runs the student’s function against prewritten tests. Show each test as a readable sentence (“An order with 2 items shows a 35-minute estimate”). No server-side code execution.
- **AI teammates:** `/api/llm` with role prompts. The product manager has a hidden spec, and answers only what is asked, so good clarifying questions get points. The code reviewer’s comments are prewritten for reliability.
- **Metrics and logs:** static JSON played back on the sim clock. Use Recharts for the error-rate chart. The log viewer has a text filter and a level filter.
- **Team update grading:** `/api/llm` with `json: true` and a rubric (says what broke, what was done, what happens next). Returns `{score, note}`.

**Scoring (0–100 per task)**

| Task | How the score is computed |
| --- | --- |
| Spot the bug | 100 on first correct click, −20 per wrong click, minimum 20 |
| Clarifying questions | +25 for each of 4 key facts uncovered from the PM’s hidden spec |
| Code task | Share of tests passing; +10 if done in under 10 sim minutes |
| Incident root cause | 60 for finding deploy #482, +20 for a sensible rollback/hotfix choice, +20 for under 15 sim minutes |
| Team update | Rubric score from the LLM |
| Canary deploy | 100 if they watched metrics before promoting, 50 if they promoted blind |

Hints are logged as `hint_used` telemetry; the platform subtracts XP, not you.

## Design, UX and animation

Use the design system Member 1 commits at kickoff (`design-system/careertrial/MASTER.md` and `src/contracts/ui/`). Your job is to make the engineering workspace feel real without overwhelming a 14-year-old.

**Addition to the shared contract (same note in all three docs):** Member 1 also commits `src/contracts/ui/` at kickoff, frozen like the types: `tokens.css`, `motion.ts` (shared durations, easing and a `prefersReducedMotion()` check) and six primitives: `Button`, `Card`, `Badge`, `Toast`, `ProgressBar`, `Celebrate`. Import from there; don’t restyle them.

**Skills to use in your Claude Code**

| Skill | What to run or ask | For |
| --- | --- | --- |
| UI/UX Pro Max | `search.py "developer IDE workspace" --stack nextjs`, `search.py "error rate monitoring" --domain chart`, `search.py "code editor" --domain react` | Workspace layout, the metrics chart, editor ergonomics; ask it to review each panel against its accessibility and touch rules |
| Claude Design Skills: `motion-framer` | “Animate the alert banner and pipeline stepper with Framer Motion using `src/contracts/ui/motion.ts`” | Alert entrance, pipeline progress, tab switches |
| Claude Design Skills: `animated-component-libraries` | “Use a Magic UI confetti burst when all tests pass” (or the shared `Celebrate`) | Small rewards |
| Claude Animation Skills: `/stick-figure` | “A 25-second vertical explainer: a day as a junior software engineer at a food-delivery startup: standup, a bug, a fix, a deploy” | The Level 1 intro video |
| Claude Creativity | “Give me 5 incident storylines for a food-delivery app a teenager would find gripping” | Fresh incident and feature-request stories for the week mode |

**Workspace layout**

- **Desktop (at least 1024 px):** three panes. Team chat on the left (280 px), code editor in the middle, and a right pane that switches between Tests, Logs, Metrics and Deploys.
- **Phone:** one pane at a time with a segmented control at the top: Chat | Code | Tests | Logs. A dot on a tab shows something new arrived there.
- **Theme:** the app stays in the shared light theme; only the editor and log viewer use a dark code surface, so they read as tools.
- **Type:** code in a monospace font at 14 px (13 px in logs), with line numbers.

**Panel spec**

| Panel | Design | Motion |
| --- | --- | --- |
| Team chat | Messages from the PM, senior engineer and reviewer, each with an illustrated avatar and role label. The student replies by typing or picking a suggested question at Level 2 | New message slides up 200 ms; typing dots while the AI is replying |
| Spot the bug | Code with large tappable lines (at least 44 px tall on phones). A wrong tap shows a short reason; the right tap highlights in `--success` | Wrong tap: 150 ms shake (none with reduced motion) |
| Code editor | Monaco, lazy-loaded with a skeleton. Run button always visible | None beyond the editor’s own |
| Test runner | Each test is a sentence with a pass or fail icon *and* the word “Passed” or “Failed” (never colour alone) | Rows tick in one after another, 80 ms apart; `Celebrate` when all pass |
| Alert | A banner across the top: “Orders failing: error rate 32%”, with the sim time | Slides down 300 ms and pulses twice; reduced motion: no pulse |
| Metrics | Line chart of error rate over the last hour, a dashed threshold line, a legend, a tooltip on tap, and markers for *every* deploy (so the chart doesn’t give away the answer) | The line draws in once, 600 ms |
| Logs | Monospace rows with time, level and message. Level shown as a coloured tag with its text (ERROR, WARN, INFO). Search box and level filter on top | None |
| Deploys | A list of recent deploys with id, author, time and changed files; tap to see the diff | Expand 200 ms |
| Pull request | Diff view with two reviewer comments pinned to lines. The student resolves or replies to each | None |
| Pipeline | Horizontal stepper: Build → Test → Review → Deploy 10% → Deploy 100%. Failed stage in `--danger` with the reason | Each stage fills in 300 ms |
| Canary | A slider from 10% to 100% beside live metrics; promoting without looking at metrics is allowed but scored lower | Metrics update every sim minute |

**Reduce overload for beginners:** Level 1 shows only the code panel. Level 2 adds chat and tests. Level 3 adds logs, metrics and deploys. Level 4 shows everything.

## Build order and done checklist

1. Pull the kickoff commit and get `/dev/swe` rendering an empty `SweSim`.
2. Write the Level 3 scenario data (alert, logs, metrics, deploys) first, since it’s the hero demo.
3. Build the Level 3 panels and scoring, and finish the incident flow end to end.
4. Level 1 (spot the bug): small, fast, and makes the onboarding feel gentle.
5. Level 2: chat with the AI product manager, then the editor and the Web Worker test runner.
6. Level 4: pull request, pipeline and canary.
7. Week-mode scenario that reuses the same panels.
8. Polish for phone width; the editor may switch to read-and-pick mode under 500 px.

**Done when:**

- [ ] `/dev/swe` plays Levels 1–3 from start to `onComplete` with no console errors
- [ ] Every task sends `started`, `action` and `completed` telemetry and one `TaskResult`
- [ ] Student code can’t freeze the page (worker timeout works)
- [ ] Nothing imports from outside `src/sims/swe` except `src/contracts`
- [ ] Each scenario has `whyCollege` links and three mentor hints per task
