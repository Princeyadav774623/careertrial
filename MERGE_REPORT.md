# CareerTrial merge report

19 December 2026 · branch `integration` · not merged into `main`

All five test flows pass at 360 px with no API or voice keys. Typecheck, tests and the production build pass. What has not been tested is live AI, the natural voices, a real microphone and a real phone.

## Changes by folder

| Folder | What changed in the merge |
| --- | --- |
| `src/contracts` | Nothing since kickoff. |
| `src/sims/registry.ts` | Loads the real SWE and sales modules. The mock module is removed. |
| `src/sims/swe` (Member 2) | Imported as its own commit. `ui.tsx` maps its components onto the shared kit. Screens restyled to the platform's look. Event times count from 9:00, like the platform and sales. The week has its own intro brief (see fixes). |
| `src/sims/sales` (Member 3) | Imported as its own commit. `ui/kit.tsx` maps its components onto the shared kit. Screens restyled. Mentor hints added to the Level 1 product intro. |
| `src/platform` (Member 1) | Progress is keyed by scenario and session, because SWE reuses session ids such as `s0`. The shell clock follows the module's event time. `contract.test.ts` checks every scenario against the contract. `onboarding.test.tsx` is new. |
| `app/` | The player shell sets the career accent. The report lists each college subject once. Onboarding restarts at step 1 (see fixes). `/dev/swe` and `/dev/sales` still run each module alone. |
| `app/api/llm` | Returns `503 not_configured` without a key, so modules use their scripts. Adds a same-origin check, a rate limit and a timeout. |
| `app/api/voice` (Member 3) | Imported with the sales module. |
| `public/` | SWE intro video with captions. |

### Contract changes

None. `src/contracts` is identical to the kickoff commit.

### Fixes from the last round of flow tests

1. **Change answers opened on the last onboarding step** (`app/onboarding/page.tsx`). Next keeps a visited page's state while it is hidden, so a student going to Profile → Change answers to switch language landed on "How do you want to play?". It now starts at step 1 with the saved answers, and blank after Start over. `src/platform/onboarding.test.tsx` covers it and fails without the fix.
2. **The SWE week showed Monday's brief every day** (`src/sims/swe/index.ts`). The card before Tuesday to Friday still said to ask the product manager for four details. The week now has one brief that fits all five days.

## Flows

Run on the dev server in the desktop app's built-in browser, emulating a 360 px wide Android phone, with no keys set. Flows a to e were played by a script that clicks the real controls. It also watched for horizontal overflow and console errors, and found none.

| Flow | Result | What was checked |
| --- | --- | --- |
| a. Onboarding → SWE L1 → L2 → L3 incident → report | Pass | Levels unlock in order and all results reach the report. |
| b. Sales L3 call with Ramesh, browser voice tier | Pass | Now run inside the shell after sales L1 and L2, not only in `/dev/sales`. Lines were typed, not spoken. Two problems found and a demo booked. |
| c. SWE week, Monday to Friday | Pass | Tuesday shows Monday's brief. Wednesday and Thursday open Tuesday's code. Wednesday's incident interrupts by itself. Friday releases Thursday's fix. The full-week badge is earned. |
| c2. Week after a page reload | Pass | Checked on Thursday: the day uses its built-in code and can be finished. |
| d. Hindi | Pass, with limits | All 125 platform strings switch, Devanagari renders, the glossary and 2035 cards are in Hindi, and Ramesh speaks Hinglish for the whole call. See known issues for what stays in English. |
| e. Report after both careers | Pass | Both careers have a tab. Nothing recommends, rules out or compares careers. The written summary shows its "not available" message without a key. |

### Automated checks

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint` | 0 errors, 2 hook-dependency warnings in `SweSim.tsx` |
| `npm test` | 82 tests pass, plus the SWE scoring checks |
| `npm run build` | Pass |
| `tests/swe/smoke.cjs` | Not run. It needs Playwright and Chrome, and Playwright is not in `package.json`. |

## Known issues

**Not tested**

- The AI summary in the report, AI customers and the mentor's AI replies, because no Anthropic key was available. The "never recommend" rule for the AI summary is only in its prompt until then.
- Sarvam voices, a real microphone and audible speech.
- A real Android phone.

**Hindi**

- Both modules only have English scenarios. In Hindi mode the platform is in Hindi, but the tasks, career names, scripted mentor hints and the notes in the report are in English. A Hindi-medium pilot needs these translated.

**Week mode**

- Week scenarios exist only at Level 4, so a student who picks "A week" plays three single-day levels first.
- SWE keeps the week's work in memory. A real student comes back the next day with a fresh page, so their own code and brief are replaced by built-in ones.
- "Play again" on a finished week only opens Monday.

**Design**

- `design-system/careertrial/MASTER.md` does not exist. The tokens were made by hand.
- SWE code and log views keep dark syntax colours on purpose.
- The report shows the `ci-cd` skill as "Ci Cd".

## Three-minute demo

**Before you start:** use Chrome, choose English and "A day", and finish SWE Levels 1–2 and sales Levels 1–2 so both Level 3s are open. Allow the microphone once. If the room is noisy, type the lines in the call instead.

| Time | Do | Say |
| --- | --- | --- |
| 0:00 | Show the SWE map and open Level 3. | "Students pick a stream before they have seen the job. Here they try a day of it." |
| 0:15 | Start the shift. Open Metrics, then Logs filtered to ERROR, then Deploys and #482. | "Checkout is failing at lunch. The clue is what changed just before the errors." |
| 0:50 | Identify the cause: #482, Rollback, Apply fix. Send a three-line update: what broke, what you did, what happens next. | "Fixing it is half the job. Telling the team is the other half." |
| 1:15 | Finish the day, pick a face and show the college card. | "Every task links to where it is taught." |
| 1:25 | Open sales Level 3, answer Ramesh's message and call him. | "Now a different job. Ramesh runs a kirana store and has no time." |
| 1:35 | Ask: "How do you keep track of udhaar at your shop?" Then: "How do you know when stock is running out?" | "Good questions uncover real problems." |
| 2:00 | Ask for a demo. When he says he has no time, say: "It takes only 15 minutes and I will teach your son. Can I come tomorrow at 3?" | "That was an objection, not a no." |
| 2:20 | Show the scorecard, then finish the day. | "The score is about this call, not about the student." |
| 2:35 | Open Report and switch between the two careers. | "It shows what they did and how it felt. It never tells them what to choose." |
