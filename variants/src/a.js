(function () {
  var C = { R: 'var(--R)', A: 'var(--A)', B: 'var(--B)', C: 'var(--C)', S: 'var(--S)' };
  function step(s, i) {
    var done = XQ.isDone(s.id), h = '<div class="st' + (done ? ' d' : '') + '" id="st-' + s.id + '" style="--c:' + C[s.stage] + '">';
    h += '<button class="dot" data-a="tick" data-v="' + s.id + '" aria-pressed="' + done + '" aria-label="Mark step ' + (i + 1) + ' done"></button>';
    h += '<h3>' + (i + 1) + '. ' + XQ.esc(s.title) + '<span class="xp">+' + s.xp + ' XP</span></h3><p>' + XQ.esc(s.text) + '</p>';
    if (s.dl) h += '<div class="note" id="dlnote">Download the file first, then tick this step.</div>';
    if (s.link) h += '<a class="btn c" href="' + s.link.href + '" target="_blank" rel="noopener"' + (s.link.dl ? ' data-a="dl" download' : '') + '>' + (s.link.dl ? '⬇ ' : '↗ ') + XQ.esc(s.link.label) + '</a>';
    if (s.dl && XQ.state.dl) h += '<span class="btn alt">✓ Downloaded</span>';
    if (s.prompt) h += '<pre>' + XQ.esc(s.prompt) + '</pre><button class="btn alt" data-a="copy" data-v="' + s.id + '">' + (XQ.state.copied === s.id ? '✓ Copied' : 'Copy prompt') + '</button>';
    if (s.submit) {
      h += '<a class="btn c" href="' + XQ.links.drive + '" target="_blank" rel="noopener">↗ Drive folder</a><a class="btn c" href="' + XQ.links.airtable + '" target="_blank" rel="noopener">↗ Airtable form</a>';
      XQ.submit.parts.forEach(function (p, k) { h += '<details class="sub"' + (k === 0 ? '' : '') + '><summary>' + XQ.esc(p[0]) + '</summary><div>' + XQ.esc(p[1]) + (k === 0 ? '<pre style="margin-top:8px">' + XQ.esc(XQ.submit.zip) + '</pre>' : '') + '</div></details>'; });
    }
    return h + '</div>';
  }
  function line(st, n, steps) {
    var mine = steps.filter(function (s) { return s.stage === st.k; });
    var full = st.k === 'S';
    var h = '<section class="line' + (full ? ' full' : '') + '" style="--c:' + C[st.k] + '"><div class="lh"><span class="no">' + n + '</span><span>' + XQ.esc(st.name) + '</span><span class="sp"></span><span>' + (st.k === 'S' ? (XQ.isDone('s1') ? '1/1' : '0/1') : XQ.stageCount(st.k) + '/' + mine.length) + '</span></div><div class="sts">';
    mine.forEach(function (s) { h += step(s, steps.indexOf(s)); });
    return h + '</div></section>';
  }
  XQ.mount(function () {
    var steps = XQ.steps(), r = XQ.rank(), n = XQ.count(), t = XQ.total(), nx = XQ.next(), os = XQ.state.os;
    var stages = XQ.stages.concat([{ k: 'S', name: 'Hand-off to the organizers' }]);
    var h = '<div class="top"><b>Xsolla Player Metro</b><span class="sp"></span><div class="seg"><button class="' + (os === 'mac' ? 'on' : '') + '" data-a="os" data-v="mac">macOS</button><button class="' + (os === 'win' ? 'on' : '') + '" data-a="os" data-v="win">Windows</button></div><span class="pill">' + n + ' / ' + t + ' stops</span></div><div class="wrap">';
    h += '<div class="hero"><div><h1 class="h1">Get your jam build <span>into the Xsolla Player</span></h1><p class="lead">Nine stops take your game from a ZIP archive to a Published build and a backup package for the organizers. Claude Code drives: you register, add one skill, stay signed in and approve what Claude does.</p></div>';
    h += '<aside class="ticket"><small>Route card · Game Jam x Xsolla Player</small><div class="big">' + n + '<span style="font-size:24px"> / ' + t + '</span></div><div class="bar"><i style="width:' + Math.round(n / t * 100) + '%"></i></div><div class="row"><span>' + r.name + '</span><span>' + XQ.xp() + ' / ' + XQ.xpMax() + ' XP</span></div><div class="stg">' + XQ.stages.map(function (x) { return '<div class="' + (XQ.stageDone(x.k) ? 'd' : '') + '" style="--c:' + C[x.k] + '"><i></i>' + XQ.esc(x.name) + '<span>' + XQ.stageCount(x.k) + '/2</span></div>'; }).join('') + '</div><div style="font-size:13px">' + (nx ? 'Next stop: <b>' + XQ.esc(nx.title) + '</b> · <a href="#st-' + nx.id + '">go</a>' : '<b>End of the line. Everyone out!</b>') + '</div></aside></div>';
    h += '<nav class="map" aria-label="Route map"><ol>';
    steps.forEach(function (s, i) { var d = XQ.isDone(s.id); h += '<li class="' + (d ? 'd ' : '') + (nx && nx.id === s.id ? 'n' : '') + '" style="--c:' + C[s.stage] + '"><a href="#st-' + s.id + '"><i></i>' + (i + 1) + '. ' + XQ.esc(s.title.split(' ').slice(0, 3).join(' ')) + '</a></li>'; });
    h += '</ol></nav><div class="lines">';
    var cols = [['R', 'C'], ['A', 'B']];
    cols.forEach(function (c) { h += '<div class="lcol">'; c.forEach(function (k) { var i = stages.map(function (x) { return x.k; }).indexOf(k); h += line(stages[i], i + 1, steps); }); h += '</div>'; });
    h += '</div><div style="margin-top:16px">' + line(stages[4], 5, steps) + '</div><div class="cols"><section class="panel"><h2>Badges</h2><div class="badges">';
    XQ.badges().forEach(function (b) { h += '<div class="bd' + (b.got ? ' g' : '') + '"><b>' + XQ.esc(b.name) + '</b>' + XQ.esc(b.sub) + '</div>'; });
    h += '</div></section><section class="panel"><h2>How it works</h2><div class="how">';
    XQ.how.forEach(function (x, i) { h += '<div style="--c:' + C[['R', 'A', 'B', 'C'][i]] + '"><b>' + (i + 1) + '. ' + x[0] + '</b>' + XQ.esc(x[1]) + '</div>'; });
    h += '</div></section></div><section class="sign">';
    XQ.notes.forEach(function (x) { h += '<div><h4>⚠ ' + XQ.esc(x[0]) + '</h4><p>' + XQ.esc(x[1]) + '</p></div>'; });
    h += '</section><div class="foot"><span>Game Jam x Xsolla Player · Build Loader 1.23.0 · progress is saved in this browser</span><span><a class="btn alt" href="' + XQ.links.discord + '" target="_blank" rel="noopener">Discord</a><button class="btn alt" data-a="reset">Reset</button></span></div></div>';
    return h;
  });
})();
