# CareerTrial — Member 3: Sales simulation with AI voice calls

Dec 19, 2026 · @Kush

## Your part

You build the sales simulation: a module where the student works as a junior sales rep. They research customers, send cold messages and make real spoken sales calls to AI customers who answer in a natural voice, push back and sometimes hang up.

**The fake company:** *Dukaan Khata*, a billing and stock app for small shops, at ₹299 a month. Customers are shop owners who are busy, careful with money and already have a way of doing things.

**Remember who the player is:** a Class 8–12 student who has never sold anything. Level 1 teaches what a lead, a pitch and an objection are before any call. The voice calls are the hero of your module, and the moment judges will remember.

Your module plugs into Member 1’s platform through the shared contract below. You also own the voice API routes. Until merge, run it at `/dev/sales` through `DevHost`.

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
| 1 | Know your customer | The mentor explains a lead, a pitch and an objection. The student reads the product card and three customer profiles, then matches each customer’s problem to a product feature | product-knowledge, empathy | Must |
| 2 | Cold outreach | The student writes a WhatsApp message to each of 3 shop owners. Each message is scored, and the AI customer replies, ignores it or pushes back. The student sends one follow-up | writing, personalisation | Must |
| 3 | Discovery call (voice) | A live call with Ramesh, a busy kirana owner. Goal: find two problems he has and book a 15-minute demo | listening, questioning, communication | Must (hero demo) |
| 4 | Objection call (voice) | A live call with Vikram, a supermarket manager who already uses a competitor. He pushes back on price and switching effort. Goal: get him to start a free trial | objection-handling, persuasion | Should |

**Customer personas** (one file each in `personas/`)

| Persona | Shop | Mood | Hidden facts the student must uncover | Objection |
| --- | --- | --- | --- | --- |
| Ramesh Gupta | Kirana store | Busy, polite, speaks Hinglish | Loses about an hour a day on handwritten credit (udhaar) records; ran out of stock twice last month | “I don’t have time to learn an app” |
| Farida Shaikh | Pharmacy | Careful, curious | Worries about customer data safety; needs expiry-date alerts | “Where is my data stored?” |
| Vikram Rao | Supermarket | Confident, sceptical | Pays more for a competitor app; his staff find it confusing | “I already have software, why switch?” |

**CRM board:** a simple kanban the student updates after each action: Prospect → Contacted → Replied → Call done → Demo booked / Lost. A daily target (“Book 2 demos today”) sits at the top.

**Day and week modes**

- **Day mode:** each level is one session that reads as a workday. Morning target, the task, a customer reply arriving mid-task, then an end-of-day pipeline check.
- **Week mode (`sales-week`):** Monday research and outreach; Tuesday replies and follow-ups; Wednesday discovery call; Thursday objection call; Friday pipeline review against the weekly target.

**Why-college links**

| Skill | Subject | Where |
| --- | --- | --- |
| writing, communication | Business Communication | BBA / B.Com, Year 1 |
| empathy, listening | Consumer Behaviour; Organisational Behaviour | BBA Year 2; MBA |
| persuasion, objection-handling | Sales and Distribution Management | BBA Year 3; MBA Marketing |
| product-knowledge | Marketing Management | BBA Year 2 |
| pipeline, targets | Sales Management; Business Statistics | BBA Years 1–3 |

## Voice call architecture, persona prompts and scoring

**Build the voice call in two tiers.** Get the free tier working first so the demo can never fail, then upgrade.

| Tier | How it works | Pros | Cons |
| --- | --- | --- | --- |
| 1. Browser fallback | Web Speech API: `SpeechRecognition` for the student’s voice, `/api/llm` for the persona’s reply, `speechSynthesis` to speak it | Free, no extra keys, an hour to build | Chrome only; robotic voice |
| 2. Natural voice | Push-to-talk: record with `MediaRecorder` → `POST /api/voice/stt` → `/api/llm` with the persona prompt → `POST /api/voice/tts` → play the audio | Realistic voices; Hindi and Hinglish via an Indian speech provider | Needs API keys; about 2–3 s per turn |

