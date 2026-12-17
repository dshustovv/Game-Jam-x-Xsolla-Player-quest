---
name: xsolla-launcher-upload
description: Upload a game build to Xsolla Player for the user, end-to-end, from their own terminal (Claude Code) — take their game archive (macOS .app, Windows .exe build, or both), game name and launcher API key; find and run Build Loader, put the build in Published (visible to players) and finish with the build Published and the game page filled in (name, description, icon, cover) (configurable stop point — check, upload, ready or launcher — launcher download and install only on request), telling them exactly what to click in Free to Play account. Use whenever someone wants to upload, deliver, patch or update a game in Xsolla Player / Free to Play account, mentions Build Loader, build_loader, BuildLoader.zip, a launcher API key or "launcher ID", Get installer / launcher build, or writes "загрузи игру в лаунчер Xsolla" — even if they only drop an archive and a key. Also use when they have no project or launcher yet and want Claude to create them in the account through a browser (references/pa_browser_setup.md). Without terminal access on the user's machine (claude.ai, Cowork) switch to the step-by-step guide in references/guide_mode.md.
---

# Xsolla Player Uploader: upload a game build

The user gives you **the game archive, the game name and the API key**. You do everything else on their machine
and hand back a short list of clicks in Free to Play account (PA). They should not have to type commands. Reply in the
user's language.

Sources: Xsolla docs (developers.xsolla.com/distribute-game/launcher/: Upload game build, Binary patching, List of
ignored files, Generate installer, Deep links, In-game user authentication, Maintenance) and behaviour observed with
Build Loader **1.23.0** — details in `references/build_loader.md`.

## 0. Can you run commands on the user's computer?

Build Loader is a native macOS/Windows program; it must run on the user's machine. Check `uname -s`
(`Darwin` = macOS, `MINGW*/MSYS*` or PowerShell available = Windows).

- **Your shell is the user's Mac/PC (Claude Code CLI or desktop)** → follow this file.
- **Your shell is a Linux sandbox (claude.ai, Cowork) or you have no shell** → you cannot upload for them. Say so in
  one sentence and continue with **`references/guide_mode.md`** (step-by-step mode: you hand them one script and one
  command at a time and read their output). Don't improvise long command lists.

## 1. Inputs — ask only for what is missing, in one message

| Input | Notes |
|---|---|
| Game build | `.zip`, `.7z`, `.rar`, `.tar(.gz)`, `.dmg`, a folder, a `.app`, a portable single `.exe`, or a Windows **installer** `.exe`/`.msi`. For a two-OS release: one input per OS. If they give only a file name, find it: `find ~/Desktop ~/Downloads ~/Documents -maxdepth 3 -iname '<name>*'` (Spotlight `mdfind` misses unindexed folders) |
| Game name | used in the build description and work folder |
| Media folder (optional) | cover, icon, logo, screenshots, `README.txt`, kept outside the game folder; see section 5b |
| **API key** | Sign in at https://xsolla.com/for/free-to-play-pc/account/login, then PA → project → **Launcher** → **Edit launcher** → **Games** → **Set up** next to the game → **Builds › Game builds** → **API key (launcher ID)**. One key per game in PA. **With the user's consent Claude may read it from the page in a browser** (see "Browser steps with consent"); otherwise the user copies it. If the game does not exist yet they add it first (Edit launcher → Games). No project or launcher yet? See "No project or launcher yet" below |

**Input formats** — the script handles them and reports `SUMMARY input_format=`:
- `.zip`, `.tar*` — built in. `.dmg` — mounted with `hdiutil` on macOS (the `.app` and files next to it are copied,
  the *Applications* shortcut skipped); on Windows only via 7-Zip, and a Mac upload is better anyway.
- `.7z` / `.rar` — need an extractor: macOS tries `7zz`/`7z`, Build Loader's own `7zr` (7z only), `unar`, then the
  system `tar` (libarchive); Windows tries 7-Zip, then `tar.exe`. On `REASON: no … extractor` offer to install one
  (`brew install sevenzip` / `brew install unar`, `winget install 7zip.7zip`) — ask before installing anything.
- `.exe` — a portable single-file game is uploaded as is. An **installer** (Inno Setup, NSIS, MSI, WiX,
  InstallShield; detected from the file) is not the game: the script unpacks NSIS/MSI with 7-Zip and Inno with
  `innoextract`; if that's impossible it stops — then ask the user to install the game and give you the installed
  folder (usually the cleaner option anyway, since unpacked installers can miss files the installer generates).

