# CareerTrial — Member 1: Platform and player shell

Dec 19, 2026 · @Kush

## Your part

You own everything around the simulations: onboarding, the game-style level map, the player shell that runs a simulation, the AI mentor, the reflection report and the shared LLM route. Member 2 (software engineer) and Member 3 (sales) build their simulations as plug-in modules; your shell loads them through one registry.

**Product rules you enforce everywhere:**

- The app shows what a day in the job looks like today. It never tells the student which career to choose; the decision stays with them.
- Students are in Classes 8–12 with no work experience, so every career starts at Level 1 with heavy guidance, and help fades as levels go up.
- Every task links back to where it is taught in college (the “why college” card), so students see why the degree exists.

Working name: **CareerTrial**. The third career is not decided yet; adding it later must only mean adding a new folder under `src/sims/`.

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

## What you build

| # | Screen or feature | What it does | Priority |
| --- | --- | --- | --- |
| 1 | Onboarding | Asks class (8–12), language (English or Hindi), which careers to try, and Day or Week mode | Must |
| 2 | Level map | A game path per career, Levels 1–4. A level unlocks when the previous one is done. Shows XP and badges | Must |
| 3 | Player shell | Loads the chosen `Scenario` from the registry, shows the company intro and an in-sim clock, renders the module’s `Component`, collects results | Must |
| 4 | Mentor panel | A side chat with a “senior colleague”. Uses the event’s `mentorHints` first, then `/api/llm` | Must |
| 5 | Feeling check | After each session: “How did that feel?” (1–5) and one optional word | Must |
| 6 | Why-college card | After each session, shows the `whyCollege` links for the skills just used | Must |
| 7 | Reflection report | A mirror of what the student did and felt. Never a recommendation | Must |
| 8 | Future of this job | A card per career: “What this job might look like in 2035”, written as labelled scenarios, not predictions | Should |
| 9 | Week mode timing | Unlocks the next session the next real day, plus a “Demo: jump to next day” button | Should |
| 10 | Teacher dashboard | Class view: who tried which careers, completion, average feeling | Stretch |

**Game rules**

- XP per level = sum of task scores, minus 5 per hint used. Hints are never blocked; they only cost XP.
- Badges are for effort, not talent: “First prod fix”, “First call made”, “Finished a full week”.
- Level 1 of every career is an orientation: the mentor explains basic words (bug, deploy, lead, CRM) before the task.

**Reflection report**

Per career it shows: the tasks done with one-line notes, a 2x2 of enjoyment (feeling check) against performance (average score), the skills used, the why-college links and three questions to think about. An LLM writes a short plain-language summary from the data with this system prompt:

```text
You write a reflection for a school student (Class 8–12) who just tried
real tasks from a career. You receive their task results and feeling ratings.
Describe what they did, what seemed to energise them and what felt hard,
using their own data. Use simple words. Never recommend or rule out a career,
never predict success, never compare them with others. End with three
open questions they can ask themselves. Reply in {locale}.
```

**Future scope (not for the hackathon):** plug in existing aptitude and interest tests as one more input to the report, interactive future-of-work simulations and more careers.

## Tech, storage and the LLM route

- **Stack:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui. A mobile-first PWA, because many students will use cheap Android phones.
- **Storage:** Supabase with anonymous sign-in. Tables: `students` (id, class, locale), `runs` (student, scenario, session, started/finished), `telemetry` (one row per `TelemetryEvent`), `results` (one row per `TaskResult`), `feelings` (session, rating, word). If time runs short, use `localStorage` behind the same small `store.ts` interface and swap later.
- **`/api/llm`:** one server route, the only place the API key lives. It takes an `LlmRequest`, calls the team’s chosen LLM provider, and returns `{ text }`. With `json: true`, it retries once if the reply isn’t valid JSON. Add a simple per-student rate limit.
- **Mentor:** `MentorApi.ask` first returns the next unused `mentorHint` for that event. When hints run out, it calls `/api/llm` with a system prompt: “You are a friendly senior colleague. Explain, don’t solve. One to three short sentences. Never give career advice.”
- **DevHost** (`src/contracts/devHost.tsx`): commit it at kickoff so the others can build on day one. It picks the module’s first scenario and session, passes a stub mentor, logs telemetry, and shows the `SessionResult` as JSON when `onComplete` fires.
- **Languages:** keep all UI strings in `src/platform/i18n/{en,hi}.json`. Hindi is a bonus; English must work first.

