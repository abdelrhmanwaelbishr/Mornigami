# Mornigami — Project History

One file, chronological, for every agent who touches this repo. `HANDOFF.md` is the current-state brief; this is the record of how it got there.

## How to update this file — read before you write

If the owner says **"update the history"**, **"update progress"**, **"update this file"**, or asks you to record what happened, that means: **append a full dated section carrying the whole session's context — not one line of status.** This file exists so that nobody has to replay a chat transcript, so a section must contain what a transcript would have handed them:

- **The goal**, as the owner stated it, in their words where the wording mattered.
- **Decisions and the reason that decided them** — the alternative that lost and why. A decision without its "because" is unusable a week later.
- **What shipped** — commit hashes, plus which files and areas changed.
- **What was verified, and how** — viewport, theme, DOM read, build, test, or the live site; and say plainly what was **not** checked.
- **Discoveries and dead ends** — the bug that changed the plan, the approach that failed and the reason it failed.
- **What remains**, including anything deliberately deferred or skipped, and any question still open with the owner.
- **Risks** a future agent must know before touching the area.

Then: `git log` the new commits, extend the commit ledger in §4, and keep `HANDOFF.md` in sync (that one stays short and tagged FIXED/PARTIAL/OPEN). Never rewrite or delete an earlier section — correct it with a dated note.

- **Repo:** `D:/Programming/Mornigami Files/Mornigami` · branch `main` · `origin` = github.com/abdelrhmanwaelbishr/Mornigami
- **Live:** https://mornigami.vercel.app
- **Stack:** React 18.3 · TypeScript 5.5 · Vite 5.4 · Tailwind 3.4 · Firebase 10.8 (Auth + Firestore, project `bishr-hub`)
- **Docs:** `PRODUCT.md` (what it is) · `DESIGN.md` (the visual contract) · `UI-ROADMAP.md` (phases 0–6) · `HANDOFF.md` (open findings)
- **State as of writing:** `origin/main` at `ae4fcc7`; local `main` at `eac8302` (+1 commit ahead, unpushed); `HANDOFF.md` and `PROJECT-HISTORY.md` tracked.

---

## 0. Before this record — inherited baseline

The app was built before any of these sessions: React Router with `/login` public and ten protected routes (`/`, `/habits`, `/todo`, `/pomodoro`, `/finance`, `/store`, `/community`, `/playlist`, `/settings`, `/admin`, plus distraction-free `/standalone/*`), localStorage-first state with a best-effort Firestore mirror, demo seeding on mount, an XP economy (habit +50, task +30, pomodoro +150, video +40, group +200, daily budget +50), a level threshold of `userLevel * 500`, and Sonner/confetti celebrations for store and level-ups. Earlier merges (`ui-opc`, `ui-cdx`, `ui-agn`) had already rebuilt the gamification pages with lucide icons and accessible controls. Docs did not exist; design was inconsistent page to page.

---

## 1. Session 2026-11-18 · morning — `/impeccable init` and the first rebuild

**Goal that arrived:** `/impeccable init`, then "use /impeccable /ui-ux-pro-max /web-design-guidelines to revamp the mornigami dashboard u see after u login".

**Context capture.** Ran `impeccable.cmd context`: no PRODUCT.md, existing visual implementation, no auto design hook, `IMAGE_TOOLS: magick` only. Explored the repo (routes, contexts, types, XP mechanics, Firestore rules, the `legacy/` vanilla implementation) and interviewed the owner, one round, three questions:
- Users: **"Me first, friends second."**
- Promise to protect: **"One morning OS, one XP economy."**
- Fixed: **name, crane logo, origami vocabulary** — nothing else pinned.

Wrote `PRODUCT.md` (positioning, four product principles, exact XP table, four open decisions, and an Evidence-on-Hand section that forbids inventing testimonials or benchmark claims).

**Login theme toggle.** The white/blue sign-in revamp (`9c601e6`) had dropped the toggle the pre-revamp page had. Restored it as a masthead row: wordmark plus a 44×44 `.auth-theme-toggle` using the `login.css` tokens, Sun in dark / Moon in light, `aria-label` "Switch to Light/Dark Mode", 2px focus ring, persisted across reload. Verified at 1280×900 and 390×844 in both themes and on sign-up. Detector surfaced only pre-existing Fraunces `overused-font` findings — disclosed, not hidden.

**The dashboard rebuild.** Rendered the incumbent and listed what was wrong: two competing headlines ("Mornigami Dashboard" + "Good morning! Ready to shape your day?"), a gradient hero, an amber gradient bounties banner with an emoji inside the Claim button, and six identical "Core Workspaces" cards that duplicated the sidebar with no data. Replaced the whole page with a **ledger**: a greeting header with one status sentence, a Today sheet of four measures on hairline seams (habits folded, tasks left, focused minutes, daily budget), a Next-up list of four tasks with 44px ticks and due chips, a Bounties ledger with crease marks and Claim only when met, and a seven-day crease strip. The workspaces grid was deleted on purpose: the sidebar already lists every route and the cards were the page's main defect.

**The defect the rebuild exposed.** Tailwind opacity classes on hex-valued CSS variables compiled to *nothing* — `bg-primary/10`, `divide-border/60`, `hover:bg-warning/90` emitted no rule at all, so ~145 classes across the app were dead and rendered transparent. Discovered because the week bars were invisible while still occupying 64px. Recorded, not yet fixed; `dist` confirmed exactly one `.bg-primary` rule and zero alpha variants.

**Shipped:** `e251e27` login toggle · `1e8b1c1` dashboard as daily ledger · `8b1a046` PRODUCT.md, `.impeccable/config.json`, hook wiring (`.claude` manifest, which never fires under DSH).

---

## 2. Session 2026-11-18 · midday — the roadmap, then Phase 0 and 1

**Goal that arrived:** measure the codebase, write a roadmap, then execute it — with standing permission to delegate to codex/antigravity/opencode.

**`UI-ROADMAP.md`.** Measured 7,997 page lines (Admin 2,055 · Playlists 1,306 · Finance 851 · Todo 755 · Login 640 · Pomodoro 490 · Settings 384 · Habits 336 · Community 304 · Home 299 · Store 295), 36 `Card` usages, and the 108 (later 145) dead opacity classes. Defined the direction "the ledger" with three rules — *a surface is a sheet, not a card*; *numbers are Fraunces `tabular-nums` with 12px DM Sans labels, no third size*; *colour is state, and amber means XP owed* — and seven phases, each with an exit test.

**Phase 0 — foundations.**
- Tokens became **channel triplets** (`--color-primary: 15 23 42`) with Tailwind mapped to `rgb(var(--color-x) / <alpha-value>)`, which switched every opacity class back on. This was two bugs, not one: the stylesheet, *and* `ThemeContext` writing a hex inline via `root.style.setProperty`, which overrode the sheet. Both fixed; the inline writer now removes itself when no accent is set.
- Added `success/warning/danger` **ink** tokens so state text can be legible on white and on black, and `color-scheme` per theme.
- Extracted five primitives — `Sheet`, `SheetHeading`, `Stat`, `Creases`, `TaskTick` — and moved Home onto them with zero visual change.
- Wrote `DESIGN.md` (and later learned the hard lesson that a hex token silently kills opacity classes).
- Built the dev preview harness (`preview.html` + `src/preview.tsx`, `?p=…&theme=…`), deliberately not referenced by `index.html` so it never enters the bundle.
- Swept all ten reachable pages in dark: no breakage, and the newly-live tints finally read as intended. Mobile audit found the ambience pill overlapping content and gave the page a 2×2 measure grid at 390.

