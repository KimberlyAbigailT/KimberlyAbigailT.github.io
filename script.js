(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.getElementById('year').textContent = new Date().getFullYear();

  // On small screens the sidebar becomes a header that tucks away, leaving only the film strip pinned
  var side = document.querySelector('.side');
  var film = document.querySelector('.film');
  function setHeadHeight() {
    var h = side.offsetHeight - film.offsetHeight;
    document.documentElement.style.setProperty('--head-h', h + 'px');
  }
  window.addEventListener('resize', setHeadHeight);
  setHeadHeight();

  // Film strip: highlight the frame in view and update the frame counter
  var frames = document.querySelectorAll('.film a');
  var counter = document.getElementById('frame-count');
  var total = ('0' + frames.length).slice(-2);
  function activate(id) {
    frames.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('active', on);
      if (on) {
        if (counter) counter.textContent = 'Frame ' + a.dataset.frame + ' / ' + total;
        if (film.scrollWidth > film.clientWidth) {
          film.scrollTo({ left: a.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
        }
      }
    });
  }

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) activate(e.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    document.querySelectorAll('main .section').forEach(function (s) { spy.observe(s); });

    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(function (el) { rev.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }
  activate('about');

  // Role line cycles, typed out
  var roles = [
    'Cyber Security student · SIM – UOW, class of 2027',
    'Exploring AI governance · AI security · blue & red team',
    'Photographer since age 14'
  ];
  var typed = document.getElementById('typed');
  if (!reduce && typed) {
    var r = 0, i = roles[0].length, deleting = true;
    setTimeout(function tick() {
      if (deleting) {
        i--;
        if (i <= 0) { deleting = false; r = (r + 1) % roles.length; i = 0; }
      } else {
        i++;
        if (i >= roles[r].length) { deleting = true; typed.textContent = roles[r]; return setTimeout(tick, 2600); }
      }
      typed.textContent = roles[r].slice(0, i) || '\u00a0';
      setTimeout(tick, deleting ? 26 : 50);
    }, 2600);
  }

  // Project filters (a card can be in several categories, e.g. "ml live")
  var chips = document.querySelectorAll('.chip');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { c.classList.toggle('active', c === chip); c.setAttribute('aria-pressed', c === chip); });
      document.querySelectorAll('#cards .card').forEach(function (card) {
        var cats = card.dataset.cat.split(' ');
        card.classList.toggle('hide', f !== 'all' && cats.indexOf(f) === -1);
      });
    });
  });

  // Live demos open in a closable window; the app is unloaded again on close
  var modal = document.getElementById('demo-modal');
  var body = document.getElementById('demo-body');
  var title = document.getElementById('demo-title');
  var newtab = document.getElementById('demo-newtab');
  document.querySelectorAll('[data-demo]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = btn.dataset.demo;
      if (!modal.showModal) { window.open(url, '_blank', 'noopener'); return; }
      title.textContent = btn.dataset.title;
      newtab.href = url;
      body.innerHTML = '<div class="loading">Waking up the app… this can take up to a minute on the free tier.</div>' +
        '<iframe src="' + url + '?embed=true" title="' + btn.dataset.title.replace(/"/g, '') + ' demo"></iframe>';
      modal.showModal();
    });
  });
  modal.querySelector('.modal-close').addEventListener('click', function () { modal.close(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });
  modal.addEventListener('close', function () { body.innerHTML = ''; });
})();

// Intro plays once per visit; click or any key skips it
(function () {
  var intro = document.getElementById('intro');
  if (!intro || !document.documentElement.classList.contains('play-intro')) return;
  try { sessionStorage.setItem('kt-intro', '1'); } catch (e) {}
  function done() { document.documentElement.classList.remove('play-intro'); }
  intro.addEventListener('click', done);
  window.addEventListener('keydown', done, { once: true });
  setTimeout(done, 3000);
})();