A realtime speech-to-speech API gives the lowest delay but is the hardest to build. Treat it as a stretch goal. Keep one `VoiceEngine` interface (`listen()`, `speak(text)`) so tiers swap with a setting.

**Call screen:** caller name and photo placeholder, a call timer, a big push-to-talk button, a live transcript, a “hang up” button and a small call-goal card (“Find 2 problems, book a demo”). Calls end at 6 minutes, when the goal is met, or when the persona hangs up.

**Persona system prompt** (filled per persona and call)

```text
You are {name}, owner of a {shop} in {city}. You are on a phone call
with a young sales rep from Dukaan Khata, a billing and stock app (₹299/month).
Personality: {mood}. Speak in {locale_style} (for example natural Hinglish).
Hidden facts (reveal ONLY if the rep asks a relevant question): {facts}.
Your objection: {objection}. Raise it at least once.
Rules: stay in character, never mention AI. Reply in 1–3 short spoken
sentences. If the rep is pushy or rude twice, end the call politely.
Agree to {goal} only if the rep has understood at least two of your
problems and answered your objection. When the call ends, reply with
the single token [END_CALL] after your last line.
```

**Scoring after each call:** send the transcript to `/api/llm` with `json: true` and this rubric, and get back `{ score, outcome, note, factsFound }`:

| Rubric item | Points |
| --- | --- |
| Opened clearly (who they are, why calling) | 15 |
| Asked open questions; hidden facts uncovered | 30 |
| Listened: linked the pitch to the customer’s own problem | 20 |
| Handled the objection calmly with a reason | 20 |
| Clear next step asked for; goal reached | 15 |

**Outreach scoring:** the same approach for WhatsApp messages: personalised to the shop (30), clear value (30), short (20), clear ask (20). The persona’s reply depends on the score: above 70 is interested, 40–70 raises an objection, below 40 is ignored.

**Privacy:** ask for mic permission with a clear explanation. Never store audio; store only the transcript, linked to an anonymous student id.

## Design, UX and animation

Use the design system Member 1 commits at kickoff (`design-system/careertrial/MASTER.md` and `src/contracts/ui/`). Your screens have to make a nervous teenager feel ready to pick up the phone.

**Addition to the shared contract (same note in all three docs):** Member 1 also commits `src/contracts/ui/` at kickoff, frozen like the types: `tokens.css`, `motion.ts` (shared durations, easing and a `prefersReducedMotion()` check) and six primitives: `Button`, `Card`, `Badge`, `Toast`, `ProgressBar`, `Celebrate`. Import from there; don’t restyle them.

**Skills to use in your Claude Code**

| Skill | What to run or ask | For |
| --- | --- | --- |
| UI/UX Pro Max | `search.py "voice call interface" --domain ux`, `search.py "chat messaging" --stack nextjs`, `search.py "kanban board" --domain react` | Call screen, message composer, CRM board; ask it to review each against its accessibility and touch rules |
| Claude Design Skills: `lottie-animations` or `rive-interactive` | “An illustrated shopkeeper avatar with idle, listening, thinking and speaking states” | The caller avatar on the call screen |
| Claude Design Skills: `motion-framer` | “Drag-and-drop kanban with Framer Motion layout animations using `src/contracts/ui/motion.ts`” | CRM board, scorecard reveal |
| Claude Animation Skills: `/stick-figure` | “A 25-second vertical explainer: a day as a junior sales rep selling a billing app to shop owners: research, messages, a call, a booked demo” | The Level 1 intro video |
| Claude Creativity | Use its Role Swap technique: “You are a shop owner in Indore; what would annoy you about a sales call?” | Realistic personas and objections |

**Screen spec**