**Phase 1 — the shell.**
- Ambience player: full pill → 44px puck (`6afa091`).
- Sidebar: nav ordered by how often the day touches it, active row quiet (`bg-background`, ink) instead of a filled primary block, 11px strapline (`0982f08`).
- Level meter: boxed XP card → one borderless object, `L12 · avatar · 2450 / 6000` over a 4px hairline (`0982f08`).
- Phone nav: two active languages → one, drawer links renamed to the sidebar's words and order, 11px labels (`7a8a2b6`).
- Skip link, `<main id="main">`, and `text-foreground` → `text-text-primary` in `index.html` because that utility is not a colour in this config and silently inherited (`b062d61`).

**A real bug found on prod.** With a pastel accent equipped, `--color-primary` was being overwritten, so headings, the wordmark, links and today's marker rendered pastel on pastel — about 1.3:1 in light theme. Split the concerns: `--color-accent` for fills, `--color-primary` stays ink, `Button`'s default variant became `bg-accent` (`7cd99c2`).

**Phase 2, first page — Habits.** Five competing badges per habit (category pill, goal chip, streak chip, weekday row, button row) collapsed into one ledger row: tick · title · `category · goal a day` · seven creases · streak · edit/delete. `TaskTick` grew a `done` state instead of a second component (`4337d32`).

**Accent redesign, on request.** The picker moved from the header into the account menu as a "Button accent" block; the palette became a sky ladder (Dawn, Morning, Noon, Midnight) with the old pastels retired in data rather than deleted so existing purchases still render; the default accent is the opposite of the theme (blue on light, white on dark) and an explicitly chosen accent is never overwritten; bounty XP turned green (`1890cb2`, plus `04f7b5b` sweeping stragglers).

**Verification habit that held throughout:** every page change was checked in both themes at 390 / 768 / ~1280 and on real prod after each push, with DOM reads for the things eyes miss (`aria-label`, computed colour, focus ring, nav order).

---

## 3. Session 2026-11-18 · afternoon — handoff reconciliation

Another agent had written a `HANDOFF.md` describing the project before the rebuild. Every claim was checked against the code; the doc was rewritten with a commit table, FIXED/PARTIAL/OPEN tags and file:line evidence, and its factual errors corrected (no code altered — wrong; "cream paper" — not the shipped world; blue buttons — that is the intended accent, not a violation). Findings the code confirmed as still open are listed in `HANDOFF.md §2`; the top one is that `gainXP` declares a `reason` it never reads, so the daily loop still celebrates nothing.

The owner then asked for "one chat that has all the history", which became **this file** — the long memory, with its own update protocol at the top so a future agent told to "update progress" writes a full section rather than a status line. And because a file nobody opens changes nothing, the owner asked for a repo-level **`AGENTS.md`** to make it binding: read this file before any task here, update it when the task is done. That file also carries the repo's ground rules (smallest complete change, design follows `DESIGN.md` rather than taste, verify in both themes at three widths, never commit secrets, push only when asked).

---

## 4. Session 2026-11-18 · late afternoon — live dynamic audit, silent loop root cause, and handoff

**Goal that arrived:** "tell me a good way to make the website more user-attractive, it attracts the user", followed by: "i want u to actually sign in to the website with these credentials ... and test what u need", asking for prioritized bullet points, `/handoff`, and saving it to the repo.

**Live dynamic verification.** Drove the running app on Vite (`127.0.0.1:5173`) using `ego-browser` (Citro Labs Ego Lite automation via CDP) as authenticated user Bishr (L5, 405 XP). Tested real interactions end-to-end:
- **Sign-in & Empty Workspace:** Signed in via `/login`. The real account had 1 habit (`dddd`), 0 tasks, 0 playlists, EGP 0 balance, and an expired finance cycle reading "1 days remaining".
- **Task creation & ticking:** Created "Attractiveness test task" in `/todo`. Ticked it: XP increased 405 → 435 (+30 XP) and persisted across reloads, but **zero feedback** appeared (no toast, no flash, no aria-live announcement).
- **Habit folding:** Folded habit `dddd` in `/habits`. XP increased 435 → 485 (+50 XP) and persisted, but zero feedback appeared at 120ms or 520ms.
- **Finance cycle:** Claimed daily budget bonus (+50 XP) with toast confirmation.
- **Store purchase:** Bought "Dawn Sky" accent (-300 XP, 485 → 185 XP). Successfully fired toast, celebration confetti, switched button accent to sky blue, and marked item "Equipped".
- **Level-up celebration:** Verified milestone celebration by parking XP at 2,470 / 2,500 and triggering level-up to L6: dialog modal opened with celebratory confetti canvas and "Keep Going!" button.
- **Pomodoro:** Ran countdown timer, paused, verified clock state updates.
- **Viewport & themes:** Audited Home and Todo at 390px mobile and 1440px desktop across both light and dark modes.
- **Clean up:** Deleted created test tasks and restored habit completion / XP state before exiting. Captured 13 verification screenshots in `.impeccable/shots/` (`live-02-after-signin.png`, `live-todo.png`, `live-finance.png`, `live-store.png`, `live-pomodoro.png`, `live-habits.png`, `live-flow-02-task-created.png`, `live-flow-06-store-bought.png`, `live-flow-09-home-dark.png`, `live-flow-10-home-390.png`, `live-flow-11-todo-390.png`, `live-flow-12-levelup.png`, `live-fold-feedback.png`).

**Discoveries & Root Causes:**
1. **The Silent Daily Loop:** Callers pass reasons to `gainXP(amount, reason)` (`TasksContext.tsx:78`, `HabitsContext.tsx:123`), but `GamificationContext.tsx:167` completely ignores the second argument. Ticking tasks and folding habits work silently, while shopping in the store fires confetti and toasts. Fixing this single function lights up the core loop across the entire product.
2. **The Acquisition Blindspot:** `/login` is a 380px single box with a standard `#2563eb` button and disabled Google login. Prospective users never see the crane, crease lines, or the calm ledger aesthetic before signing in. Proposed a two-column login previewing the workspace, or an unauthenticated `/demo` route reusing `src/preview.tsx`.
3. **Finance cycle floor bug:** `src/context/FinanceContext.tsx:156` floors `diffDays` at 1 forever (`const remainingDays = diffDays > 0 ? diffDays : 1;`), making months-expired cycles read "1 days remaining".
4. **Accessibility defects:** Todo task check is a 22px `<div onClick>` (`src/pages/Todo.tsx:514-522`) without keyboard accessibility or `aria-pressed`; per-group Add task button is an unlabelled `+` circle with only `title="Add task"` (`src/pages/Todo.tsx:464-478`).
5. **Layout collisions:** `FocusAudioPlayer.tsx:25` is fixed at `z-40`, colliding with task rows and mobile bounty headers. `src/public/icon.png` is 433 kB (should be an SVG ~10 kB).

**Decisions and why:**
- **Redact credentials:** Personal login credentials used during dynamic verification (`[REDACTED_EMAIL]`, `[REDACTED_PASSWORD]`) are strictly redacted in `HANDOFF.md` and `PROJECT-HISTORY.md`.
- **Preserve button accent:** Reaffirmed that `#2563eb` button fills on light theme are the intentional accent token, not a design violation.
- **Handoff persistence:** Saved the comprehensive findings report to `%TEMP%\handoff-mornigami.md` and committed it to the repo root as `HANDOFF.md` tagged OPEN/PARTIAL/FIXED.

**What shipped:**
- Handoff artifact written and placed in `HANDOFF.md` at repo root.
- No application code or database records modified in this pass.

**What was verified / What was NOT checked:**
- Verified live app dynamic flows via `ego-browser` on local Vite dev server.
- Did not run `npm run build` or push commits (push restricted to explicit user request).