// Projects: on desktop, hovering a project shows its picture in the list's right column,
// gliding to follow the cursor up and down without covering any text
(function () {
  var fine = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 961px)');
  var list = document.getElementById('cards');
  var cards = document.querySelectorAll('#cards .card');
  if (!list || !cards.length) return;
  var peek = document.createElement('div');
  peek.id = 'peek'; peek.setAttribute('aria-hidden', 'true');
  document.body.appendChild(peek);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var y = 0, ty = 0, raf = 0, current = null;
  function size() {
    var w = Math.max(240, Math.min(330, list.offsetWidth * 0.32));
    peek.style.width = w + 'px';
    return w;
  }
  function place() {
    if (!current) { raf = 0; return; }
    var w = peek.offsetWidth, h = peek.offsetHeight, r = current.getBoundingClientRect(), L = list.getBoundingClientRect();
    var target = Math.min(Math.max(ty - h / 2, r.top + 10), r.bottom - h - 10);
    target = Math.min(Math.max(target, 12), window.innerHeight - h - 12);
    y += (target - y) * (reduce ? 1 : 0.16);
    peek.style.transform = 'translate(' + (L.right - w - 12) + 'px,' + y + 'px)';
    raf = Math.abs(target - y) > 0.5 ? requestAnimationFrame(place) : 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(place); }
  cards.forEach(function (card) {
    card.addEventListener('mouseenter', function (e) {
      if (!fine.matches || card.classList.contains('has-screens')) return;
      var thumb = card.querySelector('.thumb');
      if (!thumb) return;
      var c = thumb.cloneNode(true);
      c.querySelectorAll('img').forEach(function (i) { i.removeAttribute('loading'); });
      peek.innerHTML = ''; peek.appendChild(c);
      size();
      ty = e.clientY;
      if (!peek.classList.contains('on')) y = Math.min(Math.max(ty - peek.offsetHeight / 2, card.getBoundingClientRect().top + 10), window.innerHeight - peek.offsetHeight - 12);
      current = card; peek.classList.add('on'); kick();
    });
    card.addEventListener('mousemove', function (e) { ty = e.clientY; kick(); });
    card.addEventListener('mouseleave', function () { current = null; peek.classList.remove('on'); });
  });
  window.addEventListener('scroll', function () { if (current) kick(); }, { passive: true });
})();

// Screen viewers: a guided Figma prototype and an EcoSnacks screenshot gallery,
// shown in the same closable window as the live demos
(function () {
  var modal = document.getElementById('demo-modal');
  var body = document.getElementById('demo-body');
  var title = document.getElementById('demo-title');
  var newtab = document.getElementById('demo-newtab');
  if (!modal || !modal.showModal) return;
  var FIGMA = 'https://www.figma.com/proto/hDBYAWveJ2Dtpac2oPvsWr/Creative-Arts-Academy-Project';
  var viewers = {
    caa: {
      title: 'Creative Arts Academy · prototype',
      tip: '<b>How to explore:</b> use the screens on the left to move between pages of the design. If the design does not appear, use <b>Open in Figma</b> at the top right.',
      screens: [['caa-home', 'Home', '166:1130'], ['caa-events', 'Events', '166:1050'], ['caa-admissions', 'Apply', '166:1015'], ['caa-community', 'Community', '166:933'], ['caa-courses', 'Courses', '166:854']],
      link: function (id) { return FIGMA + '?node-id=' + id.replace(':', '-') + '&scaling=scale-down-width&content-scaling=fixed&page-id=166%3A362&starting-point-node-id=' + encodeURIComponent(id); },
      show: function (stage, s) {
        var src = 'https://embed.figma.com/proto/hDBYAWveJ2Dtpac2oPvsWr/Creative-Arts-Academy-Project?node-id=' + s[2].replace(':', '-') +
          '&starting-point-node-id=' + encodeURIComponent(s[2]) + '&scaling=scale-down-width&content-scaling=fixed&page-id=166%3A362&embed-host=share&hide-ui=1';
        stage.innerHTML = '<div class="loading">Loading the prototype…</div><iframe src="' + src + '" title="Creative Arts Academy prototype, ' + s[1] + ' screen" allowfullscreen></iframe>';
      }
    },
    eco: {
      title: 'EcoSnacks · screens',
      tip: '<b>Screens from the running app</b> with demo data. Pick a screen on the left to switch between them.',
      screens: [['ecosnacks-home', 'Home'], ['ecosnacks-catalogue', 'Catalogue'], ['ecosnacks-events', 'Events'], ['ecosnacks-admin-users', 'Admin · users']],
      show: function (stage, s) { stage.innerHTML = '<img class="fit" src="img/projects/' + s[0] + '.png" alt="EcoSnacks ' + s[1] + ' screen">'; }
    },
    adv: {
      title: 'Attacking & defending image classifiers · results',
      tip: '<b>From my notebook.</b> Each picture is a CIFAR-10 test image after my attack, labelled with what the model now predicts. Universal perturbation: one shared pattern, 92% of images misclassified as "cat". Adaptive attack: still 94% fooled with a random-crop defence switched on.',
      screens: [['adv-universal', 'Universal perturbation'], ['adv-adaptive', 'Adaptive attack']],
      show: function (stage, s) { stage.innerHTML = '<img src="img/projects/' + s[0] + '.png" alt="' + s[1] + ' results" style="max-width:990px;margin:0 auto;background:#fff">'; }
    }
  };
  function open(key, start) {
    var v = viewers[key];
    title.textContent = v.title;
    body.innerHTML = '<div class="viewer"><nav class="viewer-rail" aria-label="Screens"><p>Screens</p>' +
      v.screens.map(function (s, i) {
        return '<button type="button" class="screen-tile" data-i="' + i + '"><img src="img/projects/' + s[0] + '.png" alt=""><span>' + s[1] + '</span></button>';
      }).join('') + '</nav><div class="viewer-main"><p class="viewer-tip">' + v.tip + '</p><div class="viewer-stage"></div></div></div>';
    var stage = body.querySelector('.viewer-stage');
    var tiles = body.querySelectorAll('.viewer-rail .screen-tile');
    function pick(i) {
      tiles.forEach(function (t, j) { t.setAttribute('aria-current', i === j ? 'true' : 'false'); });
      v.show(stage, v.screens[i]);
      stage.scrollTop = 0;
      if (v.link) { newtab.hidden = false; newtab.href = v.link(v.screens[i][2]); newtab.textContent = 'Open in Figma ↗'; }
    }
    tiles.forEach(function (t) { t.addEventListener('click', function () { pick(+t.dataset.i); }); });
    newtab.hidden = !v.link;
    pick(start || 0);
    modal.showModal();
  }
  document.querySelectorAll('[data-viewer]').forEach(function (btn) {
    btn.addEventListener('click', function () { open(btn.dataset.viewer, +btn.dataset.start); });
  });
  // Live demos reuse this window: restore its "new tab" link when one opens
  document.querySelectorAll('[data-demo]').forEach(function (btn) {
    btn.addEventListener('click', function () { newtab.hidden = false; newtab.textContent = 'Open in new tab ↗'; });
  });
})();


