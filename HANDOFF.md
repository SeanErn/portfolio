# Handoff: Sean Ernstes' portfolio ("Signal Path"), full context

This document condenses the entire Claude Code history of this project (several sessions, 2026-10-28 → 2026-12-01)
so a new agent can continue without the transcript. **Paths are relative to the repo root.** The repo is moving
to a new computer, so absolute paths, caches and anything under `/tmp` from the old machine are gone. Rebuild them
as described in §10.

This file and `SITE_COPY.md` live on the WIP branch `wip/before-copy-rewrite`, not on `main`.

---

## Quick start on the new computer (for Sean)

1. Clone the repo, switch to the WIP branch, and install:

   ```bash
   git clone https://github.com/SeanErn/portfolio.git
   ```

   ```bash
   cd portfolio && git switch wip/before-copy-rewrite && npm ci
   ```

   All current work is on that branch. `main` is the live site and is still at `9b2b9c3`.
2. Rewrite the copy in `SITE_COPY.md` (fill in the "Yours:" lines; leave a line blank to keep the current text).
3. Open the new agent in that `portfolio` folder and give it the prompt in §0.
4. Once your copy is applied and you've approved it, the agent merges the branch into `main` and pushes. **That
   push updates the live site**, so it should ask you first.

Pushing to `wip/before-copy-rewrite` (or any branch other than `main`) runs no CI and doesn't deploy.

---

## 0. Prompt to give the next agent

> You're picking up my one-page SvelteKit portfolio (repo `SeanErn/portfolio`, live at https://sean.ernstes.dev).
> Read `HANDOFF.md` in the repo root first: it's a condensed history of every past session, with the current
> state, my rules, and how to set up and verify on this machine.
>
> Right now I'm rewriting the on-page copy in my own voice in `SITE_COPY.md`. When I say I'm done:
> 1. Apply every filled-in "Yours:" line to the code. Watch the coupling points in HANDOFF.md §6.
> 2. Run `npm run check` and `npm run build`.
> 3. Look at each changed section at phone, tablet and desktop sizes, in Firefox as well as Chromium.
> 4. Show me what changed, then ask before committing. Pushing to `main` republishes the live site.
>
> Don't commit the `.idea/` files, and never put my phone number in git or the public PDF.

---

## 1. Who and what

- **Sean Ernstes:** computer engineering student at Georgia Tech (B.S., Jun 2026 – expected 2030). Software
  engineer at Speechify, where he leads the Firefox extension. Lead maintainer of **QuestNav** (VSLAM robot
  localization on a Meta Quest 3/3S, used by FIRST Robotics teams). Formerly FRC Team 5152 software lead,
  Chick-fil-A shift leader, and IT at Otsego Public Schools (Chromebook enrollment). Location line:
  "Kalamazoo, MI / Atlanta, GA". Public email `seanern@gatech.edu`.
- **Sean's setup:** uses **Firefox on Fedora**. Pronouns not stated; use they/them or his name.
- **The site:** one scrolling page drawn like a **PCB fabrication sheet**: solder-mask colour theme, copper "rail"
  trace down the left edge with a "via" marker per chapter, reference designators (U1–U9) as chapter labels,
  scroll-pinned animated scenes, and a three.js 3D Quest/robot/field scene. He explicitly wanted **no generic
  "AI-looking" design**. He likes the scroll animations, but recently asked for them to be shorter and less
  gimmicky. There's also `/simple` (plain, printable) and a downloadable résumé PDF.
- **Repo:** `https://github.com/SeanErn/portfolio`, public, branch `main`, git user `SeanErn` (noreply email only;
  history is clean). Remote: `origin`.
- **Hosting:** GitHub Pages, custom domain **sean.ernstes.dev**. **Any push to `main` redeploys the live site.**

## 2. Stack and architecture

- SvelteKit 3 (Svelte 5 runes forced on in `vite.config.ts`), TypeScript, Vite 8, three.js 0.186,
  `@sveltejs/adapter-static` with `fallback: '404.html'`. Fonts: Archivo variable (uses `font-stretch`) and
  IBM Plex Mono.
