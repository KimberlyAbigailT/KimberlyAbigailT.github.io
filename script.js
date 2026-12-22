(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.getElementById('year').textContent = new Date().getFullYear();

  // Nav gets a background once you scroll, and underlines the section in view
  var nav = document.getElementById('nav');
  function onScroll() { nav.classList.toggle('solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var links = {};
  document.querySelectorAll('.nav nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); });
          if (links[e.target.id]) links[e.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top'].concat(Object.keys(links)).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });

    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { rev.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Hero viewfinder: focus square follows the cursor and "locks" on buttons and the name;
  // the out-of-focus lights drift slightly the other way.
  var vf = document.getElementById('viewfinder');
  var focus = document.getElementById('focus');
  var lights = document.querySelectorAll('.hero .bokeh span');
  if (vf && !reduce && window.matchMedia('(hover: hover)').matches) {
    vf.addEventListener('mousemove', function (e) {
      var r = vf.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      focus.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      focus.classList.toggle('locked', !!e.target.closest('.btn, .name'));
      var dx = (x / r.width - 0.5), dy = (y / r.height - 0.5);
      lights.forEach(function (s, i) {
        var depth = (i % 3 + 1) * 10;
        s.style.setProperty('--px', (-dx * depth) + 'px');
        s.style.setProperty('--py', (-dy * depth) + 'px');
      });
    });
  }

  // Hero line cycles through roles, typed out
  var roles = [
    'AI Fluency & Digital Enablement Intern at Pfizer',
    'Computer Science (Cyber Security) student at UOW',
    'Former AI Ethics & Governance Associate Specialist at MSD',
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
      setTimeout(tick, deleting ? 28 : 55);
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