// IDS demo: a JavaScript port of my Python anomaly-based IDS (same generation, baseline and scoring)
(function () {
  var modal = document.getElementById('demo-modal');
  var body = document.getElementById('demo-body');
  var title = document.getElementById('demo-title');
  var newtab = document.getElementById('demo-newtab');
  var btn = document.querySelector('[data-ids]');
  if (!btn || !modal || !modal.showModal) return;
  // Events.txt: name, type (C continuous / D discrete), min, max, weight
  var EVENTS = [
    ['Logins', 'D', 0, Infinity, 2], ['Time online', 'C', 0, 1440, 3], ['Emails sent', 'D', 0, Infinity, 1],
    ['Emails opened', 'D', 0, Infinity, 1], ['Emails deleted', 'D', 0, Infinity, 2]
  ];
  // Stats.txt (normal behaviour) and a suspicious profile to test against
  var NORMAL = { 'Logins': [4, 1.5], 'Time online': [150.5, 25], 'Emails sent': [10, 3], 'Emails opened': [12, 4.5], 'Emails deleted': [7, 2.25] };
  var SUSPICIOUS = { 'Logins': [9, 2], 'Time online': [290, 40], 'Emails sent': [26, 5], 'Emails opened': [12, 4.5], 'Emails deleted': [19, 4] };
  var THRESHOLD = 2 * EVENTS.reduce(function (t, e) { return t + e[4]; }, 0);
  function gauss(m, sd) { var u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return m + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function generate(stats, days) {
    var out = [];
    for (var d = 1; d <= days; d++) {
      var rec = { Day: d };
      EVENTS.forEach(function (e) {
        var m = stats[e[0]][0], sd = stats[e[0]][1], v;
        do { v = sd > 0 ? gauss(m, sd) : m; } while (v < e[2] || v > e[3]);
        rec[e[0]] = e[1] === 'D' ? Math.round(v) : Math.round(v * 100) / 100;
      });
      out.push(rec);
    }
    return out;
  }
  function baselineOf(logs) {
    var b = {};
    EVENTS.forEach(function (e) {
      var xs = logs.map(function (r) { return r[e[0]]; });
      var mean = xs.reduce(function (a, x) { return a + x; }, 0) / xs.length;
      var sd = Math.sqrt(xs.reduce(function (a, x) { return a + (x - mean) * (x - mean); }, 0) / (xs.length - 1));
      b[e[0]] = [Math.round(mean * 100) / 100, Math.round(sd * 100) / 100];
    });
    return b;
  }
  function score(rec, base) {
    return EVENTS.reduce(function (t, e) {
      var dev = Math.abs(rec[e[0]] - base[e[0]][0]);
      if (base[e[0]][1] > 0) dev /= base[e[0]][1];
      return t + dev * e[4];
    }, 0);
  }
  function fmt(n) { return (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0); }
  function open() {
    title.textContent = 'Anomaly-based IDS · live demo';
    newtab.hidden = true;
    body.innerHTML = '<div class="ids">' +
      '<p class="viewer-tip"><b>How it works:</b> step 1 learns what a normal day looks like from 30 simulated days. Step 2 simulates a new week and scores each day: for every event, how many standard deviations it is from normal, times that event\'s weight. A day is <b>flagged</b> when the score reaches ' + THRESHOLD + ' (twice the total weight).</p>' +
      '<div class="ids-grid"><section><h4>1 · Learned baseline <small>(30 normal days)</small></h4><table class="ids-base"></table>' +
      '<button type="button" class="link-btn ids-relearn">Re-learn baseline</button></section>' +
      '<section><h4>2 · Test a week</h4><div class="ids-actions"><button type="button" class="btn solid" data-week="normal">Normal week</button>' +
      '<button type="button" class="btn" data-week="sus">Suspicious week</button></div>' +
      '<p class="ids-note">Suspicious week = a compromised account: more logins, longer sessions, mass email sending and deleting.</p>' +
      '<table class="ids-out"></table></section></div>' +
      '<p class="ids-foot">A JavaScript port of my Python IDS: same Gaussian activity generator, baseline statistics and weighted anomaly counter.</p></div>';
    var base;
    function learn() {
      base = baselineOf(generate(NORMAL, 30));
      body.querySelector('.ids-base').innerHTML = '<tr><th>Event</th><th>Weight</th><th>Mean</th><th>SD</th></tr>' +
        EVENTS.map(function (e) { return '<tr><td>' + e[0] + '</td><td>' + e[4] + '</td><td>' + base[e[0]][0] + '</td><td>' + base[e[0]][1] + '</td></tr>'; }).join('');
      body.querySelector('.ids-out').innerHTML = '<tr><td class="ids-empty">Pick a week to test.</td></tr>';
    }
    function test(kind) {
      var days = generate(kind === 'sus' ? SUSPICIOUS : NORMAL, 7);
      var flagged = 0;
      var rows = days.map(function (r) {
        var sc = score(r, base), bad = sc >= THRESHOLD; if (bad) flagged++;
        var w = Math.min(100, sc / (THRESHOLD * 2) * 100);
        return '<tr class="' + (bad ? 'bad' : 'ok') + '"><td>Day ' + r.Day + '</td><td class="ids-bar"><span style="width:' + w + '%"></span><i style="left:50%"></i></td><td>' + fmt(sc) + '</td><td>' + (bad ? 'FLAGGED' : 'OKAY') + '</td></tr>';
      }).join('');
      body.querySelector('.ids-out').innerHTML = '<tr><th>Day</th><th>Score vs threshold</th><th>Score</th><th>Status</th></tr>' + rows +
        '<tr><td colspan="4" class="ids-sum">' + flagged + ' of 7 days flagged</td></tr>';
    }
    learn();
    body.querySelector('.ids-relearn').addEventListener('click', learn);
    body.querySelectorAll('[data-week]').forEach(function (b) { b.addEventListener('click', function () { test(b.dataset.week); }); });
    modal.showModal();
  }
  btn.addEventListener('click', open);
})();

// Off duty collage: play the clip only while the card is hovered
(function () {
  var wrap = document.querySelector('.od-wrap');
  if (!wrap) return;
  var vids = wrap.querySelectorAll('video');
  wrap.addEventListener('mouseenter', function () { vids.forEach(function (v) { var p = v.play(); if (p) p.catch(function () {}); }); });
  wrap.addEventListener('mouseleave', function () { vids.forEach(function (v) { v.pause(); }); });
})();

// Project videos: play in the demo window with captions; unloaded again on close
(function () {
  var modal = document.getElementById('demo-modal');
  var body = document.getElementById('demo-body');
  var title = document.getElementById('demo-title');
  var newtab = document.getElementById('demo-newtab');
  if (!modal || !modal.showModal) return;
  document.querySelectorAll('[data-video]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      title.textContent = btn.dataset.title;
      newtab.hidden = true;
      body.innerHTML = '<div class="video-stage"><video controls autoplay playsinline preload="auto" poster="' + btn.dataset.poster + '">' +
        '<source src="' + btn.dataset.video + '" type="video/mp4">' +
        (btn.dataset.captions ? '<track kind="captions" src="' + btn.dataset.captions + '" srclang="en" label="English">' : '') +
        '</video></div>';
      modal.showModal();
    });
  });
})();