**What remains:**
- Implement `gainXP` reason parameter with toast + polite aria-live announcement (with bulk-operation guard).
- Fix `remainingDays` calculation in `FinanceContext.tsx`.
- Replace Todo `<div onClick>` and add-task button with accessible semantic buttons.
- Adjust `FocusAudioPlayer` z-index/positioning.
- Continue `UI-ROADMAP.md` Phase 2 (Todo and Pomodoro ledger migration).

**Risks:**
- Adding `toast.success` inside `gainXP` will storm if triggered during `seedDemoData(true)` or admin batch XP edits; must be guarded.

---

## 5. Session 2026-11-18 · evening — Phase 2 finished: the receipt, and two pages moved onto the ledger

**Goal that arrived:** read what the project is, then "what's next on revamping the ui progress?", "what you'd do first?", "as short as possible, bullet points", then `/frontend-less-tokens start implementing.` — i.e. finish Phase 2 of `UI-ROADMAP.md`.

**Routing decision.** `/frontend-less-tokens` says pick one design authority. None was loaded: this repo already has one, `DESIGN.md`, and `AGENTS.md` forbids inventing a look. So the skill was used only for its shared rules and discipline; `ponytail` stayed on, `ego-browser` did the verification.

**Order chosen, and why.** XP receipt first because every award path funnels through `gainXP`, so one edit makes the whole loop legible; a page-level toast would have had to be duplicated six times. Then the shared header, then Pomodoro (the biggest visual debt), then Todo, then the correctness items *inside* those rewrites so the same files were not opened twice.

**What shipped — `21f43e8`, 12 files, +567 / −971:**
- `GamificationContext.tsx` — `gainXP(amount, reason)` now renders `+30 XP · Task completed` in Sonner for 2400 ms. Not `richColors`, not a celebration: the celebration stays on level-ups, which already fire confetti and the modal.
- `src/components/ui/PageHeader.tsx` (new) — title / note / actions, used by Habits, Pomodoro and Todo.
- `Pomodoro.tsx` rebuilt: the SVG donut, the `blur-3xl` glow and `animate-pulse` are gone. Numeral (30/36 display, `tabular-nums`), a 2px "crease" bar as the only progress mark, a set of four creases that fills per session, a hairline three-way mode switch, and a quiet full-screen Zen mode.
- `Todo.tsx` rebuilt: three stat cards, the list/grid toggle, `formatTaskDate` and the 22px `<div onClick>` check are gone. One sheet per due date on hairline seams, 44px `TaskTick`, priority as a coloured word, row actions only on hover/focus, drag-to-date kept.
- Correctness: `Task.completedAt` (`src/types/index.ts`), set and cleared in `TasksContext.toggleTask`; `BountiesContext` counts "completed today" from local calendar parts through a new `localDateKey`, and requires `completedAt`; `HabitsContext.computeStreak` walks real consecutive days, so a missed day now breaks the streak instead of the old lifetime counter.
- `demoData.ts`: the two seeded completed tasks got a `completedAt`, and the three pending tasks' due dates were moved off the future (see below).

**Discoveries:**
1. **`dayStr` counted the wrong way.** `dayStr` is `setDate(getDate() - offsetDays)`, so positive offsets are days *ago*; the demo tasks passed `dayStr(-1..-3)` and therefore sat in the future, which is why the first Todo screenshot read "Tomorrow · Friday, November 20 · Saturday, November 21". Fixed at the four call sites, not in the helper, and the convention is now commented.
2. **Demo seeding is version-blind.** `seedDemoData(force = false)` only writes empty keys, so a corrected seed never reaches a browser that already has data. Every verification run now clears `localStorage` first; otherwise you are testing yesterday's seed.
3. **The toast landed on the bar.** At `position="top-right"` the receipt covered the level meter and Sign In. Both mounts now pass `offset={{ top: 76, right: 16 }}` (`MainLayout.tsx:63`, `StandaloneLayout.tsx:47`) — "Receipts sit below the 64px bar instead of on top of it."
4. **A suspected filter bug that was not one.** A screenshot showed a just-ticked task still sitting under the Pending filter with the count already updated. A live DOM probe proved the opposite — group gone, `2 open · 5 done`, toast present — and the screenshot had simply caught the frame before React committed. Lesson: a screenshot is evidence of a frame, not of behaviour; probe the DOM before calling it a bug.

**Verified / not verified.** `npx tsc --noEmit` clean (4 runs) and `npx vite build` clean (403 kB main chunk, 9.5 s). Screenshots through `ego-browser` at 1280 / 768 / 390 in both themes for Todo, Pomodoro and Habits, with zero horizontal overflow at any of the twelve combinations. The receipt was proved by state, not by eye: `localStorage.userXP` went 2450 → 2480 and `[data-sonner-toast]` read `+30 XP · Task completed`. **Not checked:** the real signed-in app against Firestore (the preview harness runs on localStorage), Firefox/Safari, and whether Sonner's live region actually announces on this version.

**Deliberately left alone / open with the owner:**
- Zen mode uses a 60–72px numeral, which is a third numeral size and therefore against `DESIGN.md`. It is the one intentional departure; the owner has not yet said keep or drop it.
- At 390 the shell wordmark truncates to "Morni…" (left group gets 154px of 390). Measured, real, and Phase 1 shell work — not touched here.
- Habits category chips still scroll horizontally at 390 with a visible scrollbar (pre-existing).
- Still open from the audit: `FinanceContext.tsx:156` "1 day remaining" floor, `public/icon.png` at ~434 kB, `FocusAudioPlayer` stacking.

**Risks for the next agent.** `TasksContext.toggleTask` now writes `completedAt`; anything that reads `completed` alone (Admin, bounty maths, future history views) should be checked before assuming a date exists. `computeStreak` is recomputed on every toggle and on every Firestore sync, so a habit whose `completedDates` were written by the old code will show a *lower* streak than before — that is the correction, not a regression. The dev server still dies on writes into `src/` (EBUSY `.tmpdir`), so budget one restart per edit round.

### Same evening — the left sidebar (`eac8302`)

**Ask:** "revamp the left sidebar /frontend-less-tokens." Routed the same way as the rest of Phase 2: `DESIGN.md` is the authority, no second design skill.

**What changed and why:**
- **Brand row is now exactly `h-16`**, the top bar's height, so the two hairlines meet across the shell — they had been 72px and 64px, leaving a visible step at the seam.
- **Nav rows became one index instead of eight floating pills.** `divide-y divide-border` on the list, each row `min-h-11` (44px, measured), full-bleed, `rounded-xl` gone. This is the ledger rule applied to navigation: the seam is the divider, and a row is a line in a list, not a card.
- **The all-caps strapline "SHAPE YOUR MORNING" is gone** — an uppercase eyebrow is explicitly banned, and it was the loudest thing in the column. The brand line survives in sentence case at 11px.
- **Motion deleted, not tuned:** `active:scale-[0.98]` on every row and `group-hover:scale-105` on every icon were a tic, not a moment. Width now transitions in 200 ms; nothing scales.
- **The collapse control became a quiet row** matching the nav instead of a bordered full-width button (it was also 36px, under the touch floor). It is 44px now.
- **The wordmark is the home link and shows its own active state** (`end` on the `NavLink`), because Home has no nav row — before this, standing on `/` highlighted nothing at all.
- **Dead tokens deleted:** `--sidebar-width` / `--sidebar-width-minimized` were declared in `index.css` and read by nobody; they now disagreed with the component's 248/76.

**Verified by looking and by measuring:** `aside` 248px (76px minimized), brand row 64px with `brandBottom === headerBottom === 64`, every nav row 44px, no horizontal overflow at 1280 / 900 / 768, light and dark, expanded and collapsed. `npx tsc --noEmit` clean, `vite build` clean (402.79 kB main). **Not checked:** the real app with an admin account (the Admin row only appears for `userRole === 'admin'`, which the preview harness does not simulate), and the mobile drawer, which still has its own vocabulary — deliberately out of scope.

