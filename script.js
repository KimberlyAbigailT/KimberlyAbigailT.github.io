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
    'Exploring AI governance · AI security · blue team',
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
      tip: '<b>How to explore:</b> click buttons and menu links in the design, just like a website. Not sure what is clickable? Click any empty spot and the clickable areas flash blue. Switch screens on the left any time. If the design does not appear, use <b>Open in Figma</b> at the top right.',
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
      tip: '<b>Screens from the running app</b> with demo data. Pick a screen on the left; scroll to see the whole page.',
      screens: [['ecosnacks-home', 'Home'], ['ecosnacks-catalogue', 'Catalogue'], ['ecosnacks-events', 'Events'], ['ecosnacks-admin-users', 'Admin · users']],
      show: function (stage, s) { stage.innerHTML = '<img src="img/projects/' + s[0] + '.png" alt="EcoSnacks ' + s[1] + ' screen">'; }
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
