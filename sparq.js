/* Sparq Labs · landing behaviour. No dependencies. */
(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CAL_LINK = 'shrinishkarsh/sparq-labs-discovery-call', CAL_NS = 'sparq-labs-discovery-call', CAL_EL = '#my-cal-inline-sparq-labs-discovery-call';

  /* ---------- measurement (brief rule 10) ----------
     Every event goes to window.dataLayer (GTM / GA4 ready) and to Vercel Analytics,
     Plausible or gtag when one of them is installed. */
  var variant = 'a';
  function track(name, props) {
    props = props || {};
    props.hero_variant = variant;
    (w.dataLayer = w.dataLayer || []).push(Object.assign({ event: name }, props));
    try { if (w.va) w.va('event', { name: name, data: props }); } catch (e) {}
    try { if (w.plausible) w.plausible(name, { props: props }); } catch (e) {}
    try { if (w.gtag) w.gtag('event', name, props); } catch (e) {}
  }
  w.sparqTrack = track;

  /* ---------- hero headline A/B (off until ?h=b, per brief: run after 2 weeks of baseline) ---------- */
  try {
    var q = new URLSearchParams(location.search).get('h');
    if (q === 'b') {
      variant = 'b';
      var h1 = d.getElementById('h1');
      if (h1) h1.textContent = 'Qualified sales calls from buyers who are ready now.';
    }
  } catch (e) {}

  /* ---------- nav ---------- */
  var nav = d.getElementById('nav');
  function onScroll() {
    var y = w.scrollY || 0;
    if (nav) nav.classList.toggle('scrolled', y > 8);
  }
  w.addEventListener('scroll', onScroll, { passive: true });
  requestAnimationFrame(onScroll);

  var dd = d.querySelector('.dd');
  if (dd) {
    var ddb = dd.querySelector('button');
    var setDD = function (open) { dd.classList.toggle('open', open); ddb.setAttribute('aria-expanded', open); };
    ddb.addEventListener('click', function (e) { e.stopPropagation(); setDD(!dd.classList.contains('open')); });
    var ddT, hov = function () { return w.matchMedia('(hover:hover)').matches; };
    dd.addEventListener('mouseenter', function () { if (hov()) { clearTimeout(ddT); setDD(true); } });
    // short grace period so a slightly off-line pointer path does not close the menu
    dd.addEventListener('mouseleave', function () { if (hov()) ddT = setTimeout(function () { setDD(false); }, 300); });
    d.addEventListener('click', function () { setDD(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') setDD(false); });
  }
  var mb = d.querySelector('.menu-btn');
  if (mb) {
    mb.addEventListener('click', function () {
      var open = !nav.classList.contains('mopen');
      nav.classList.toggle('mopen', open);
      mb.setAttribute('aria-expanded', open);
      mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    d.querySelectorAll('.mmenu a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('mopen'); mb.setAttribute('aria-expanded', false); });
    });
  }

  /* ---------- hero rotator: fixed height, fade 300ms, hold 2.5s ---------- */
  function rotator(sel) {
    var items = d.querySelectorAll(sel);
    if (items.length < 2 || reduce) return;
    var i = 0;
    setInterval(function () {
      if (d.hidden) return;
      items[i].classList.remove('on');
      i = (i + 1) % items.length;
      items[i].classList.add('on');
    }, 2800);
  }
  rotator('.rot .d');
  rotator('.rot .m');

  /* ---------- stagger reveals inside grids ---------- */
  d.querySelectorAll('.nums,.cases,.all-cases,.receipts,.steps,.tiers,.quotes,.people,.shots,.qa').forEach(function (g) {
    var i = 0;
    Array.prototype.forEach.call(g.children, function (c) {
      if (!c.classList.contains('fu')) c.classList.add('fu');
      c.style.setProperty('--d', Math.min(i++, 6) * 0.08 + 's');
    });
  });

  /* ---------- scroll progress + steps connector (one rAF per frame) ---------- */
  var prog = d.createElement('div'); prog.className = 'prog'; prog.setAttribute('aria-hidden', 'true'); d.body.appendChild(prog);
  var steps = d.querySelector('.steps'), ticking = false;
  function onScrollFx() {
    ticking = false;
    var h = d.documentElement.scrollHeight - w.innerHeight;
    prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, w.scrollY / h) : 0) + ')';
    if (steps) {
      var r = steps.getBoundingClientRect(), vh = w.innerHeight;
      var p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.5)));
      steps.style.setProperty('--p', reduce ? 1 : p.toFixed(3));
    }
  }
  if (!reduce) {
    w.addEventListener('scroll', function () { if (!ticking) { ticking = true; w.requestAnimationFrame(onScrollFx); } }, { passive: true });
    w.addEventListener('resize', onScrollFx, { passive: true });
    w.requestAnimationFrame(onScrollFx);
  } else if (steps) steps.style.setProperty('--p', 1);

  /* ---------- count-up numbers when they enter view (final text unchanged) ---------- */
  var nums = d.querySelectorAll('.num b,.case .big,.rc b');
  if ('IntersectionObserver' in w && !reduce && nums.length) {
    var cio2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio2.unobserve(e.target);
        var el = e.target, txt = el.textContent, m = txt.match(/^([^\d]*)([\d,]*\.?\d+)(.*)$/);
        if (!m) return;
        var raw = m[2], val = parseFloat(raw.replace(/,/g, '')), dec = (raw.split('.')[1] || '').length, comma = raw.indexOf(',') > -1;
        var t0 = null, dur = 1300;
        el.style.minWidth = el.offsetWidth + 'px';
        function fmt(v) { var s = v.toFixed(dec); if (comma) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ','); return m[1] + s + m[3]; }
        function step(t) {
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 3);
          el.textContent = k < 1 ? fmt(val * ease) : txt;
          if (k < 1) w.requestAnimationFrame(step);
        }
        w.requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { cio2.observe(n); });
  }

  /* ---------- cursor spotlight on cards (pointer devices only) ---------- */
  if (w.matchMedia && w.matchMedia('(hover:hover)').matches && !reduce) {
    d.querySelectorAll('.case,.tier,.quote,.step,.rc,.shot,.people li').forEach(function (c) {
      c.classList.add('glow');
      c.addEventListener('pointermove', function (ev) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (ev.clientX - r.left) + 'px');
        c.style.setProperty('--my', (ev.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- fade-up on scroll, once ---------- */
  var fus = d.querySelectorAll('.fu');
  if ('IntersectionObserver' in w && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    fus.forEach(function (el) { io.observe(el); });
  } else fus.forEach(function (el) { el.classList.add('in'); });

  /* ---------- live signal feed: new row slides in every 4s, no continuous scroll ---------- */
  var rows = d.getElementById('rows');
  if (rows && !reduce) {
    var pool = [
      ['Moved from Salesforce to HubSpot', 'CRM switch in motion', 't-tech', 'tech stack'],
      ['Headcount up 22% in 90 days', 'Ops and finance hires', 't-hiring', 'growth'],
      ['Opened a Dubai office', 'New territory, new vendors', 't-funding', 'expansion'],
      ['Series A closed, $14M', 'B2B SaaS · 120 staff · US', 't-funding', 'funding'],
      ['Posted 4 SDR roles this week', 'Revenue team scaling', 't-hiring', 'hiring'],
      ['New VP Sales started', 'Day 18 in seat', 't-job', 'job change'],
      ['Pricing page visited twice', 'Identified by visitor de-anon', 't-intent', 'intent']
    ];
    var k = 0, feedOn = false;
    if ('IntersectionObserver' in w) new IntersectionObserver(function (es) { feedOn = es[0].isIntersecting; }).observe(rows);
    setInterval(function () {
      if (!feedOn || d.hidden) return;
      var p = pool[k++ % pool.length];
      var r = d.createElement('div');
      r.className = 'row enter';
      r.innerHTML = '<div><b></b><small></small></div><span class="tag"></span>';
      r.querySelector('b').textContent = p[0];
      r.querySelector('small').textContent = p[1];
      var t = r.querySelector('.tag'); t.className = 'tag ' + p[2]; t.textContent = p[3];
      rows.insertBefore(r, rows.firstChild);
      while (rows.children.length > 5) rows.removeChild(rows.lastChild);
    }, 4000);
  }

  /* ---------- video facade (lazy: nothing loads until play) ---------- */
  var vb = d.querySelector('.vid-btn');
  if (vb) vb.addEventListener('click', function () {
    var f = d.createElement('iframe');
    f.src = 'https://player.vimeo.com/video/' + vb.dataset.vimeo + '?h=' + vb.dataset.h + '&autoplay=1&dnt=1&texttrack=en&title=0&byline=0&portrait=0';
    f.allow = 'autoplay; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.title = 'How we book the call first';
    vb.replaceWith(f);
    track('video_play');
  });

  /* ---------- calendar (real Cal.com embed, lazy, prefilled) ---------- */
  var calBox = d.getElementById('cal');
  var calState = { loaded: false, email: '', notes: '' };
  function calInit() {
    if (calState.loaded) return;
    calState.loaded = true;
    (function (C, A, L) {
      var p = function (a, ar) { a.q.push(ar); };
      var doc = C.document;
      C.Cal = C.Cal || function () {
        var cal = C.Cal, ar = arguments;
        if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; var s = doc.createElement('script'); s.src = A; s.async = true; doc.head.appendChild(s); cal.loaded = true; }
        if (ar[0] === L) {
          var api = function () { p(api, arguments); };
          var ns = ar[1]; api.q = api.q || [];
          if (typeof ns === 'string') { cal.ns[ns] = cal.ns[ns] || api; p(cal.ns[ns], ar); p(cal, ['initNamespace', ns]); } else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(w, 'https://app.cal.com/embed/embed.js', 'init');
    w.Cal('init', CAL_NS, { origin: 'https://app.cal.com' });
    w.Cal.config = w.Cal.config || {};
    w.Cal.config.forwardQueryParams = true;
    var cal = w.Cal.ns[CAL_NS];
    // colours mirror the site tokens so the scheduler reads as part of the page
    cal('ui', {
      theme: 'dark', hideEventTypeDetails: false, layout: 'month_view',
      cssVarsPerTheme: { dark: {
        'cal-brand': '#3D74F2', 'cal-brand-emphasis': '#2F63DD', 'cal-brand-text': '#FFFFFF',
        'cal-bg': '#0A0E18', 'cal-bg-muted': '#0E1320', 'cal-bg-subtle': '#131A2A', 'cal-bg-emphasis': '#1B2335',
        'cal-border': '#1E2638', 'cal-border-subtle': '#161D2C', 'cal-border-emphasis': '#2A3550', 'cal-border-booker': '#2A3654',
        'cal-text': '#E9ECF3', 'cal-text-emphasis': '#FFFFFF', 'cal-text-subtle': '#A3ABBD', 'cal-text-muted': '#7C8598'
      } }
    });
    cal('on', { action: 'linkReady', callback: function () { calBox.classList.add('ready'); track('calendar_ready'); } });
    cal('on', { action: 'bookingSuccessful', callback: function () { track('booking_completed', { email_prefilled: !!calState.email }); } });
    cal('on', { action: 'bookingSuccessfulV2', callback: function () { track('booking_completed_v2'); } });
    renderCal();
    // safety: reveal whatever loaded after 8s so the box never sits on a spinner
    setTimeout(function () { calBox.classList.add(calBox.querySelector('iframe') ? 'ready' : 'failed'); }, 8000);
  }
  function renderCal() {
    var host = d.querySelector(CAL_EL);
    if (!host || !w.Cal) return;
    host.innerHTML = '';
    var cfg = { layout: 'month_view', useSlotsViewOnSmallScreen: 'true', theme: 'dark' };
    if (calState.email) cfg.email = calState.email;
    if (calState.notes) cfg.notes = calState.notes;
    w.Cal.ns[CAL_NS]('inline', { elementOrSelector: CAL_EL, calLink: CAL_LINK, config: cfg });
  }
  function openCal(email, notes, source) {
    var changed = (email && email !== calState.email) || (notes && notes !== calState.notes);
    if (email) calState.email = email;
    if (notes) calState.notes = notes;
    if (!calState.loaded) calInit(); else if (changed) renderCal();
    var target = d.getElementById('book');
    if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  if (calBox) {
    if ('IntersectionObserver' in w) {
      var cio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { calInit(); cio.disconnect(); } }, { rootMargin: '600px 0px' });
      cio.observe(calBox);
    } else calInit();
  }

  /* email capture → calendar with email pre-filled */
  d.querySelectorAll('form[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = (f.email.value || '').trim();
      var ok = !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      if (!ok) { f.email.setCustomValidity('Please enter a valid work email'); f.email.reportValidity(); return; }
      f.email.setCustomValidity('');
      track('cta_click', { cta: 'form-' + f.dataset.form, has_email: !!v });
      openCal(v, '', f.dataset.form);
    });
    f.email.addEventListener('input', function () { f.email.setCustomValidity(''); });
  });

  /* every "Book a call" / audit link opens the embedded calendar */
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#book"], a[data-audit]');
    if (!a) return;
    if (a.target === '_blank') return;
    e.preventDefault();
    var audit = a.hasAttribute('data-audit');
    track('cta_click', { cta: a.dataset.cta || 'link', tier: a.dataset.tier || '', audit: audit });
    openCal('', audit ? 'Free outbound audit: please send written findings within 24 hours.' : (a.dataset.tier ? 'Interested in: ' + a.dataset.tier : ''), a.dataset.cta);
  });
  d.querySelectorAll('[data-cta="cal-fallback"]').forEach(function (a) {
    a.addEventListener('click', function () { track('cta_click', { cta: 'cal-fallback' }); });
  });

  /* ---------- FAQ: track opens ---------- */
  d.querySelectorAll('details').forEach(function (el) {
    el.addEventListener('toggle', function () { if (el.open) track('faq_open', { q: el.querySelector('summary').textContent.trim() }); });
  });

  /* ---------- mobile sticky "Book a call" after the hero scrolls away (hidden at the booking section) ---------- */
  var sticky = d.getElementById('sticky'), hero = d.getElementById('top'), book = d.getElementById('book');
  if (sticky && hero && 'IntersectionObserver' in w) {
    var heroGone = false, bookIn = false;
    var upd = function () {
      var show = heroGone && !bookIn;
      sticky.classList.toggle('show', show);
      sticky.setAttribute('aria-hidden', !show);
      var b = sticky.querySelector('a'); if (b) b.tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(function (es) { heroGone = !es[0].isIntersecting; upd(); }, { rootMargin: '-40% 0px 0px 0px' }).observe(hero);
    if (book) new IntersectionObserver(function (es) { bookIn = es[0].isIntersecting; upd(); }).observe(book);
  }

  /* ---------- scroll depth (25/50/75/100) ---------- */
  var marks = [25, 50, 75, 100], hit = {};
  var depth = function () {
    var h = d.documentElement.scrollHeight - w.innerHeight;
    if (h <= 0) return;
    var pct = Math.round((w.scrollY / h) * 100);
    marks.forEach(function (m) { if (pct >= m && !hit[m]) { hit[m] = 1; track('scroll_depth', { percent: m }); } });
  };
  w.addEventListener('scroll', depth, { passive: true });

  track('page_view_landing');
})();