## Design system, UX and animation (you own it)

You set the look and motion for the whole app at kickoff, so the three parts feel like one product. Every member installs the same four Claude Code skills; you generate the design system once and commit it.

**Skills the whole team installs**

| Skill | Repo | Install | Used for |
| --- | --- | --- | --- |
| UI/UX Pro Max | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Follow the repo README; needs Python 3, no other dependencies | Generating the design system (style, palette, fonts), UX rules, chart and stack guidance, reviewing screens |
| Claude Design Skills | [freshtechbro/claudedesignskills](https://github.com/freshtechbro/claudedesignskills) | `/plugin marketplace add freshtechbro/claudedesignskills`, then `/plugin install animation-components` (or single skills) | In-app motion: `motion-framer`, `animated-component-libraries` (Magic UI), `lottie-animations`, optionally `rive-interactive` |
| Claude Animation Skills | [artemnovitckii/claude-animation-skills](https://github.com/artemnovitckii/claude-animation-skills) | Clone to `~/claude-animation-skills`, run `./install.sh` (macOS or Linux, ffmpeg, Node 18+, Python 3.9+) | Rendering short vertical explainer videos: the Level 1 career intros and your pitch video |
| Claude Creativity | [KorroAi/claude-creativity](https://github.com/KorroAi/claude-creativity) | Copy the `claude-creativity` folder into `.claude/skills/` at the repo root, restart Claude Code | Kickoff ideation: product name, badge names, game mechanics, story beats |

These are third-party repos and `install.sh` runs scripts on your machine. Read each install script before running it.

**Step 1: generate and commit the design system (kickoff, about 20 minutes)**

```bash
python .claude/skills/ui-ux-pro-max/scripts/search.py \
  "edtech career exploration game for Indian school students, playful but credible workplace" \
  --design-system -p "CareerTrial" --variance 5 --motion 6 --density 4 \
  --persist --output-dir .

python .claude/skills/ui-ux-pro-max/scripts/search.py "gamified learning" --stack nextjs
python .claude/skills/ui-ux-pro-max/scripts/search.py "form and button components" --stack shadcn
python .claude/skills/ui-ux-pro-max/scripts/search.py "devanagari hindi" --domain google-fonts
```

This writes `design-system/careertrial/MASTER.md`. Commit it. Turn its tokens into `src/contracts/ui/tokens.css` and the Tailwind config. If a page needs an exception, add it under `design-system/careertrial/pages/` rather than editing MASTER.md.

**What to feed the skill (the design direction)**

- **Audience:** ages 13–17. Feels like a real workplace they’re trusted in, not a kids’ game. Game elements (XP, levels, badges) sit on top of a serious work surface.
- **Phones first:** design at 360 px, then scale up. Many students will be on low-end Android phones with patchy internet.
- **Hindi-ready type:** the font pairing must cover Devanagari (for example Noto Sans with Noto Sans Devanagari). Check a Hindi screen before freezing.
- **One accent per career:** `--career-swe` and `--career-sales` tokens, so a student always knows which job they’re in. Everything else uses semantic tokens (`--success`, `--warning`, `--danger`, `--surface`, `--text-muted`).

**Addition to the shared contract (same note in all three docs):** at kickoff you also commit `src/contracts/ui/`, frozen like the types. It holds `tokens.css`, `motion.ts` and six primitives: `Button`, `Card`, `Badge`, `Toast`, `ProgressBar`, `Celebrate` (a short confetti burst). Modules may import from it.

```ts
// src/contracts/ui/motion.ts
export const motion = {
  fast: 0.15, base: 0.25, slow: 0.4, celebrate: 1.2,   // seconds
  ease: [0.2, 0.8, 0.2, 1] as const,
  spring: { type: 'spring', stiffness: 300, damping: 24 } as const,
};
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
```

**UX rules (from UI/UX Pro Max’s priority order, applied to CareerTrial)**

1. **Accessibility:** text contrast at least 4.5:1, visible focus rings (never removed), every control reachable by keyboard, labels on every input.
2. **Touch:** tap targets at least 44 × 44 px with 8 px between them. Every LLM or voice call shows feedback within 100 ms (typing dots, skeleton, spinner).
3. **Performance:** lazy-load the code editor, charts and Lottie files. Reserve space for them so the layout doesn’t jump.
4. **Style:** SVG icons only, no emoji in the UI (including the feeling check, which uses five drawn faces).
5. **Layout:** no horizontal scroll at 360 px, pinch-zoom stays enabled, bottom navigation with at most 4 items (Home, Careers, Report, Profile).
6. **Type and colour:** 16 px base, 1.5 line height, colours only through tokens.
7. **Motion:** every animation means something (progress, success, alert). With reduced motion on, swap movement for an instant change or a short fade.
8. **Feedback:** errors appear next to the field that caused them, in plain words.
9. **Navigation:** back always goes where the student expects; leaving a session mid-way asks before discarding progress.
10. **Charts:** the report’s 2x2 has labels, a legend and a tooltip, and never uses colour alone to mean something.

**Screen-by-screen spec**

| Screen | Layout | Motion |
| --- | --- | --- |
| Onboarding | One question per screen, 4 steps, progress dots, big tappable option cards | Cards slide in left to right, 250 ms |
| Level map | A vertical winding path per career (like a game map). Nodes are locked, current (pulsing ring) or done (check). XP bar pinned at the top | Unlocking a level: node pops with the shared spring, path segment draws in 600 ms |
| Player shell | Top bar: company name, in-sim clock, mentor button. Module fills the rest | Sim clock ticks; session start uses a 1-second “Your day at ChaiCart starts” title card |
| Mentor panel | Bottom sheet on phones, side panel on desktop. Avatar of a friendly colleague (illustrated, Lottie idle loop) | Sheet slides up 250 ms; typing dots while waiting |
| Feeling check | Five drawn faces plus an optional one-word box | Chosen face scales up 1.1× |
| Why-college card | A card that flips: the task on the front, the subject and year on the back | 400 ms flip; reduced motion shows both sides stacked |
| Badge earned | Full-width toast with the badge art | Lottie badge animation, 1.2 s, plus `Celebrate` |
| Reflection report | Career tabs; tasks list, the 2x2, skills, why-college links, three questions | Numbers count up over 800 ms once, only when first shown |

**Career intro videos (Level 1)**

Each career’s Level 1 opens with a 20–30 second vertical video showing what a day in that job looks like. Members 2 and 3 render their own with Claude Animation Skills (`/stick-figure` suits it best; output is 1080×1920 at 30 fps). You build the player: full-screen on phones, captions always on, a Skip button from the first second, and a still image if the video fails to load. Use the same skill for a 30-second pitch video for the judges.

**Kickoff ideation with Claude Creativity**

Spend 15 minutes asking Claude, with the creativity skill on, for the product name, badge names and one unexpected game mechanic. Keep only ideas that pass its quality gate and fit the rule that the app never decides for the student.

## Build order and done checklist

1. **Kickoff (with the team):** create the repo, commit `src/contracts/index.ts`, `devHost.tsx`, an empty `registry.ts`, the `/dev/*` pages and `.env.example`. Push before anyone splits off.
2. `/api/llm` working with a real key. Share a curl example with the team.
3. Player shell running a hard-coded mock module end to end: intro, then the module, then the feeling check, then the why-college card.
4. Onboarding and level map, with locking and XP.
5. Mentor panel.
6. Storage (Supabase or `localStorage`).
7. Reflection report with the 2x2 and the LLM summary.
8. Week mode timing, the future-of-job card, then Hindi strings.
9. Teacher dashboard, only if everything above is solid.

**Done when:**

- [ ] A new student can go from onboarding to a finished session to a report with a mock module, no console errors
- [ ] Swapping the mock for a real module is a one-line change in `registry.ts`
- [ ] Nothing on any screen tells the student which career to pick
- [ ] Works on a 360 px wide phone screen
- [ ] The API key is only on the server