**Found on the way:** the dev preview harness mounted every page at `/`, so `NavLink` active states were untestable and the brand link always looked active. It now mounts the real route (`initialEntries` set to `/<page>` with a `path="*"` child), which is why the active-row behaviour could be confirmed at all.

---

## 6. Session 2026-11-19 — five owner-reported defects, the XP/Points split, and a delegated review

**Goal that arrived**, as five numbered items over five screenshots, with the routing instruction *"DIVIDE THE TASKS TO AGY AND OPENCODE, AND THEN DELEGATE THE RESULT WITH CODEX THROUGH /codex-delegate."*

1. Finance: *"September 6th to October 6th, October 6th has already passed long ago, and it's still stuck at 1 day remaining. fix that bug."*
2. Todo: *"in the new task field, the priority choosing option color is glitched out."*
3. Community: *"the active friends camp should show the username instead of showing the user ID."*
4. Store: *"the name should be switched to 'Store'."*
5. XP: *"the leveling system stays as it is, but instead of taking from the available leveling XP, no, what happens that at every level up, the user is granted 100 XP, THAT'S IT."*

Item 5 was ambiguous between "100 XP per level" and "a second currency of 100 per level", so it was put back to the owner rather than guessed. The answer decided the whole shape of the change: **"XP is for levels, the store for example has it's own currency, with every level up, the user is granted 100 of that currency."** Asked to name it: **Points**. Asked whether store prices move: they stay at 300 / 500 / 1000.

**What shipped — `e4ee7ea`, 12 files, +222/−120.**

- **Finance (`src/context/FinanceContext.tsx`).** `getCycleDetails` recomputed the cycle from `startingDate` every call and then clamped the result: `remainingDays = diffDays > 0 ? diffDays : 1`. An expired cycle therefore reported "1 day remaining" forever. It now rolls: `monthsBetween` between start and today, decremented once when `addMonths(start, cycles)` still lands in the future, then `cycleStart = addMonths(start, cycles)` and `cycleEnd = addMonths(start, cycles + 1)`. A new module-level `addMonths` clamps the day to the target month's length, so a 31st start cannot become "February 31". The two early-return branches for a missing or unparseable date collapsed into one fallback (the 1st of this month). The owner's exact case, `2026-09-06` read on 2026-11-19, now reads **Nov 6 - Dec 6 · 17 days remaining**.
- **Todo (`tailwind.config.js`).** The selected priority chip used `text-primary-contrast`, which is not a key on the `primary` colour object — Tailwind emitted nothing, so the text inherited page ink and went dark-on-dark. The CSS token `--color-primary-contrast` already existed; only the Tailwind mapping was missing. One key added, and the same class was silently broken at `src/pages/Pomodoro.tsx:306` and `src/context/ConfirmContext.tsx:107` — all three repaired without touching a page.
- **Community (`src/pages/Community.tsx`).** `friendsList` is `string[]` and stored whatever was typed; a uid entry printed the uid. Added `resolveFriend` (exact uid, then case-insensitive displayName), a `friendNames` map filled by a bounded per-uid `getDoc` on `publicProfiles`, and `friendLabel`, which falls through to **"Private folder"** — a neutral word, not an id — when nothing resolves. The lookup is gated on `/^[A-Za-z0-9]{20,}$/` so a typed username is never mistaken for a document id, and capped at 25 entries.
- **Store.** "Rewards Store" → "Store" in the sidebar, mobile nav and top bar. The page's own `<h1>` ("Fold Your Aesthetic") never said "Rewards Store", so it was left alone.
- **XP / Points (`src/context/GamificationContext.tsx` and followers).** `POINTS_PER_LEVEL = 100`; `spentXP` state replaced by `points`; `gainXP` counts `levelsGained` instead of a boolean and awards `levelsGained * 100` Points, with its own toast (`+100 Points for reaching Level 13`) ahead of the existing modal and confetti; `buyStoreItem` gates and deducts on `points` and no longer writes `userXP`/`spentXP` at all. The levelling loop `while (currentXP >= currentLvl * 500)` was **not** touched — the owner said the levelling stays. `LevelUpModal` gained a bordered `+100 Points for the Store` line; `Store.tsx` relabelled every price, wallet and aria-label to Points; `Admin.tsx` swapped its `spendableXp` column for `points`; `demoData.ts` seeds `points: 650` instead of `spentXP: 1800`.

**Delegation, and what it cost.** Items were split across `agy` (1+2) and `opencode` (3+4) per the owner's instruction, with `codex` reviewing the result. `opencode` (model `opencode/deepseek-v4.1-flash-free`) landed items 3 and 4 cleanly in one run. **`agy` never did any work**: its log repeated `dial tcp 172.217.119.4:443: connectex: An attempt was made to access a socket in a way forbidden by its access permissions` against `daily-cloudcode-pa.googleapis.com` for ~25 minutes with no files touched, so it was killed and items 1 and 2 were done inline. A later one-shot `agy --print "Reply with exactly: AGY-OK"` returned `AGY-OK` with exit 0, which is the trap: **the CLI answering a short prompt says nothing about whether a long relay run will work.** Smoke-test with a real multi-minute task, or don't dispatch.

**The Codex review found two real data-loss bugs.** The first `--read-only` dispatch reviewed nothing at all — on Windows, Codex's read-only sandbox is policy-blocked and its `git status` / `git diff` calls are rejected (`Rejected("...powershell.exe -Command 'git status --short; git diff --' rejected: blocked by policy")`), so it honestly reported it could not see the changes. The retry embedded the full `git diff` (34 KB, 733 lines) in the brief, and that run produced a usable report:

1. **The migration double-charged.** The first cut set opening Points to `userXP - spentXP`. But the old `buyStoreItem` had already done `nextXP = userXP - cost` *and* `nextSpent = spentXP + cost` — so subtracting `spentXP` charges every historical purchase a second time. A user who earned 3650 XP and bought 1200 of items would have been given **1250 Points instead of 2450**. Fixed: `userXP` alone *is* the unspent balance; the migration now reads it directly.
2. **Firestore-only accounts got nothing.** Points initialised from localStorage only, and the sync effect skipped a `userDoc` with no `points` field — so an account whose legacy values were not in this browser opened at 0. Fixed: a `pointsBackfilled` ref writes the migrated balance back to Firestore once when the field is absent, so the next sync has a real number.
3. Medium — the cycle clamp at 0 could still produce a range starting in the future for a `startingDate` later this month. Fixed by removing the clamp.
4. Medium — uncapped `getDoc` per unresolved friend. Capped at 25 with a `shortcut:` comment.
5. Low — malformed/negative stored Points. Clamped with `Math.max(0, ...)` in both the initialiser and the Firestore sync.

**Verified by looking and by measuring.** `npx tsc --noEmit` clean (5 runs). Through `ego-browser`: Finance reads **Nov 6 - Dec 6 · 17 days remaining**; the selected priority chip measures `rgb(255,255,255)` on `rgb(15,23,42)`; the level-up path was driven for real (`userXP 5980 / userLevel 12 / points 50` → one tick → `xp 10, lvl 13, points 150`, toasts `+100 Points for reaching Level 13` and `+30 XP · Task completed`, modal showing `+100 Points for the Store`); the Store wallet reads `Available Points 150 Points` with no "XP" string anywhere on the page; a purchase moved `points 650 → 350` while `userXP` stayed `2450`; Community renders `Morning Light 🌅` / `Fold Master 🏆` and a forced uid renders `Private folder`, with `uidish: []` — no 20+ character id anywhere in the body text. No horizontal overflow at finance 1280/390, store 390 and 768-dark, community 390-dark.

