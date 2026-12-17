(function () {
  var SEC = { R: 'A', A: 'B', B: 'C', C: 'D', S: 'E' };
  function art(s, i) {
    var d = XQ.isDone(s.id), h = '<article class="art' + (d ? ' d' : '') + '" id="st-' + s.id + '"><span class="stamp">DONE</span><h3><span class="no">' + (i + 1) + '</span>' + XQ.esc(s.title) + '</h3><p>' + XQ.esc(s.text) + '</p>';
    if (s.dl) h += '<div class="note" id="dlnote">Download the file first, then stamp this step.</div>';
    if (s.link) h += '<a class="lnk" href="' + s.link.href + '" target="_blank" rel="noopener"' + (s.link.dl ? ' data-a="dl" download' : '') + '>' + (s.link.dl ? '⬇ ' : '↗ ') + XQ.esc(s.link.label) + '</a>' + (s.dl && XQ.state.dl ? '<span class="lnk" style="border-style:dashed">✓ downloaded</span>' : '');
    if (s.prompt) h += '<pre>' + XQ.esc(s.prompt) + '</pre><button class="tick" data-a="copy" data-v="' + s.id + '">' + (XQ.state.copied === s.id ? '✓ copied' : 'copy prompt') + '</button>';
    if (s.submit) {
      h += '<a class="lnk" href="' + XQ.links.drive + '" target="_blank" rel="noopener">↗ Drive folder</a><a class="lnk" href="' + XQ.links.airtable + '" target="_blank" rel="noopener">↗ Airtable form</a>';
      XQ.submit.parts.forEach(function (p, k) { h += '<details><summary>' + XQ.esc(p[0]) + '</summary><div>' + XQ.esc(p[1]) + (k === 0 ? '<pre style="margin-top:6px">' + XQ.esc(XQ.submit.zip) + '</pre>' : '') + '</div></details>'; });
    }
    h += '<button class="tick' + (d ? ' on' : '') + '" data-a="tick" data-v="' + s.id + '" aria-pressed="' + d + '">' + (d ? '✓ stamped · +' + s.xp + ' XP' : 'stamp as done · +' + s.xp + ' XP') + '</button></article>';
    return h;
  }
  XQ.mount(function () {
    var steps = XQ.steps(), n = XQ.count(), t = XQ.total(), r = XQ.rank(), os = XQ.state.os, nx = XQ.next();
    var h = '<div class="sheet"><div class="bar"><span>Vol. I · No. ' + (n + 1) + ' · Game Jam edition</span><span class="os">Edition: <button class="' + (os === 'mac' ? 'on' : '') + '" data-a="os" data-v="mac">macOS</button> <button class="' + (os === 'win' ? 'on' : '') + '" data-a="os" data-v="win">Windows</button></span><span>Price: one skill</span></div>';
    h += '<h1 class="mast" style="font-size:inherit"><span class="mast" style="display:block">The Player Gazette<small>“All the news that fits your build” · est. by Xsolla for Game Jam teams</small></span></h1>';
    h += '<section class="head"><div><h1>Jam build <em>reaches</em> Xsolla Player</h1><p><b>Nine steps</b> take your game from a ZIP archive to a Published build and a backup package for the organizers. Claude Code does the legwork: you register, add one skill, stay signed in and approve what Claude does.</p></div><div class="score"><span>PROGRESS REPORT</span><b>' + n + '/' + t + '</b><div class="meter"><i style="width:' + Math.round(n / t * 100) + '%"></i></div><span>Rank: <b style="display:inline;font-size:16px">' + r.name + '</b> · ' + XQ.xp() + '/' + XQ.xpMax() + ' XP</span><span>' + (nx ? 'Next edition: ' + XQ.esc(nx.title) : 'Extra! Extra! Quest complete.') + '</span></div></section><div class="cols">';
    var order = ['R', 'A', 'B', 'C', 'S'], names = { R: 'Free to Play account', A: 'Skill ready', B: 'Published build', C: 'Game page', S: 'Hand-off to organizers' };
    order.forEach(function (k) {
      var mine = steps.filter(function (s) { return s.stage === k; });
      h += '<div class="kick"><span>Section ' + SEC[k] + ' · ' + names[k] + '</span><span>' + (k === 'S' ? (XQ.isDone('s1') ? 1 : 0) + '/1' : XQ.stageCount(k) + '/' + mine.length) + '</span></div>';
      mine.forEach(function (s) { h += art(s, steps.indexOf(s)); });
    });
    h += '<div class="box"><h4>Wanted: achievements</h4>';
    XQ.badges().forEach(function (b) { h += '<div class="ad' + (b.got ? ' got' : '') + '"><b>' + XQ.esc(b.name) + '</b><span>' + (b.got ? 'FOUND' : XQ.esc(b.sub)) + '</span></div>'; });
    h += '</div><div class="box"><h4>How it works</h4>';
    XQ.how.forEach(function (x, i) { h += '<p><b>' + (i + 1) + '. ' + x[0] + '.</b> ' + XQ.esc(x[1]) + '</p>'; });
    h += '</div><div class="box"><h4>Letters to the editor</h4>';
    XQ.notes.forEach(function (x) { h += '<p><b>' + XQ.esc(x[0]) + '.</b> ' + XQ.esc(x[1]) + '</p>'; });
    h += '</div></div><div class="foot"><span>Game Jam x Xsolla Player · Build Loader 1.23.0 · progress is saved in this browser</span><span><a href="' + XQ.links.discord + '" target="_blank" rel="noopener">Discord</a> · <button data-a="reset">Reset</button></span></div></div>';
    return h;
  });
})();
