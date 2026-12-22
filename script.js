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