The migration arithmetic was proved separately rather than by clicking: a seven-case table (`fresh account`, `never bought`, `bought 1200 worth`, `spent everything`, `already migrated`, `malformed xp`, `negative stored points`) shows the old formula and the new one side by side — the fix is the difference on row 3, `1250` vs `2450`. The cycle maths was proved the same way, including `2026-01-31 @ 2026-03-01 -> Feb 28 - Mar 31`, `2026-11-25 @ 2026-11-19 -> Oct 25 - Nov 25` (a future start rolls back to the period holding today) and `2027-06-10 @ 2026-11-19 -> Nov 10 - Dec 10`.

**Two harness gotchas that cost real time.** (1) `preview.html` is silently signed in from a persisted Firebase session in IndexedDB, so Firestore overwrites anything injected into `localStorage` — every seeded probe must first `indexedDB.deleteDatabase("firebaseLocalStorageDb")`. (2) The Todo priority chips only exist inside the New-task dialog, so a probe has to click "New task" before it can read them.

**Not checked.** The real signed-in app against live Firestore (all verification ran on the preview harness and localStorage); Firefox and Safari; and whether an actual pre-existing Firestore account migrates correctly, since the backfill was reasoned about and unit-checked but never exercised against a real legacy document.

**Risks for the next agent.** The `points` field is new: any code path that still writes `spentXP` will now be writing a field nothing reads. `Admin.tsx` writes `points` back, so a hand-edited balance is authoritative. `Task` untick/re-tick still pays +30 XP repeatedly — the same class of bug that was fixed for habits in `5b35b3b`, reported to the owner and left open deliberately.

---

## Session 2026-12-16 — React 19, Tailwind CSS v4, and `ui-sdk` setup

**Goal that arrived:** Set up `ui-sdk` in this Vite + React project (`@ui-sdk/react` and `@ui-sdk/core`, requiring React 19+), import its layered styles with Tailwind CSS, add the `ui-sdk` doc pointer to `AGENTS.md`, install the `ui-sdk` skill, and verify `npm run build`.

**Decisions and why:**
- **Upgrade Mornigami to React 19 + Tailwind CSS v4 (owner-approved).** `@ui-sdk/react@0.1.0-beta.25` requires `react >= 19`, `react-dom >= 19`, and `@types/react >= 19.2.10`, and `ui-sdk`'s `@layer ui-sdk` + `@import "tailwindcss"` + `layer(components)` stylesheet order is built for Tailwind CSS v4. The owner chose upgrading Mornigami to both React 19 and Tailwind v4 rather than staying on Tailwind v3 or starting a separate repo.
- **Tailwind v4 via `@tailwindcss/vite` instead of PostCSS.** Vite `5.4.3` satisfies `@tailwindcss/vite@4.3.5`'s `vite >= 5.2.0` peer, so removing `postcss`, `autoprefixer`, `postcss.config.js`, and `tailwind.config.js` in favor of `@tailwindcss/vite` avoids an extra PostCSS layer.
- **Rename Mornigami channel-triplet tokens from `--color-*` to `--m-*` (and `--shadow-*` to `--m-shadow-*`).** In Tailwind v4, `--color-*` and `--shadow-*` inside `@theme inline` define the utility theme namespace. Keeping raw triplets under `--color-*` would collide with `@theme inline` (`--color-primary: rgb(var(--color-primary))` would be circular). Renaming `:root`/`.dark` triplets to `--m-*` and updating the three direct `var(--color-*)` call sites (`ThemeContext.tsx`, `Pomodoro.tsx`, `Sidebar.tsx`) keeps `@theme inline` clean and preserves alpha-modifier support (`color-mix(...)`).
- **Restore Tailwind's unstyled `<a>` baseline inside `@layer components`.** `@import "@ui-sdk/core/web.css" layer(components);` brings in `a { color: var(--ui-foreground); text-decoration: underline; }`, which sits in `@layer components` and overrode Tailwind v4's `@layer base` link reset — causing sidebar and bottom-nav links to render underlined. Adding `a { color: inherit; text-decoration: inherit; }` inside `@layer components` after `@import` keeps the exact three `@import` lines requested while preserving Mornigami's un-underlined nav/ledger links (Tailwind `underline` / `hover:underline` utilities in `@layer utilities` still win).
- **Add `<Route index element={<Page />} />` in `src/preview.tsx`.** `preview.html?p=home` used `MemoryRouter` at `/` while `preview.tsx` only mounted `<Route path="*" element={<Page />} />` inside `MainLayout`, leaving `<main>` blank on `?p=home`. Adding the `index` child route fixed `?p=home` previewing.

**What changed (uncommitted in working tree for owner review):**
- `package.json`, `package-lock.json`: upgraded `react` & `react-dom` to `^19.3.1`, `@types/react` to `^19.3.4`, `@types/react-dom` to `^19.3.0`; installed `@ui-sdk/react` & `@ui-sdk/core` (`^0.1.0-beta.25`), `tailwindcss` & `@tailwindcss/vite` (`^4.3.5`); removed `autoprefixer` and `postcss`.
- Deleted `postcss.config.js` and `tailwind.config.js`.
- `vite.config.ts`: registered `tailwindcss()` plugin.
- `src/index.css`: started with `@import "@ui-sdk/core/layer.css";`, `@import "tailwindcss";`, `@import "@ui-sdk/core/web.css" layer(components);`, added `@custom-variant dark (&:where(.dark, .dark *));`, `@theme inline` with all Mornigami color/font/radius/shadow/animation tokens and keyframes, renamed raw tokens to `--m-*` / `--m-shadow-*`, and added `@layer components` link reset.
- `src/context/ThemeContext.tsx`, `src/pages/Pomodoro.tsx`, `src/components/layout/Sidebar.tsx`: updated direct `--color-*` variable references to `--m-*`.
- `src/preview.tsx`: added `<Route index element={<Page />} />`.
- `AGENTS.md`: added the `## ui-sdk` instruction block.
- `.agents/skills/ui-sdk`, `skills-lock.json`: installed via `npx skills@latest add vercel-labs/ui --skill ui-sdk -y`.

**What was verified, and how:**
- `npm run build` (`tsc -b && vite build`): exited 0 cleanly (`dist/assets/index-BIfGC9J4.css` 172.99 kB, verified `@layer ui-sdk`, `@layer components`, `[data-slot=button]`, `--m-bg`, and `color-mix` rules present).
- Integrated browser (`browser` subagent against `http://localhost:3000`):
  - `preview.html?p=home&theme=light` at `1280x900`, `768x900`, `390x844`: full Home ledger rendered in `<main>`, hairline borders, Fraunces numerals, zero nav/link underlines, zero horizontal overflow, zero console/page errors.
  - `preview.html?p=home&theme=dark` at `1280x900` and `390x844`: dark Home ledger rendered cleanly with readable ink, hairline borders, high-contrast `Sign In` button, zero nav/link underlines, zero console/page errors.
  - `/login` at `1280x900` and `390x844` (tested prior to the final `@layer components` `a` reset): rendered cleanly with working theme toggle and zero console/page errors (note: an external SoundHelix MP3 probe aborted once on step 15).
- **Not checked:** authenticated pages other than Home (`habits`, `todo`, `pomodoro`, `finance`, `playlist`, `store`, `community`, `settings`, `admin`) and `/login` after the `@layer components` `a` reset; live Firestore interactions; Firefox/Safari; runtime rendering of a new `@ui-sdk/react` component (none added yet).