- Kit 3 quirks learned the hard way:
  - `$lib` is gone. Use relative imports (`#lib/*` exists in package.json `imports`, but `.ts` imports via
    `#lib` didn't resolve).
  - Config lives in `vite.config.ts` inside `sveltekit({...})`, not in `svelte.config.js`.
  - Use `asset()` and `resolve()` from `$app/paths`. `asset()` takes paths **without** a leading slash
    (`resumePdf = 'Sean_Ernstes_Resume.pdf'`).
  - `paths.base` comes from the `BASE_PATH` env (empty locally and on the custom domain).
  - `+layout.ts` sets `prerender = true`. Anything that reads the query string must do so in `onMount`.
- **Theme:** CSS vars `--paper --paper-2 --ink --ink-2 --rule --accent --chrome-blend --rail --gutter`. Light by
  default, dark under `prefers-color-scheme`. `?scheme=light|dark` forces one via an inline script in
  `src/app.html` (sets `data-scheme`). The page reloads when the OS scheme changes, because three.js reads the
  palette (`syncPalette()`).
- **Scroll kit (`src/lib/kit/`):**
  - `Pinned.svelte`: `<Pinned length={vh}>{#snippet children(p)}…{/snippet}</Pinned>` gives a sticky stage plus
    `length` vh of extra scroll, with progress `p` from 0 to 1.
  - `motion.ts`: `clamp`, `seg`, `win`, `lerp`, `ease`, and the `FORCED_PROGRESS` context that `/lab` uses to
    pin `p`.
  - `Trace.svelte`: the copper rail. It sits under the content (`z-index:-1`, `main` has `isolation:isolate`)
    and reveals with a `position: sticky` paper cover (top 58vh). **There is no scroll-linked JS or CSS
    animation.** This was the fix for the rail "bouncing" in Firefox.
  - `ChapterHead.svelte` is the chapter heading; `when` is optional. `Hero.svelte` is the title block.
    `Pinout.svelte` draws the Skills chip.
- **3D (`src/lib/scene/`):**
  - `stage.ts`: the QuestNav timeline. It holds `STORY_LENGTH`, keyframes `T.*`, `CALLOUTS`, camera framing,
    `fitCap`, `shortFit` and `PHONE_CHROME`. QuestNav pins itself with `?s=` / story vh rather than `Pinned`.
  - `headset/`: a procedural Quest 3 (`index`, `shared`, `visor`, `internals`, `straps`; `setStripped`).
  - `robot/`: Sean's 2025 robot, built from photos (red bumpers, guards symmetric on both sides, Quest 3 mounted).
    It exposes `buildRobot2025(): { group, mount, scoreTip, scoreDir, setPose({elevator, wrist, coral}) }`.
  - `field.ts`: the REEFSCAPE field (17.548 × 8.052 m) built from Sean's `FE-2025.STEP`: reefs, barge, cages,
    coral stations and processors. The robot drives the red path to the red reef's L4.
  - `materials.ts`: inked look (inverted hull plus EdgesGeometry outlines). Colours follow the theme; `LINE` is
    always dark.
- **Routes:**
  - `/` is the page.
  - `/simple` is the plain version.
  - `/lab?c=<chapterId>&p=<0..1>` is a debug route that renders one chapter at a fixed progress (client-only).
  - `/model?yaw=&pitch=&explode=` and `/robot` are debug views of the 3D models. Sean asked to keep the debug
    routes and `?s=`.
- **Content:** `src/lib/content.ts` holds the facts (person, chapters, each job's notes, skills, leadership,
  activities, `resumePdf`). Chapter-specific microcopy lives in each chapter component.
  `src/lib/chapters/registry.ts` maps chapter id to component in page order.
- **Chapters, in order:**
  - U1 Speechify
  - U2 QuestNav
  - U3 FRC 5152
  - U4 Chick-fil-A (`cfa`)
  - U5 Otsego IT
  - U6 Georgia Tech
  - U7 Skills
  - U8 Leadership (`bom`, drawn as a bill of materials)
  - U9 Contact

  The Contact footer reads only "Built with SvelteKit and three.js."
- **Favicon:** `static/favicon.svg`, block letters "SE" that switch colour for dark mode.

## 3. Résumé and CI (privacy-critical)

- `cv/resume.yaml` is the **only** copy of the résumé (RenderCV 2.8, via `scripts/render-cv.mjs`). It contains
  `phone: ${CV_PHONE}` as a placeholder.
  - `npm run cv` renders the public PDF (phone line dropped) to `static/Sean_Ernstes_Resume.pdf`. That file is
    committed and safe.
  - `npm run cv:full` renders the full PDF to `.cv-out/full/`. It needs `CV_PHONE` in the env or a gitignored
    `.env`. There is no `.env` on the old machine, so this is optional.
  - Rendering needs Python, `rendercv[full]==2.8` and the Carlito font (`fonts-crosextra-carlito` on Debian/
    Ubuntu; Fedora has `google-carlito-fonts`). RenderCV's `--output-folder` is relative to the YAML, so the
    script passes absolute paths.
- **The phone number must never be in git, the public PDF, or any public artifact.** It lives only in the repo
  secret `CV_PHONE`.
- `.github/workflows/ci.yml` runs on push to `main`, on PRs, and on manual dispatch:
  1. **cv** job: renders the public CV.
  2. **site** job: copies it into `static/`, runs `npm run check`, then `npm run build` with
     `BASE_PATH = steps.pages.outputs.base_path`.
  3. **deploy** job: publishes to Pages, only when repo var `PUBLISH_SITE == 'true'` (currently **true**), and
     only on `main` (never PRs).
- **Don't add a `|| '/portfolio'` fallback to BASE_PATH.** On the custom domain `configure-pages` returns `''`,
  and a fallback swallows it. That broke every `asset()` link (the PDF 404'd) and was fixed in `9b2b9c3`.
  vite.config's comment still mentions /portfolio; ignore that.
- `.github/workflows/cv.yml` renders the full PDF with the `CV_PHONE` secret and saves it as a **draft release**.
  Drafts are visible only to people with write access; this was tested logged out. **Never publish a draft.**
- Pushing to a non-`main` branch triggers no workflow, because `push` only runs for `main`. So a WIP branch is
  safe and won't deploy.
- README has commands for taking Pages down or putting it back up (`PUBLISH_SITE` var plus the Pages API).
  README's Layout line still says "J8 Contact"; it should say U9.
- History: the repo began private, was renamed to `portfolio` (the old repo was deleted, with a bundle backup on
  the old machine), then made public. A deploy key was used at one point. Pages was published, taken down ("not
  ready"), and later republished at Sean's request.

## 4. Sean's rules and preferences (follow these)

1. **Ask before any commit or push.** Pushing `main` redeploys the live site. Commit messages end with
   `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
2. **Never commit `.idea/`.** Sean staged it himself (`A .idea/*` in `git status`); stage your own files
   explicitly. `SITE_COPY.md` and this `HANDOFF.md` are on the WIP branch; whether they go to `main` is Sean's call. The
   headshot `.webp` files belong with the hero change.
3. **Phone number:** never in git, the public PDF, logs or public artifacts.
4. **To shorten an animation, cut whole beats; never speed them up.** In his words: "you cant just like speed up
   the sections. you have to make them shorter. cut some animation." Kept beats stay at their original pace.
5. **Firefox first.** Scroll-linked movement (scroll handlers setting transforms or heights, CSS scroll-driven
   animations of position or clip-path) jitters and "bounces" in Firefox even when Chromium is smooth. Prefer
   `position: sticky`, opacity fades, and time-based playback. Test in real Firefox, and say so when something
   was only checked in Chromium. Testing only in Chromium missed this bug twice.
6. **No AI-looking or gimmicky design.** He removed fake telemetry, crop marks, counters, "TP1 · signal in",
   disclaimer footnotes ("illustrative, not to scale…"), and anything saying "procedural".
7. **Show options before visual changes.** For open-ended visual changes he likes a few options, then quick HTML
   mocks, then he picks one. For a spec-like request he once asked to have his instructions repeated back first.
8. He often says **"use agents"** or "as many agents as you need, do it quickly". Parallelism is welcome. Keep
   status updates short and plain.
9. **Wording he approved:** Speechify "lead(s) the Firefox extension" ("own" didn't sit right with him).
   QuestNav: originally built for FIRST teams, now expanded to other robots as low-cost localization (less money,
   off-the-shelf parts, little expertise needed). Otsego email: `enroll@otsegops.org`.
10. **The hero lede is Sean's in-progress edit.** It currently reads "I'm a with a passion for developing robotics
    software and hardware systems. Currently a software engineer at Speechify and a computer engineering student
    at Georgia Tech", with a missing word after "a" and no final period. Don't change it on your own; it's item
    H1 in SITE_COPY.md.

## 5. Current state

**Live commit on `main`:** `9b2b9c3 CI: build for sean.ernstes.dev's root, not /portfolio`, on `main`, even
with `origin/main`.

**The work below is on the branch `wip/before-copy-rewrite`** (one WIP commit on top of `9b2b9c3`, pushed to
`origin`; it's not on `main`, so it's not live). Pushes to branches other than `main` run no CI and don't deploy.
When Sean's copy is applied and he approves, land it on `main` (merge or squash, his call) and push. That push
deploys. Sean's `.idea/` files were staged on the old machine and deliberately left out; never commit them.

Done and verified (on the WIP branch):

1. **Headshot in the hero** (`Hero.svelte`, plus two webp crops of Sean's photo). Sean chose "behind the name":
   a full-bleed portrait on the right whose fade edge runs straight down beside the kicker and "SEAN", jogs out
   at 45° around "ERNSTES", then runs straight down to the rule. It never passes behind letters.
   - How it works: `shape()` measures the kicker spans and the "Sean"/"Ernstes" text nodes with
     `Range.getBoundingClientRect()`. It builds an SVG path, blurs it with `feGaussianBlur` (BLUR=18, CLEAR=18),
     and applies it as a data-URL `mask-image`. A ResizeObserver and `document.fonts.ready` re-run it.
   - At ≤820px the photo becomes a band above the text with a linear-gradient mask. The `.name`-class collision
     with the board-map spans was fixed by renaming the wrapper.
   - Verified in Chromium and Firefox at 4 sizes, in both schemes.
2. **De-gimmick pass:**
   - `+page.svelte`: removed the crop marks, the "000" counter and the "Signal path · Rev 0.2" label. The thin
     progress bar stays.
   - Refs renumbered to U1–U9.
   - Skills is static (no pinning). Its Pinout has no NC pins, pin numbers, part text or caption.
   - Bom has Years/Description/Notes columns, chapter anchor links, and no scroll reveal.
   - Chick-fil-A: the datasheet table became a two-item "Per shift, as shift leader" list.
   - FRC: title block removed. Georgia Tech: telemetry removed, the **rocket landing removed entirely** (Sean
     asked), and the section is static.
   - Contact: no net labels, 5 fingers, no silkscreen.
3. **Animations shortened by cutting whole beats** (kept beats at original HEAD pace):

   | Chapter | Before | Now | Cut | Kept |
   |---|---|---|---|---|
   | Speechify | 280vh pinned | not pinned, one screen | Logic-analyzer flatten, fan-out and capture sweep; end hold | Read-aloud: words highlight, waveform draws and a playhead moves. It autoplays **once in real time** (`DUR = 5` s) via IntersectionObserver (threshold 0.5), then the "Firefox extension." caption fades in. Reduced motion shows the end state. In `/lab`, `t = p × 6.2 s` |
   | QuestNav | 770vh | 459vh (`STORY_LENGTH`) | Opening turn, RGB and depth callouts, the whole teardown and its 4 internal-part callouts, overhead camera rise and hold, the pause before the coral tip | IR callout (full 105vh window), mount on robot, strap strip, robot rises, field reveal, the drive to the reef (180vh), scoring close-up, coral onto L4 |
   | FRC | 300vh | 96vh | Autonomous routine (field drawing, waypoints, timing) and the sheet changeover | Season ledger build and hold |
   | Chick-fil-A | 250vh | 130vh | Morning, afternoon and evening, close-out, the facts table | One beat: the lunch rush, cars through the drive-thru with the clock running |
   | Otsego | 190vh | 157vh (`LEN`) | Pull-back to the floating Chromebook, the Arduino dongle in and out, lid close, the drop into the cart | Setup screen typed by hand ×1 vs. the HID tool ×12 ("Enrolled"), a new 4vh crossfade to the cart, the cart filling, zoom out to 2,200+ carts |

   - QuestNav is still over Sean's ~400vh target. Mount-to-score takes about 350vh at the original pace, mostly
     the drive. The next cut, if he wants one, is starting the drive closer to the reef.
   - Prose changed by the cuts: "Scroll to take it apart." was removed, and the old Fig. 3 is now Fig. 2.
4. **Layout fixes at 8 viewports:** 375×667, 390×844, 768×1024, 1024×768, 1280×720, 1440×900, 1920×1080 and
   2560×1440. They covered:
   - Speechify word labels and instrument text size on wide screens
   - The Otsego screen going under the header
   - Chick-fil-A tablet labels (`@container` queries)
   - The QuestNav HUD covering the finale on short phones (`shortFit`, `PHONE_CHROME = 460`)
   - FRC's empty frame on entry
   - Skills' leftover full-screen height (now padding-sized, heading top-aligned)
5. **Copy:**
   - `content.ts` `seeking`: "Software engineering, SoC, chip and PCB design co-ops or internships starting fall
     2027". The same line is in `cv/resume.yaml`, and the public PDF was re-rendered.
   - Speechify notes: "Software engineer on the team behind the text-to-speech app." / "Leads the Firefox
     extension." (These two are committed, in `8c30be2`.)
6. **`SITE_COPY.md`:** every paragraph and label on the page, kept in sync with the code above. See §6.

Checks at handoff:
- `svelte-check`: 0 errors, 0 warnings (759 files).
- `npm run build` is OK; the only notice is Vite's >500 kB chunk warning for three.js, which is expected.
- Full-page scroll in real Firefox is fine.
- Chapter heights in screens at 1440×900: Speechify 1.00, QuestNav 5.59, FRC 1.96, CFA 2.30, Otsego 2.57,
  Georgia Tech 0.66, Skills 0.65, Leadership 1.35, Contact 1.00. The page is about 18 screens in total.

**Known small issues, still open (all low severity):**
- At 1280×720 and 1920×1080, the zoomed Otsego laptop bezel's top edge runs under the fixed header.
- Portrait tablet: the Otsego keystroke box straddles the hinge line.
- While Otsego opens, the opaque bezel hides the rail and the U5 via. Fix: inset the frame from `var(--rail)`.
- At 2560 wide, the FRC ledger is sparse: content capped at about 1250px while the sheet keeps stretching.
- Chick-fil-A shows "car 001" beside "Guests today 500+". Offset the number or drop it. It also has a dead
  `row-gap` on a one-row grid.
- Some Speechify waveform labels stay blank at 1024 (9 of 14 shown) and on phones (8 of 14).
- Mobile: a ~270px gap between Chick-fil-A's content and the Otsego bezel.
- At 1440, the QuestNav Fig. 2 card's frosted background overhangs the canvas edge by about 30px as the section
  exits.
- Otsego `KEYS` has a no-op ternary (`? 52 : 52`), from HEAD.
- The headset anchors and internals for the cut QuestNav callouts are now unused.

## 6. The pending task: apply Sean's rewrite of SITE_COPY.md

- Sections and ID prefixes: M meta, H hero, SP Speechify, Q QuestNav, F FRC, C Chick-fil-A, O Otsego, G Georgia
  Tech, K Skills, L Leadership, X Contact, V simple view. Each item has a `file:line` hint and the current text
  as a `>` quote.
- **Paragraph items** have `Yours:` on its own line, with the rewrite on the line below. **Label items** read
  `- **ID** · file:line · "text" → Yours: ` with the rewrite after the colon. A blank means keep the current
  text. At handoff all 122 slots were blank. IDs must stay unchanged.
- Items marked "(also shown on /simple)" come from `content.ts`, so one edit updates both places. Treat the line
  numbers as hints and find each quoted string.

**Coupling points:**
- **Leadership (L items):** `Bom.svelte` looks up notes and links by the exact `leadership[].item` strings in
  its `leadNotes` map (`'FIRST Robotics Programming Team Captain'`, `'Chick-fil-A Shift Leader'`,
  `'QuestNav Core Maintainer'`, …). It does the same for activities through `actLinks` (`'FIRST Robotics'`,
  `'Chi Phi Fraternity'`). Activities split into description and note on `": "` or the last `", "`. If a row is
  reworded, update the keys.
- **Seeking line:** `Contact.svelte` runs `person.seeking.replace('co-ops', 'co‑ops')`. Keep it in step if
  the word changes. Keep `cv/resume.yaml`'s "Seeking …" line consistent, re-render with `npm run cv`, and confirm
  the PDF has no phone number.
- **Speechify SP2:** highlighted word by word over a fixed `DUR = 5` s. If the sentence gets much longer, raise
  `DUR` proportionally; that keeps the reading pace and isn't speeding anything up. The tier labels lay
  themselves out.
- **QuestNav Fig. 2 card:** the short-phone camera fix assumes the phone card is about 290px
  (`PHONE_CHROME = 460` in `stage.ts`). If the text length changes a lot, re-check 375×667 at the story end
  (s≈459).
- **Résumé-derived notes** (F5–F7 and similar) also appear on `/simple`. Ask Sean whether `cv/resume.yaml` should
  match.
- **Odd heading:** "QuestNav points that stack at a robot." reads strangely and was there before. Flag it if he
  leaves it blank.
- **H1:** apply his lede as written; that fixes the missing word.

Afterwards:
- Run `npm run check` and `npm run build`.
- Check each changed section at 390×844, 768×1024 and 1440×900 (plus 375×667 and 2560×1440 for the scroll
  scenes), in both schemes, in Firefox. Watch for overflow, bad wrapping, and text running into the portrait
  fade (it re-measures itself, but check).
- Show Sean the result and ask before committing.

## 7. Full request history (what Sean asked, in order)

**Session 1, 2026-10-28.** "Help make a cool one-page portfolio… proof of concept… sveltekit… read my resume in
~/Documents/Resume… cool 3d model/scroll animation of a meta quest… do not use overused ai designs." Then: use
agents to make the Quest model more accurate; keep the debug route and `?s=`; fix "the scroll animator broke".

**Session 2, 2026-11-03 → 11-09.**
- "Back to the drawing board": put the whole résumé into the portfolio, avoid AI-looking design, keep the scroll
  animations, and include Speechify ("SWE, first project probably CI/CD"). Use agents.
- QuestNav copy: from FIRST teams to low-cost localization.
- Palette options; he chose solder mask, a light version, and no selector.
- Chick-fil-A as a drive-thru.
- Fix the jumpy sidebar rail. It took the Firefox sticky-cover fix; his reply was "Fixed now".
- A simple version plus a résumé download.
- Phone number vs. scrapers led to the CV setup above: a private repo with CI rendering the CV, the phone as a
  secret, one CV file with a placeholder, and the full PDF as a private draft release.
- Rename the repo to `portfolio`, start fresh, make it public.
- GitHub Pages CI, then taken down ("not quite ready").
- Fig. 3: rebuild his 2025 robot from 4 photos, about to score, with a Quest 3 (3 or 3S work) and guards on both
  sides. Then the real REEFSCAPE field from his STEP file, main elements only.
- Otsego sequence: setup screen, floating Chromebook "like the iPhone ads", by-hand vs. USB speedup, lid close,
  charging cart, zoom out to lots of carts, short, email `enroll@otsegops.org`. He asked for his instructions to
  be repeated back first.
- Remove all disclaimer footnotes; keep only "Built with SvelteKit and three.js" at the bottom.
- Favicon just "SE". Commit.

**Session 3, 2026-11-09 → 12-01** (this one).
- Speechify: "own the Firefox extension", then a better word ("lead"). Seeking now includes SWE co-ops and
  internships. Commit and push. Publish the site.
- "PDF isn't downloadable" on sean.ernstes.dev: fixed the BASE_PATH.
- Headshot: he wanted options, then HTML mocks, chose #3 (behind the name, angled fade, clear of the letters).
- "Less gimmicky, QuestNav shorter, give me all the copy to rewrite (use agents)".
- "Remove the rocket landing, check formatting on different screen sizes, shorten Chick-fil-A a lot, shorten a lot
  of animations, as many agents as needed, quickly". The first attempt compressed the timelines and he rejected
  it ("you have to make them shorter. cut some animation"). Redone by cutting beats.
- "Let me rewrite the sections first": commit on hold.
- This handoff, written because he is switching agents and computers. **← we are here**

## 8. Lessons and gotchas

- In the Claude desktop browser pane, CSS animations pause while the pane is hidden, so screenshots come out
  blank or stale. Use headless Playwright instead (§10).
- `git stash create` fails when files are intent-to-add; take a tarball or commit to a branch instead.
- Inside a multi-agent workflow script, template strings must not contain unescaped backticks.
- Pages CDN caching: a takedown kept serving the old site for about 10 minutes.
- RenderCV: an npm script quoting bug once created a stray `cv/"` directory. Paths must be absolute.
- `gh repo deploy-key delete` has no `--yes` flag. Deleting repos needs the `delete_repo` scope.

## 9. Possible follow-ups (only if Sean asks)

- Cut QuestNav toward ~400vh by starting the drive nearer the reef.
- Fix the small layout issues in §5.
- Delete the unused QuestNav headset callout code.
- Fix README's "J8 Contact" and vite.config's stale "/portfolio" comment.
- Refine the robot model if Sean finds his 2025 robot CAD.

## 10. Setting up on the new computer

```bash
git clone https://github.com/SeanErn/portfolio.git && cd portfolio   # or copy the folder (see §5 warning)
npm ci
npm run dev -- --port 5179 --strictPort   # Claude desktop: .claude/launch.json has config "portfolio"
npm run check
npm run build
```

- `git switch wip/before-copy-rewrite`: all current work is there (see §5). `main` is the live site.
- Résumé rendering (optional): Python 3.12, `pip install "rendercv[full]==2.8"`, the Carlito font, then
  `npm run cv`.
- `gh` CLI, logged in as SeanErn, for repo vars, secrets and releases.
- Real Firefox for testing: `npm i -D playwright-core` (or use a scratch folder), then
  `npx playwright install firefox`. A minimal script:
  ```js
  import { firefox } from 'playwright-core';
  const browser = await firefox.launch();   // or pass executablePath to a Playwright Firefox build
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  page.on('pageerror', (e) => console.log('PAGEERR', e.message));
  await page.goto('http://localhost:5179/?scheme=light'); await page.waitForTimeout(3000);
  const top = await page.evaluate(() => document.getElementById('skills').getBoundingClientRect().top + scrollY);
  await page.evaluate((t) => scrollTo({ top: t - innerHeight * 0.45, behavior: 'instant' }), top);
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'out.png' });
  await browser.close();
  ```
  - For a pinned chapter, scroll to `sectionTop + p × (sectionHeight − innerHeight)`.
  - For Speechify, scroll it into view and wait about 7 s for the autoplay.
  - For one chapter in isolation, use `/lab?c=<id>&p=<0..1>`.
  - Check for horizontal overflow on phones: `document.documentElement.scrollWidth === innerWidth`.
- Old-machine-only items that won't exist on the new computer:
  - the session scratchpad scripts and screenshots
  - the pre-shortening backup tarball, which is in /tmp
  - the old-repo bundle backup
  - Sean's `~/Documents/Resume` folder and `FE-2025.STEP`
  - the agent memory note about Firefox (its content is rule 5 above)

  None of these are needed; `git diff main...wip/before-copy-rewrite` is the record of the current changes.
