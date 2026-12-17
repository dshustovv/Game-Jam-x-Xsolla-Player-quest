# Account setup in a browser: project, launcher, API key

Use this only when the user has no project or launcher yet and asks Claude to click through the account for them
("create the project / launcher for me"). The upload itself never needs a browser. Observed 2026-12-16 with two
independent runs (ego-browser and Claude in Chrome): both created a project and a launcher, neither could create a
project API key (see "API keys" below).

## Rules

- **The user signs in, not Claude.** Never type a password, 2FA code or CAPTCHA. If the page shows a login form,
  stop and ask the user to sign in (ego-browser: `task.handOff()`), then continue.
- Use the browser the session offers: the built-in browser, Claude in Chrome (`mcp__claude-in-chrome__*`) or
  ego-browser (`/ego-browser`, macOS only, needs "ego lite" installed by the user). Any of them works; the steps
  are the same, only the tool differs. Do not claim a step is impossible in one of them.
- Project, launcher and its login project are **real entities** in the account. Say what you are about to create
  (names, OS list) before you click Create. Do not delete or disable anything that was not created in this session.
- Report names and IDs back in one short list; never print a key secret.
- **Consent clicks (Terms of Use, agreements, cookie banners) with the user's permission.** Claude may tick
  "I accept the Terms of Use" and press the button that submits the form, but only after the user said yes in chat
  to that exact step (name the document and the button in the question, e.g. "tick *I accept the Terms of Use* and
  press *Finish* on the new-project form?"). A yes covers that page only; ask again for the next agreement. Never
  accept anything the user has not seen named, and never accept on behalf of a different account or an agreement
  that binds payments or payouts without spelling that out.
- Dropdowns on the project form are custom lists: the first click may only hover; click the option again. Genre and
  Monetization are multi-select and stay open, click outside to close.
- After **Finish** the account shows "How will you launch this project?" (Sell virtual goods / Off-platform
  distribution / ...). Pick **Off-platform distribution** for a launcher.

## URLs

Two shells, same account and same projects. Replace only the prefix.

| | Publisher Account | Free to Play account (quest default) |
|---|---|---|
| Prefix | `https://publisher.xsolla.com/<MERCHANT>` | `https://xsolla.com/for/free-to-play-pc/account/<MERCHANT>` |
| Projects | `/projects` | `/projects` |
| New project | `/projects/create` | `/projects/create` |
| New launcher | `/projects/<ID>/new-launcher` → `/new-launcher/create` | same |
| Project API keys | `/projects/<ID>/edit/api_key` | same |

Sign-in is a separate session per domain.

## 1. Check the session
Open `<prefix>/dashboard` (or `/projects`) and read the page. Account menu visible = signed in. Login form = hand off.

## 2. Create the project
- Fields: Type (Game / Game platform / Other), Name (English), Release platforms (buttons), Monetization,
  Development stage, Genre, Game engine (dropdowns, open by clicking "Not selected"), optional link to the game.
- Free to Play account shows all fields at once in a side panel. Publisher Account first shows only the name; the
  first click on "Create project" **expands** the required fields, the second one submits.
- Ask the user for the values (type, platforms, monetization, stage, genre, engine); do not invent them silently.
  A jam game is normally Type Game, its real platform and engine.
- Success = redirect to `/projects/<PROJECT_ID>`.

## 3. Create the launcher (3-step wizard, do all steps in one go)
1. **Launcher name** (default "Launcher 1" or "Launcher 2") → Next.
2. **Operating systems** (Windows / macOS; Linux is "soon"). **An OS cannot be removed after creation**, so confirm
   the list with the user. In the run, Next stayed disabled with only Windows ticked and became active with
   Windows + macOS.
3. **Games and login**: the project's Desktop game and a login project ("Login 1") are created automatically → Create.
- Success = URL `/new-launcher/<LAUNCHER_ID>`. Until the agreement is signed the launcher is limited to 30 users.
- The wizard resets to step 1 between separate scripts or sessions: finish it without interruption.

## 4. API keys: two different keys
- The key the upload needs is the **API key (launcher ID)** of a game: Launcher → Edit launcher → Games → Set up →
  Builds › Game builds (see SKILL.md). With the user's consent Claude may read it from the page; keep it out of
  chat, files and logs (masked form only).
- Project API keys live on a different page (`/projects/<ID>/edit/api_key`, "Create API key": name + Permanent or
  Temporary). They are **not** the Build Loader key.
- Both runs failed to create a project key: *"You can have only one active API key until the agreement is
  signed. Disable the existing key or sign the agreement."* The active key was on another project of the merchant.
  Do not disable someone else's key; tell the user the options (sign the agreement at `<prefix>/agreement`, or
  disable the old key knowingly) and stop. If a secret is shown, it appears once: hand it to the user, do not log it.

## Browser pitfalls seen in the runs

- ego-browser: `waitForURL` with a function did not work, use `waitForFunction(() => location.pathname …)`;
  `text=Windows` is unstable, use `loc=css:label:has(input[name=win])`; the "CREATE NEW LAUNCHER" button name has an
  icon character, match `name*='CREATE NEW LAUNCHER'`; viewport can shrink to 508×391 and the sidebar then covers
  the form, fix with `page.cdp("Emulation.setDeviceMetricsOverride", {width:1400,height:900,deviceScaleFactor:1,mobile:false})`;
  `page.screenshot()` sometimes hangs for 15 s, prefer `snapshot()` / `evaluate()`. Finish with `task.finish({ keep: [] })`
  unless the task stopped on an error or was handed to the human.
- Claude in Chrome: `form_input` did not write the project name (click the field and type instead); after the first
  "This field is required" the layout shifts one row, so take coordinates from a fresh screenshot; in a narrow window
  NEXT is off the right edge and the unnamed button in `read_page` is **Cancel** (it leaves the wizard), so click
  Next/Create through `javascript_tool` by button text, after `input[name=win]` has appeared; the API key page has
  two "Create API key" buttons, the second one is the right one. Close the tabs you opened at the end.
- Dropdown options are read from the page snapshot (ego-browser) or picked by click, screenshot, click (Chrome).

## Cleanup of test entities
Launcher: "Delete launcher" on its page. Project: Project settings. Do this only for entities created in this
session and only if the user asks.

## 4. Wizard "Off-platform distribution" (observed 2026-12-17, built-in browser, F2P account)
After **Finish** on the project form the account offers three paths; take **Off-platform distribution**. Its steps:
1. **Item catalog**: Skip (not needed for a launcher).
2. **Login**: Skip (nothing is created).
3. **Launcher**: choose *Create launcher manually*, type the Launcher name, Next. **This creates the launcher with
   Windows as the only OS.**
4. **Add games and platforms**: the OS list can only grow. Removing Windows gives `bad request os: slice cannot be
   downsized`, so a macOS-only launcher is not possible here: leave Windows + macOS, upload only the macOS build.
   The game (project name, Desktop) is added automatically. The page shows the **API key (launcher ID)** and the
   Build Loader download per OS: read it here with consent (masked), no need to dig in Games → Set up.
   *Complete onboarding* finishes the wizard and returns to a 4-step checklist.