**Risks for the next agent:**
- Adding `@ui-sdk/react` components later will use `@ui-sdk/core/web.css` defaults styled via `--ui-*` tokens, which remain independent of Mornigami's `--m-*` tokens.
- Any link expecting `@ui-sdk/core/web.css`'s default underline must pass an explicit `underline` utility (since `@layer components` restores Tailwind's `text-decoration: inherit` baseline on bare `a`).
- `tailwind.config.js` is gone; any new color/shadow/animation tokens belong in `@theme inline` in `src/index.css`, and raw channel triplets belong in `:root` / `.dark` under `--m-*`.

---

## Session 2026-12-16 (evening) — `@ui-sdk/react` component revamp & `@radix-ui/*` removal

**Goal that arrived:** Revamp all interactive parts of the website that can use `ui-sdk` (`@ui-sdk/react`), keeping Mornigami's ledger design intact.

**Decisions and why:**
- **Keep `src/components/ui/` wrapper names while swapping internals to `@ui-sdk/react`.** Every page imports `Button`, `Input`, `Dialog`, `DropdownMenu`, `Switch`, `Tabs`, `Progress`, `Separator`, and `TaskTick` from `@/components/ui/*`. Keeping the exported surface avoided churning unrelated page markup while migrating every Radix primitive and hand-rolled widget underneath onto `@ui-sdk/react`.
- **Map `--ui-*` tokens to `--m-*` in `src/index.css`.** Defining `--ui-background`, `--ui-foreground`, `--ui-muted`, `--ui-muted-foreground`, `--ui-border`, `--ui-input`, `--ui-primary`, `--ui-primary-foreground`, `--ui-destructive`, `--ui-ring`, `--ui-ring-border`, `--ui-overlay`, `--ui-shadow`, `--ui-radius`, and `--ui-font-sans` inside `:root` and `.dark` keeps every `@ui-sdk/react` component aligned with both Mornigami themes automatically.
- **Handle `Input` numeric values and wrapper `children` types once at the wrapper boundary.** `@ui-sdk/react/input` types `value` as `string`, whereas `Admin`, `Finance`, `Habits`, `Playlists`, and `Pomodoro` pass `number | ""`. Converting `value`/`defaultValue` via `toInputString` in `src/components/ui/Input.tsx` and narrowing wrapper `children` to `React.ReactNode` in `Dialog.tsx` and `DropdownMenu.tsx` avoided 30+ noisy caller casts.
- **Drop Radix `asChild` in favor of direct `DropdownMenuTrigger` / `AlertDialogClose` elements.** `ui-sdk` uses `render` instead of `asChild`; `TopBar.tsx` and `Playlists.tsx` now render `DropdownMenuTrigger` directly, and `ConfirmContext.tsx` uses `AlertDialog` + `AlertDialogClose value="confirm"` reading `details.returnValue === 'confirm'` on `onOpenChange`.
- **Override `web.css` structural defaults where Mornigami layout differs.** `Progress` (`min-w-0 block`) and `FocusAudioPlayer`'s `Slider` (`min-w-0 flex-1`) override `web.css`'s `min-width: 12rem`; `Switch` resets `ms-0 data-checked:ms-0` so `translate-x-5` stays aligned; `src/styles/login.css` scopes `:focus-visible:not([data-slot="password-input-control"])` and transfers the focus ring to `[data-slot="password-input"]:has([data-slot="password-input-control"]:focus-visible)` so `PasswordInput` shows one outer ring instead of an inner blue outline.

**What changed (uncommitted in working tree for owner review):**
- `src/index.css`: added `--ui-*` theme mappings in `:root` and `.dark`.
- `src/components/ui/`: migrated `Button.tsx` (`@ui-sdk/react/button`), `Input.tsx` (`@ui-sdk/react/input`), `Dialog.tsx` (`@ui-sdk/react/dialog`), `DropdownMenu.tsx` (`@ui-sdk/react/menu`), `Switch.tsx` (`@ui-sdk/react/switch`), `Tabs.tsx` (`@ui-sdk/react/tabs`), `Progress.tsx` (`@ui-sdk/react/progress`), `Separator.tsx` (`@ui-sdk/react/separator`), and `TaskTick.tsx` (`@ui-sdk/react/toggle`).
- Callers updated for `ui-sdk` props: `src/components/gamification/LevelUpModal.tsx`, `src/components/layout/TopBar.tsx`, `src/pages/Playlists.tsx`, `src/components/auth/AuthModal.tsx`, `src/pages/Store.tsx`.
- Hand-rolled controls migrated:
  - `src/context/ConfirmContext.tsx` → `@ui-sdk/react/alert-dialog`
  - `src/components/layout/MobileNav.tsx` → `@ui-sdk/react/drawer` (`side="left"`, removing manual `document.body.style.overflow` lock)
  - `src/components/layout/FocusAudioPlayer.tsx` → `@ui-sdk/react/popover` + `@ui-sdk/react/segmented-control` + `@ui-sdk/react/slider`
  - `src/pages/Pomodoro.tsx` → `@ui-sdk/react/segmented-control` for the 3-mode timer switcher
  - `src/pages/Login.tsx` + `src/styles/login.css` → `@ui-sdk/react/password-input` synced with `showPassword` for confirm-password parity and single outer focus ring
