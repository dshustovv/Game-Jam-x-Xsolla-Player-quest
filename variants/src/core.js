/* Shared quest logic: data, state, persistence. Skins only render. */
(function () {
  var REPO = 'https://raw.githubusercontent.com/dshustovv/Game-Jam-x-Xsolla-Player-quest/main/';
  var LINKS = {
    login: 'https://xsolla.com/for/free-to-play-pc/account/login',
    zip: REPO + 'xsolla-launcher-upload.zip',
    drive: 'https://drive.google.com/drive/folders/1fg2eKL1p2SlPey1_H4k4zu1-GTJRgy1A',
    airtable: 'https://airtable.com/appq254qpBez2jhLs/pageesonRh96TBGCC/form',
    discord: 'https://discord.gg/9SjBagtZC',
    media: REPO + 'game-media-requirements.zip'
  };
  var KEY = 'xq-v3';
  var STAGES = [
    { k: 'R', name: 'Free to Play account', ach: 'First Steps', ids: ['r1', 'r2'] },
    { k: 'A', name: 'Skill Ready', ach: 'Skill Smith', ids: ['p1', 'p2'] },
    { k: 'B', name: 'Published Build', ach: 'Build Publisher', ids: ['u1', 'u2'] },
    { k: 'C', name: 'Game Page', ach: 'Live Build', ids: ['v1', 'v2'] }
  ];
  var XP = { r1: 100, r2: 50, p1: 50, p2: 100, u1: 100, u2: 250, v1: 100, v2: 100, s1: 100 };
  var RANKS = [[0, 'Jam Rookie'], [150, 'Scout'], [350, 'Build Crafter'], [600, 'Release Master'], [900, 'Launcher Legend']];
  function guessOs() {
    try { return /win/i.test((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '') ? 'win' : 'mac'; } catch (e) { return 'mac'; }
  }
  var state = { os: guessOs(), done: { mac: {}, win: {} }, dl: false, open: {}, copied: '', recent: '' };
  try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved) { state.os = saved.os || state.os; state.done = saved.done || state.done; state.dl = !!saved.dl; } } catch (e) {}
  var listeners = [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ os: state.os, done: state.done, dl: state.dl })); } catch (e) {} }
  function emit() { listeners.forEach(function (f) { f(); }); }

  function steps() {
    var M = state.os === 'mac';
    return [
      { id: 'r1', stage: 'R', title: 'Sign up in Free to Play account', xp: XP.r1,
        text: 'Open xsolla.com/for/free-to-play-pc/account/login and sign up. Enter your first and last name, your role, the company name (your full name if you sign up as an individual) and your country or region. The password needs at least 8 characters with a digit, a capital and a lowercase letter. Later sign-ins may ask for a confirmation code from your email.',
        link: { href: LINKS.login, label: 'Open sign-up and sign-in' } },
      { id: 'r2', stage: 'R', title: 'Stay signed in in your browser', xp: XP.r2,
        text: 'Claude sets up your project and launcher and reads the game’s key in a browser where you are signed in: the built-in browser of the Claude desktop app, Claude in Chrome, or ego-browser on macOS. You sign in and type any confirmation code yourself, Claude never enters your password or code. Claude clicks agreement buttons (Terms of Use and similar) only after you say yes to that exact button. Already have a project and a launcher? Claude uses them.' },
      { id: 'p1', stage: 'A', title: 'Download the skill', xp: XP.p1, dl: true,
        text: 'Save xsolla-launcher-upload.zip to your computer. Do not unzip it: Claude Code reads the zip as it is.',
        link: { href: LINKS.zip, label: 'Download xsolla-launcher-upload.zip', dl: true } },
      { id: 'p2', stage: 'A', title: 'Drag the file into Claude Code', xp: XP.p2,
        text: 'Open Claude Code on the ' + (M ? 'Mac (macOS 12.4 or newer)' : 'Windows 10 (64-bit) PC') + ' that matches your game, drag the downloaded zip into the input line and press Enter. Claude installs the skill and finds or fetches Build Loader itself, so you do not download anything else.' },
      { id: 'u1', stage: 'B', title: 'Tell Claude about your game', xp: XP.u1,
        text: 'Give Claude your game (' + (M ? 'the .app or an archive with it' : 'the game folder or its archive') + '), its name and, if you have it, your media folder (cover, icon, logo, screenshots). Agree to the browser steps: Claude creates the project and the launcher if you have none (a launcher starts with Windows and the OS list can only grow, so expect Windows + macOS, you still upload only your own build), reads the game’s API key (it shows only a masked form) and checks the build before the upload.',
        prompt: 'Upload my game to Xsolla Player with the xsolla-launcher-upload skill.\nGame: <name>\nBuild: <path to ' + (M ? 'the .app or archive' : 'the folder or archive') + '>\nMedia folder: <path, optional>\nI agree to the browser steps.' },
      { id: 'u2', stage: 'B', title: 'Claude uploads and publishes', xp: XP.u2,
        text: 'Claude uploads the build and sets it to Published, so players of your launcher can get it. The build must be for ' + (M ? 'macOS' : 'Windows') + '. Wait for its summary with the start file, size and Published status, then tick the box.' },
      { id: 'v1', stage: 'C', title: 'Approve the start file and Published status', xp: XP.v1,
        text: 'Claude fills the Executable files tab from your build (' + (M ? 'the name of your .app' : 'for example game.exe') + ', it checks the file extension matches the system: ' + (M ? '.app, never a .dmg, .zip or the binary inside' : '.exe, never a .zip, .msi or an installer') + ') and checks that the build row shows Branch = master (Published). If it still says draft, Claude offers Set as published. Read what it enters and say yes. The launcher itself stays untouched.' },
      { id: 'v2', stage: 'C', title: 'Approve the game page', xp: XP.v2,
        text: 'Claude adapts your pictures to the recommended sizes, drafts About the game, genre and system requirements from your game, and fills the game page: name, description, icon and cover. Edit the texts, say yes, then open the Draft launcher and compare. This is the last step in Xsolla: the build is Published and the page is filled in.' },
      { id: 's1', stage: 'S', title: 'Submit your game to the organizers', xp: XP.s1, submit: true,
        text: 'Keep your release in Xsolla Player and send the organizers a backup of the same version: a ZIP in the shared Google Drive folder and the Airtable form with a link to that ZIP. Mark this step done only after Airtable confirms: Thank you for submitting the form!' }
    ];
  }
  var SUBMIT = {
    zip: 'Jam_Team_Game_Version_Platform.zip\n├── build/         complete playable build\n├── media/\n│   ├── cover.png      main cover artwork\n│   ├── icon.png       game icon, if available\n│   ├── logo.png       logo on transparent background\n│   ├── covers/        extra covers, if any\n│   └── screenshots/   gameplay screenshots\n└── README.txt         description and launch instructions',
    parts: [
      ['1. Prepare one ZIP per version and platform', 'Name it Jam_Team_Game_Version_Platform.zip, for example Jam2026_Nova_Starfall_1.0_Windows.zip. Submit Windows and macOS separately. Include the complete game folder (for macOS keep the .app bundle intact), the cover and screenshots as PNG or JPG, and an English README.txt: title, team, jam, version, platform, engine, short description, genre, controls, start file path relative to the ZIP root (for example build/MyGame.app), dependencies and known issues. Extract the ZIP into a new folder and launch the game once to check it.'],
      ['2. Upload your ZIP to Google Drive', 'Open the shared folder, choose New → File upload, wait until the upload completes, then Share → Copy link. Copy the link to the ZIP file, not the folder. Use a unique filename and never replace another team’s files. Everyone with the folder link can see and edit its contents, so upload only material you agree to share.'],
      ['3. Complete the Airtable form', 'Enter team name, contact email, game title, jam and edition, version, platform, engine and start file path. Add your non-secret Xsolla account and project ID if available, choose your Xsolla upload status, paste the ZIP link and confirm the permission. You can submit the backup even if the Xsolla upload failed. Never put API keys, passwords or login tokens in the ZIP, screenshots or form.'],
      ['4. Confirm the handoff', 'Click Submit in Airtable and wait for “Thank you for submitting the form!”. Then return here and mark this step done. Uploading to Drive alone does not submit your application.']
    ]
  };
  var NOTES = [
    ['The computer sets the platform', 'A Windows game uploaded from a Mac shows up as a macOS build. Upload each build from a computer with the same OS.'],
    ['The key is a secret', 'Claude reads it from your account only after you agree and shows just a masked form. Never paste it in a chat or a screenshot. If it leaks, regenerate it in Free to Play account.'],
    ['Next versions are patches', 'Upload a new archive with the same game name and only the changes go out. List files your game rewrites, like saves, in the ignore list.']
  ];
  var HOW = [
    ['Register', 'Sign up in Free to Play account and stay signed in in your browser. Claude creates the project and the launcher for you.'],
    ['Prepare', 'Use a Mac (macOS 12.4+) or Windows 10 (64-bit) PC and add one skill to Claude Code. Claude finds or fetches Build Loader itself. Keep the game path in Latin letters.'],
    ['Upload', 'Give Claude your game and its name. With your consent it reads the game’s key, checks the build, uploads it and sets it to Published.'],
    ['Finish the page', 'Claude sets the start file, adapts your pictures and drafts the page texts. You approve each step. The finish: a Published build with its game page filled in.']
  ];

  var XQ = window.XQ = {
    links: LINKS, stages: STAGES, ranks: RANKS, submit: SUBMIT, notes: NOTES, how: HOW, state: state,
    steps: steps,
    isDone: function (id) { return !!state.done[state.os][id]; },
    count: function () { return steps().filter(function (s) { return state.done[state.os][s.id]; }).length; },
    total: function () { return steps().length; },
    xp: function () { return steps().reduce(function (a, s) { return a + (state.done[state.os][s.id] ? s.xp : 0); }, 0); },
    xpMax: function () { return steps().reduce(function (a, s) { return a + s.xp; }, 0); },
    rank: function () { var x = XQ.xp(), r = RANKS[0], next = null; RANKS.forEach(function (q) { if (x >= q[0]) r = q; }); RANKS.forEach(function (q) { if (!next && q[0] > x) next = q; }); return { name: r[1], from: r[0], next: next }; },
    stageDone: function (k) { var st = STAGES.filter(function (s) { return s.k === k; })[0]; return st.ids.every(function (id) { return state.done[state.os][id]; }); },
    stageCount: function (k) { var st = STAGES.filter(function (s) { return s.k === k; })[0]; return st.ids.filter(function (id) { return state.done[state.os][id]; }).length; },
    badges: function () {
      var b = STAGES.map(function (s) { return { name: s.ach, sub: s.name, got: XQ.stageDone(s.k), key: s.k }; });
      b.push({ name: 'Release Master', sub: '600 XP', got: XQ.xp() >= 600, key: 'X' });
      b.push({ name: 'Completionist', sub: 'all nine steps', got: XQ.count() === XQ.total(), key: 'Z' });
      return b;
    },
    next: function () { var s = steps().filter(function (x) { return !state.done[state.os][x.id]; })[0]; return s || null; },
    toggle: function (id) {
      var s = steps().filter(function (x) { return x.id === id; })[0];
      if (s && s.dl && !state.dl && !state.done[state.os][id]) { return false; }
      state.done[state.os][id] = !state.done[state.os][id];
      state.recent = state.done[state.os][id] ? id : '';
      save(); emit(); return true;
    },
    markDownloaded: function () { state.dl = true; save(); emit(); },
    setOs: function (o) { state.os = o; save(); emit(); },
    reset: function () { if (confirm('Reset your progress for both systems?')) { state.done = { mac: {}, win: {} }; state.dl = false; save(); emit(); } },
    toggleOpen: function (k) { state.open[k] = !state.open[k]; emit(); },
    copy: function (k, text) {
      function ok() { state.copied = k; emit(); setTimeout(function () { state.copied = ''; emit(); }, 1400); }
      try { navigator.clipboard.writeText(text).then(ok, ok); } catch (e) { ok(); }
    },
    esc: function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); },
    mount: function (render) {
      var app = document.getElementById('app');
      var busy = false;
      function paint() { if (busy) return; busy = true; requestAnimationFrame(function () { busy = false; var y = window.scrollY; app.innerHTML = render(); window.scrollTo(0, y); }); }
      listeners.push(paint);
      document.addEventListener('click', function (e) {
        var t = e.target.closest('[data-a]'); if (!t) return;
        var a = t.getAttribute('data-a'), v = t.getAttribute('data-v');
        if (a === 'tick') { if (!XQ.toggle(v)) { var n = document.getElementById('dlnote'); if (n) n.style.display = 'block'; } }
        else if (a === 'os') XQ.setOs(v);
        else if (a === 'open') XQ.toggleOpen(v);
        else if (a === 'dl') { XQ.markDownloaded(); }
        else if (a === 'copy') { var p = steps().filter(function (s) { return s.id === v; })[0]; XQ.copy(v, p.prompt); }
        else if (a === 'copyzip') XQ.copy('zip', SUBMIT.zip);
        else if (a === 'reset') XQ.reset();
      });
      paint();
    }
  };
})();