**The computer decides the platform — this is the rule users trip over.** Build Loader stamps every build with the
OS it was compiled for (a constant inside the program, sent to the API as `?platform=…`): the **Mac** Build Loader
always creates **macOS** builds, the **Windows** one **Windows** builds — whatever files are inside. A Windows game
uploaded from a Mac shows up in the launcher as a macOS build (seen in practice). So:
- **macOS build → upload from a Mac; Windows build → upload from a Windows PC** (or a Windows VM / CI runner);
- the scripts refuse a build for the other OS (`REASON: this is a win build, but this computer uploads mac builds`,
  exit 2) — tell the user which computer to use; don't look for workarounds;
- `--game-mac … --game-win …` uploads **only this computer's part** and reports the other as
  `SUMMARY pending=…` — tell the user to run the same request on a computer with the other OS, with the **same key**
  if the launcher has one game for both OSes, or that game's key if each OS is a separate game;
- the script detects the build's OS from its root (`.app` → macOS, `.exe` → Windows); ask only if what the user said
  contradicts the files (`you chose --platform …, but the build looks like …`).

**Build Loader** (the one for *this computer's* OS — which is also the build's OS) is found automatically (unpacked copy in `~/xsolla_builds/_build_loader`, else `*build*loader*.zip`
in Downloads/Desktop). If the script says `Build Loader not found`, fetch it yourself: download
`https://cdn.xsolla.net/launcher/build/Partners/build_loader.zip` (Xsolla CDN, one archive with the tools for both systems)
into Downloads, e.g. `curl -L -o ~/Downloads/BuildLoader.zip <url>`, then rerun. Only if the download is blocked, ask them to
download **BuildLoader.zip** for their computer's OS on the PA page (**Builds › Game builds**) into Downloads.

**The key is a secret.** If you read it from the page, keep it in memory/shell variable only: never print it, never write it to a file, show only the masked form. Pass it only via the `XSOLLA_BL_API_KEY` environment variable of the command; never write it
to files or repeat it in full (logs mask it as `ABCD…XYZ`). If it was pasted in chat, say once at the end that it
can be regenerated in PA after testing.

## No project or launcher yet (optional, browser)

