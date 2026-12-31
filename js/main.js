/* ==========================================================================
   SCAFUS. — логика сайта
   Без модулей и fetch: работает при открытии index.html двойным кликом.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.SCAF_CONTENT;
  var root = document.documentElement;
  /* Какая это страница (data-page на <body>): home, works, privacy, 404.
     Каждая часть сайта запускается, только если её блок есть на странице. */
  var page = document.body.getAttribute('data-page') || 'home';
  /* Путь до корня сайта для картинок: '' на главной, '../' в landings/ и sites/ */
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
  /* Главная: две колонки — C.featured.landing и C.featured.multi */
  function buildFeatured() {
    $$('[data-featured]').forEach(function (grid) {
      var type = grid.getAttribute('data-featured');
      var list = casesById((C.featured && C.featured[type]) || []);
      buildCards(grid, list);
      if (type === 'multi' && list.length < 2) grid.appendChild(inviteCard());
    });
  }
  /* Карточка-приглашение: место следующей многостраничной работы.
     stack — вариант для стопки на странице sites/: крупная, с коротким текстом */
  function inviteCard(stack) {
    var li = el('li', 'case case--next' + (stack ? '' : ' reveal'));
    li.innerHTML =
      '<div class="case__scale"><article class="case__card">' +
        '<div class="case__body">' +
          (stack
            ? '<h3 class="case__title" data-i18n="works.inviteTitle"></h3><p class="case__desc" data-i18n="works.inviteText"></p>'
            : '<h4 class="case__title" data-i18n="works.next"></h4>') +
          '<a class="case__btn" href="' + (page === 'home' ? '' : BASE) + '#contacts" data-i18n="nav.cta"></a>' +
        '</div>' +
        '<div class="case__shot">' +
          '<div class="case__bar" aria-hidden="true"><i></i><i></i><i></i></div>' +
          '<div class="case__frame"></div>' +
        '</div>' +
      '</article></div>';
    $('.case__frame', li).appendChild(scafusEl('hug-knees', 'scafus--next'));
    return li;
  }
  function buildCards(grid, list, stack) {
    var H = grid.hasAttribute('data-featured') ? 'h4' : 'h3'; // на главной над карточками есть заголовок колонки
    list.forEach(function (c, i) {
      var li = el('li', 'case case--' + c.id + (stack ? '' : ' reveal')); // в стопке карточки двигает скролл
      li.innerHTML =
        '<div class="case__scale">' +
          '<article class="case__card">' +
            '<div class="case__body">' +
              '<div class="case__top"><span class="case__badge" data-i18n="works.concept"></span><p class="case__cat"></p></div>' +
              '<' + H + ' class="case__title"></' + H + '>' +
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
      buildCards(stack, list, true);
      if (type === 'multi' && list.length < 2) stack.appendChild(inviteCard(true));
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
        '<p class="plan__term"><span class="plan__term-l"></span><b class="plan__term-v"></b></p>' +
        '<a class="btn" href="' + (page === 'home' ? '' : BASE) + '#contacts"></a>';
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

  /* Главная: переключатель «Лендинги / Многостраничные сайты» над тарифами.
     Доступные вкладки (стрелки, Home/End), плавная смена. */
  function initPriceTabs() {
    var bar = $('#priceTabs');
    if (!bar) return;
    var tabs = $$('[role="tab"]', bar);
    var cur = tabs.filter(function (x) { return x.getAttribute('aria-selected') === 'true'; })[0] || tabs[0];
    var swapT = 0;
    function panelOf(tab) { return document.getElementById(tab.getAttribute('aria-controls')); }
    function select(tab, focus) {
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
        if (motion) {
          to.classList.add('is-pre');
          void to.offsetWidth; // зафиксировать стартовое состояние
          to.classList.toggle('is-pre', false);
        }
        /* карточки в скрытой панели ещё не «появились» — показываем сразу */
        $$('.reveal', to).forEach(function (n) { n.classList.add('is-in'); });
        if (hasGSAP) ScrollTrigger.refresh();
      }
      if (motion && !from.hidden) { from.classList.add('is-out'); swapT = setTimeout(show, 200); }
      else show();
    }
    tabs.forEach(function (tab, i) {
      tab.tabIndex = tab === cur ? 0 : -1;
      tab.addEventListener('click', function () { select(tab); });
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
      $('.plan__term-l', li).textContent = t('prices.term');
      $('.plan__term-v', li).textContent = d.term;
      var btn = $('.btn', li);
      btn.textContent = t('prices.cta');
      btn.setAttribute('aria-label', t('prices.cta') + ': ' + d.name);
    });
  }

  /* ------------------------------------------------------------------
     Контакты (CTA + футер)
     ------------------------------------------------------------------ */
  function fillContacts() {
    var list = $('#contacts-list'), foot = $('#footer-contacts');
    if (list) list.innerHTML = '';
    if (foot) foot.innerHTML = '';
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
    setDemoLang(lang, false);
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
     Появление текста, счётчики
     ------------------------------------------------------------------ */
  function initReveal() {
    var items = $$('.reveal');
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
     Кадры: assets/scafus-anim/ (пока их нет — подставляются статичные позы).
     ------------------------------------------------------------------ */
  var meetRefresh = null;
  var MS = {
    dir: 'assets/scafus-anim/',
    /* доля высоты кадра, которую занимает сам Скафус (1 — во всю высоту).
       Подгоняется под реальные кадры, чтобы рост был ~190px / ~130px. */
    frameFill: 0.89, // кадры 220×222, стоящий Скафус ~197px из 222
    /* натуральная высота стоящей позы в assets/scafus (scafus-stand.png) —
       по ней позы приводятся к росту Скафуса в кадрах */
    poseRef: 272, // scafus-stand.png: 288px с полями, сам персонаж ~270px
    frames: {
      'walk-1': 'stand', 'walk-2': 'stand', 'walk-3': 'stand', 'walk-4': 'stand',
      'wave-1': 'hi', 'wave-2': 'hi', 'wave-3': 'hi', 'wave-4': 'hi',
      'yawn': 'stand', 'sleepy': 'stand', 'lie-down': 'sleep', 'sleep': 'sleep'
    },
    poses: ['laptop-sit', 'hat-laptop', 'phone', 'hat-selfie', 'bags',
            'headphones', 'cube-glasses', 'peace', 'question', 'jump-laptop'],
    wave: [['wave-1', 220], ['wave-2', 180], ['wave-3', 180], ['wave-2', 180], ['wave-3', 180], ['wave-4', 320]],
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
      jobs.push(load(k, MS.dir + 'scafus-' + k + '.png', 'assets/scafus/scafus-' + MS.frames[k] + '.png', true));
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
      img.style.height = (f.anim ? ah() / MS.frameFill : f.h * ah() / MS.poseRef) + 'px';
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
      var aw = actor.offsetWidth;
      var startX = -scene.getBoundingClientRect().left - aw;
      var endX = (scene.clientWidth - aw) / 2;
      var dur = mqMobile.matches ? 1.5 : 2.5;
      gsap.set(actor, { x: startX });
      resetBody();
      show('walk-1');
      var t0 = performance.now(), fi = 0;
      ticking = function () {
        var e = (performance.now() - t0) / 1000;
        var n = Math.floor(e / 0.12) % 4;
        if (n !== fi) { fi = n; show('walk-' + (n + 1)); }
        var s = Math.sin(Math.PI * ((e % 0.24) / 0.24)); // один подскок на 2 кадра
        var low = Math.pow(1 - s, 3);                    // «нижняя точка»
        gsap.set(hop, { y: -7 * s });
        gsap.set(body, { scaleY: 1 - 0.035 * low, scaleX: 1 + 0.025 * low, rotation: 2 * Math.sin(Math.PI * 2 * e / 0.48) });
        gsap.set(shadow, { scaleX: 1 - 0.2 * s, opacity: 1 - 0.35 * s });
      };
      gsap.ticker.add(ticking);
      gsap.to(actor, { x: endX, duration: dur, ease: 'none', onComplete: land });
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
        var w = MS.wave[i], d = w[1] / 1000;
        show(w[0], i === 0 ? 0.06 : 0);
        gsap.to(body, { rotation: i % 2 ? -2.5 : 2.5, duration: d, ease: 'sine.inOut' });
        gsap.to(hop, { y: -2, duration: d / 2, yoyo: true, repeat: 1, ease: 'sine.inOut' });
        i++;
        if (i < MS.wave.length) later(step, w[1]);
        else later(function () { gsap.to(body, { rotation: 0, duration: 0.15 }); yawnSeq(); }, w[1]);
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
          gsap.to(hop, { y: 4, duration: 0.35, ease: 'sine.inOut' });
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
     Canvas, один requestAnimationFrame, крутится только пока блок на экране.
     reduced motion — несколько неподвижных снежинок.
     ------------------------------------------------------------------ */
  function initNewYearSnow() {
    if (!root.classList.contains('newyear')) return;
    var cv = $('#nySnow');
    if (!cv || !cv.getContext) return;
    var host = cv.parentNode, ctx = cv.getContext('2d');
    var still = !motion; // reduced motion или анимации выключены
    var flakes = [], w = 0, h = 0, dpr = 1, raf = 0, visible = false, last = 0;

    function count() {
      var base = mqMobile.matches ? 35 : 90;
      return still ? Math.round(base * 0.3) : Math.round(base * Math.min(1.4, Math.max(0.6, w * h / 1100000)));
    }
    function flake(randomY) {
      var r = 1 + Math.pow(Math.random(), 2) * 2.6;   // в основном мелкие, изредка крупные
      return {
        x: Math.random() * w, y: randomY ? Math.random() * h : -6,
        r: r,
        vy: 14 + r * 12 + Math.random() * 10,        // крупные падают быстрее
        sway: 8 + Math.random() * 18,                // амплитуда покачивания
        ph: Math.random() * Math.PI * 2, f: 0.4 + Math.random() * 0.8,
        wind: 6 + Math.random() * 10,                // лёгкий снос вправо
        a: 0.45 + Math.random() * 0.5
      };
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth; h = host.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = count();
      flakes = [];
      for (var i = 0; i < n; i++) flakes.push(flake(true));
      draw(0);
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#F1EEE8';
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        var x = f.x + (still ? 0 : Math.sin(t * f.f + f.ph) * f.sway);
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    function tick(now) {
      raf = 0;
      if (!visible) return;
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.vy * dt;
        f.x += f.wind * dt;
        if (f.y > h + 6) { flakes[i] = flake(false); }
        else if (f.x > w + 30) { f.x = -30; }
      }
      draw(now / 1000);
      raf = requestAnimationFrame(tick);
    }
    function start() { if (!raf && !still && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    resize();
    var rt = 0;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 150); });
    if (still) return; // статичный снег уже нарисован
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
     в папке сам, поэтому дописываем его к ссылкам вида «landings/», «../#contacts».
     На GitHub Pages ссылки остаются красивыми: /landings/, /#contacts.
     ------------------------------------------------------------------ */
  function fixFileLinks() {
    if (location.protocol !== 'file:') return;
    $$('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (/^[a-z]+:/i.test(h) || h.charAt(0) === '#') return;
      var m = /^([^#]*\/)(#.*)?$/.exec(h);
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
  fixFileLinks();
  countProjects();
  buildFeatured();
  buildStacks();
  buildPlans();
  buildFaq();
  applyLang();
  initFaq();
  initScafus();
  initReveal();
  initCounters();
  initLenis();
  initHeader();
  initDemoLang();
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
