(function () {
  var C = { R: 'var(--R)', A: 'var(--A)', B: 'var(--B)', C: 'var(--C)', S: 'var(--S)' };
  var SN = { R: 'ACCOUNT', A: 'SKILL', B: 'BUILD', C: 'PAGE', S: 'BOSS' };
  var NPC = '<svg class="npc" viewBox="0 0 12 12" shape-rendering="crispEdges"><rect width="12" height="12" fill="#4cc9f0"/><rect x="2" y="2" width="8" height="7" fill="#1a1033"/><rect x="3" y="4" width="2" height="2" fill="#6bff8a"/><rect x="7" y="4" width="2" height="2" fill="#6bff8a"/><rect x="4" y="7" width="4" height="1" fill="#ffd23f"/><rect x="5" y="0" width="2" height="2" fill="#fff"/><rect x="2" y="9" width="8" height="3" fill="#ff8fff"/></svg>';
  var CHEST = '<svg viewBox="0 0 14 11" shape-rendering="crispEdges"><rect x="1" y="2" width="12" height="3" fill="#b8742a"/><rect x="1" y="5" width="12" height="5" fill="#8a4f16"/><rect x="0" y="4" width="14" height="1" fill="#ffd23f"/><rect x="6" y="4" width="2" height="3" fill="#ffd23f"/><rect x="2" y="1" width="10" height="1" fill="#d99a4e"/></svg>';
  function card(s, i) {
    var d = XQ.isDone(s.id), h = '<article class="q' + (d ? ' d' : '') + (s.submit ? ' boss' : '') + '" id="st-' + s.id + '" style="--c:' + C[s.stage] + '"><div class="lab px"><span>' + (s.submit ? 'FINAL BOSS' : 'QUEST ' + (i + 1) + ' · ' + SN[s.stage]) + '</span><span>+' + s.xp + ' XP</span></div><h3 class="px">' + XQ.esc(s.title) + '</h3>';
    var acts = '';
    if (s.dl) acts += '<div class="note" id="dlnote" style="width:100%">Grab the file first, then tick the quest.</div>';
    if (s.link) acts += '<a class="pb" href="' + s.link.href + '" target="_blank" rel="noopener"' + (s.link.dl ? ' data-a="dl" download' : '') + '>' + (s.link.dl ? '⬇ ' : '↗ ') + XQ.esc(s.link.label) + '</a>' + (s.dl && XQ.state.dl ? '<span class="pb o">✓ got it</span>' : '');
    if (s.prompt) acts += '<button class="pb o" data-a="copy" data-v="' + s.id + '">' + (XQ.state.copied === s.id ? '✓ COPIED' : 'COPY PROMPT') + '</button>';
    var tick = '<button class="pb chk" data-a="tick" data-v="' + s.id + '" aria-pressed="' + d + '">' + (d ? '[x] DONE' : '[ ] MARK DONE') + '</button>';
    if (s.submit) {
      h += '<div class="cols"><div><p>' + XQ.esc(s.text) + '</p><div class="acts"><a class="pb" href="' + XQ.links.drive + '" target="_blank" rel="noopener">↗ DRIVE FOLDER</a><a class="pb" href="' + XQ.links.airtable + '" target="_blank" rel="noopener">↗ AIRTABLE FORM</a>' + tick + '</div></div><div>';
      XQ.submit.parts.forEach(function (p, k) { h += '<details><summary>' + XQ.esc(p[0]) + '</summary><div>' + XQ.esc(p[1]) + (k === 0 ? '<pre style="margin-top:6px">' + XQ.esc(XQ.submit.zip) + '</pre>' : '') + '</div></details>'; });
      return h + '</div></div></article>';
    }
    h += '<p>' + XQ.esc(s.text) + '</p>' + (s.prompt ? '<pre>' + XQ.esc(s.prompt) + '</pre>' : '') + '<div class="acts">' + acts + tick + '</div></article>';
    return h;
  }
  XQ.mount(function () {
    var steps = XQ.steps(), n = XQ.count(), t = XQ.total(), r = XQ.rank(), os = XQ.state.os, nx = XQ.next(), lv = XQ.ranks.map(function (x) { return x[1]; }).indexOf(r.name) + 1;
    var xp = XQ.xp(), mx = XQ.xpMax();
    var h = '<div class="hud"><span class="px">PLAYER 1</span><span>LV.' + lv + ' ' + XQ.esc(r.name).toUpperCase() + '</span><span class="bar x" title="XP"><i style="width:' + Math.round(xp / mx * 100) + '%"></i></span><span>' + xp + '/' + mx + ' XP</span><span class="sp"></span><span class="bar" title="Quests"><i style="width:' + Math.round(n / t * 100) + '%"></i></span><span>' + n + '/' + t + ' QUESTS</span><span class="tg"><button class="' + (os === 'mac' ? 'on' : '') + '" data-a="os" data-v="mac">MAC</button><button class="' + (os === 'win' ? 'on' : '') + '" data-a="os" data-v="win">WIN</button></span></div><div class="wrap">';
    h += '<div class="top"><div class="box dlg">' + NPC + '<div><span class="px nm">CLAUDE · QUEST GIVER</span><h1 class="px title">Game Jam <span>x Xsolla Player</span></h1><p>Greetings, jam dev! Nine quests lead your game from a ZIP archive to a Published build and a backup package for the organizers. I do the heavy lifting: you register, add one skill, stay signed in and say yes to what I do.</p></div></div>';
    h += '<div class="box next"><span class="px">NEXT QUEST</span>' + (nx ? '<span><b>' + XQ.esc(nx.title) + '</b></span><a class="pb" style="align-self:flex-start" href="#st-' + nx.id + '">GO ►</a>' : '<span><b>ALL CLEAR!</b> You beat the game.</span>') + XQ.stages.map(function (x) { return '<div class="st' + (XQ.stageDone(x.k) ? ' d' : '') + '" style="--c:' + C[x.k] + '"><span>' + (XQ.stageDone(x.k) ? '[x] ' : '[ ] ') + XQ.esc(x.name) + '</span><b>' + XQ.stageCount(x.k) + '/2</b></div>'; }).join('') + '<span class="px" style="color:var(--dim)">PLATFORM: ' + (os === 'mac' ? 'macOS' : 'Windows') + '</span></div></div>';
    h += '<div class="grid">';
    steps.forEach(function (s, i) { h += card(s, i); });
    h += '</div><h2 class="px">Inventory</h2><div class="box inv">';
    XQ.badges().forEach(function (b) { h += '<div class="slot' + (b.got ? ' g' : '') + '">' + CHEST + '<b>' + XQ.esc(b.name) + '</b>' + XQ.esc(b.sub) + '</div>'; });
    h += '</div><h2 class="px">How the quest works</h2><div class="lore">';
    XQ.how.forEach(function (x, i) { h += '<div class="box scroll"><h4 class="px">' + (i + 1) + '. ' + XQ.esc(x[0]) + '</h4>' + XQ.esc(x[1]) + '</div>'; });
    h += '</div><div class="lore lore3">';
    XQ.notes.forEach(function (x) { h += '<div class="box scroll"><h4 class="px">⚠ ' + XQ.esc(x[0]) + '</h4>' + XQ.esc(x[1]) + '</div>'; });
    h += '</div><div class="foot"><span>Game Jam x Xsolla Player · Build Loader 1.23.0 · saved in this browser</span><span><a href="' + XQ.links.discord + '" target="_blank" rel="noopener">DISCORD</a> · <button data-a="reset">RESET</button></span></div></div>';
    return h;
  });
})();
