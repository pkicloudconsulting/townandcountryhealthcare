(function () {
  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('mainnav');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && !e.target.closest('a').nextElementSibling) {
        nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // Hero slider: crossfade every 6s, pause button
  var slides = document.querySelectorAll('.slide');
  var pauseBtn = document.querySelector('.pause');
  var cur = 0, timer = null;
  function next() { slides[cur].classList.remove('on'); cur = (cur + 1) % slides.length; slides[cur].classList.add('on'); }
  function play() { timer = setInterval(next, 6000); }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (slides.length > 1 && !reduce) play();
  if (pauseBtn) pauseBtn.addEventListener('click', function () {
    if (timer) { clearInterval(timer); timer = null; pauseBtn.setAttribute('aria-label', 'Play slideshow'); pauseBtn.innerHTML = '<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><path d="M2 1l7 4-7 4z"/></svg>'; }
    else { play(); pauseBtn.setAttribute('aria-label', 'Pause slideshow'); pauseBtn.innerHTML = '<svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor"><rect x="1.5" y="1" width="2.4" height="8"/><rect x="6.1" y="1" width="2.4" height="8"/></svg>'; }
  });

  // Request modal
  var modal = document.getElementById('request');
  var reason = document.getElementById('f-reason');
  function openModal(r) {
    if (r && reason) reason.value = r;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(function () { document.getElementById('f-name').focus(); }, 50);
  }
  window.tcOpenRequest = openModal;
  function closeModal() { modal.classList.remove('open'); document.body.style.overflow = ''; }
  document.querySelectorAll('[data-open]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); openModal(el.getAttribute('data-reason')); });
  });
  modal.querySelector('.x').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  // Temporary: until a form backend exists, open the visitor's email app with the request filled in.
  var form = document.getElementById('request-form');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var body = 'Name: ' + d.get('name') + '\nEmail: ' + d.get('email') + '\nPhone: ' + (d.get('phone') || '') +
      '\nInsurance: ' + d.get('insurance') + '\nReason: ' + d.get('reason') + '\nBest times: ' + (d.get('message') || '');
    window.location.href = 'mailto:info@townandcountryhealthcare.com?subject=' +
      encodeURIComponent('Appointment request from ' + d.get('name')) + '&body=' + encodeURIComponent(body);
  });

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Fade-in on scroll
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.1 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }
})();

// Services carousel: auto advances every 4s, pauses on hover, loops
(function () {
  var track = document.querySelector('.svc-track');
  if (!track) return;
  var cards = track.children, i = 0, t;
  function perView() { return window.innerWidth <= 640 ? 1 : window.innerWidth <= 1024 ? 2 : 4; }
  function go(n) {
    var max = cards.length - perView();
    i = n > max ? 0 : n < 0 ? max : n;
    var step = cards[1].offsetLeft - cards[0].offsetLeft;
    track.style.transform = 'translateX(' + (-i * step) + 'px)';
  }
  function auto() { clearInterval(t); if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) t = setInterval(function () { go(i + 1); }, 4000); }
  document.querySelector('.svc-next').addEventListener('click', function () { go(i + 1); auto(); });
  document.querySelector('.svc-prev').addEventListener('click', function () { go(i - 1); auto(); });
  var box = document.querySelector('.svc-carousel');
  box.addEventListener('mouseenter', function () { clearInterval(t); });
  box.addEventListener('mouseleave', auto);
  window.addEventListener('resize', function () { go(i); });
  auto();
})();

// Blog share buttons: native share sheet where available, otherwise copy the link
document.querySelectorAll('.blog-share').forEach(function (b) {
  b.addEventListener('click', function () {
    var data = { title: b.getAttribute('data-title'), url: location.href.split('#')[0] + '#resources' };
    if (navigator.share) { navigator.share(data).catch(function () {}); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(data.url); b.setAttribute('aria-label', 'Link copied'); }
  });
});

// Care journey video: play only while visible, honor reduced motion, pause button
(function () {
  var v = document.querySelector('.journey-video');
  var btn = document.querySelector('.journey-toggle');
  if (!v || !btn) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var userPaused = reduce;
  function sync() { btn.classList.toggle('paused', v.paused); btn.setAttribute('aria-label', v.paused ? 'Play video' : 'Pause video'); }
  btn.addEventListener('click', function () { if (v.paused) { userPaused = false; v.play(); } else { userPaused = true; v.pause(); } });
  v.addEventListener('play', sync); v.addEventListener('pause', sync); sync();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !userPaused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else if (!e.isIntersecting) v.pause();
      });
    }, { threshold: 0.35 }).observe(v);
  }

  // Hero headline: type a message, hold, delete it, type the next
  var ht = document.getElementById('htText');
  if (ht && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var lines = ["You are not alone.\nLet's talk", 'Your mind matters.', 'Your wellness is our priority.'];
    var show = function (str) { ht.innerHTML = ''; str.split('\n').forEach(function (part, k) { if (k) ht.appendChild(document.createElement('br')); ht.appendChild(document.createTextNode(part)); }); };
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var idx = 0;
    (async function loop() {
      while (true) {
        await wait(3200);
        var cur = lines[idx];
        for (var n = cur.length; n >= 0; n--) { show(cur.slice(0, n)); await wait(28); }
        idx = (idx + 1) % lines.length;
        var next = lines[idx];
        await wait(250);
        for (var m = 1; m <= next.length; m++) { show(next.slice(0, m)); await wait(65); }
      }
    })();
  }

})();