If the user has not registered, has no project, or has no launcher, they create them in Free to Play account
(registration and sign-in are always theirs: confirmation code by email, no passwords for Claude). When they ask
Claude to do the clicking, follow **`references/pa_browser_setup.md`**: project form, the 3-step launcher wizard
(the OS list cannot be changed afterwards), URLs for Free to Play account and Publisher Account, and the browser
pitfalls seen in real runs. Two things to remember:
- The key for Build Loader is the **API key (launcher ID)** of the game (Builds › Game builds). The project API key
  page (`/edit/api_key`) is a different key; it may refuse to create a key ("only one active API key until the
  agreement is signed") and Claude must not disable keys it did not create.
- Say what will be created before clicking Create; these are real entities in the account.

## Browser steps with consent (API key, Executable files, build status, game page media)

Only in a session that has a browser (built-in, Claude in Chrome, ego-browser) and a user already signed in.
Offer each step in one line and act only after a yes; the user may answer yes once for all three.
Agreement buttons (Terms of Use checkbox, "I agree", Accept, Finish on a form that contains one) are clicked only after a yes that names the document and the button; the yes covers that page only (see references/pa_browser_setup.md).

1. **API key (launcher ID).** Open the game → Set up → Builds › Game builds and read **API key (launcher ID)**.
   Use it only as `XSOLLA_BL_API_KEY` for the upload command; do not echo it in chat.
2. **Executable files.** After the upload, offer to fill the tab from the build instead of the user typing it: per OS
   the start file exactly as in `SUMMARY executable_macos=` / `executable_windows=`, as a name with extension relative
   to the game folder root (docs example: `game.exe`; a nested build looks like `game/game.app`). Nothing else goes into
   this field. **Check the extension against the OS before typing:** macOS → `.app` (or a binary inside it is wrong,
   give the `.app`), Windows → `.exe`; a `.dmg`, `.zip`, `.msi`, installer or folder name is never a start file. If the
   build's real start file differs from `SUMMARY executable_*` (or the SUMMARY is empty), stop and ask the user rather
   than guess. Compare the typed value with the build tree after saving. The Xsolla docs say it takes no extra arguments, and the launcher itself passes
   `--xsolla-login-token` and `--xsolla-locale` to the game, so never type them in. Fixed arguments belong on the
   *Startup arguments* tab. Redistributables go on the *Redistributables* tab.
3. **Build status Draft → Published.** The upload already publishes (`--stage published` default). After it, read the
   build row: Branch must be **master**. If it still shows Draft (for example after `--stage draft` or `none`),
   offer pencil → **Set as published** → confirm → Close, and re-read the row.

4. **Game page media.** Offer to adapt the user's pictures and texts to Xsolla's recommendations (section 5b,
   `media_adapt.py`, `game-media-requirements`) and, with consent, to upload the `ready/` files and paste the
   texts into Game page customization / Game info. Save changes, then open the **Draft** launcher and compare the game
   page with the files. How the Player shows a game card (reference screenshot from Xsolla Player, Mini Apps section,
   v0.4.1): small square icon, title, studio name, Install button, a carousel of wide 16:9 pictures (key art first,
   then gameplay), a description with an optional banner image above the text, and category tags such as Free To Play
   or Strategy. The Xsolla docs name the launcher fields (Background image, Game logos, About the game, Development
   studio, trailer link, system requirements) but do not say which field feeds which element of the card, and give no
   sizes for background and logo, so check the result in Draft instead of trusting a mapping. Texts and
   categories: the game was usually made with Claude, so draft them yourself from what you know about it (the
   project files, README, this conversation: genre, mechanics, setting, controls, engine, system requirements) and
   show the draft in the user's language and in English (English is required). Never enter anything the user has not
   approved; if you do not know the game well enough (an archive you have never seen), say so and ask instead of guessing.

**The launcher is never touched.** Leave its stage as it is (usually Draft): no Generate installer, no Publish,
no changes to launcher settings, unless the user explicitly asks. Only the **game builds** change status.

## Stop point — how far to go (ask once if unclear; default `ready`)

| Stop point | Ends after | Use when |
|---|---|---|
| `check` | dry run: build unpacked, platform and start file detected — nothing uploaded | they want to see whether the build is fine first |
| `upload` | build uploaded and Published, `RESULT: SUCCESS` | they will do the PA part themselves |
| **`ready`** (default, the final step) | upload + PA checklist: build row Published, Executable files filled in, game page filled in (name, description, icon, cover) | normal case |
| `launcher` | + Generate installer, Get installer, download/verify/install the launcher | only if the user explicitly asks for it |

**The last step of the normal flow is a Published build with its game page filled in** (game name, description, icon,
cover/background, plus logo and system requirements when known). Do not suggest Generate installer, Get installer or
launcher Publish at the end and do not mention them as a next step. Use `launcher` only if the user asks for the launcher
build in their own words ("до конца / including the launcher / сгенерируй лаунчер"); then warn once that generation may
fail or take hours and report what PA shows rather than retrying in a loop. Accept the stop point in their words
("только проверь", "только загрузи") and name the chosen stop point in your first reply.

Run steps 2–4 back to back without checking in (stop earlier for `check` / `upload`); stop only for the cases in step 2 or a failure you can't fix.

## 2. Dry run

Installed as the `xsolla-launcher` plugin, the same scripts are on `PATH` as `xsolla-upload` (flags as below, works on
macOS and Windows/Git Bash) and `xsolla-get-launcher`; otherwise call `<skill-dir>/scripts/…` directly.

```bash
bash "<skill-dir>/scripts/bl_upload.sh" --game "<archive>" --name "<Game name>" --prepare-only
```
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "<skill-dir>\scripts\bl_upload.ps1" -Game "<archive>" -Name "<Game name>" -PrepareOnly
```
(two OSes: `--game-mac "<mac archive>" --game-win "<win archive>"` / `-GameMac … -GameWin …`; force a platform with
`--platform mac|win` / `-Platform`.)

It unpacks into a stable Latin-only path (`~/xsolla_builds/<slug>/build`, `C:\xsolla_builds\<slug>\build`), drops
`__MACOSX`/`.DS_Store`, lifts a single wrapper folder, restores the executable bit of `.app` binaries (zips made on
Windows lose it and the game would not start), checks disk space (Build Loader needs 1.5 × build size) and prints
`SUMMARY platform=`, `executable_macos=`, `executable_windows=`. With exactly one start file per target OS, mention it
in one line and continue. Stop and ask only if there is no start file in the root, several candidates for one OS,
or a platform mismatch / file conflict between the two OS builds.

## 3. Upload (in the background)

```bash
XSOLLA_BL_API_KEY='<key>' bash "<skill-dir>/scripts/bl_upload.sh" --game "<archive>" --name "<Game name>"
```
```powershell
$env:XSOLLA_BL_API_KEY='<key>'; powershell -NoProfile -ExecutionPolicy Bypass -File "<skill-dir>\scripts\bl_upload.ps1" -Game "<archive>" -Name "<Game name>"
```

- Uploads outlast normal command timeouts: run in the background, redirect output to a file, poll
  `<log_dir>/update.raw` (live Build Loader output; becomes masked `update.log` at the end) every 30–60 s and give
  short progress notes. `log_dir` is in the first `SUMMARY` lines.
- `--init` runs before every `--update`: Build Loader keeps one global config and keys are per game.
- Stage is **Published** by default (`--set-build-on-master`): players of the launcher can get this build. Say this plainly once before the upload and continue, because the user asked for a Published build. If the user wants testers only, use `--stage draft` / `-Stage draft` (`--set-build-on-test`).
- A new version of the same game goes into the same build folder, so Build Loader sends a **binary patch**.
- Ignore list for files the game rewrites (saves, settings) — otherwise the launcher re-downloads the whole game:
  `{"ignoring_files": ["saves/profile.dat", "settings.ini"]}` → `--ignore <json>` / `-Ignore <json>`.

## 4. Read the result

Last line `RESULT: SUCCESS|FAILED: …`; before it `SUMMARY init_result`, `update_exit`, `update_result`,
`update_seconds`, `build_size_mb`. On failure read the log and use the troubleshooting table in
`references/build_loader.md`; fix local causes (path, Rosetta, quarantine, disk) and rerun; network/retry errors →
rerun with `--retry-count 10 --retry-timeout 60 --chunk-size 100mb` (`-RetryCount/-RetryTimeout/-ChunkSize`); for key errors ask for
the key of *this* game again. "Default region already exists…" during init is harmless noise.

## 5. Clicks in PA — up to the stop point, with their real values

For stop point `ready` (default), a short checklist; its last item is the filled game page:

1. **Check**: game → Set up → Builds › Game builds → row `<descr>`, column **Branch** = master (Published); also listed under
   *Branches* (the table can lag a minute — refresh). After `--stage none`, or if the Branch is not the published one: pencil → **Set as published** → confirm → Close.
2. **Executable files** tab: per OS the start file exactly as in `SUMMARY executable_macos=` / `executable_windows=`
   (e.g. `Sherwood Legend 2.app`, `Game.exe`). Redistributables (VC++ etc.) → *Redistributables* tab.
3. The game page, see section 5b: **name** (game title), **About the game** (description), **icon** and **cover/background** (plus logo and system requirements when known). Use the media folder if they gave one, otherwise ask for a picture or offer to make the icon and cover from what the game itself provides (never invent artwork the user has not approved). The step is done only when each of these four fields is filled and the user has seen the result in the Draft launcher.
4. Ask them to confirm, then finish with a short list: build Published (Branch = master), start file, and the four page
   fields filled. That is the end of the normal flow; say nothing about installer generation unless asked.

Only for stop point `launcher` continue with:

5. **Generate installer** (once; again after changing launcher name, icon or OS list): Launcher → Edit launcher →
   Settings → **Launcher build** → **Generate** in *Draft*. May take hours and currently may fail — if it does, report
   what PA shows and stop; nothing on the user's side fixes it. Windows: web + standalone, macOS: standalone only.
6. When it's ready: **Get installer** in *Draft* → ask them to paste the link(s) here (step 6).

The build is Published at upload. The launcher itself is separate: after Generate installer, test it in *Draft* and click **Publish** in the *Draft* section yourself. That reaches real players: say so plainly and never script it. For testers only, upload with `--stage draft` (pencil → **Set as draft** later).

## 5b. Media folder: check it and hand over the game page checklist (optional)

Build Loader uploads only game files. The launcher's pictures and texts are entered by hand in the account; there is no
documented API or command for them. Never put media inside the game folder: it would be shipped to players as game
files. Ask once, at the start: "Do you have a media folder (cover, icon, logo, screenshots, README.txt)? It stays
outside the game folder." Expected layout, the same as the organizer ZIP:

```
media/  cover.png|jpg  icon.png  logo.png  screenshots/  README.txt  (covers/ optional)
```

1. Check it (advisory, never blocks the upload; use `python`/`py -3` on Windows if `python3` is missing):
   `python3 "<skill-dir>/scripts/media_check.py" --dir "<media>"`. It prints `OK|WARN|MISSING <item>: …` and a final
   `MEDIA_RESULT: OK|WARNINGS|MISSING`. Report the warnings in plain words and which file would fix each; sizes come
   from the `game-media-requirements` skill. Never resize or upscale their art without being asked.
   If `README.txt` is missing, offer to create it from `references/media_README_template.txt`: ask for each field, do
   write the file only after they answered. If the game was made in this session or in a project you can read, offer to draft the fields from it first and let them edit.
   Offer ready-to-upload copies: `python3 "<skill-dir>/scripts/media_adapt.py" --dir "<media>"` writes
   `<media>/ready/` (launcher_background_1920x1080.jpg, game_logo.png, content_tile_1120x630.jpg,
   content_image_1920x1080.jpg, icon_256x256.png, screenshots/shot_N_1920x1080.jpg). It centre-crops, never
   stretches (a too-small picture is skipped and you say which new size is needed) and never touches the originals.
   It needs Pillow: on `NEED_PILLOW` (exit 2) ask first, then rerun with `--install-pillow`.
2. After the upload, give a checklist with their real file names (Free to Play account → Distribution → Launcher →
   Edit launcher → Games → Set up your game):
   - **Game page customization**: Background image ← `ready/launcher_background_1920x1080.jpg` (or `cover`); Game logos ←
     `ready/game_logo.png` (or `logo`). The Xsolla docs give no sizes for these two: tell them to compare with the hint in
     the form, and offer to adapt again if it differs.
   - **Game info** (per language, English is required): About the game ← the short description from `README.txt`;
     Development studio ← team name; Link to game trailer ← the YouTube link; Minimum / Recommended system
     requirements ← the lines from `README.txt`. Print these texts ready to paste.
   - **Content** (optional): News, Image or Video tiles; images are 1120x630 (tile, `ready/content_tile_1120x630.jpg`) or 1920x1080 (highlighted / popup,
     `ready/content_image_1920x1080.jpg`).
   - **Icons** (launcher level, Settings → UI customization → Icons): App icons ← `ready/icon_256x256.png`.
   - Save changes. They reach players only after the launcher is published; say that in one line.
3. The **Executable files** tab is only for the start file and launch arguments, not for pictures.
4. If a field is missing from `README.txt`, say which one. Offer to draft it from the game itself (code, project files, earlier conversation) for their approval; if you have nothing to base it on, let them write it. Never invent facts about the game (features, genre, requirements) that you cannot see.

## 6. Launcher build: download, check, install (stop point `launcher` only)

```bash
bash "<skill-dir>/scripts/get_launcher.sh" --url "<link>" [--url "<link2>"] --open
```
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File "<skill-dir>\scripts\get_launcher.ps1" -Url "<link>","<link2>" -Open
```

Downloads into `~/xsolla_builds/_launcher/<time>/`, prints size and signature (macOS: `codesign`/`spctl`/`pkgutil`;
Windows: Authenticode — expect a valid Xsolla signature, report anything else) and with `--open` starts the
installer. Windows web installer needs internet; the standalone one works offline. Then the user signs in to the
launcher once and installs the game. Download only links the user pasted from PA.

Optional checks once the launcher has been opened once (launcher-id and game-id from the PA URL Edit launcher →
Content → Tabs → Edit: `…/new-launcher/<launcher-id>/game/<game-id>/tabs/<tab-id>`):
`xl-<launcher-id>://game/<game-id>?action=install&force=1&path=<dir>`, `?action=update`, `?action=repair`,
`?action=start`, `?action=uninstall` (macOS `open "<link>"`, Windows `Start-Process "<link>"`). The launcher starts the
game with `--xsolla-login-token <JWT>` and `--xsolla-locale <locale>`.

## Rollback / removal

The docs only describe stages for builds, not deletion. A Draft build is invisible to players, so rollback = make
the previous good build Published (pencil → Set as published) or leave the unwanted one in Draft. For deletion check
the row's pencil/actions menu; otherwise Xsolla support / CSM (csm@xsolla.com). Deleting `~/xsolla_builds/<slug>`
locally makes the next upload a full one.

## API key handling
- The scripts mask the key in every log they write (on macOS the output is masked while it streams, so no unmasked copy is left on disk). On Windows the log is masked when the upload ends.
- Build Loader only accepts the key as the `--api-key` argument, so another program on the same computer can see it in the process list while the upload runs. Treat the computer as trusted and rotate the key in Free to Play account if you shared the machine.
- On Windows the key must not contain a space or any of `% " ^ & | < >`. The script stops with a clear message if it does.