| Screen | Design | Motion |
| --- | --- | --- |
| Product card | Dukaan Khata’s three main features, the price and one customer quote, on one phone screen | None |
| Persona cards | One card per shop owner: illustrated portrait (never a real photo), shop, a short “what we know” list and an empty “what you found out” list that fills during calls | New fact slides into the list 250 ms |
| Match quiz | Drag (or tap-to-pick) each problem onto a feature | Correct match snaps with the shared spring |
| Message composer | A generic messaging screen in the app’s own style (don’t copy WhatsApp’s look or logo). Character counter, a Send button, and the persona’s reply arriving after a realistic delay | Typing dots 1–3 s before a reply; score chip fades in after sending |
| CRM board | Columns: Prospect, Contacted, Replied, Call done, Demo booked, Lost. Drag cards, with “Move to…” buttons as a keyboard and screen-reader alternative. Daily target as a `ProgressBar` at the top | Cards move with layout animation 250 ms |
| Call screen | Full screen. Avatar, name and shop at the top, a call timer, a small goal card, a live transcript with speaker labels, a 72 px push-to-talk button and a red hang-up button. Push-to-talk also works as tap-to-start / tap-to-stop for students who can’t hold | See the call states below |
| Scorecard | Rubric rows as bars with points, then the transcript with 2–3 moments marked (“Good open question here”) | Bars fill one after another, 100 ms apart |

**Call states:** every state has its own animation *and* a text label, so it never depends on motion or colour alone.

| State | Label | Avatar | Button |
| --- | --- | --- | --- |
| Ringing | “Calling Ramesh…” | Gentle pulse | Disabled |
| Listening | “Speak now” | Leans in; live mic level bars | Highlighted in the career accent |
| Thinking | “Ramesh is thinking…” | Small typing dots | Disabled |
| Speaking | “Ramesh is speaking” | Mouth or ring animates with the audio | Tap to interrupt |
| Ended | “Call ended · 4:12” | Still | Shows “See how it went” |

With reduced motion on, the avatar stays still and only the label and an icon change.

**Make the first call less scary:** before Level 3, show a 3-line call plan (“Introduce yourself, ask about their day, ask about record-keeping”) that stays visible as a collapsible card during the call. The mentor can whisper one hint per minute if the student is stuck for more than 10 seconds.

## Build order and done checklist

**Folder**

```text
src/sims/sales/
  index.ts           default export: CareerModule (careerId 'sales')
  SalesSim.tsx       the Component: reads session.events, renders the right panel
  scenarios/*.ts     one file per Scenario
  personas/*.ts      Ramesh, Farida, Vikram
  panels/            ProductCard, PersonaCards, MatchQuiz, WhatsAppComposer,
                     CrmBoard, CallScreen
  voice/             VoiceEngine interface, browserEngine.ts, apiEngine.ts
  scoring.ts         rubric prompts + result mapping
app/api/voice/stt/route.ts   app/api/voice/tts/route.ts
```

Event types: `morning_target`, `product_intro`, `match_quiz`, `outreach`, `prospect_reply`, `follow_up`, `voice_call`, `crm_update`, `wrap_up`.

1. Pull the kickoff commit and get `/dev/sales` rendering an empty `SalesSim`.
2. Tier 1 voice call with Ramesh, working end to end in Chrome. This is the hero demo; do it first.
3. Call scoring and `TaskResult` output.
4. Level 1 (product card, personas, match quiz).
5. Level 2 (WhatsApp outreach, replies, CRM board).
6. Tier 2 natural voice through `/api/voice/*`, plus Hinglish.
7. Level 4 objection call with Vikram, then the week-mode scenario.

**Done when:**

- [ ] `/dev/sales` plays Levels 1–3 from start to `onComplete` with no console errors
- [ ] A full call with Ramesh works with Tier 1, even with no voice API keys set
- [ ] Personas reveal hidden facts only when asked, and raise their objection
- [ ] Every task sends telemetry and one `TaskResult` with a plain one-line note
- [ ] No audio is stored; nothing imports from outside `src/sims/sales` except `src/contracts`