- `package.json`, `package-lock.json`: uninstalled all 7 `@radix-ui/*` packages (`@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-progress`, `@radix-ui/react-separator`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-tabs`; 43 packages removed).

**What was verified, and how:**
- `npm run build` (`tsc -b && vite build`): exited 0 cleanly after final edit (`dist/assets/index-DgAgxeUv.css` 176.79 kB, `dist/assets/index-0T7lmfFS.js` 794.29 kB).
- Integrated browser (`browser` subagent against `http://localhost:3000`, zero console/page errors):
  - Home (`preview.html?p=home&theme=light` at `1280x900`, `theme=dark` at `390x844`): `TaskTick` (`Toggle`) completed a task (`+30 XP · Task completed` toast, XP `2450 -> 2480`), `FocusAudioPlayer` `Popover` opened/closed cleanly (`SegmentedControl` switched tracks, `Slider` adjusted volume `50% -> 75%`; external SoundHelix/Google audio URLs logged `ERR_ABORTED`/`ERR_BLOCKED_BY_ORB` when switched quickly), `MobileNav` `Drawer` opened from the left and closed cleanly.
  - Pomodoro (`preview.html?p=pomodoro&theme=light` at `1280x900`): `SegmentedControl` switched `Work`/`Short`/`Long` timers, `Timer durations` `Dialog` opened centered and closed cleanly.
  - Store (`preview.html?p=store&theme=dark` at `1280x900`): `Tabs` switched across `Accent Colors`, `Origami Avatars`, and `Animated Borders`.
  - Login (`/login` at `1280x900`, re-verified after `login.css` fix): `PasswordInput` toggled `password`/`text` with a single outer focus ring matching `Email or username`.
- **Not checked:** `ConfirmContext` (`AlertDialog`), `TopBar` account `DropdownMenu` (unauthenticated in preview), `AuthModal`, `Switch` in `Admin`/`Playlists`, `Playlists` speed `DropdownMenu`, `Separator`, and `@ui-sdk` unit/agent tests (none exist in repo yet).

**Risks for the next agent:**
- `ConfirmContext` (`AlertDialog`), authenticated `TopBar` `DropdownMenu`, `AuthModal`, and `Switch` were verified by TypeScript compilation (`tsc -b`) and wrapper inspection, not clicked in a live signed-in session.
- `web.css` sets `min-width: 12rem` on `progress`/`slider` and `height: 2rem` on buttons/triggers/inputs; new direct uses of `@ui-sdk/react` primitives outside `src/components/ui/` must pass explicit width/height utilities if smaller than `web.css` defaults.

---

## Session 2026-12-16 (night) — Remote Streamable HTTP MCP (`/api/mcp`) + Browser WebMCP (`@ui-sdk/react/agent`)

**Goal that arrived:** `/plan /grill-me` — add an MCP to Mornigami so external personal agents can access the user's workspace (e.g., open to-do tasks and complete or create tasks on their behalf).

**Decisions and why (settled via `/grill-me`):**
- **Both Remote HTTP MCP (`/api/mcp`) and Browser WebMCP (`@ui-sdk/react/agent`).** Headless personal agents (Claude Desktop, Antigravity, Cursor, Codex, custom bots) need a 24/7 HTTP MCP endpoint that works with the browser closed, while browser-attached WebMCP agents can also operate an open tab directly via `ui-sdk`'s `createAgent` + `registerTools`.
- **Full workspace tool surface (17 tools):** Today summary, To-Do tasks, Habits, Bounties (read-only), Finance (summary, expenses), and Playlists.
- **Per-user revocable API keys in `/settings` (SHA-256 hashed in `mcpTokens/{hash}`).** Works for both the owner and friends without sharing a single static secret; raw `mg_...` keys are never persisted in Firestore and are shown once inside a `data-agent-secret` container so browser agents cannot read them.
- **No XP or Points awarded when actions come from an agent.** Both `/api/mcp` mutations and browser WebMCP toggles (`details.source === 'agent'` via `TaskTick` → `TasksContext` / `HabitsContext`) leave `userXP`, `userLevel`, `points`, and `lastRewardedDate` untouched. Destructive deletes are disabled by default (`allowDelete: false` on new MCP keys; refused in WebMCP's `allow` policy).
- **Live Firestore `onSnapshot` sync in `AuthContext.tsx`.** Previously `AuthContext` only ran `getDoc` on mount, which meant external MCP writes would not show up in an open tab and could be overwritten by stale local state.
- **Move `--ui-*` tokens + `color-scheme` into `@layer components` in `src/index.css`.** Caught during light-mode browser verification: placing `--ui-*` in `@layer base` lost the cascade to `@import "@ui-sdk/core/web.css" layer(components);`, causing `<code>` elements to inherit OS dark-mode `light-dark(...)` backgrounds in light theme.

**What changed (uncommitted in working tree for owner review):**
- `package.json`, `package-lock.json`: added `@modelcontextprotocol/sdk` (`^1.32.2`), `zod`, and `firebase-admin`.
- `vercel.json`: changed SPA rewrite from `/(.*)` to `/((?!api/).*)` so `/api/mcp` reaches the Vercel Serverless Function.
- `tsconfig.node.json`: added `api/**/*.ts` and `DOM` lib so `npm run build` (`tsc -b && vite build`) typechecks the MCP server.
- `firestore.rules`: added owner-scoped `match /mcpTokens/{tokenHash}` security rules.
- `src/types/index.ts`: added `McpTokenRecord`.
- `api/_lib/firebaseAdmin.ts`, `api/_lib/auth.ts`, `api/_lib/workspaceOps.ts`, `api/_lib/workspaceTools.ts`, `api/mcp.ts`: stateless Streamable HTTP MCP server (`WebStandardStreamableHTTPServerTransport` with `enableJsonResponse: true`) implementing 17 full-workspace tools over Firestore transactions with SHA-256 Bearer auth, `allowDelete` gating, and zero XP mutation.
- `src/lib/firebase.ts`, `src/context/AuthContext.tsx`: added real-time `onSnapshot` sync for `users/{uid}`.
- `src/lib/mcpTokens.ts`, `src/pages/Settings.tsx`: added **Agent Access (MCP)** card with endpoint copy, key creation (`label` + `allowDelete` switch), one-time `mg_...` reveal + copyable MCP JSON config, and revoke controls.
- `src/lib/webmcp.ts`, `src/main.tsx`, `src/preview.tsx`, `src/components/ui/TaskTick.tsx`, `src/context/TasksContext.tsx`, `src/context/HabitsContext.tsx`, `src/pages/Home.tsx`, `src/pages/Todo.tsx`, `src/pages/Habits.tsx`: wired `createAgent` + `registerTools` before mount and propagated `details.source` so WebMCP agent toggles skip `gainXP`.
- `src/index.css`: moved `--ui-*` token overrides and `color-scheme` into `@layer components` after `web.css`.

**What was verified, and how:**
- `npm run build` (`tsc -b && vite build`): exited 0 cleanly after final edit (typechecking both `src/` and `api/`).
- Automated Node self-check (`scratch/verify-mcp.ts` bundled with `esbuild` and run on Node 24): passed (`MCP_VERIFY_OK: 17 tools verified, auth + allowDelete + no-XP assertions passed`) covering `authenticateMcpRequest` (missing, revoked, valid), pure workspace operations, and real JSON-RPC `tools/list` + `tools/call` over `WebStandardStreamableHTTPServerTransport` with mock Firestore.
- Integrated browser (`http://localhost:3000`): verified `/preview.html?p=settings&theme=light` (`1280×900`, `390×844`) and `theme=dark` (`1280×900`) — **Agent Access (MCP)** card, **Copy URL** toast, crisp light-mode endpoint contrast after the `@layer components` fix, zero console/page errors, zero horizontal overflow.
- **Not checked:** live end-to-end `/api/mcp` against deployed Vercel + real Firestore (requires adding `FIREBASE_SERVICE_ACCOUNT_JSON` in Vercel and running `firebase deploy --only firestore:rules`); live signed-in key creation/revocation flow in `/settings`; direct `window.__mornigamiAgent.act()` execution in browser (blocked by the browser subagent's Worker sandbox forbidding `page.evaluate`/`window`).

**Risks / required deployment steps for the owner:**
- Before `/api/mcp` works in production, add `FIREBASE_SERVICE_ACCOUNT_JSON` to Vercel Environment Variables, deploy updated `firestore.rules` (`firebase deploy --only firestore:rules`), and push/deploy this commit.

---

## Session 2026-12-16 (late night) — Live MCP connection + Task date sort (oldest / newest first)

**Goal that arrived:**
1. Connect Antigravity to the deployed Mornigami MCP (`https://mornigami.vercel.app/api/mcp`) and import the owner's Fall 2026 Finals Revision Checklist (142 files across 7 courses) into Mornigami.
2. In the Tasks section (`/todo`), split the Sort "By date" option into **oldest first** and **newest first**.

**Decisions and why:**
- **Replace `By date` with `Date, oldest first` (default) and `Date, newest first` in the existing `<select>`** (`src/pages/Todo.tsx`), mirroring the existing `Priority, high first` / `Priority, low first` labels rather than adding a second direction toggle.
- **Sort at both levels (due-date sheets AND tasks inside each sheet).** Because `TasksContext.addTask` and `/api/mcp`'s `add_task` prepend new tasks to `tasks[]`, bulk-added same-day tasks (like the 64 revision tasks due Today) appeared newest-first even though date sheets were oldest-first. `date-oldest` now orders due-date sheets earliest → latest and same-day tasks oldest `createdAt` → newest (falling back to the leading timestamp in `id`, then reversed array index on ties); `date-newest` reverses both. Priority sorts keep earliest/soonest due-date sheets first.

**What changed:**
- `src/pages/Todo.tsx`: added `TaskSortCriteria` (`date-oldest` | `date-newest` | `priority-high` | `priority-low`), `taskCreatedMs` helper, within-sheet creation-time sorting, directional date-sheet sorting, and the two date options in the Sort `<select>`.
- Outside the repo (`C:\Users\Abdelrhman\.gemini\config\mcp_config.json`): registered the `mornigami` remote Streamable HTTP MCP server and added 64 consolidated Fall 2026 finals study tasks to the owner's live Mornigami account via MCP (verified `pendingCount: 64`, XP/Points unchanged).

**What was verified, and how:**
- `npm run build` (`tsc -b && vite build`): exited 0 cleanly.
- Node assert self-check on the comparator: verified `date-oldest`, `date-newest`, missing `createdAt` fallback to `id` timestamp, and equal-timestamp tie-breaking.
- Integrated browser (`http://localhost:5175/preview.html?p=todo`, light & dark themes at `1280×900`, `768×1024`, `390×844`): verified all 4 Sort options, default `Date, oldest first`, reversal of both date sheets and within-Today tasks under `Date, newest first`, live task creation placement (top under newest-first, bottom under oldest-first), and both priority sorts. Zero JS console/page errors; zero horizontal overflow.
- **Not checked:** authenticated production `/todo` after deploy.

**Visual defects noticed during verification (pre-existing, outside this task's scope):**
- In Chromium, the `h-11` native Sort `<select>` aligns its label near the top edge with extra space below; the "New task" `Dialog` renders two close (`×`) buttons in the top-right (`DialogContent` default close + manual `X` button in `Todo.tsx:372`).

---

## 7. Commit ledger

| Commit | Intent |
|---|---|
| `e251e27` | login toggle restored in the masthead |
| `1e8b1c1` | Home rebuilt as a daily ledger |
| `8b1a046` | product context + design hook |
| `5d9b274` | Phase 0 foundations: channel tokens, ink colours, primitives, DESIGN.md, preview harness |
| `7cd99c2` | accent confined to buttons |
| `6afa091` | ambience player collapses to a puck |
| `0982f08` | sidebar order + quiet active row, level meter compressed |
| `7a8a2b6` | phone nav unified with the sidebar |
| `b062d61` | skip link, body colour that exists |
| `1890cb2` | sky accents, picker into the account menu |
| `04f7b5b` | sweep of the same accent change |
| `4337d32` | Habits: one row per habit |
| `c1406dd` | docs: record the project history and reconcile the handoff |
| `84914b2` | docs(history): state the update protocol at the top, so a progress ask means the whole session |
| `7cc2c8f` | docs(agents): make reading the history and updating it part of every task |
| `a9a6a7f` | docs(history): record live dynamic audit findings and silent XP loop discovery |
| `21f43e8` | Phase 2 finished: XP receipt in `gainXP`, `PageHeader`, Pomodoro and Todo rebuilt, `completedAt` / local bounty day / real streak |
| `eac8302` | sidebar as an index of hairline rows; brand row meets the top bar; preview harness honours the route |
| `5b35b3b` | habits pay the +50 XP once per day, not once per tick — re-ticking says so instead of paying again |
| `e4ee7ea` | five owner-reported defects: finance cycle rolls, priority chip readable, friends named not uid'd, "Store", and XP split from the new Points currency |
| `97f6799` | upgrade to React 19 + Tailwind CSS v4, install `ui-sdk`, migrate all UI primitives & shell/page controls to `@ui-sdk/react`, uninstall `@radix-ui/*` |
| `8c5e28d` | add remote Streamable HTTP MCP (`/api/mcp`), Firestore `mcpTokens` rules, Settings key manager, live `onSnapshot` sync, and browser WebMCP |

*2026-11-18 evening: the `a9a6a7f` row above resolves to `4f1060d` in the current history — the docs commit was rewritten, so grep for its message, not its hash.*

---

## 8. Decisions and why

- **Channels over hex.** Only `rgb(var(--x) / <alpha-value>)` lets Tailwind attach alpha; hex silently deletes the class. Also: a token has two writers — the stylesheet and any inline `setProperty`.
- **Accent is a separate token.** Using `--color-primary` for the accent meant an accent choice repainted all type. Ink stays ink; accent fills buttons.
- **Retire, don't delete, old store items.** A user's purchase must survive a catalogue redesign.
- **Opposite-of-theme default, user choice wins.** No accent stored ⇒ the theme decides; once chosen, never reassigned.
- **Home has no workspace grid.** Duplicating the sidebar inside the page was the defect, not the fix.
- **The preview harness is dev-only.** No demo login in production auth; nothing imports `preview.html`, so it cannot ship.
- **No cream paper.** The world is slate page, white sheets, hairline borders, ink type, Fraunces numerals. A brief asking for warm paper conflicts with the tokens — ask first.
- **XP measures progress; Points buy things.** Spending XP in the store meant a purchase could drop a user back a level, so the level number was not a record of work. Two currencies keep the level honest and give the store its own budget. Points are awarded per level *gained*, not per level reached, so a multi-level jump pays for each one.
- **A uid is never a name.** Anything user-facing that could fall back to an identifier falls back to a neutral word instead ("Private folder"); an id in a name slot reads as a bug even when the data is right.
- **A recurring period must be recomputed, never clamped.** Clamping an expired cycle to "1 day" hid the bug behind a plausible number for months. Rolling forward from the original anchor is the only version that stays true without stored state.
- **2026-12-16 — `@theme inline` with `--m-*` triplets and `@layer components` link reset.** Moving to Tailwind v4 + `ui-sdk` puts theme definitions in `src/index.css`; keeping raw triplets on `--m-*` avoids circular references with Tailwind's `--color-*` namespace, and resetting `a` in `@layer components` preserves Mornigami's un-underlined navigation over `web.css`'s bare `a` rule.
- **2026-12-16 (evening) — Revamp UI primitives & hand-rolled controls onto `@ui-sdk/react`.** Kept `src/components/ui/*` names and `DESIGN.md` visuals while replacing all 7 `@radix-ui/*` packages and hand-rolled `ConfirmContext`, `MobileNav` drawer, `FocusAudioPlayer` popover/slider/track switcher, `Pomodoro` mode switcher, and `Login` password fields with `@ui-sdk/react` primitives.
- **2026-12-16 (night) — Remote HTTP MCP (`/api/mcp`) + Browser WebMCP with zero agent XP.** Added a stateless Vercel Streamable HTTP MCP server backed by Firebase Admin and per-user SHA-256 hashed tokens in `mcpTokens/{hash}`, live `onSnapshot` sync in `AuthContext`, and `@ui-sdk/react/agent` WebMCP registration; agent actions never award XP or Points and deletes are opt-in per key. `--ui-*` tokens live in `@layer components` in `src/index.css` so they override `web.css`'s `light-dark()` defaults.

---

## 9. Working notes

- Vite dies on writes into `src/pages` (`EBUSY … .tmpdir`); restart the server each edit round, `npx tsc --noEmit` first.
- Never round-trip non-ASCII files through `Set-Content` — it rewrote `UI-ROADMAP.md` as ANSI.
- `git push` prints progress on stderr, so PowerShell reports exit 1 on success; verify with `git fetch` + `git log origin/main`.
- Detector can only apply element rules to a *running page*; file scans miss those. The cmd wrapper drops `&theme=` from a URL argument — quote or escape it.
- Screenshots referenced in earlier sessions live in `.impeccable/shots/` (72 files).
- The dev preview harness is **silently signed in** from a persisted Firebase session in IndexedDB, so Firestore overwrites anything seeded into `localStorage`. Clear `indexedDB.deleteDatabase("firebaseLocalStorageDb")` first, then seed, then reload.
- **`agy` fails on long runs.** Its relay log repeats `dial tcp … connectex: An attempt was made to access a socket in a way forbidden by its access permissions` against `daily-cloudcode-pa.googleapis.com` for ~25 minutes and touches nothing, while `agy --print "…"` still answers correctly. Smoke-test a delegate CLI with a real multi-minute task before trusting it with a brief.
- **Codex's `--read-only` sandbox is policy-blocked on Windows** — every `git`/`Get-Content` shell call is rejected with `blocked by policy`, and it will honestly report it saw nothing. Embed the `git diff` in the brief instead; that run works.

---

## 10. Maintenance

See **How to update this file** at the top — that section is the rule, this file is the memory.
