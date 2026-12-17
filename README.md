# Game Jam x Xsolla Player quest

Quest for Game Jam participants: get a jam build into Xsolla Player (Published) with Claude Code.

> `src/` and `xsolla-upload.zip` hold the standalone upload app (`Xsolla Upload.command` / `.bat`). It is kept for reference and is no longer part of the quest page.

## Quest page

`index.html` is the quest landing (Stage 0 registration, then upload with Claude Code). Open it locally or serve it with GitHub Pages: https://dshustovv.github.io/Game-Jam-x-Xsolla-Player-quest/

## How participants upload
Participants register in Free to Play account and stay signed in in a browser, download `xsolla-launcher-upload.zip`, drag it into the Claude Code input line (do not unzip it) and approve what Claude does: project and launcher setup, API key (read with consent), upload and Published, Executable files, game page. The page walks through nine steps.

The skill does not print a receipt: Claude reports the result in chat and participants tick the quest steps by hand.

The skill can check an optional `media/` folder (cover, icon, logo, screenshots, README.txt), make resized copies in `media/ready/` (`media_adapt.py`, needs Pillow), offer a `README.txt` template and print a checklist for the launcher game page; Build Loader itself uploads only game files.

If a participant has no project or launcher yet, the skill can create them through a browser (built-in browser, Claude in Chrome or ego-browser); the steps and known pitfalls are in `plugins/xsolla-launcher/skills/xsolla-launcher-upload/references/pa_browser_setup.md`. Signing in stays with the participant.

The plugin lives in `plugins/xsolla-launcher/`, the marketplace file in `.claude-plugin/marketplace.json`.

## extras/
- `extras/xsolla-player-prototype/` — прототип вкладок Game Jam и Jam rewards для Xsolla Player (GitHub Pages: `/extras/xsolla-player-prototype/`).
- `extras/cover/` — обложка квеста.

## Adding a skill in the Claude app (Customize → Skills)
The Claude app accepts one skill per zip (one top-level folder with one `SKILL.md`). The quest uses only the first one; the guide is not part of the quest for now:
- `xsolla-launcher-upload.zip` (runs the upload for you, needs Claude Code or another place where Claude can run commands on your computer)
- `xsolla-launcher-upload-guide.zip` (step-by-step guide for the Claude app, Cowork and mobile, where Claude cannot run commands)

- `game-media-requirements.zip` (reference skill: image sizes and formats and game description requirements for Xsolla Launcher, Web Shop, Steam and itch.io; not part of the quest steps)

`xsolla-skills.zip` holds both skills together and is only for unzipping into `~/.claude/skills` for Claude Code.
