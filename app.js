/* ==========================================================================
   OSTERIA VERO — Single-Page Hospitality & Feast Planner Controller
   Product #20 (demo18) | Zero Dependencies | Offline file:// Safe
   ========================================================================== */

(function () {
  'use strict';

  var THEME_KEY = 'ov_theme_v1';
  var VALID = ['tuscany-linen', 'olive-grove', 'candlelit-cellar'];
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Persistent 3-Theme Switcher (syncs desktop + mobile buttons) */
  function applyTheme(theme) {
    if (VALID.indexOf(theme) === -1) theme = 'tuscany-linen';
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    var btns = document.querySelectorAll('[data-theme-choice]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-theme-choice') === theme ? 'true' : 'false');
    }
  }

  function initThemes() {
    var saved = 'tuscany-linen';
    try {
      saved = localStorage.getItem(THEME_KEY) || document.documentElement.getAttribute('data-theme') || 'tuscany-linen';
    } catch (e) {}
    applyTheme(saved);
    var btns = document.querySelectorAll('[data-theme-choice]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        applyTheme(this.getAttribute('data-theme-choice'));
      });
    }
  }

  /* 2. Mobile Navigation Drawer */
  function initDrawer() {
    var btn = document.getElementById('ovMenuBtn');
    var drawer = document.getElementById('ovDrawer');
    if (!btn || !drawer) return;

    function setOpen(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.classList.toggle('is-open', open);
    }

    btn.addEventListener('click', function () {
      setOpen(btn.getAttribute('aria-expanded') !== 'true');
    });

    var links = drawer.querySelectorAll('a');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function () { setOpen(false); });
    }

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && drawer.classList.contains('is-open')) {
        setOpen(false);
        btn.focus();
      }
    });
  }

  /* 3. Hero Subtle Parallax, Craft Curtain & Course-by-Course Scroll Reveal */
  function initScrollVisuals() {
    var photo = document.getElementById('heroTablePhoto');
    if (photo && !reduced) {
      var tick = false;
      window.addEventListener('scroll', function () {
        if (tick) return;
        tick = true;
        window.requestAnimationFrame(function () {
          var dy = Math.min(14, window.scrollY * 0.035);
          photo.style.transform = 'translateY(' + dy.toFixed(1) + 'px)';
          tick = false;
        });
      }, { passive: true });
    }

    var crafts = document.querySelectorAll('.craft-card');
    if (crafts.length && 'IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            co.unobserve(e.target);
          }
        });
      }, { threshold: 0.18 });
      for (var i = 0; i < crafts.length; i++) co.observe(crafts[i]);
    } else {
      for (var j = 0; j < crafts.length; j++) crafts[j].classList.add('is-visible');
    }

    var ribbons = document.querySelectorAll('[data-course-ribbon]');
    if (!ribbons.length) return;
    function checkRibbons() {
      var vh = window.innerHeight || 800;
      for (var r = 0; r < ribbons.length; r++) {
        if (ribbons[r].getBoundingClientRect().top < vh * 0.86) {
          ribbons[r].classList.add('is-unfolded');
        }
      }
    }
    checkRibbons();
    window.addEventListener('scroll', checkRibbons, { passive: true });
  }

  /* 4. Seasonal Menu Course Filter */
  function initMenuFilter() {
    var btns = document.querySelectorAll('[data-menu-filter]');
    var dishes = document.querySelectorAll('[data-dish-course]');
    if (!btns.length || !dishes.length) return;

    function setCourse(c) {
      for (var i = 0; i < btns.length; i++) {
        btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-menu-filter') === c ? 'true' : 'false');
      }
      for (var j = 0; j < dishes.length; j++) {
        var match = c === 'all' || dishes[j].getAttribute('data-dish-course') === c;
        dishes[j].hidden = !match;
      }
    }

    for (var k = 0; k < btns.length; k++) {
      btns[k].addEventListener('click', function () {
        setCourse(this.getAttribute('data-menu-filter'));
      });
    }
    setCourse('all');
  }

  /* 5. Interactive Feast & Wine Pairing Planner */
  function initFeastPlanner() {
    var root = document.getElementById('feastPlanner');
    if (!root) return;

    var state = { guests: 4, style: 'osteria-feast', cellar: 'regional' };

    var STYLES = {
      'alacarte':      { pp: 58, courses: 3, label: 'A la Carte Evening Table' },
      'osteria-feast': { pp: 78, courses: 4, label: '4-Course Osteria Feast' },
      'hearth-tasting':{ pp: 108, courses: 5, label: 'Chef Hearth Tasting' }
    };

    var CELLAR = {
      'none':     { pp: 0,  label: 'No wine pairing (bottled water & aperitivo optional)' },
      'regional': { pp: 38, label: 'Regional Natural Glass Flight (3 pours)' },
      'reserve':  { pp: 66, label: 'Reserve Tuscan Cellar Pairing (4 vintage pours)' }
    };

    var slider = document.getElementById('guestsSlider');
    var guestsVal = document.getElementById('guestsVal');
    var totalOut = document.getElementById('feastTotalOut');
    var ppOut = document.getElementById('feastPerGuestOut');
    var descOut = document.getElementById('feastDescOut');
    var dots = document.querySelectorAll('[data-course-dot]');

    function recalc() {
      var st = STYLES[state.style] || STYLES['osteria-feast'];
      var cl = CELLAR[state.cellar] || CELLAR['regional'];
      var perGuest = st.pp + cl.pp;
      var tableTotal = perGuest * state.guests;

      if (guestsVal) guestsVal.textContent = state.guests + ' guests';
      if (totalOut) totalOut.textContent = '€' + tableTotal.toLocaleString('en-US');
      if (ppOut) ppOut.textContent = '€' + perGuest + ' per guest · ' + st.courses + ' courses';
      if (descOut) descOut.textContent = st.label + ' with ' + cl.label + '.';

      for (var i = 0; i < dots.length; i++) {
        var active = i < st.courses;
        dots[i].setAttribute('fill', active ? 'var(--accent)' : 'var(--border-strong)');
      }
    }

    function bind(attr, key) {
      var btns = root.querySelectorAll('[' + attr + ']');
      for (var i = 0; i < btns.length; i++) {
        btns[i].addEventListener('click', function () {
          state[key] = this.getAttribute(attr);
          for (var j = 0; j < btns.length; j++) {
            btns[j].setAttribute('aria-pressed', btns[j] === this ? 'true' : 'false');
          }
          recalc();
        });
      }
    }

    bind('data-feast-style', 'style');
    bind('data-feast-cellar', 'cellar');

    if (slider) {
      slider.addEventListener('input', function () {
        state.guests = parseInt(this.value, 10) || 4;
        recalc();
      });
    }
    recalc();
  }

  /* 6. Table Reservation Form */
  function initReservationForm() {
    var form = document.getElementById('ovReserveForm');
    var status = document.getElementById('ovReserveStatus');
    if (!form || !status) return;

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (document.getElementById('guestName') || {}).value || '';
      var email = (document.getElementById('guestEmail') || {}).value || '';
      var seating = (document.getElementById('guestSeating') || {}).value || '19:45';
      var room = (document.getElementById('guestRoom') || {}).value || 'Main Dining Room';
      if (!name.trim() || !email.trim() || email.indexOf('@') === -1) {
        status.hidden = false;
        status.textContent = 'Please enter your name and a valid email address to confirm your table request.';
        return;
      }
      var code = 'OV-' + String(Math.floor(4100 + Math.random() * 5800));
      status.hidden = false;
      status.textContent = 'Reservation ' + code + ' held for ' + name.trim() + ' at ' + seating + ' (' + room + '). Our host desk has sent your confirmation details.';
      form.reset();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemes();
    initDrawer();
    initScrollVisuals();
    initMenuFilter();
    initFeastPlanner();
    initReservationForm();
  });
})();
