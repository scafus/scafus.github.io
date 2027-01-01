/* ==========================================================================
   SCAFUS. — логика сайта
   Без модулей и fetch: работает при открытии index.html двойным кликом.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.SCAF_CONTENT;
  var root = document.documentElement;
  /* Какая это страница (data-page на <body>): home, landings, sites, prices, contacts, privacy, 404.
     Каждая часть сайта запускается, только если её блок есть на странице. */
  var page = document.body.getAttribute('data-page') || 'home';
  /* Путь до корня сайта для картинок: '' на главной, '../' в папках landings/, sites/, prices/, contacts/ */
  var BASE = document.body.getAttribute('data-base') || '';
  var introSeen = root.classList.contains('intro-seen');
  var failsafeFired = root.classList.contains('intro-done') && !introSeen;
  clearTimeout(window.__scafFailsafe);

  var mqMobile = window.matchMedia('(max-width: 767px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isMobile = mqMobile.matches;
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var motion = root.classList.contains('motion') && !reduce;

  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
  if (!motion) root.classList.add('intro-done');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ------------------------------------------------------------------
     Язык
     ------------------------------------------------------------------ */
  var STORE_KEY = 'scaf-lang';
  var lang = C.defaultLang || 'ru';
  try {
    var saved = localStorage.getItem(STORE_KEY);
    if (saved === 'ru' || saved === 'en') lang = saved;
  } catch (e) { /* localStorage недоступен — не страшно */ }

  /* Типографика: неразрывный пробел после коротких предлогов/союзов,
     чтобы они не висели в конце строки (RU и EN), и перед тире. */
  var NBSP = ' ';
  var SHORT = {
    ru: 'с|со|в|во|к|ко|и|а|о|об|у|я|на|не|ни|до|от|по|за|из|без|для|но|же|что|как',
    en: 'a|an|the|to|of|in|on|at|by|for|and|or|is|it|we|i|no|our|your|with'
  };
  var typoRe = {};
  function typo(s, l) {
    if (!s || typeof s !== 'string') return s;
    l = l || lang;
    var re = typoRe[l] || (typoRe[l] = new RegExp('(^|[\\s\\u00A0(«„“"\'/])(' + SHORT[l] + ')\\s+', 'gi'));
    s = s.replace(re, '$1$2' + NBSP).replace(re, '$1$2' + NBSP); // второй проход — для пар «и в»
    return s.replace(/\s+([—–])/g, NBSP + '$1');
  }

  function t(key, l) {
    l = l || lang;
    var dict = C.i18n[l] || {};
    var v = dict[key] != null ? dict[key] : ((C.i18n.ru && C.i18n.ru[key]) || '');
    if (typeof v === 'string') v = v.replace('{year}', new Date().getFullYear()); // год в подвале — сам
    return /^meta\./.test(key) ? v : typo(v, l);
  }
  function pick(v) { return (v && typeof v === 'object') ? (v[lang] || v.ru) : v; }
  function isLive(url) { return url && url !== '#'; }
  function caseUrl(c) { return (lang === 'en' && c.urlEn) || c.url; } // у работы может быть свой английский адрес
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ------------------------------------------------------------------
     Кейсы
     ------------------------------------------------------------------ */
  var caseRefs = [];
  function casesById(ids) {
    return ids.map(function (id) { return C.cases.filter(function (c) { return c.id === id; })[0]; }).filter(Boolean);
  }
  /* Главная: превью работ в переходах «Лендинги» и «Многостраничные сайты» —
     C.featured.landing и C.featured.multi: первая работа крупно, вторая поверх */
  function buildShots() {
    $$('[data-shots]').forEach(function (box) {
      casesById((C.featured && C.featured[box.getAttribute('data-shots')]) || []).slice(0, 2).forEach(function (c) {
        var shot = el('div', 'shot');
        var img = el('img');
        img.src = BASE + 'assets/cases/preview/' + c.id + '.webp'; // лёгкая копия; нет её — берём обычный скриншот
        img.alt = ''; img.loading = 'lazy'; img.decoding = 'async';
        img.width = 1600; img.height = 900;
        img.onerror = function () {
          img.onerror = function () { shot.remove(); };
          img.src = BASE + c.img;
        };
        shot.appendChild(img);
        box.appendChild(shot);
      });
    });
  }
  /* названия работ под превью и цена «от» первого пакета */
  function fillGates() {
    $$('[data-shot-names]').forEach(function (n) {
      n.textContent = casesById((C.featured && C.featured[n.getAttribute('data-shot-names')]) || []).slice(0, 2)
        .map(function (c) { return (c[lang] || c.ru).title; }).join(', ');
    });
    $$('[data-from]').forEach(function (n) {
      var p = (n.getAttribute('data-from') === 'multi' ? C.plansMulti : C.plans)[0];
      n.textContent = t('from') + NBSP + (lang === 'ru' ? p.rub : p.usd);
    });
  }
  /* Карточка-приглашение в стопке, пока многостраничная работа всего одна */
  function inviteCard() {
    var li = el('li', 'case case--next');
    li.innerHTML =
      '<div class="case__scale"><article class="case__card">' +
        '<div class="case__body">' +
          '<h3 class="case__title" data-i18n="works.inviteTitle"></h3><p class="case__desc" data-i18n="works.inviteText"></p>' +
          '<a class="case__btn" href="' + BASE + 'contacts/" data-i18n="nav.cta"></a>' +
        '</div>' +
        '<div class="case__shot">' +
          '<div class="case__bar" aria-hidden="true"><i></i><i></i><i></i></div>' +
          '<div class="case__frame"></div>' +
        '</div>' +
      '</article></div>';
    $('.case__frame', li).appendChild(scafusEl('hug-knees', 'scafus--next'));
    return li;
  }
  function buildCards(grid, list) {
    list.forEach(function (c, i) {
      var li = el('li', 'case case--' + c.id);
      li.innerHTML =
        '<div class="case__scale">' +
          '<article class="case__card">' +
            '<div class="case__body">' +
              '<div class="case__top"><span class="case__badge" data-i18n="works.concept"></span><p class="case__cat"></p></div>' +
              '<h3 class="case__title"></h3>' +
              '<p class="case__desc"></p>' +
              '<ul class="case__tags"></ul>' +
              '<div class="case__action"></div>' +
            '</div>' +
            '<div class="case__shot">' +
              '<div class="case__bar" aria-hidden="true"><i></i><i></i><i></i></div>' +
              '<div class="case__frame"></div>' +
            '</div>' +
          '</article>' +
        '</div>';

      var frame = $('.case__frame', li);
      var img = el('img');
      img.src = BASE + c.img;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = 1600; img.height = 900;
      img.onerror = function () {
        img.remove();
        var ph = el('div', 'case__ph');
        ph.setAttribute('data-ph', '1');
        frame.appendChild(ph);
        ph.textContent = t('works.shotSoon');
      };
      frame.appendChild(img);

      /* Вся карточка кликабельна: клик мимо кнопки открывает сайт кейса
         в новой вкладке. Для клавиатуры и скринридеров ссылка — сама кнопка. */
      if (isLive(c.url)) {
        var card = $('.case__card', li);
        card.classList.add('is-link');
        card.addEventListener('click', function (e) {
          if (e.target.closest('a')) return;              // кнопка сама откроет ссылку
          if (window.getSelection && String(window.getSelection())) return; // выделяли текст
          var w = window.open(caseUrl(c), '_blank', 'noopener');
          if (w) w.opener = null;
        });
      }

      grid.appendChild(li);
      caseRefs.push({ li: li, data: c, img: img, idx: i });
    });
  }
  /* ------------------------------------------------------------------
     Страницы «Лендинги» и «Многостраничные сайты»: стопка крупных карточек.
     Какие работы — по data-cases="landing|multi" и type в content.js
     ------------------------------------------------------------------ */
  function buildStacks() {
    $$('[data-cases]').forEach(function (stack) {
      var type = stack.getAttribute('data-cases');
      var list = C.cases.filter(function (c) { return (c.type || 'landing') === type; });
      buildCards(stack, list);
      if (type === 'multi' && list.length < 2) stack.appendChild(inviteCard());
      $$('.case', stack).forEach(function (li, i) {
        li.style.setProperty('--i', i); // номер в стопке: отступ от шапки
        var dim = el('div', 'case__dim');
        dim.setAttribute('aria-hidden', 'true');
        $('.case__card', li).appendChild(dim);
      });
    });
  }

  /* ------------------------------------------------------------------
     FAQ: аккордеон из ключей faq.N.q / faq.N.a, открыт максимум один
     ------------------------------------------------------------------ */
  function buildFaq() {
    var list = $('#faqList');
    if (!list) return;
    for (var i = 1; C.i18n.ru['faq.' + i + '.q'] != null; i++) {
      var item = el('div', 'faq__item reveal');
      var h = el('h3', 'faq__q');
      var btn = el('button', 'faq__btn');
      btn.type = 'button';
      btn.id = 'faq-q' + i;
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', 'faq-a' + i);
      var txt = el('span', 'faq__qtext');
      txt.setAttribute('data-i18n', 'faq.' + i + '.q');
      btn.appendChild(txt);
      var ico = el('span', 'faq__ico');
      ico.setAttribute('aria-hidden', 'true');
      btn.appendChild(ico);
      h.appendChild(btn);
      var panel = el('div', 'faq__a');
      panel.id = 'faq-a' + i;
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-labelledby', btn.id);
      panel.hidden = true;
      var inner = el('div', 'faq__inner');
      var p = el('p');
      p.setAttribute('data-i18n', 'faq.' + i + '.a');
      inner.appendChild(p);
      panel.appendChild(inner);
      item.appendChild(h);
      item.appendChild(panel);
      list.appendChild(item);
    }
  }
  function initFaq() {
    var items = $$('.faq__item');
    if (!items.length) return;
    function setOpen(item, open) {
      var btn = $('.faq__btn', item), panel = $('.faq__a', item);
      btn.setAttribute('aria-expanded', String(open));
      item.classList.toggle('is-open', open);
      if (open) {
        panel.hidden = false;
        void panel.offsetHeight; // чтобы переход стартовал с 0
        panel.classList.add('is-open');
      } else {
        panel.classList.remove('is-open');
        if (reduce) { panel.hidden = true; return; }
        clearTimeout(panel._t);
        panel._t = setTimeout(function () {
          if (!panel.classList.contains('is-open')) panel.hidden = true;
        }, 380);
      }
    }
    items.forEach(function (item) {
      $('.faq__btn', item).addEventListener('click', function () {
        var willOpen = !item.classList.contains('is-open');
        items.forEach(function (o) { if (o !== item && o.classList.contains('is-open')) setOpen(o, false); });
        setOpen(item, willOpen);
      });
    });
  }

  function fillCases() {
    caseRefs.forEach(function (r) {
      var d = r.data[lang] || r.data.ru;
      var li = r.li;
      $('.case__cat', li).textContent = t('works.case') + ' ' + pad2(r.idx + 1) + ' · ' + typo(d.cat);
      $('.case__title', li).textContent = d.title;
      $('.case__desc', li).textContent = typo(d.desc);
      var tags = $('.case__tags', li);
      tags.innerHTML = '';
      d.tags.forEach(function (tg) { tags.appendChild(el('li', null, typo(tg))); });

      var act = $('.case__action', li);
      act.innerHTML = '';
      if (isLive(r.data.url)) {
        var a = el('a', 'case__btn');
        a.href = caseUrl(r.data); a.target = '_blank'; a.rel = 'noopener';
        a.appendChild(document.createTextNode(t('works.view') + ' '));
        a.appendChild(el('span', 'visually-hidden', d.title + ' ' + t('works.newTab')));
        act.appendChild(a);
      }
      if (r.img) r.img.alt = (lang === 'ru' ? 'Скриншот сайта ' : 'Screenshot of the ') + d.title + (lang === 'ru' ? '' : ' website');
      var ph = $('[data-ph]', li);
      if (ph) ph.textContent = t('works.shotSoon');
    });
  }

  /* ------------------------------------------------------------------
     Цены
     ------------------------------------------------------------------ */
  var planRefs = [];
  /* <ul class="plans" data-plans="landing"> — пакеты лендингов (C.plans),
     data-plans="multi" — многостраничных сайтов (C.plansMulti) */
  function buildPlans() {
    $$('[data-plans]').forEach(function (list) {
      var src = list.getAttribute('data-plans') === 'multi' ? C.plansMulti : C.plans;
      (src || []).forEach(function (p) { buildPlan(list, p); });
    });
  }
  function buildPlan(list, p) {
    (function () {
      var li = el('li', 'plan reveal' + (p.popular ? ' plan--pop' : ''));
      li.innerHTML =
        (p.popular ? '<span class="plan__badge"></span>' : '') +
        '<h3 class="plan__name"></h3>' +
        '<p class="plan__note"></p>' +
        '<p class="plan__price"><span class="plan__was"><s class="plan__old"></s><span class="plan__save"></span></span><span class="plan__main"></span></p>' +
        '<ul class="plan__list"></ul>' +
        '<dl class="plan__facts"><div><dt class="plan__revs-l"></dt><dd class="plan__revs-v"></dd></div>' +
        '<div><dt class="plan__term-l"></dt><dd class="plan__term-v"></dd></div></dl>' +
        '<a class="btn" href="' + BASE + 'contacts/?plan=' + p.id + '"></a>';
      var big = /premium/.test(p.id);
      li.appendChild(scafusEl(p.pose, 'scafus--price' + (big ? ' scafus--price-lg' : '')));
      list.appendChild(li);

      /* «Премиум»: при наведении на карточку Скафус смешно пружинит (squash & stretch) */
      if (big) {
        li.addEventListener('mouseenter', function () {
          var hop = $('.scafus__hop', li);
          if (!hop || !motion || mqMobile.matches) return;
          hop.classList.remove('is-boing', 'is-hop');
          void hop.offsetWidth;
          hop.classList.add('is-boing');
        });
        li.addEventListener('animationend', function (e) {
          if (e.animationName === 'boing') e.target.classList.remove('is-boing');
        });
      }
      planRefs.push({ li: li, data: p });
    })();
  }

  /* Страница цен: переключатель «Лендинги / Многостраничные сайты» над тарифами.
     Раздел можно открыть ссылкой: prices/#landing и prices/#multi.
     Доступные вкладки (стрелки, Home/End), плавная смена. */
  function initPriceTabs() {
    var bar = $('#priceTabs');
    if (!bar) return;
    var tabs = $$('[role="tab"]', bar);
    var cur = tabs.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    var swapT = 0;
    function panelOf(tab) { return document.getElementById(tab.getAttribute('aria-controls')); }
    function select(tab, focus, now) {
      if (focus) tab.focus();
      if (tab === cur) return;
      var prev = cur; cur = tab;
      tabs.forEach(function (x) {
        var on = x === tab;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
      });
      var from = panelOf(prev), to = panelOf(tab);
      clearTimeout(swapT);
      function show() {
        tabs.forEach(function (x) { if (x !== tab) { var p = panelOf(x); p.hidden = true; p.classList.toggle('is-out', false); } });
        to.hidden = false;
        if (motion && !now) {
          to.classList.add('is-pre');
          void to.offsetWidth; // зафиксировать стартовое состояние
          to.classList.toggle('is-pre', false);
        }
        /* карточки в скрытой панели ещё не «появились» — показываем сразу */
        $$('.reveal', to).forEach(function (n) { n.classList.add('is-in'); });
        if (hasGSAP) ScrollTrigger.refresh();
      }
      if (motion && !now && !from.hidden) { from.classList.add('is-out'); swapT = setTimeout(show, 200); }
      else show();
    }
    tabs.forEach(function (tab, i) {
      tab.tabIndex = tab === cur ? 0 : -1;
      tab.addEventListener('click', function () {
        select(tab);
        if (history.replaceState) history.replaceState(null, '', '#' + tab.id.replace('ptab-', ''));
      });
      tab.addEventListener('keydown', function (e) {
        var n = tabs.length, j = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j === null) return;
        e.preventDefault();
        select(tabs[j], true);
      });
    });
    function fromHash(e) {
      var tab = /^#(landing|multi)$/.test(location.hash) && document.getElementById('ptab-' + location.hash.slice(1));
      if (tab) select(tab, false, !e); // при открытии страницы — сразу, без анимации
    }
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }
  function fillPlans() {
    planRefs.forEach(function (r) {
      var p = r.data, d = p[lang] || p.ru, li = r.li;
      var badge = $('.plan__badge', li);
      if (badge) badge.textContent = t('prices.popular');
      $('.plan__name', li).textContent = d.name;
      $('.plan__note', li).textContent = typo(d.note);
      var priceNow = lang === 'ru' ? p.rub : p.usd;
      var priceOld = lang === 'ru' ? p.rubOld : p.usdOld;
      var was = $('.plan__was', li);
      $('.plan__main', li).textContent = priceNow;
      $('.plan__main', li).setAttribute('aria-label', (priceOld ? t('prices.newLabel') + ': ' : '') + priceNow);
      if (priceOld) {
        was.hidden = false;
        $('.plan__old', li).textContent = priceOld;
        $('.plan__old', li).setAttribute('aria-label', t('prices.oldLabel') + ': ' + priceOld);
        $('.plan__save', li).textContent = lang === 'ru' ? p.rubSave : p.usdSave;
      } else {
        was.hidden = true;
      }
      var ul = $('.plan__list', li);
      ul.innerHTML = '';
      d.features.forEach(function (f) { ul.appendChild(el('li', null, typo(f))); });
      $('.plan__revs-l', li).textContent = t('prices.revs');
      $('.plan__revs-v', li).textContent = d.revs;
      $('.plan__term-l', li).textContent = t('prices.term');
      $('.plan__term-v', li).textContent = d.term;
      var btn = $('.btn', li);
      btn.textContent = t('prices.cta');
      btn.setAttribute('aria-label', t('prices.cta') + ': ' + d.name);
    });
  }

  /* ------------------------------------------------------------------
     Форма заявки (contacts/): Web3Forms, ключ — C.form.accessKey
     ------------------------------------------------------------------ */
  var formRefresh = null;
  function initForm() {
    var form = $('#leadForm');
    if (!form) return;
    var F = {
      name: $('#f-name'), contact: $('#f-contact'), plan: $('#f-plan'),
      msg: $('#f-msg'), consent: $('#f-consent')
    };
    var send = $('.form__send', form), fail = $('#formFail'), ok = $('#formOk');
    var types = $$('input[name="type"]', form);
    var groups = { landing: C.plans, multi: C.plansMulti };
    var errors = {}, busy = false, failKey = null, sentPlan = null;

    function planById(id) {
      var found = null;
      Object.keys(groups).forEach(function (g) {
        groups[g].forEach(function (p) { if (p.id === id) found = { type: g, data: p }; });
      });
      return found;
    }
    function typeValue() { return types.filter(function (r) { return r.checked; })[0].value; }
    function setType(v) { types.forEach(function (r) { r.checked = r.value === v; }); }
    function planLabel(p, l) { return p[l].name + ', ' + (l === 'ru' ? p.rub : p.usd); }

    function fillPlanSelect(value) {
      F.plan.innerHTML = '';
      F.plan.appendChild(new Option(t('form.plan.none'), ''));
      Object.keys(groups).forEach(function (g) {
        var og = el('optgroup');
        og.label = t('prices.tab.' + g);
        groups[g].forEach(function (p) { og.appendChild(new Option(planLabel(p, lang), p.id)); });
        F.plan.appendChild(og);
      });
      F.plan.value = value || '';
    }

    /* ---------- проверка ---------- */
    function contactProblem(v) {
      if (!v) return 'form.err.contact';
      var tg = /^(@|(https?:\/\/)?(t\.me|telegram\.me)\/)?[a-z][a-z0-9_]{3,31}\/?$/i.test(v);
      var digits = v.replace(/\D/g, '').length;
      var tel = /^\+?[\d\s().\-]+$/.test(v) && digits >= 7 && digits <= 15;
      return tg || tel ? null : 'form.err.contactBad';
    }
    var checks = {
      name: function () { return F.name.value.trim() ? null : 'form.err.name'; },
      contact: function () { return contactProblem(F.contact.value.trim()); },
      consent: function () { return F.consent.checked ? null : 'form.err.consent'; }
    };
    function paint(k) {
      var box = document.getElementById(F[k].id + '-err'), key = errors[k];
      box.hidden = !key;
      box.textContent = key ? t(key) : '';
      if (key) F[k].setAttribute('aria-invalid', 'true'); else F[k].removeAttribute('aria-invalid');
    }
    function check(k) { errors[k] = checks[k](); paint(k); return !errors[k]; }
    Object.keys(checks).forEach(function (k) {
      /* ошибку показываем после отправки, убираем сразу, как поле исправили */
      F[k].addEventListener(k === 'consent' ? 'change' : 'input', function () { if (errors[k]) check(k); });
    });

    F.plan.addEventListener('change', function () {
      var p = planById(F.plan.value);
      if (p) setType(p.type);
    });
    types.forEach(function (r) {
      r.addEventListener('change', function () {
        var p = planById(F.plan.value);
        if (p && p.type !== typeValue()) F.plan.value = '';
      });
    });

    /* ---------- состояния ---------- */
    function showFail(key) {
      failKey = key;
      fail.innerHTML = '';
      if (!key) return;
      fail.appendChild(el('p', null, t(key)));
      var tg = C.contacts.filter(function (c) { return c.id === 'telegram'; })[0];
      if (tg) {
        var a = el('a', null, 'Telegram ' + tg.handle);
        a.href = tg.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        fail.appendChild(a);
      }
    }
    function setBusy(on) {
      busy = on;
      send.disabled = on;
      send.textContent = t(on ? 'form.sending' : 'form.send');
    }
    function paintOk() {
      var box = $('#formOkPlan');
      box.hidden = !sentPlan;
      box.textContent = sentPlan ? t('form.okPlan') + ' ' + planLabel(sentPlan.data, lang) : '';
    }
    function showOk(plan) {
      sentPlan = plan;
      paintOk();
      form.hidden = true;
      ok.hidden = false;
      ok.focus({ preventScroll: true });
      ok.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      showFail(null);
      var bad = Object.keys(checks).filter(function (k) { return !check(k); });
      if (bad.length) { F[bad[0]].focus(); return; }
      if (form.elements.botcheck.checked) return; // ловушка сработала: это бот
      var key = C.form && C.form.accessKey;
      if (!key) { showFail('form.err.off'); return; }

      /* письмо всегда на русском: его читаем мы */
      var plan = planById(F.plan.value);
      var typeNames = { landing: 'Лендинг', multi: 'Многостраничный сайт', unknown: 'Не знает' };
      var body = {
        access_key: key,
        subject: 'Заявка с сайта: ' + F.name.value.trim() + (plan ? ', пакет «' + plan.data.ru.name + '»' : ''),
        from_name: 'Сайт SCAFUS',
        'Имя': F.name.value.trim(),
        'Как связаться': F.contact.value.trim(),
        'Тип сайта': typeNames[typeValue()],
        'Пакет': plan ? typeNames[plan.type] + ' · ' + planLabel(plan.data, 'ru') : 'Не выбран',
        'Задача': F.msg.value.trim() || 'Не заполнено',
        'Язык сайта': lang.toUpperCase(),
        'Согласие на обработку данных': 'Да'
      };
      setBusy(true);
      var ctl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (r.ok && d.success) { form.reset(); fillPlanSelect(''); showOk(plan); }
          else showFail(r.status === 429 ? 'form.err.limit' : 'form.err.send');
        });
      }).catch(function () {
        showFail('form.err.net');
      }).then(function () {
        clearTimeout(timer);
        setBusy(false);
      });
    });
    $('#formAgain').addEventListener('click', function () {
      ok.hidden = true;
      form.hidden = false;
      F.name.focus();
    });

    formRefresh = function () {
      fillPlanSelect(F.plan.value);
      setBusy(busy);
      Object.keys(checks).forEach(function (k) { if (errors[k]) paint(k); });
      if (failKey) showFail(failKey);
      paintOk();
    };

    /* пришли с кнопки пакета: contacts/?plan=standard */
    var q = /[?&]plan=([\w-]+)/.exec(location.search);
    var chosen = q && planById(q[1]);
    fillPlanSelect(chosen ? q[1] : '');
    if (chosen) setType(chosen.type);
  }

  /* ------------------------------------------------------------------
     Контакты (CTA + футер)
     ------------------------------------------------------------------ */
  function fillContacts() {
    var list = $('#contacts-list'), foot = $('#footer-contacts');
    if (list) list.innerHTML = '';
    if (foot) foot.innerHTML = '';
    /* «Напишите нам» на главной: первой стоит такая же карточка со ссылкой на форму */
    if (list && list.hasAttribute('data-form')) {
      var form = el('a', 'contact'), head = el('span', 'contact__label', t('form.send'));
      form.href = list.getAttribute('data-form') + (location.protocol === 'file:' ? 'index.html' : '');
      head.appendChild(el('span', null, '→'));
      form.appendChild(head);
      form.appendChild(el('span', 'contact__handle', t('form.where')));
      list.appendChild(el('li')).appendChild(form);
    }
    C.contacts.forEach(function (c) {
      var live = isLive(c.url);
      var label = pick(c.label);
      var newTab = live && !/^mailto:|^tel:/.test(c.url);

      /* Пока контакт не готов (url '#') — это не ссылка, а плашка с пометкой «скоро»:
         никаких битых href="#". Как только в content.js появится адрес — станет ссылкой. */
      if (list) {
        var li = el('li');
        var a = el(live ? 'a' : 'div', 'contact' + (live ? '' : ' is-soon'));
        if (live) {
          a.href = c.url;
          if (newTab) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        }
        var l = el('span', 'contact__label', label);
        if (live) l.appendChild(el('span', null, '→'));
        a.appendChild(l);
        a.appendChild(el('span', 'contact__handle', c.handle));
        if (!live) a.appendChild(el('span', 'contact__soon', t('contacts.soon')));
        li.appendChild(a);
        list.appendChild(li);
      }
      if (foot) {
        var fl = el('li');
        var fa = el(live ? 'a' : 'span', live ? null : 'is-soon', label);
        if (live) {
          fa.href = c.url;
          if (newTab) { fa.target = '_blank'; fa.rel = 'noopener noreferrer'; }
        }
        fl.appendChild(fa);
        foot.appendChild(fl);
      }
    });
  }

  /* ------------------------------------------------------------------
     Применить язык ко всему сайту
     ------------------------------------------------------------------ */
  function applyLang() {
    root.lang = lang;
    var mp = page === 'home' ? 'meta.' : 'meta.' + page + '.';
    document.title = t(mp + 'title');
    var md = $('meta[name="description"]');
    if (md) md.setAttribute('content', t(mp + 'desc'));

    $$('[data-i18n]').forEach(function (n) { n.textContent = t(n.getAttribute('data-i18n')); });
    $$('[data-i18n-aria]').forEach(function (n) { n.setAttribute('aria-label', t(n.getAttribute('data-i18n-aria'))); });
    $$('img[data-alt]').forEach(function (img) {
      var a = C.alts[img.getAttribute('data-alt')];
      img.alt = a ? (a[lang] || a.ru) : '';
    });
    $$('.lang__btn').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    var logoLabel = page === 'home' ? (lang === 'ru' ? 'SCAFUS. — наверх' : 'SCAFUS. — back to top') : (lang === 'ru' ? 'SCAFUS. — на главную' : 'SCAFUS. — home');
    $$('a.logo').forEach(function (a) { a.setAttribute('aria-label', a.hasAttribute('data-top') ? (lang === 'ru' ? 'SCAFUS. — наверх' : 'SCAFUS. — back to top') : logoLabel); });
    var nav = $('#nav');
    if (nav) nav.setAttribute('aria-label', lang === 'ru' ? 'Основная навигация' : 'Main navigation');

    fillCases();
    fillPlans();
    fillContacts();
    fillGates();
    setDemoLang(lang, false);
    if (formRefresh) formRefresh();
    if (meetRefresh) meetRefresh();
  }

  /* ------------------------------------------------------------------
     Карточка 04 «Два языка»: свой переключатель меняет язык только в ней.
     Смена языка всего сайта переключает и её (без анимации).
     ------------------------------------------------------------------ */
  var demoLang = null, demoTimer = null;
  function setDemoLang(l, animate) {
    var box = document.getElementById('whyDemo');
    if (!box) return;
    $$('[data-demo-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-demo-lang') === l)); });
    var changed = l !== demoLang;
    demoLang = l;
    function swap() {
      box.setAttribute('lang', l);
      Array.prototype.forEach.call(box.querySelectorAll('[data-i18n]'), function (n) {
        n.textContent = t(n.getAttribute('data-i18n'), l);
      });
    }
    clearTimeout(demoTimer);
    if (!animate || reduce || !changed) {
      box.classList.remove('is-out', 'is-pre');
      swap();
      return;
    }
    box.classList.remove('is-pre');
    box.classList.add('is-out');
    demoTimer = setTimeout(function () {
      swap();
      box.classList.remove('is-out');
      box.classList.add('is-pre');
      void box.offsetWidth; // зафиксировать стартовую позицию снизу
      box.classList.remove('is-pre');
    }, 220);
  }
  function initDemoLang() {
    $$('[data-demo-lang]').forEach(function (b) {
      b.addEventListener('click', function () { setDemoLang(b.getAttribute('data-demo-lang'), true); });
    });
  }

  function setLang(l) {
    if (l === lang) return;
    lang = l;
    try { localStorage.setItem(STORE_KEY, l); } catch (e) { /* ignore */ }
    applyLang();
    sizeInvite();
    if (hasGSAP) ScrollTrigger.refresh();
  }

  /* ------------------------------------------------------------------
     Скафус: сборка, появление, подпрыгивание
     ------------------------------------------------------------------ */
  function scafusEl(pose, cls) {
    var d = el('div', 'scafus ' + (cls || ''));
    d.setAttribute('data-pose', pose);
    return d;
  }

  var scafusIO = null;
  function initScafus() {
    if ('IntersectionObserver' in window) {
      scafusIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); scafusIO.unobserve(e.target); }
        });
      }, { threshold: 0.25, rootMargin: '0px 0px -6% 0px' });
    }

    $$('.scafus').forEach(function (s) {
      if (s.getAttribute('data-ready')) return;
      s.setAttribute('data-ready', '1');
      var pose = s.getAttribute('data-pose');
      var delay = parseInt(s.getAttribute('data-delay') || '0', 10);
      s.style.setProperty('--delay', delay + 'ms');

      var plop = el('div', 'scafus__plop');
      var hop = el('div', 'scafus__hop');
      var img = el('img', 'scafus__img');
      img.src = BASE + 'assets/scafus/scafus-' + pose + '.png';
      img.setAttribute('data-alt', pose);
      img.decoding = 'async';
      if (!s.hasAttribute('data-eager')) img.loading = 'lazy';
      img.draggable = false;
      img.onerror = function () { s.classList.add('is-broken'); };
      hop.appendChild(img);
      plop.appendChild(hop);
      s.appendChild(plop);

      var sec = s.closest('section');
      var onLight = s.hasAttribute('data-shadow') || (sec && sec.classList.contains('light'));
      if (onLight) {
        s.classList.add('scafus--light');
        s.appendChild(el('span', 'scafus__shadow'));
      }

      /* подпрыгивание при наведении (десктоп) */
      function doHop() {
        if (!motion || mqMobile.matches) return;
        hop.classList.remove('is-hop');
        void hop.offsetWidth; // перезапуск анимации
        hop.classList.add('is-hop');
      }
      s.addEventListener('mouseenter', doHop);
      if (s.classList.contains('scafus--meet')) s.addEventListener('click', doHop);
      hop.addEventListener('animationend', function (e) {
        if (e.animationName === 'hop') hop.classList.remove('is-hop');
      });

      if (s.classList.contains('scafus--hero')) return; // им управляет интро
      if (!motion || !scafusIO) s.classList.add('is-in');
      else scafusIO.observe(s);
    });
  }

  /* ------------------------------------------------------------------
     Появление текста
     ------------------------------------------------------------------ */
  function initReveal() {
    var items = $$('.reveal, .gate__shots');
    if (!motion || !('IntersectionObserver' in window)) {
      items.forEach(function (n) { n.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target;
        /* небольшой каскад для соседей */
        var sibs = n.parentElement ? $$(':scope > .reveal', n.parentElement) : [n];
        var idx = Math.max(0, sibs.indexOf(n));
        n.style.transitionDelay = Math.min(idx * 90, 360) + 'ms';
        n.classList.add('is-in');
        io.unobserve(n);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (n) { io.observe(n); });
  }

  function initCounters() {
    var nums = $$('[data-count]');
    if (!motion || !('IntersectionObserver' in window)) return;
    nums.forEach(function (n) { n.textContent = '0'; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = e.target, to = parseInt(n.getAttribute('data-count'), 10), t0 = null, dur = 1500;
        function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min(1, (ts - t0) / dur);
          var eased = 1 - Math.pow(1 - p, 3);
          n.textContent = String(Math.round(to * eased));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        io.unobserve(n);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ------------------------------------------------------------------
     Шёлковые складки в сиреневых блоках с ценой (главная, «Лендинги», «Сайты»).
     Складка = тонкая белая дуга (SVG) + мягкая тень и свет вдоль неё (маленький canvas,
     растянутый на весь блок: рисуется один раз, покачивается уже готовая картинка).
     Дуга — 4 точки кривой Безье в долях блока; w — ширина тени в px, k — её сила.
     ------------------------------------------------------------------ */
  var FOLDS = {
    home: {
      wide: [
        { p: [-.06, .70, .26, 1.28, .40, .62, .60, -.12], w: 150, k: 1 },
        { p: [.22, 1.14, .46, .58, .74, .92, 1.07, .60], w: 130, k: .9 },
        { p: [-.06, .20, .30, -.10, .62, .16, 1.07, .98], w: 170, k: .7 },
        { p: [.58, 1.14, .70, .70, .92, .42, .97, -.14], w: 120, k: .8 }
      ],
      tall: [
        { p: [-.12, .62, .50, .68, .92, .36, .98, -.08], w: 100, k: 1 },
        { p: [-.12, .44, .30, .56, .80, .66, 1.14, .44], w: 90, k: .8 },
        { p: [.14, 1.08, .42, .92, .88, 1.00, 1.14, .74], w: 90, k: .9 }
      ]
    },
    landings: {
      wide: [
        { p: [.34, -.14, .44, .46, .66, .60, 1.07, .34], w: 150, k: 1 },
        { p: [-.06, .92, .34, .70, .56, 1.02, .80, -.14], w: 140, k: .9 },
        { p: [.30, 1.14, .50, .78, .82, .86, 1.07, 1.02], w: 110, k: .8 },
        { p: [-.06, .10, .24, .02, .44, .30, .56, 1.14], w: 160, k: .6 }
      ],
      tall: [
        { p: [.66, -.08, .72, .24, .92, .32, 1.14, .28], w: 100, k: 1 },
        { p: [-.12, .96, .46, 1.00, .94, .74, 1.02, -.08], w: 90, k: .9 },
        { p: [-.12, .66, .36, .66, .80, .72, 1.06, 1.10], w: 90, k: .8 }
      ]
    },
    sites: {
      wide: [
        { p: [-.06, .98, .30, 1.06, .74, .70, .88, -.14], w: 160, k: 1 },
        { p: [.50, -.14, .54, .40, .78, .56, 1.07, .52], w: 130, k: .9 },
        { p: [.16, 1.14, .48, .66, .80, 1.10, 1.07, .78], w: 120, k: .8 },
        { p: [.40, 1.14, .50, .60, .62, .20, 1.07, .08], w: 150, k: .7 }
      ],
      tall: [
        { p: [-.12, .74, .42, .84, 1.00, .64, 1.00, -.08], w: 100, k: 1 },
        { p: [.30, 1.08, .52, .78, .76, .70, 1.14, .74], w: 90, k: .9 },
        { p: [-.12, 1.02, .30, .84, .66, .98, 1.14, .92], w: 80, k: .7 }
      ]
    }
  };
  function initFolds() {
    var NS = 'http://www.w3.org/2000/svg', PAD = 24; // запас за краем, чтобы покачивание не открывало кромку
    var items = $$('.gate--prices, .band').map(function (box) {
      var wrap = el('div', 'folds');
      wrap.setAttribute('aria-hidden', 'true');
      box.insertBefore(wrap, box.firstChild);
      return { box: box, wrap: wrap, set: FOLDS[page] || FOLDS.home, folds: [], size: '' };
    });
    if (!items.length) return;

    function build(it, n) {
      it.wrap.textContent = '';
      it.folds = [];
      for (var i = 0; i < n; i++) {
        var f = el('div', 'fold'), cv = el('canvas'), svg = document.createElementNS(NS, 'svg');
        var lines = ['fold__glow', 'fold__line'].map(function (c) {
          var p = svg.appendChild(document.createElementNS(NS, 'path'));
          p.setAttribute('class', c);
          p.setAttribute('pathLength', '1');
          return p;
        });
        f.appendChild(cv); f.appendChild(svg);
        it.wrap.appendChild(f);
        it.folds.push({ cv: cv, svg: svg, lines: lines });
      }
    }
    /* тень с одной стороны дуги, свет с другой; обе плавно гаснут */
    function shade(cv, c, W, H, w, k) {
      var step = W < 768 ? 4 : 6, N = 36, xs = [], ys = [], i, x, y;
      for (i = 0; i <= N; i++) {
        var s = i / N, q = 1 - s, a = q * q * q, b = 3 * q * q * s, d = 3 * q * s * s, e = s * s * s;
        xs.push(a * c[0] + b * c[2] + d * c[4] + e * c[6]);
        ys.push(a * c[1] + b * c[3] + d * c[5] + e * c[7]);
      }
      cv.width = Math.ceil(W / step); cv.height = Math.ceil(H / step);
      var ctx = cv.getContext('2d'), img = ctx.createImageData(cv.width, cv.height), o = 0;
      for (y = 0; y < cv.height; y++) for (x = 0; x < cv.width; x++, o += 4) {
        var px = (x + .5) * step, py = (y + .5) * step, best = 1e12, sign = 0, at = 0;
        for (i = 0; i < N; i++) {
          var vx = xs[i + 1] - xs[i], vy = ys[i + 1] - ys[i], ux = px - xs[i], uy = py - ys[i];
          var t0 = Math.max(0, Math.min(1, (ux * vx + uy * vy) / (vx * vx + vy * vy)));
          var dx = ux - vx * t0, dy = uy - vy * t0, dd = dx * dx + dy * dy;
          if (dd < best) { best = dd; sign = vx * uy - vy * ux; at = (i + t0) / N; }
        }
        var dist = Math.sqrt(best), dark = sign > 0, r = dist / (dark ? w : w * .8);
        /* широкая мягкая тень + узкая глубокая у самого изгиба */
        var v = (.68 * Math.exp(-r * r * 1.6 - r * .6) + .32 * Math.exp(-r * 5)) * Math.min(1, dist / 9) * k * (.72 + .28 * Math.sin(at * 7 + 1));
        img.data[o] = dark ? 108 : 234; img.data[o + 1] = dark ? 78 : 227; img.data[o + 2] = dark ? 214 : 255;
        img.data[o + 3] = Math.round(v * (dark ? 150 : 158));
      }
      ctx.putImageData(img, 0, 0);
    }
    function draw(it) {
      var W = it.box.clientWidth, H = it.box.clientHeight, size = W + 'x' + H;
      if (!W || size === it.size) return;
      it.size = size;
      var set = W > H * 1.15 ? it.set.wide : it.set.tall;
      if (it.folds.length !== set.length) build(it, set.length);
      set.forEach(function (s, i) {
        var f = it.folds[i], c = s.p.map(function (v, n) { return +(v * (n % 2 ? H : W) + PAD).toFixed(1); });
        f.svg.setAttribute('viewBox', '0 0 ' + (W + PAD * 2) + ' ' + (H + PAD * 2));
        f.lines.forEach(function (l) { l.setAttribute('d', 'M' + c[0] + ' ' + c[1] + 'C' + c.slice(2).join(' ')); });
        shade(f.cv, c, W + PAD * 2, H + PAD * 2, s.w, s.k);
      });
    }
    function each(target, fn) { items.forEach(function (it) { if (it.box === target) fn(it); }); }

    if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) {
      items.forEach(function (it) { draw(it); it.wrap.classList.add('is-in'); });
      return;
    }
    var ro = new ResizeObserver(function (es) { es.forEach(function (e) { each(e.target, draw); }); });
    /* считаем складки заранее, за экран до блока */
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { ro.observe(e.target); near.unobserve(e.target); } });
    }, { rootMargin: '100% 0px' });
    /* is-in — прорисовка один раз, is-live — покачивание, только пока блок на экране */
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        each(e.target, function (it) {
          if (e.intersectionRatio >= .3) { draw(it); void it.wrap.offsetWidth; it.wrap.classList.add('is-in'); }
          it.wrap.classList.toggle('is-live', e.isIntersecting);
        });
      });
    }, { threshold: [0, .3] });
    items.forEach(function (it) {
      if (!motion) it.wrap.classList.add('is-in');
      near.observe(it.box); seen.observe(it.box);
    });
  }

  /* ------------------------------------------------------------------
     Шапка, меню, язык, якоря
     ------------------------------------------------------------------ */
  var lenis = null;

  function initHeader() {
    var hdr = $('#hdr'), burger = $('#burger');
    if (!hdr || !burger) return;
    function onScroll() { hdr.classList.toggle('is-scrolled', window.scrollY > 12); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Маленький Скафус у логотипа: машет при наведении и фокусе с клавиатуры */
    var logoA = $('.logo', hdr), mini = $('.logo__scafus', hdr);
    if (motion && mini) {
      var wave = function () { mini.classList.add('is-hi'); };
      if (canHover) logoA.addEventListener('mouseenter', wave);
      logoA.addEventListener('focus', function () { if (logoA.matches(':focus-visible')) wave(); });
      mini.addEventListener('animationend', function () { mini.classList.remove('is-hi'); });
    }

    function closeMenu() {
      hdr.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
    burger.addEventListener('click', function () {
      var open = !hdr.classList.contains('is-open');
      hdr.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && hdr.classList.contains('is-open')) { closeMenu(); burger.focus(); }
    });
    $$('.nav a').forEach(function (a) { a.addEventListener('click', closeMenu); });

    $$('.lang__btn').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });

    /* Якоря: плавный скролл через Lenis + перенос фокуса для клавиатуры */
    $$('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href');
        if (id.length < 2) return;
        var target = document.getElementById(id.slice(1));
        if (!target) return;
        e.preventDefault();
        var offset = id === '#top' ? 0 : -(hdr.offsetHeight + 12);
        if (lenis) lenis.scrollTo(id === '#top' ? 0 : target, { offset: offset, duration: 1.3 });
        else if (id === '#top') window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        if (history.replaceState) history.replaceState(null, '', id);
      });
    });
  }

  function initLenis() {
    if (!window.Lenis || !motion || isMobile) return;
    try {
      lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    } catch (e) { lenis = null; return; }
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(time) { lenis.raf(time); requestAnimationFrame(raf); })(0);
    }
  }

  /* ------------------------------------------------------------------
     HERO: леса → кладка по этажам → точка → леса растворяются → Скафус
     ------------------------------------------------------------------ */
  function showHeroScafus() {
    var s = $('.scafus--hero');
    if (s) s.classList.add('is-in');
  }

  function buildScaffold(floors, withBraces) {
    var scaf = $('#scaf'), stage = $('.hero__stage');
    var letters = $$('.hero__logo .hl:not(.hl--dot)');
    var dot = $('.hero__logo .hl--dot');
    scaf.innerHTML = '';
    var sr = scaf.getBoundingClientRect();
    var W = sr.width, H = sr.height;
    var first = letters[0].getBoundingClientRect();
    var lb = first.bottom - sr.top;        // низ букв в координатах лесов
    var lt = first.top - sr.top;           // верх букв
    var floorH = (lb - lt) / floors;

    /* стойки: левый край каждой буквы + правый край последней + за точкой */
    var xs = letters.map(function (l) { return l.getBoundingClientRect().left - sr.left; });
    xs.push(letters[letters.length - 1].getBoundingClientRect().right - sr.left);
    xs.push(dot.getBoundingClientRect().right - sr.left + 6);

    var out = { v: [], h: [], x: [], n: [], level: null, tag: null, base: 0, floorH: floorH };

    xs.forEach(function (x) {
      var v = el('i', 'scaf__v'); v.style.left = x + 'px';
      scaf.appendChild(v); out.v.push(v);
    });
    /* ригели снизу вверх: по границам этажей + верхний над буквами */
    var ys = [];
    for (var k = 0; k <= floors; k++) ys.push(lb - k * floorH);
    ys.push(Math.max(4, lt - (sr.top - sr.top) - floorH * 0.35));
    ys.forEach(function (y) {
      var h = el('i', 'scaf__h'); h.style.top = y + 'px';
      scaf.appendChild(h); out.h.push(h);
    });
    /* диагональные связи в пролётах */
    if (withBraces) {
      for (var b = 0; b < xs.length - 1; b++) {
        for (var f = 0; f < floors; f++) {
          var x1 = xs[b], x2 = xs[b + 1];
          var yb = ys[f], yt = ys[f + 1];
          var up = (b + f) % 2 === 0;
          var sx = up ? x1 : x1, sy = up ? yb : yt, ex = x2, ey = up ? yt : yb;
          var dx = ex - sx, dy = ey - sy;
          var len = Math.sqrt(dx * dx + dy * dy);
          var ang = Math.atan2(dy, dx) * 180 / Math.PI;
          var d = el('i', 'scaf__x');
          d.style.left = sx + 'px'; d.style.top = sy + 'px'; d.style.width = len + 'px';
          d.setAttribute('data-rot', ang);
          scaf.appendChild(d); out.x.push(d);
        }
      }
    }
    /* хомуты на пересечениях */
    xs.forEach(function (x) {
      ys.forEach(function (y) {
        var n = el('i', 'scaf__node'); n.style.left = x + 'px'; n.style.top = y + 'px';
        scaf.appendChild(n); out.n.push(n);
      });
    });
    /* нивелирная планка */
    var level = el('i', 'scaf__level');
    var tag = el('span', 'scaf__tag', 'LVL 00');
    level.appendChild(tag);
    scaf.appendChild(level);
    out.level = level; out.tag = tag;
    out.base = lb - H; // y-смещение планки к низу букв (bottom:0 → низ лесов)
    return out;
  }

  function runIntro() {
    var hero = $('.hero');
    var logo = $('.hero__logo');
    var fills = $$('.hero__logo .hl__fill');
    var ins = $$('.hero__logo .hl__in');
    var ghosts = $$('.hero__logo .hl__ghost');
    var dot = $('.hero__logo .hl__dot');
    var masks = $$('.hero .mask__in');
    var cue = $('.hero__scroll');
    var sHero = $('.scafus--hero');

    var floors = isMobile ? 2 : 4;
    var S = buildScaffold(floors, !isMobile);

    /* начальные состояния — сразу инлайном, затем снимаем CSS-скрытие */
    gsap.set(S.v, { scaleY: 0 });
    gsap.set(S.h, { scaleX: 0 });
    S.x.forEach(function (d) { gsap.set(d, { rotation: parseFloat(d.getAttribute('data-rot')), scaleX: 0 }); });
    gsap.set(S.n, { scale: 0 });
    gsap.set(S.level, { y: S.base, scaleX: 0 });
    /* y: 0 — сбрасываем CSS-сдвиг, который GSAP иначе прочитал бы как y */
    gsap.set(fills, { y: 0, yPercent: 100 });
    gsap.set(ins, { y: 0, yPercent: -100 });
    gsap.set(ghosts, { opacity: 0 });
    gsap.set(dot, { opacity: 0 });
    gsap.set(masks, { y: 0, yPercent: 110 });
    gsap.set(cue, { opacity: 0 });
    var off = sHero ? (window.innerWidth - sHero.getBoundingClientRect().left + 30) : 0;
    if (sHero) gsap.set(sHero, { x: off, rotation: 28, opacity: 1, transformOrigin: '50% 100%' });
    logo.classList.add('is-building'); // слои «контур + заливка с маской» нужны только на время интро
    root.classList.add('intro-done');

    try { sessionStorage.setItem('scaf-intro-seen', '1'); } catch (e) { /* ignore */ }

    /* Всё интро ≈ 3 секунды */
    var tl = gsap.timeline({ delay: 0.1 });
    var q = isMobile ? 0.8 : 1; // на телефоне ещё короче

    tl.to(S.v, { scaleY: 1, duration: 0.55 * q, ease: 'power3.inOut', stagger: 0.045 * q }, 0)
      .to(S.h, { scaleX: 1, duration: 0.5 * q, ease: 'power3.inOut', stagger: 0.05 * q }, 0.18 * q)
      // диагональных распорок на телефоне нет — пустой список не отдаём GSAP (иначе предупреждение в консоли)
      .add(S.x.length ? gsap.to(S.x, { scaleX: 1, duration: 0.3, ease: 'power2.out', stagger: { each: 0.01, from: 'random' } }) : function () {}, 0.4)
      .to(S.n, { scale: 1, duration: 0.25, ease: 'back.out(3)', stagger: { each: 0.006, from: 'random' } }, 0.45 * q)
      .to(ghosts, { opacity: 1, duration: 0.4, stagger: 0.04 }, 0.45 * q)
      .to(S.level, { scaleX: 1, duration: 0.35, ease: 'power3.out' }, 0.55 * q);

    var T = 0.75 * q, stepDur = 0.3, gap = 0.32 * q;
    for (var k = 1; k <= floors; k++) {
      (function (k, at) {
        var pct = 100 - k * (100 / floors);
        tl.to(S.level, { y: S.base - k * S.floorH, duration: stepDur, ease: 'power2.inOut' }, at)
          .to(fills, { yPercent: pct, duration: stepDur, ease: 'power2.inOut', stagger: 0.035 }, at)
          .to(ins, { yPercent: -pct, duration: stepDur, ease: 'power2.inOut', stagger: 0.035 }, at)
          .call(function () { S.tag.textContent = 'LVL ' + pad2(k); }, null, at + stepDur * 0.6);
      })(k, T + (k - 1) * gap);
    }
    var end = T + (floors - 1) * gap + stepDur;

    var lines = [].concat(S.v, S.h, S.x, S.n);
    tl.to(S.level, { opacity: 0, duration: 0.25 }, end)
      .set(dot, { opacity: 1, y: -window.innerHeight * 0.4 }, end - 0.1)
      .to(dot, { y: 0, duration: 0.6, ease: 'bounce.out' }, end - 0.1)
      .to(ghosts, { opacity: 0, duration: 0.3 }, end + 0.1)
      .to(lines, { opacity: 0, y: -10, duration: 0.4, ease: 'power2.in', stagger: { each: 0.004, from: 'random' } }, end + 0.15)
      /* буквы собраны: убираем маску, сдвиги и контур — остаётся один чистый текст */
      .call(function () {
        logo.classList.remove('is-building');
        gsap.set(fills.concat(ins, ghosts), { clearProps: 'all' });
      }, null, end + 0.45)
      .set('#scaf', { display: 'none' })
      .to(masks, { yPercent: 0, duration: 0.7, ease: 'power4.out', stagger: 0.1 }, end + 0.2)
      .to(cue, { opacity: 1, duration: 0.5 }, end + 0.5);

    if (sHero) {
      tl.to(sHero, { x: 0, rotation: -7, duration: 0.5, ease: 'power3.out' }, end + 0.2)
        .to(sHero, { rotation: 0, duration: 0.6, ease: 'elastic.out(1, 0.45)' })
        .call(function () {
          sHero.classList.add('no-plop');
          sHero.classList.add('is-in');   // включает «машет» + покачивание
        });
    }

    /* Нетерпеливый пользователь: ускоряем интро */
    function hurry() {
      tl.timeScale(4);
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { window.removeEventListener(ev, hurry); });
    }
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { window.addEventListener(ev, hurry, { passive: true }); });
    tl.eventCallback('onComplete', function () {
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (ev) { window.removeEventListener(ev, hurry); });
      $('#scaf').innerHTML = '';
    });

  }

  function initHero() {
    if (!$('.hero')) { root.classList.add('intro-done'); return; } // интро с лесами — только на главной
    /* Лёгкий параллакс hero при скролле (только десктоп) */
    if (motion && hasGSAP && !isMobile) {
      gsap.to('.hero__inner', {
        yPercent: 14, opacity: 0.3, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
    if (!motion || !hasGSAP || failsafeFired || introSeen) {
      root.classList.add('intro-done');
      var s = $('.scafus--hero');
      if (s && introSeen) s.classList.add('no-plop'); // повторный заход: сразу стоит и машет
      showHeroScafus();
      return;
    }
    /* ждём шрифты, чтобы леса встали точно по буквам */
    var started = false;
    function go() { if (started) return; started = true; runIntro(); }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(go);
      setTimeout(go, 1500);
    } else {
      go();
    }
  }

  /* ------------------------------------------------------------------
     Стопка работ (landings/ и sites/): наезд, наклон, параллакс скриншота
     ------------------------------------------------------------------ */
  /* карточка-приглашение — того же размера, что и карточка работы перед ней
     (на телефоне текста в ней меньше, и работа выглядывала бы снизу) */
  function sizeInvite() {
    $$('.stack .case--next').forEach(function (li) {
      var prev = li.previousElementSibling;
      if (prev) $('.case__card', li).style.minHeight = $('.case__card', prev).offsetHeight + 'px';
    });
  }
  function initStacks() {
    sizeInvite();
    window.addEventListener('resize', sizeInvite);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeInvite);
    $$('.stack').forEach(function (stack) {
      var items = $$('.case', stack);

      /* предыдущая карточка уменьшается и темнеет, пока следующая наезжает.
         Телефон — облегчённо (sticky из CSS, отступы 12px + 10px на карточку) */
      if (motion && hasGSAP) {
        var hdrH = $('#hdr') ? $('#hdr').offsetHeight : 0;
        items.forEach(function (li, i) {
          var next = items[i + 1];
          if (!next) return;
          var stickTop = isMobile ? hdrH + 12 + (i + 1) * 10 : hdrH + 28 + (i + 1) * 18;
          var tl = gsap.timeline({
            scrollTrigger: { trigger: next, start: 'top bottom', end: 'top ' + stickTop + 'px', scrub: true }
          });
          tl.to($('.case__scale', li), { scale: 0.94, ease: 'none' }, 0)
            .to($('.case__dim', li), { opacity: 0.38, ease: 'none' }, 0);
        });
      }

      if (isMobile || !motion || !canHover) return;

      items.forEach(function (li) {
        var card = $('.case__card', li), frame = $('.case__frame', li);
        var raf = 0, mx = 0, my = 0;
        function apply() {
          raf = 0;
          var rect = card.getBoundingClientRect();
          var px = (mx - rect.left) / rect.width - 0.5;
          var py = (my - rect.top) / rect.height - 0.5;
          card.style.setProperty('--ry', (px * 7).toFixed(2) + 'deg');
          card.style.setProperty('--rx', (-py * 5).toFixed(2) + 'deg');
          /* скриншот: лёгкое смещение за курсором (в пределах запаса от scale 1.05) */
          var fw = frame.clientWidth, fh = frame.clientHeight;
          card.style.setProperty('--sx', (-px * fw * 0.045).toFixed(1) + 'px');
          card.style.setProperty('--sy', (-py * fh * 0.045).toFixed(1) + 'px');
        }
        card.addEventListener('mouseenter', function () { card.classList.add('is-tilting'); });
        card.addEventListener('mousemove', function (e) {
          mx = e.clientX; my = e.clientY;
          if (!raf) raf = requestAnimationFrame(apply);
        });
        card.addEventListener('mouseleave', function () {
          if (raf) { cancelAnimationFrame(raf); raf = 0; }
          card.classList.remove('is-tilting');
          card.style.setProperty('--rx', '0deg');
          card.style.setProperty('--ry', '0deg');
          card.style.setProperty('--sx', '0px');
          card.style.setProperty('--sy', '0px');
        });
      });
    });
  }

  /* ------------------------------------------------------------------
     Как работаем: лавандовая линия по скроллу
     ------------------------------------------------------------------ */
  function initSteps() {
    var steps = $$('.step');
    var line = $('#stepsLine');
    var wrap = $('.steps');
    var wide = window.matchMedia('(min-width: 961px)').matches;
    if (!wrap || !line || !steps.length) return;

    /* Телефон: вертикальная линия слева, от центра первого кружка до центра последнего */
    if (mqMobile.matches && wrap && line) {
      var trackM = $('.steps__track');
      var dots = steps.map(function (s) { return $('.step__dot', s); });
      var mk = [];
      var layout = function () {
        var wr = wrap.getBoundingClientRect();
        var ys = dots.map(function (d) { var r = d.getBoundingClientRect(); return r.top + r.height / 2 - wr.top; });
        var top = ys[0], len = Math.max(1, ys[ys.length - 1] - top);
        trackM.style.top = top + 'px';
        trackM.style.height = len + 'px';
        mk = ys.map(function (y) { return (y - top) / len; });
      };
      layout();
      if (!motion || !hasGSAP) {
        wrap.classList.add('no-motion-line');
        steps.forEach(function (s) { s.classList.add('is-on'); });
        window.addEventListener('resize', layout);
        return;
      }
      gsap.fromTo(line, { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: {
          trigger: trackM, start: 'top 65%', end: 'bottom 65%', scrub: 0.4,
          onRefreshInit: layout,
          onUpdate: function (self) {
            steps.forEach(function (s, i) { s.classList.toggle('is-on', self.progress >= mk[i] - 0.005); });
          }
        }
      });
      return;
    }

    if (!motion || !hasGSAP || !wide) {
      if (wrap) wrap.classList.add('no-motion-line');
      steps.forEach(function (s) { s.classList.add('is-on'); });
      return;
    }
    var track = $('.steps__track');
    function marks() {
      var tr = track.getBoundingClientRect();
      return steps.map(function (s) {
        var d = $('.step__dot', s).getBoundingClientRect();
        return (d.left + d.width / 2 - tr.left) / tr.width;
      });
    }
    var m = marks();
    gsap.fromTo(line, { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: {
        trigger: wrap, start: 'top 70%', end: 'bottom 60%', scrub: 0.6,
        onRefresh: function () { m = marks(); },
        onUpdate: function (self) {
          steps.forEach(function (s, i) { s.classList.toggle('is-on', self.progress >= m[i] - 0.005); });
        }
      }
    });
  }

  /* ------------------------------------------------------------------
     «Знакомьтесь, Скафус»: сценка
     Выходит слева → машет → зевает → спит. Клик по спящему или по позе —
     «пуф» и случайный образ; через 2.5 с без кликов — обратно и снова спать.
     Кадры: assets/scafus-anim-v2/web/ — лёгкие копии PNG из assets/scafus-anim-v2/
     (если кадр не загрузился — подставляется статичная поза).
     ------------------------------------------------------------------ */
  var meetRefresh = null;
  var MS = {
    dir: 'assets/scafus-anim-v2/web/', ext: '.webp',
    /* размеры исходных кадров: холст 600×577, стоящий Скафус 521px, линия пола — 13px от низа */
    frameH: 577, standH: 521, floorGap: 13,
    /* Походка. stance — насколько опорная нога уходит назад от кадра к кадру (px исходника),
       всего 448 за цикл. Скорость тела считается из этих чисел, поэтому ноги не скользят.
       lock — насколько тело «прилипает» к стоящей ноге: 0 — едет ровно, 1 — движется рывками по кадрам. */
    stance: [54, 96, 69, 33, 140, 56], cycle: 0.62, lock: 0.6,
    /* в этом кадре ноги нарисованы правее — сдвигаем, чтобы стоял на месте */
    shift: { 'wave-4': -33, 'yawn': -8 },
    /* натуральная высота стоящей позы в assets/scafus (scafus-stand.png) —
       по ней позы приводятся к росту Скафуса в кадрах */
    poseRef: 272, // scafus-stand.png: 288px с полями, сам персонаж ~270px
    frames: {
      'walk-1': 'stand', 'walk-2': 'stand', 'walk-3': 'stand', 'walk-4': 'stand', 'walk-5': 'stand', 'walk-6': 'stand',
      'wave-1': 'hi', 'wave-2': 'hi', 'wave-3': 'hi', 'wave-4': 'hi',
      'yawn': 'stand', 'sleepy': 'stand', 'lie-down': 'sleep', 'sleep': 'sleep'
    },
    poses: ['laptop-sit', 'hat-laptop', 'phone', 'hat-selfie', 'bags',
            'headphones', 'cube-glasses', 'peace', 'question', 'jump-laptop'],
    wave: [['wave-1', 200], ['wave-2', 150], ['wave-3', 150], ['wave-4', 150], ['wave-3', 150],
           ['wave-2', 150], ['wave-3', 150], ['wave-4', 150], ['wave-3', 150], ['wave-2', 150], ['wave-1', 320]],
    poseHold: 2500
  };

  function initMeetScene() {
    var scene = $('#mscene');
    if (!scene) return;
    var actor = $('#msActor'), hop = $('.mscene__hop', scene), body = $('#msBody');
    var shadow = $('.mscene__shadow', scene), sparksBox = $('.mscene__sparks', scene);
    var hint = $('#msHint'), imgs = $$('.mscene__img', scene);
    var anim = motion && hasGSAP;
    if (!anim) scene.classList.add('is-static');

    /* ---------- предзагрузка всех кадров и поз ---------- */
    var F = {}; // key -> { src, h, anim }
    function load(key, src, fallback, isAnim) {
      return new Promise(function (res) {
        var im = new Image();
        im.onload = function () {
          F[key] = { src: src, h: im.naturalHeight, anim: isAnim };
          (im.decode ? im.decode() : Promise.resolve()).then(res, res);
        };
        im.onerror = function () {
          if (fallback) { load(key, fallback, null, false).then(res); }
          else { F[key] = null; res(); }
        };
        im.src = src;
      });
    }
    var jobs = [];
    Object.keys(MS.frames).forEach(function (k) {
      jobs.push(load(k, MS.dir + 'scafus-' + k + MS.ext, 'assets/scafus/scafus-' + MS.frames[k] + '.png', true));
    });
    MS.poses.forEach(function (p) { jobs.push(load('pose:' + p, 'assets/scafus/scafus-' + p + '.png', null, false)); });
    var ready = Promise.race([
      Promise.all(jobs),
      new Promise(function (r) { setTimeout(r, 5000); })
    ]).then(function () {
      var missing = Object.keys(MS.frames).filter(function (k) { return !F[k] || !F[k].anim; });
      if (missing.length && window.console) console.info('[SCAF] нет кадров в ' + MS.dir + ', временно стоят позы: ' + missing.join(', '));
    });

    /* ---------- кадры: два слоя <img> для кроссфейда ---------- */
    function ah() { return document.getElementById('msActor').offsetHeight || 137; } // рост = высота актёра (--ah)
    function sizeImg(img) {
      var f = F[img._key];
      if (!f) return;
      var k = ah() / MS.standH; // масштаб кадра: px на экране за 1px исходника
      img.style.height = (f.anim ? MS.frameH * k : f.h * ah() / MS.poseRef) + 'px';
      img.style.bottom = (f.anim ? -MS.floorGap * k : 0) + 'px';
      img.style.marginLeft = (f.anim && MS.shift[img._key] || 0) * k + 'px';
      img.classList.toggle('is-pose', !f.anim);
    }
    var front = 0;
    function show(key, fade) {
      var f = F[key];
      if (!f) return;
      var a = imgs[front], b = imgs[1 - front];
      if (anim) gsap.killTweensOf(imgs);
      if (!fade || !anim) {
        if (a._key !== key) { a._key = key; a.src = f.src; sizeImg(a); }
        a.style.opacity = 1; b.style.opacity = 0;
        return;
      }
      b._key = key; b.src = f.src; sizeImg(b);
      gsap.set(b, { opacity: 0 });
      gsap.to(b, { opacity: 1, duration: fade, ease: 'none' });
      gsap.to(a, { opacity: 0, duration: fade, ease: 'none' });
      front = 1 - front;
    }
    mqMobile.addListener && mqMobile.addListener(function () { imgs.forEach(sizeImg); });

    /* ---------- состояние, подсказка, aria ---------- */
    var state = 'idle';
    function setState(s) {
      state = s;
      scene.classList.toggle('is-sleeping', s === 'sleep');
      var h = s === 'sleep' ? 'meet.wake' : s === 'pose' ? 'meet.again' : null;
      if (h) hint.textContent = t(h);
      hint.classList.toggle('is-shown', !!h);
      body.setAttribute('aria-label', t(s === 'sleep' ? 'meet.wakeAria' : s === 'pose' ? 'meet.againAria' : 'meet.idleAria'));
    }
    meetRefresh = function () { setState(state); };

    var lastPose = null;
    function randomPose() {
      var pool = MS.poses.filter(function (p) { return p !== lastPose && F['pose:' + p]; });
      if (!pool.length) pool = MS.poses.slice();
      lastPose = pool[Math.floor(Math.random() * pool.length)];
      return 'pose:' + lastPose;
    }

    /* ---------- reduced motion / нет GSAP: без ходьбы, «пуфа» и искр ---------- */
    if (!anim) {
      var holdTimer = null;
      ready.then(function () { show('sleep'); setState('sleep'); });
      body.addEventListener('click', function () {
        if (state !== 'sleep' && state !== 'pose') return;
        show(randomPose());
        setState('pose');
        clearTimeout(holdTimer);
        holdTimer = setTimeout(function () { show('sleep'); setState('sleep'); }, MS.poseHold);
      });
      setState('idle');
      return;
    }

    /* ---------- таймеры с отменой ---------- */
    var gen = 0, timers = [], tl = null, ticking = null;
    function later(fn, ms) {
      var g = gen;
      timers.push(setTimeout(function () { if (g === gen) fn(); }, ms));
    }
    function stopTick() { if (ticking) { gsap.ticker.remove(ticking); ticking = null; } }
    function cancel() {
      gen++;
      timers.forEach(clearTimeout); timers = [];
      stopTick();
      if (tl) { tl.kill(); tl = null; }
      gsap.killTweensOf([body, hop, shadow]);
    }
    function resetBody() {
      gsap.set(body, { scaleX: 1, scaleY: 1, rotation: 0 });
      gsap.set(hop, { y: 0 });
      gsap.set(shadow, { scaleX: 1, opacity: 1 });
    }

    /* ---------- 1–2. Ходьба и приземление ---------- */
    function walkIn() {
      cancel();
      setState('walk');
      gsap.set(actor, { left: 0, xPercent: 0 });
      var aw = actor.offsetWidth, k = ah() / MS.standH;
      var endX = (scene.clientWidth - aw) / 2;
      var total = MS.stance.reduce(function (a, b) { return a + b; }, 0);
      /* где стоит опорная нога в каждом кадре, считая от начала цикла */
      var at = [0];
      MS.stance.forEach(function (d) { at.push(at[at.length - 1] + d); });
      /* целое число циклов от края экрана до центра: приходит ровно на шаг */
      var cycles = Math.ceil((endX + scene.getBoundingClientRect().left + aw) / (total * k));
      var startX = endX - cycles * total * k;
      gsap.set(actor, { x: startX });
      resetBody();
      show('walk-1');
      var t0 = performance.now(), fi = 0;
      ticking = function () {
        var e = (performance.now() - t0) / 1000 / MS.cycle;
        if (e >= cycles) { land(); return; }
        var full = Math.floor(e), d = (e - full) * total, n = 0;
        while (n < MS.stance.length && d > (at[n] + at[n + 1]) / 2) n++; // ближайший кадр
        var x = d + (at[n] - d) * MS.lock;
        if (n % 6 !== fi) { fi = n % 6; show('walk-' + (fi + 1)); }
        gsap.set(actor, { x: startX + (full * total + x) * k });
      };
      gsap.ticker.add(ticking);
    }
    function land() {
      stopTick();
      gsap.set(actor, { left: '50%', x: 0, xPercent: -50 }); // центр держится и при ресайзе
      gsap.set(hop, { y: 0 });
      gsap.set(shadow, { scaleX: 1, opacity: 1 });
      gsap.fromTo(body, { scaleY: 0.94, scaleX: 1.04, rotation: 0 }, { scaleY: 1, scaleX: 1, duration: 0.16, ease: 'power2.out' });
      later(waveSeq, 170);
    }

    /* ---------- 3. Машет ---------- */
    function waveSeq() {
      setState('wave');
      var i = 0;
      (function step() {
        var w = MS.wave[i];
        show(w[0], i === 0 ? 0.06 : 0);
        i++;
        if (i < MS.wave.length) later(step, w[1]);
        else later(yawnSeq, w[1]);
      })();
    }

    /* ---------- 4. Зевает → клюёт носом → ложится ---------- */
    function yawnSeq() {
      setState('yawn');
      show('yawn', 0.06);
      gsap.to(body, { scaleY: 1.07, scaleX: 0.96, duration: 0.45, ease: 'sine.out' });
      gsap.to(body, { scaleY: 1, scaleX: 1, duration: 0.35, delay: 0.45, ease: 'sine.in' });
      later(function () {
        show('sleepy', 0.06);
        gsap.to(body, { scaleY: 0.97, duration: 0.3, ease: 'sine.out' });
        later(function () {
          show('lie-down', 0.06);
          gsap.to(body, { scaleY: 1, duration: 0.3, ease: 'sine.out' });
          later(sleep, 420);
        }, 500);
      }, 800);
    }

    /* ---------- 5. Спит ---------- */
    function sleep() {
      show('sleep', 0.06);
      gsap.to(hop, { y: 0, duration: 0.25, ease: 'sine.out' });
      setState('sleep');
      gsap.to(body, { scaleY: 1.025, duration: 1.5, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }

    /* ---------- «Пуф»: сплющился → новый кадр → искры → распрямился ---------- */
    function sparks() {
      var n = 6, r = ah() * 0.62;
      for (var i = 0; i < n; i++) {
        var sp = document.createElement('i');
        sparksBox.appendChild(sp);
        var a = (i / n) * Math.PI * 2 + Math.random() * 0.5;
        var d = r * (0.75 + Math.random() * 0.4);
        gsap.fromTo(sp, { x: 0, y: 0, scale: 1, opacity: 1 }, {
          x: Math.cos(a) * d, y: Math.sin(a) * d * 0.8, scale: 0.3, opacity: 0,
          duration: 0.4, ease: 'power2.out', onComplete: sp.remove.bind(sp)
        });
      }
    }
    function puff(key, done) {
      setState('puff');
      var g = gen;
      gsap.set(body, { rotation: 0 });
      tl = gsap.timeline({ onComplete: function () { if (g === gen) { tl = null; done(); } } });
      tl.to(body, { scaleY: 0.8, scaleX: 1.14, duration: 0.08, ease: 'power2.out' })
        .add(function () { show(key); sparks(); })
        .to(body, { scaleY: 1.1, scaleX: 0.95, duration: 0.09, ease: 'power2.out' })
        .to(body, { scaleY: 1, scaleX: 1, duration: 0.08, ease: 'power1.inOut' });
    }

    /* ---------- Образы ---------- */
    function toPose() {
      cancel();
      gsap.set(hop, { y: 0 });
      gsap.set(shadow, { scaleX: 1, opacity: 1 });
      puff(randomPose(), posed);
    }
    function posed() {
      setState('pose');
      gsap.to(body, {
        keyframes: [
          { rotation: 2, duration: 0.6, ease: 'sine.inOut' },
          { rotation: -2, duration: 1.2, ease: 'sine.inOut' },
          { rotation: 0, duration: 0.6, ease: 'sine.inOut' }
        ], repeat: -1
      });
      gsap.to(body, { scaleY: 1.02, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      later(function () { cancel(); puff('wave-4', waveSeq); }, MS.poseHold);
    }
    function wake() {
      cancel();
      setState('puff');
      resetBody();
      show('lie-down');
      var g = gen;
      tl = gsap.timeline({ onComplete: function () { if (g === gen) { tl = null; puff(randomPose(), posed); } } });
      tl.to(body, { scaleY: 0.86, scaleX: 1.08, duration: 0.1, ease: 'sine.out' })
        .to(body, { scaleY: 1.08, scaleX: 0.95, duration: 0.16, ease: 'sine.out' })
        .to(hop, { y: -ah() * 0.18, duration: 0.22, ease: 'power2.out' }, '<')
        .to(shadow, { scaleX: 0.6, opacity: 0.45, duration: 0.22 }, '<')
        .to(hop, { y: 0, duration: 0.18, ease: 'power2.in' })
        .to(shadow, { scaleX: 1, opacity: 1, duration: 0.18 }, '<')
        .to(body, { scaleY: 1, scaleX: 1, duration: 0.18 }, '<');
    }

    body.addEventListener('click', function () {
      if (state === 'idle' || state === 'walk' || state === 'puff') return;
      if (state === 'sleep') wake();
      else toPose(); // машет, зевает или уже в образе
    });

    /* ---------- старт: один раз, когда сцена появилась на экране ---------- */
    setState('idle');
    gsap.set(actor, { x: -scene.getBoundingClientRect().left - actor.offsetWidth - 40 });
    ScrollTrigger.create({
      trigger: scene, start: 'top 80%', once: true,
      onEnter: function () { ready.then(walkIn); }
    });
  }

  /* ------------------------------------------------------------------
     Новогодний снег в «Знакомьтесь, Скафус» (только при html.newyear).
     Один canvas рисует и сугробы, и хлопья. Хлопья трёх планов: мелкие далеко и медленно,
     крупные ближе и быстрее. Долетев до сугроба, хлопок тает, а сугроб в этом месте
     чуть подрастает и потом потихоньку оседает.
     Кадры считаются, только пока блок на экране. reduced motion — одни сугробы, без снега.
     ------------------------------------------------------------------ */
  function initNewYearSnow() {
    if (!root.classList.contains('newyear')) return;
    var cv = $('#nySnow');
    if (!cv || !cv.getContext) return;
    var host = cv.parentNode, ctx = cv.getContext('2d');
    var scene = $('#mscene'), actor = $('#msActor'), tree = $('.ny-tree');
    var still = !motion; // reduced motion или анимации выключены
    var STEP = 6; // шаг линии сугроба, px
    var flakes = [], ground = [], pile = [], limit = [], back = null, sprites = null;
    var w = 0, h = 0, dpr = 1, raf = 0, visible = false, last = 0, snowFill = null, nearFill = null, nearY = 0;

    function makeSprite(size, paint) {
      var c = document.createElement('canvas');
      c.width = c.height = size;
      var g = c.getContext('2d');
      g.translate(size / 2, size / 2);
      paint(g, size / 2);
      return c;
    }
    function buildSprites() {
      function soft(core) {
        return makeSprite(32, function (g, r) {
          var gr = g.createRadialGradient(0, 0, 0, 0, 0, r);
          gr.addColorStop(0, 'rgba(255,255,255,1)');
          gr.addColorStop(core, 'rgba(250,248,255,.95)');
          gr.addColorStop(1, 'rgba(241,238,255,0)');
          g.fillStyle = gr;
          g.fillRect(-r, -r, r * 2, r * 2);
        });
      }
      return {
        dot: soft(0.55), fluff: soft(0.2),
        star: makeSprite(64, function (g, r) { // шестилучевая снежинка
          g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round';
          for (var i = 0; i < 6; i++) {
            g.beginPath();
            g.moveTo(0, 0); g.lineTo(0, -r * 0.86);
            g.moveTo(-r * 0.24, -r * 0.74); g.lineTo(0, -r * 0.5); g.lineTo(r * 0.24, -r * 0.74);
            g.stroke();
            g.rotate(Math.PI / 3);
          }
        })
      };
    }
    function smooth(a, b, v) { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }

    /* линия переднего сугроба: под Скафусом ровно, по краям холмы, под ёлкой горка */
    function buildGround() {
      var hr = host.getBoundingClientRect(), sr = scene.getBoundingClientRect();
      var ah = actor.offsetHeight, floor = sr.bottom - hr.top - parseFloat(getComputedStyle(actor).bottom);
      var cx = sr.left - hr.left + sr.width / 2;
      var tr = tree.getBoundingClientRect(), tx = tr.left - hr.left + tr.width / 2;
      ground = []; pile = []; limit = [];
      for (var x = 0; x <= w + STEP; x += STEP) {
        var away = smooth(ah * 0.8, ah * 2.2, Math.abs(x - cx));
        var hill = 10 + 13 * Math.sin(x / 190 + 2.2) + 6 * Math.sin(x / 83);
        var mound = ah * 0.12 * Math.exp(-Math.pow((x - tx) / (tr.width * 0.62), 2));
        ground.push(floor - away * hill - mound);
        pile.push(0);
        limit.push(3 + 9 * away); // под ногами Скафуса снег почти не копится
      }
      tree.style.bottom = (sr.bottom - hr.top - ground[Math.round(tx / STEP)] - 5) + 'px';
      back = [
        { c: '#35314A', y: floor - ah * 0.34, a: 20, f: 260, p: 0.6 },
        { c: '#776E9C', y: floor - ah * 0.14, a: 14, f: 170, p: 3.4 }
      ];
      snowFill = ctx.createLinearGradient(0, floor - 40, 0, h);
      snowFill.addColorStop(0, '#FFFFFF');
      snowFill.addColorStop(0.5, '#E6E0F3');
      snowFill.addColorStop(1, '#CFC6EA');
      nearY = floor + (h - floor) * 0.42;
      nearFill = ctx.createLinearGradient(0, nearY - 20, 0, h);
      nearFill.addColorStop(0, '#FFFFFF');
      nearFill.addColorStop(1, '#DCD5EF');
    }
    function count() {
      if (still) return 0;
      return mqMobile.matches ? 30 : Math.round(105 * Math.min(1.4, Math.max(0.6, w * h / 950000)));
    }
    function flake(anywhere) {
      var z = Math.pow(Math.random(), 1.7); // 0 — далеко, 1 — близко; далёких больше
      var star = z > 0.62 && Math.random() < 0.6;
      return {
        x: Math.random() * (w + 80) - 60, y: anywhere ? Math.random() * h * 0.9 : -14, z: z,
        s: star ? 11 + z * 7 : 2.6 + z * 12, img: star ? 'star' : z > 0.45 ? 'fluff' : 'dot',
        vy: 20 + z * 52 + Math.random() * 8,
        sway: 5 + z * 20 + Math.random() * 6, f: 0.5 + Math.random() * 0.7, ph: Math.random() * 6.28,
        wind: 4 + z * 10, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.9,
        a: 0.5 + z * 0.45, deep: 2 + Math.random() * 16, melt: 0
      };
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth; h = host.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGround();
      flakes = [];
      for (var i = 0, n = count(); i < n; i++) flakes.push(flake(true));
      draw(0);
    }
    function xAt(f, t) { return f.x + Math.sin(t * f.f + f.ph) * f.sway; }
    function draw(t) {
      var i, x;
      ctx.clearRect(0, 0, w, h);
      back.forEach(function (b) {
        ctx.fillStyle = b.c;
        ctx.beginPath(); ctx.moveTo(0, h);
        for (x = 0; x <= w + 12; x += 12) ctx.lineTo(x, b.y + Math.sin(x / b.f + b.p) * b.a + Math.sin(x / (b.f * 0.41)) * b.a * 0.3);
        ctx.lineTo(w + 12, h); ctx.fill();
      });
      ctx.fillStyle = snowFill;
      ctx.beginPath(); ctx.moveTo(0, h);
      for (i = 0; i < ground.length; i++) ctx.lineTo(i * STEP, ground[i] - pile[i]);
      ctx.lineTo(w + STEP, h); ctx.fill();
      ctx.fillStyle = nearFill; // ближний пологий сугроб: снег не выглядит плоским
      ctx.beginPath(); ctx.moveTo(0, h);
      for (x = 0; x <= w + 12; x += 12) ctx.lineTo(x, nearY + Math.sin(x / 300 + 4.4) * 16 + Math.sin(x / 120) * 4);
      ctx.lineTo(w + 12, h); ctx.fill();
      for (i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        ctx.globalAlpha = f.a * (1 - f.melt);
        x = xAt(f, t);
        if (f.img === 'star') {
          ctx.save(); ctx.translate(x, f.y); ctx.rotate(f.rot);
          ctx.drawImage(sprites.star, -f.s / 2, -f.s / 2, f.s, f.s);
          ctx.restore();
        } else ctx.drawImage(sprites[f.img], x - f.s / 2, f.y - f.s / 2, f.s, f.s);
      }
      ctx.globalAlpha = 1;
    }
    function settle(x, size) { // снег лёг: холмик шириной ~7 точек
      var c = Math.round(x / STEP);
      for (var k = -3; k <= 3; k++) {
        var i = c + k;
        if (pile[i] == null) continue;
        pile[i] += (limit[i] - pile[i]) * 0.012 * size * (1 - Math.abs(k) / 4);
      }
    }
    function tick(now) {
      raf = 0;
      if (!visible) return;
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0, t = now / 1000, i;
      last = now;
      for (i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        if (f.melt) {
          f.melt += dt * 2.2;
          if (f.melt >= 1) flakes[i] = flake(false);
          continue;
        }
        f.y += f.vy * dt; f.x += f.wind * dt; f.rot += f.vr * dt;
        var x = xAt(f, t), gi = Math.min(ground.length - 1, Math.max(0, Math.round(x / STEP)));
        if (f.y >= ground[gi] - pile[gi] + f.deep) {
          f.melt = 0.01;
          f.x = x; f.sway = 0; // лёг и больше не качается
          settle(x, f.s);
        }
      }
      for (i = 0; i < pile.length; i++) pile[i] *= 1 - 0.02 * dt;
      draw(t);
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && !still && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    sprites = buildSprites();
    resize();
    var rt = 0;
    window.addEventListener('resize', function () {
      /* адресная строка на телефоне меняет только высоту окна — снег не пересоздаём */
      if (host.clientWidth === w && host.clientHeight === h) return;
      clearTimeout(rt); rt = setTimeout(resize, 150);
    });
    /* шрифты и язык меняют высоту блока */
    if ('ResizeObserver' in window) new ResizeObserver(function () {
      if (host.clientWidth !== w || host.clientHeight !== h) { clearTimeout(rt); rt = setTimeout(resize, 60); }
    }).observe(host);
    if (still) return; // сугробы нарисованы, снег не нужен
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) start(); else stop();
      }, { rootMargin: '80px 0px' }).observe(host);
    } else { visible = true; start(); }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  }

  /* ------------------------------------------------------------------
     Открыто двойным кликом (file://): браузер не открывает index.html
     в папке сам, поэтому дописываем его к ссылкам вида «landings/», «../contacts/?plan=start».
     На GitHub Pages ссылки остаются красивыми: /landings/, /contacts/.
     ------------------------------------------------------------------ */
  function fixFileLinks() {
    if (location.protocol !== 'file:') return;
    $$('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (/^[a-z]+:/i.test(h) || h.charAt(0) === '#') return;
      var m = /^([^#?]*\/)([#?].*)?$/.exec(h);
      if (m) a.setAttribute('href', m[1] + 'index.html' + (m[2] || ''));
    });
  }

  /* Сколько проектов в портфолио — считается из content.js */
  function countProjects() {
    $$('[data-count-projects]').forEach(function (n) {
      n.setAttribute('data-count', C.cases.length);
      n.textContent = String(C.cases.length);
    });
  }

  /* ------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------ */
  countProjects();
  buildShots();
  buildStacks();
  buildPlans();
  buildFaq();
  fixFileLinks();
  initForm();
  applyLang();
  initFaq();
  initScafus();
  initReveal();
  initDemoLang();
  initCounters();
  initFolds();
  initLenis();
  initHeader();
  initHero();
  initStacks();
  initPriceTabs();
  initSteps();
  initMeetScene();
  initNewYearSnow();

  if (hasGSAP) {
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }
})();
