(function () {
  // WhatsApp links get a prefilled, section-specific opening message.
  document.querySelectorAll('a[data-wa]').forEach(function (a) {
    a.href = 'https://wa.me/972522325928?text=' + encodeURIComponent(a.getAttribute('data-wa'));
    a.rel = 'noopener';
  });

  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = document.getElementById('progress');
  var hero = document.getElementById('heroimg');
  var wide = window.matchMedia('(min-width: 900px)');

  // Scroll progress line and a slow parallax on the opening photo.
  var pimgs = [].slice.call(document.querySelectorAll('.ph img, .band-img'));
  var toTop = document.getElementById('toTop'), topBar = document.querySelector('.top'), fab = document.getElementById('fab');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var y = window.scrollY || doc.scrollTop || 0;
      bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
      if (!calm && hero && wide.matches && y < 1200) hero.style.translate = '0 ' + (y * 0.06) + 'px';
      if (!calm && y > 0) {
        var vh = window.innerHeight;
        pimgs.forEach(function (im) {
          var r = im.parentNode.getBoundingClientRect();
          if (r.bottom < -100 || r.top > vh + 100) return;
          var k = ((r.top + r.height / 2) - vh / 2) / vh;
          im.style.translate = '0 ' + (k * -(im.classList.contains('band-img') ? 90 : 26)).toFixed(1) + 'px';
        });
      }
      toTop.classList.toggle('show', y > window.innerHeight * 1.2);
      if (topBar) topBar.classList.toggle('small', y > 80);
      if (fab) fab.classList.toggle('show', y > window.innerHeight * 0.6);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // The opening clip is vertical: it belongs to phones. On wide screens it would be blown up and soft.
  if (window.matchMedia('(min-width: 900px)').matches) {
    var hv0 = document.querySelector('.slides > video'), hd = document.querySelectorAll('#heroDots button');
    if (hv0) { hv0.remove(); hd[hd.length - 1].remove(); }
  }
  var slides = [].slice.call(document.querySelectorAll('.slides > img, .slides > video')), dots = [].slice.call(document.querySelectorAll('#heroDots button')), cur = 0;
  // Only the first photo loads with the page; the rest arrive just before their turn.
  function hydrate(el) {
    if (!el) return;
    ['poster', 'sizes', 'srcset', 'src'].forEach(function (k) { var v = el.getAttribute('data-' + k); if (v) { el.setAttribute(k, v); el.removeAttribute('data-' + k); } });
  }
  function go(n) {
    if (slides.length < 2) return;
    slides[cur].classList.remove('on'); dots[cur].classList.remove('on');
    cur = (n + slides.length) % slides.length;
    var el = slides[cur]; hydrate(el); hydrate(slides[(cur + 1) % slides.length]);
    if (el.tagName === 'VIDEO') { el.preload = 'auto'; try { el.currentTime = 0; } catch (e) {} var pr = el.play(); if (pr && pr.catch) pr.catch(function () {}); }
    else el.loading = 'eager';
    slides.forEach(function (x) { if (x !== el && x.tagName === 'VIDEO') x.pause(); });
    el.classList.add('on'); dots[cur].classList.add('on');
  }
  var timer = null, heroEl = document.querySelector('.hero');
  function wait() { return slides[cur].tagName === 'VIDEO' ? 10200 : 6000; }
  function tick() { timer = setTimeout(function () { go(cur + 1); tick(); }, wait()); }
  function play() { if (!calm && !timer && started && slides.length > 1) tick(); }
  function stop() { clearTimeout(timer); timer = null; }
  dots.forEach(function (d, i) { d.addEventListener('click', function () { stop(); go(i); play(); }); });
  if (heroEl) { heroEl.addEventListener('mouseenter', stop); heroEl.addEventListener('mouseleave', play); }
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : play(); });
  // The show starts when a visitor moves, touches or scrolls, or after ten quiet seconds.
  var started = false, wake = ['pointermove', 'touchstart', 'scroll', 'keydown'];
  function begin() {
    if (started) return; started = true;
    wake.forEach(function (t) { window.removeEventListener(t, begin); });
    document.documentElement.classList.add('go');
    if (slides.length > 1) { hydrate(slides[1]); play(); }
  }
  wake.forEach(function (t) { window.addEventListener(t, begin, { passive: true }); });
  window.addEventListener('load', function () { setTimeout(begin, 10000); });
  var clip = document.getElementById('clip');
  if (calm && clip) { clip.removeAttribute('autoplay'); clip.pause(); }



  // Looping clips load only when they come into view, and pause when they leave.
  var autos = [].slice.call(document.querySelectorAll('video[data-auto]'));
  if (!calm && 'IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) { es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); } else v.pause();
    }); }, { rootMargin: '200px 0px' });
    autos.forEach(function (v) { vio.observe(v); });
  }


  // "Show more" buttons for articles and questions.
  document.querySelectorAll('.show-more').forEach(function (b) {
    b.addEventListener('click', function () {
      var box = document.getElementById(b.getAttribute('data-target'));
      box.classList.add('all'); b.remove();
      var first = box.querySelector('.extra summary'); if (first) first.focus();
    });
  });

  // Menu jumps: once the page settles, line up exactly with the section that was asked for.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    var t = a && a.getAttribute('href').length > 1 && document.getElementById(a.getAttribute('href').slice(1));
    if (!t || !('onscrollend' in window)) return;
    var tries = 0;
    function align() {
      var gap = t.getBoundingClientRect().top - (parseFloat(getComputedStyle(t).scrollMarginTop) || 0);
      if (Math.abs(gap) < 6 || ++tries > 4) { window.removeEventListener('scrollend', align); return; }
      window.scrollBy({ top: gap, behavior: 'instant' });
    }
    window.addEventListener('scrollend', align);
    ['wheel', 'touchstart'].forEach(function (k) { window.addEventListener(k, function () { tries = 9; }, { passive: true, once: true }); });
  });

  // Mobile menu.
  var btn = document.getElementById('menuBtn'), nav = document.getElementById('siteNav');
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });

  // Footer links open the matching policy.
  document.querySelectorAll('[data-open]').forEach(function (a) {
    a.addEventListener('click', function () { var d = document.getElementById(a.getAttribute('data-open')); if (d) d.open = true; });
  });

  // Gallery: buttons and arrow keys (RTL: "next" moves left).
  var gal = document.getElementById('gallery');
  if (gal) {
  function step(dir) {
    var slide = gal.querySelector('.slide');
    var w = slide ? slide.getBoundingClientRect().width + 14 : 300;
    gal.scrollBy({ left: -dir * w, behavior: calm ? 'auto' : 'smooth' });
  }
  document.getElementById('galNext').addEventListener('click', function () { step(1); });
  document.getElementById('galPrev').addEventListener('click', function () { step(-1); });
  gal.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); step(-1); }
  });
  }

  // Form steps.
  var steps = [].slice.call(document.querySelectorAll('.step')), stepTabs = [].slice.call(document.querySelectorAll('.steps span'));
  function showStep(n) {
    steps.forEach(function (f, i) { f.hidden = i !== n; });
    stepTabs.forEach(function (t, i) { t.classList.toggle('on', i <= n); });
    var first = steps[n].querySelector('input,select,textarea'); if (first) first.focus();
  }
  document.querySelectorAll('.next-step').forEach(function (b) {
    b.addEventListener('click', function () {
      var n = steps.indexOf(b.closest('.step'));
      if (n === 0 && !document.getElementById('f-name').value.trim()) { document.getElementById('fitError').hidden = false; document.getElementById('f-name').focus(); return; }
      document.getElementById('fitError').hidden = true; showStep(n + 1);
    });
  });
  document.querySelectorAll('.prev-step').forEach(function (b) {
    b.addEventListener('click', function () { showStep(steps.indexOf(b.closest('.step')) - 1); });
  });

  // FAQ search: filters questions and answers as you type.
  var faqQ = document.getElementById('faqQ'), faqItems = [].slice.call(document.querySelectorAll('#faqList details'));
  faqItems.forEach(function (d) { d.dataset.q = d.querySelector('summary').textContent; d.dataset.a = d.querySelector('p').textContent; });
  if (faqQ) faqQ.addEventListener('input', function () {
    var q = faqQ.value.trim(), any = false;
    document.getElementById('faqList').classList.toggle('all', !!q || !document.querySelector('.show-more[data-target="faqList"]'));
    faqItems.forEach(function (d) {
      var hit = !q || (d.dataset.q + ' ' + d.dataset.a).indexOf(q) !== -1;
      d.hidden = !hit; if (hit) any = true;
      var sum = d.querySelector('summary');
      sum.textContent = d.dataset.q;
      if (q && hit && d.dataset.q.indexOf(q) !== -1) {
        var i = d.dataset.q.indexOf(q);
        sum.innerHTML = '';
        sum.append(d.dataset.q.slice(0, i)); var m = document.createElement('mark'); m.textContent = q; sum.append(m); sum.append(d.dataset.q.slice(i + q.length));
      }
      d.open = !!q && hit;
    });
    document.getElementById('faqNone').hidden = any;
  });

  // Podcast clips: big play button, native controls once playing.
  document.querySelectorAll('.pod-v').forEach(function (box) {
    var v = box.querySelector('video'), b = box.querySelector('.play');
    b.addEventListener('click', function () { v.controls = true; v.play(); });
    v.addEventListener('play', function () { box.classList.add('playing'); });
    v.addEventListener('ended', function () { box.classList.remove('playing'); });
  });
  // Only one podcast clip plays at a time.
  var pods = [].slice.call(document.querySelectorAll('.pod video'));
  pods.forEach(function (v) { v.addEventListener('play', function () { pods.forEach(function (o) { if (o !== v) o.pause(); }); }); });

  // Mouse only: magnetic buttons and a soft cursor ring.
  if (!calm && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var ring = document.getElementById('cursor'), cx = 0, cy = 0, tx = 0, ty = 0;
    document.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; ring.classList.add('on'); });
    document.addEventListener('mouseleave', function () { ring.classList.remove('on'); });
    (function loop() { cx += (tx - cx) * .2; cy += (ty - cy) * .2; ring.style.transform = 'translate(' + cx + 'px,' + cy + 'px)'; requestAnimationFrame(loop); })();
    document.querySelectorAll('a, button, .slide img, summary').forEach(function (el) {
      el.addEventListener('mouseenter', function () { ring.classList.add('big'); });
      el.addEventListener('mouseleave', function () { ring.classList.remove('big'); });
    });
    document.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * .28).toFixed(1) + 'px';
      });
      b.addEventListener('mouseleave', function () { b.style.translate = ''; });
    });
  }

  // Course-fit form: builds a WhatsApp message; nothing is sent from the page.
  var form = document.getElementById('fitForm');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (id) { return document.getElementById(id).value.trim(); };
    var err = document.getElementById('fitError');
    if (!v('f-name')) { err.hidden = false; document.getElementById('f-name').focus(); return; }
    err.hidden = true;
    var msg = 'היי, אשמח לבדוק התאמה לקורס מאלפי הכלבים.\nשם: ' + v('f-name') +
      (v('f-town') ? '\nיישוב: ' + v('f-town') : '') +
      '\nניסיון עם כלבים: ' + v('f-exp') +
      (v('f-why') ? '\nלמה אני רוצה ללמוד: ' + v('f-why') : '');
    var send = document.getElementById('fitSend');
    send.href = 'https://wa.me/972522325928?text=' + encodeURIComponent(msg);
    var ready = document.getElementById('fitReady');
    ready.hidden = false;
    send.focus();
  });


  // Gallery clips: play on hover (desktop) or when mostly in view (touch).
  var hvs = [].slice.call(document.querySelectorAll('.slide.hv'));
  function hvPlay(f) { var v = f.querySelector('video'); v.preload = 'auto'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); f.classList.add('playing'); }
  function hvStop(f) { f.querySelector('video').pause(); f.classList.remove('playing'); }
  var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  if (!calm) {
    if (canHover) hvs.forEach(function (f) { f.addEventListener('mouseenter', function () { hvPlay(f); }); f.addEventListener('mouseleave', function () { hvStop(f); }); });
    else if ('IntersectionObserver' in window) {
      var hio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.intersectionRatio > 0.6 ? hvPlay(e.target) : hvStop(e.target); }); }, { threshold: [0, 0.6] });
      hvs.forEach(function (f) { hio.observe(f); });
    }
  }

  // Thank-you screen: shown when you come back after opening WhatsApp.
  var th = document.getElementById('thanks'), thX = document.getElementById('thanksX'), thLast = null;
  function thOpen() { if (!th || !th.hidden) return; thLast = document.activeElement; th.hidden = false; thX.focus(); }
  function thClose() { th.hidden = true; if (thLast && thLast.focus) thLast.focus(); }
  if (th) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="https://wa.me"]');
      if (a) setTimeout(thOpen, 700);
    });
    thX.addEventListener('click', thClose);
    th.addEventListener('click', function (e) { if (e.target === th || (e.target.closest && e.target.closest('.thanks-links a'))) thClose(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !th.hidden) thClose(); });
  }

  // Lightbox for the gallery.
  var lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg'), lbCap = document.getElementById('lbCap');
  var gimgs = [].slice.call(document.querySelectorAll('#gallery img')), gi = 0, lastFocus = null;
  function lbShow(i) { gi = (i + gimgs.length) % gimgs.length; lbImg.src = gimgs[gi].src; lbImg.alt = gimgs[gi].alt; lbCap.textContent = gimgs[gi].alt; }
  function lbOpen(i) { lastFocus = document.activeElement; lbShow(i); lb.hidden = false; document.body.style.overflow = 'hidden'; document.getElementById('lbClose').focus(); }
  function lbCloseFn() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  gimgs.forEach(function (im, i) {
    im.tabIndex = 0; im.setAttribute('role', 'button');
    im.addEventListener('click', function () { lbOpen(i); });
    im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(i); } });
  });
  if (lb) {
  document.getElementById('lbClose').addEventListener('click', lbCloseFn);
  document.getElementById('lbNext').addEventListener('click', function () { lbShow(gi + 1); });
  document.getElementById('lbPrev').addEventListener('click', function () { lbShow(gi - 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lbCloseFn(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbCloseFn();
    if (e.key === 'ArrowLeft') lbShow(gi + 1);
    if (e.key === 'ArrowRight') lbShow(gi - 1);
  });
  }

  // Highlight the menu item for the section on screen.
  var navLinks = [].slice.call(document.querySelectorAll('#siteNav a'));
  if ('IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var h = a.getAttribute('href'); if (h.charAt(0) !== '#') return; var t = document.querySelector(h); if (t) sio.observe(t); });
  }

  if (calm || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');

  // Reveal on scroll. Everything is visible by default; only items still below the fold are armed.
  var items = [].slice.call(document.querySelectorAll('.reveal'));
  items.forEach(function (el) { var k = 0; [].forEach.call(el.children, function (c) { if (/^(P|H2)$/.test(c.tagName) || c.classList.contains('cta')) c.style.setProperty('--k', k++); }); });
  var seen = false;
  // Safety net: if the browser never reports back, nothing stays hidden.
  setTimeout(function () { if (!seen) items.forEach(function (el) { el.classList.remove('armed'); el.classList.add('shown'); }); }, 2500);
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var el = e.target;
      if (e.isIntersecting || (e.boundingClientRect.height && e.boundingClientRect.top < 0)) { seen = true; el.classList.remove('armed'); el.classList.add('shown'); io.unobserve(el); }
      else if (!el.classList.contains('shown')) { seen = true; el.classList.add('armed'); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
  items.forEach(function (el) { io.observe(el); });
  // A jump down the page can skip past items: show whatever is already behind us once scrolling settles.
  var settle;
  window.addEventListener('scroll', function () {
    clearTimeout(settle);
    settle = setTimeout(function () {
      document.querySelectorAll('.reveal.armed').forEach(function (el) {
        if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: true })) return;
        if (el.getBoundingClientRect().top < window.innerHeight) { el.classList.remove('armed'); el.classList.add('shown'); }
      });
    }, 180);
  }, { passive: true });

  // Count the big numbers up once, when they come into view.
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  var cio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      var el = e.target, to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '';
      var t0 = performance.now(), dur = 1400;
      (function step(t) {
        var p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(to * eased)) + suf;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(function (el) { cio.observe(el); });
})();
