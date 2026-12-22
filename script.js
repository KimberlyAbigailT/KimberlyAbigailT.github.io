(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.getElementById('year').textContent = new Date().getFullYear();

  // Nav turns solid after the hero, and highlights the section in view
  var nav = document.getElementById('nav');
  var hero = document.getElementById('top');
  function onScroll() { nav.classList.toggle('solid', window.scrollY > hero.offsetHeight - 90); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var links = {};
  document.querySelectorAll('.nav nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && links[e.target.id]) {
          Object.values(links).forEach(function (l) { l.classList.remove('active'); });
          links[e.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var el = document.getElementById(id); if (el) spy.observe(el); });

    // Fade sections in as they scroll into view
    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rev.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { rev.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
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
      var word = roles[r];
      if (deleting) {
        i--;
        if (i <= 0) { deleting = false; r = (r + 1) % roles.length; }
      } else {
        i++;
        if (i >= roles[r].length) { deleting = true; typed.textContent = roles[r]; return setTimeout(tick, 2600); }
      }
      typed.textContent = roles[r].slice(0, Math.max(i, 0)) || '\u00a0';
      setTimeout(tick, deleting ? 28 : 55);
    }, 2600);
  }

  // Project filters
  var chips = document.querySelectorAll('.chip');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { c.classList.toggle('active', c === chip); c.setAttribute('aria-pressed', c === chip); });
      document.querySelectorAll('#cards .card').forEach(function (card) {
        card.classList.toggle('hide', f !== 'all' && card.dataset.cat !== f);
      });
    });
  });

  // Load the Streamlit demo only on request
  var loadBtn = document.getElementById('load-demo');
  loadBtn.addEventListener('click', function () {
    var demo = document.getElementById('demo');
    demo.innerHTML = '<iframe src="https://mlops-assignment.streamlit.app/?embed=true" title="MLOps prediction demo" loading="lazy"></iframe>';
    demo.classList.add('live');
    loadBtn.remove();
  });

  // Photo lightbox
  var box = document.getElementById('lightbox');
  var boxImg = box.querySelector('img');
  var boxCap = box.querySelector('.lb-cap');
  document.querySelectorAll('.shot').forEach(function (shot) {
    shot.addEventListener('click', function () {
      boxImg.src = shot.dataset.full;
      boxImg.alt = shot.querySelector('img').alt;
      boxCap.textContent = shot.dataset.caption;
      if (box.showModal) box.showModal(); else window.open(shot.dataset.full, '_blank');
    });
  });
  box.querySelector('.lb-close').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); });
})();
