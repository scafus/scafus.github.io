/* ==========================================================================
   SCAFUS — весь контент сайта в одном месте.
   Меняйте тексты, цены, ссылки на кейсы и контакты здесь.
   Обычный <script>, без модулей: работает при открытии index.html двойным кликом.
   ========================================================================== */
window.SCAF_CONTENT = {

  /* Язык по умолчанию (если пользователь ещё не выбирал) */
  defaultLang: 'ru',

  /* ---------- Контакты ---------- */
  contacts: [
    { id: 'telegram', label: 'Telegram', handle: '@ScafusStudio', url: 'https://t.me/ScafusStudio' },
    { id: 'email',    label: { ru: 'Почта', en: 'Email' }, handle: 'scafus.studio@gmail.com', url: 'mailto:scafus.studio@gmail.com' }
    /* url '#' = контакт ещё не готов (покажется пометка «скоро») */
  ],

  /* ---------- Форма заявки (страница contacts/), сервис Web3Forms.
     accessKey — ключ с web3forms.com, привязанный к scafus.studio@gmail.com: на эту почту придут письма.
     Пока ключ пустой, форма честно просит написать в Telegram. ---------- */
  form: { accessKey: '994bc21f-3515-48d0-982d-4ef2bfd11b15' },

  /* ---------- Кейсы. url — живой сайт, открывается в новой вкладке.
     urlEn — если у работы есть отдельный английский адрес, он откроется с английской версии сайта.
     type: 'landing' — лендинг, 'multi' — многостраничный сайт, 'logo' — логотип.
     По type работы попадают на свои страницы: landing → landings/, multi → sites/. ---------- */
  cases: [
    {
      id: 'se1', type: 'landing', img: 'assets/cases/se1.jpg', url: 'https://scafus.github.io/se1/',
      ru: { cat: 'Мода', title: 'SE1 London',
            desc: 'Лендинг лондонского бренда одежды в духе London Noir: строгая типографика, холодный свет и коллекция, которую хочется листать.',
            tags: ['Мода', 'Лукбук', 'RU / EN'] },
      en: { cat: 'Fashion', title: 'SE1 London',
            desc: 'A London clothing label in a London Noir mood: strict type, cold light and a collection you want to keep scrolling.',
            tags: ['Fashion', 'Lookbook', 'RU / EN'] }
    },
    {
      id: 'pinch', type: 'landing', img: 'assets/cases/pinch.jpg', url: 'https://scafus.github.io/pinch/',
      ru: { cat: 'Личный повар', title: 'Pinch',
            desc: 'Сайт частного шефа: винные тона, тёплая подача и меню, после которого хочется забронировать ужин.',
            tags: ['Еда', 'Бронирование', 'Сторителлинг'] },
      en: { cat: 'Private chef', title: 'Pinch',
            desc: 'A private chef’s site: wine tones, a warm voice and a menu that makes you book dinner right away.',
            tags: ['Food', 'Booking', 'Storytelling'] }
    },
    {
      id: 'orbi', type: 'landing', img: 'assets/cases/orbi.jpg', url: 'https://scafus.github.io/orbi/',
      ru: { cat: 'Гаджет', title: 'ORBI',
            desc: 'Умная колонка, которая парит: ночное небо, мягкое свечение и плавная подача продукта.',
            tags: ['Продукт', '3D', 'Анимации'] },
      en: { cat: 'Gadget', title: 'ORBI',
            desc: 'A smart speaker that floats: night sky, soft glow and a smooth product reveal.',
            tags: ['Product', '3D', 'Motion'] }
    },
    {
      id: 'form', type: 'landing', img: 'assets/cases/form.jpg', url: 'https://scafus.github.io/form/',
      ru: { cat: 'Архитектура', title: 'FORM',
            desc: 'Архитектурное бюро с кинематографичной подачей: тёплая бумага, крупные кадры и неторопливый ритм.',
            tags: ['Архитектура', 'Кино', 'Портфолио'] },
      en: { cat: 'Architecture', title: 'FORM',
            desc: 'An architecture studio told like a film: warm paper, big frames and an unhurried rhythm.',
            tags: ['Architecture', 'Cinema', 'Portfolio'] }
    },
    {
      id: 'layer', type: 'landing', img: 'assets/cases/layer.jpg', url: 'https://scafus.github.io/layer/',
      ru: { cat: '3D-принтер · концепт', title: 'LAYER',
            desc: 'Концепт лендинга 3D-принтера: электрический синий, инженерная сетка и подача слой за слоем.',
            tags: ['Hardware', 'Концепт', 'Tech'] },
      en: { cat: '3D printer · concept', title: 'LAYER',
            desc: 'A 3D printer landing concept: electric blue, an engineering grid and a layer-by-layer story.',
            tags: ['Hardware', 'Concept', 'Tech'] }
    },
    {
      id: 'vamo', type: 'multi', img: 'assets/cases/vamo.jpg', url: 'https://scafus.github.io/vamo/',
      ru: { cat: 'Уличный спорт', title: 'VAMO',
            desc: 'Магазин для уличного спорта. Вместо меню карта района: нажимаешь на площадку и ныряешь в её мир. Пять рисованных входов, пять мини-игр, а цены считаются в обедах.',
            tags: ['Магазин', '6 страниц', '5 мини-игр', 'RU / EN'] },
      en: { cat: 'Street sports', title: 'VAMO',
            desc: 'A street sports shop. Instead of a menu, a map of the neighbourhood: tap a court and dive into its world. Five hand-drawn intros, five mini-games, and prices counted in school lunches.',
            tags: ['Shop', '6 pages', '5 mini-games', 'RU / EN'] }
    },
    {
      id: 'blush', type: 'multi', img: 'assets/cases/blush.jpg', url: 'https://scafus.github.io/blush/', urlEn: 'https://scafus.github.io/blush/en/',
      ru: { cat: 'Салон красоты', title: 'BLUSH',
            desc: 'Концепт салона красоты: 3D-прядь и пять оттенков, которые перекрашивают весь сайт. Запись собирается одной фразой: услуга, мастер, день и час.',
            tags: ['Красота', '5 страниц', '3D-прядь', 'RU / EN'] },
      en: { cat: 'Beauty salon', title: 'BLUSH',
            desc: 'A beauty salon concept: a 3D lock of hair and five shades that recolour the whole site. Booking is one sentence you fill in: service, stylist, day and time.',
            tags: ['Beauty salon', '5 pages', '3D hair', 'RU / EN'] }
    },
    {
      id: 'tish', type: 'multi', img: 'assets/cases/tish.jpg', url: 'https://aid07.github.io/coffetish/',
      ru: { cat: 'Кофейня', title: 'ТИШЬ',
            desc: 'Многостраничный сайт specialty-кофейни в Москве: меню с анимацией приготовления напитков, адреса на карте, журнал, отзывы и заказ в три шага.',
            tags: ['Кофейня', '9 страниц', 'Заказ онлайн', 'RU / EN'] },
      en: { cat: 'Coffee shop', title: 'TISH',
            desc: 'A multi-page site for a Moscow specialty coffee shop: a menu with drink-making animation, locations on a map, a journal, reviews and three-step ordering.',
            tags: ['Coffee shop', '9 pages', 'Online order', 'RU / EN'] }
    },
    {
      id: 'emal', type: 'multi', img: 'assets/cases/emal.jpg', url: 'https://scafus.github.io/emal/',
      ru: { cat: 'Стоматология', title: 'Эмаль',
            desc: 'Сайт вымышленной стоматологии: мятный, серый металлик и крупный шрифт. Можно посчитать план лечения и записаться к врачу в три шага.',
            tags: ['Стоматология', '6 страниц', 'Расчёт цены', 'Запись онлайн'] },
      en: { cat: 'Dental clinic', title: 'Emal',
            desc: 'A site for a fictional dental clinic: mint, metallic grey and big type. Visitors can price a treatment plan and book a doctor in three steps.',
            tags: ['Dentistry', '6 pages', 'Price planner', 'Online booking'] }
    }
  ],

  /* ---------- Превью работ на главной (по id): первая — крупно, вторая — поверх неё.
     landing — переход «Лендинги», multi — переход «Многостраничные сайты». ---------- */
  featured: { landing: ['orbi', 'se1'], multi: ['vamo', 'blush'] },

  /* ---------- Цены. В RU главная цена в рублях, в EN — в долларах.
     rubOld/usdOld — обычная цена (зачёркнутая), rub/usd — стартовая цена со скидкой.
     Чтобы убрать скидку: удалите rubOld/usdOld/rubSave/usdSave и строку prices.launch. ---------- */
  plans: [
    {
      id: 'start', pose: 'hat-selfie', rub: '15 000 ₽', usd: '$185', rubOld: '20 000 ₽', usdOld: '$245', rubSave: '−5 000 ₽', usdSave: '−$60', popular: false,
      ru: { name: 'Старт', note: 'Быстрый и аккуратный лендинг',
            features: ['До 5 секций', 'Адаптив под телефон', 'Анимации появления', 'Форма заявки'],
            revs: '1 круг',
            term: '~5 дней' },
      en: { name: 'Start', note: 'A quick, neat landing page',
            features: ['Up to 5 sections', 'Mobile-ready layout', 'Reveal animations', 'Lead form'],
            revs: '1 round',
            term: '~5 days' }
    },
    {
      id: 'standard', pose: 'hat-briefcase', rub: '30 000 ₽', usd: '$365', rubOld: '35 000 ₽', usdOld: '$425', rubSave: '−5 000 ₽', usdSave: '−$60', popular: true,
      ru: { name: 'Стандарт', note: 'Сайт с характером под ваш бренд',
            features: ['До 10 секций', 'Уникальный дизайн', 'Анимации при скролле', 'RU / EN'],
            revs: '2 круга',
            term: '~10 дней' },
      en: { name: 'Standard', note: 'A site with character, made for your brand',
            features: ['Up to 10 sections', 'Unique design', 'Scroll animations', 'RU / EN'],
            revs: '2 rounds',
            term: '~10 days' }
    },
    {
      id: 'premium', pose: 'round', rub: '50 000 ₽', usd: '$600', rubOld: '55 000 ₽', usdOld: '$660', rubSave: '−5 000 ₽', usdSave: '−$60', popular: false,
      ru: { name: 'Премиум', note: 'Когда нужен вау-эффект',
            features: ['Всё из Стандарта', 'Wow-интро или 3D', 'Скорость и SEO-база', 'Помощь с запуском'],
            revs: '3 круга',
            term: '~14–20 дней' },
      en: { name: 'Premium', note: 'When you need a wow effect',
            features: ['Everything in Standard', 'Wow intro or 3D', 'Speed & SEO basics', 'Launch support'],
            revs: '3 rounds',
            term: '~14–20 days' }
    }
  ],

  /* ---------- Цены многостраничных сайтов (вторая вкладка на странице prices/).
     Устроены так же, как plans выше. ---------- */
  plansMulti: [
    {
      id: 'm-card', pose: 'phone', rub: '35 000 ₽', usd: '$430', rubOld: '40 000 ₽', usdOld: '$490', rubSave: '−5 000 ₽', usdSave: '−$60', popular: false,
      ru: { name: 'Визитка', note: 'Компактный сайт о вас и ваших услугах',
            features: ['До 5 страниц', 'Адаптив под телефон', 'Анимации появления', 'Форма заявки'],
            revs: '1 круг',
            term: '~10 дней' },
      en: { name: 'Showcase', note: 'A compact site about you and your services',
            features: ['Up to 5 pages', 'Mobile-ready layout', 'Reveal animations', 'Lead form'],
            revs: '1 round',
            term: '~10 days' }
    },
    {
      id: 'm-business', pose: 'hat-laptop', rub: '65 000 ₽', usd: '$800', rubOld: '70 000 ₽', usdOld: '$860', rubSave: '−5 000 ₽', usdSave: '−$60', popular: true,
      ru: { name: 'Бизнес', note: 'Полноценный сайт для растущего бизнеса',
            features: ['До 10 страниц', 'Уникальный дизайн', 'Анимации при скролле', 'RU / EN', 'Базовое SEO'],
            revs: '2 круга',
            term: '~20 дней' },
      en: { name: 'Business', note: 'A full website for a growing business',
            features: ['Up to 10 pages', 'Unique design', 'Scroll animations', 'RU / EN', 'SEO basics'],
            revs: '2 rounds',
            term: '~20 days' }
    },
    {
      id: 'm-premium', pose: 'cube-glasses', rub: '100 000 ₽', usd: '$1,235', rubOld: '105 000 ₽', usdOld: '$1,295', rubSave: '−5 000 ₽', usdSave: '−$60', popular: false,
      ru: { name: 'Премиум', note: 'Большой сайт с вау-эффектом',
            features: ['До 15 страниц', 'Wow-интро или 3D', 'Каталог или блог', 'Скорость и SEO', 'Помощь с запуском'],
            revs: '3 круга',
            term: '~30 дней' },
      en: { name: 'Premium', note: 'A large website with a wow effect',
            features: ['Up to 15 pages', 'Wow intro or 3D', 'Catalogue or blog', 'Speed & SEO', 'Launch support'],
            revs: '3 rounds',
            term: '~30 days' }
    }
  ],

  /* ---------- Подписи (alt) к позам Скафуса ---------- */
  alts: {
    'hi':            { ru: 'Скафус машет рукой',               en: 'Scafus waving hello' },
    'stand':         { ru: 'Скафус стоит',                     en: 'Scafus standing' },
    'phone':         { ru: 'Скафус смотрит в телефон',         en: 'Scafus looking at a phone' },
    'round':         { ru: 'Скафус свернулся клубком',         en: 'Scafus curled up in a ball' },
    'hat-briefcase': { ru: 'Скафус в шляпе с портфелем',       en: 'Scafus in a hat with a briefcase' },
    'hat-chill':     { ru: 'Скафус в шляпе отдыхает',          en: 'Scafus chilling in a hat' },
    'peace':         { ru: 'Скафус показывает «мир»',          en: 'Scafus making a peace sign' },
    'laptop-sit':    { ru: 'Скафус сидит с ноутбуком',         en: 'Scafus sitting with a laptop' },
    'hat-laptop':    { ru: 'Скафус в шляпе за ноутбуком',      en: 'Scafus in a hat at a laptop' },
    'cube-glasses':  { ru: 'Скафус в очках с кубиком',         en: 'Scafus in glasses with a cube' },
    'jump-laptop':   { ru: 'Скафус прыгает с ноутбуком',       en: 'Scafus jumping with a laptop' },
    'headphones':    { ru: 'Скафус в наушниках',               en: 'Scafus wearing headphones' },
    'question':      { ru: 'Скафус задаёт вопрос',             en: 'Scafus asking a question' },
    'laptop-lying':  { ru: 'Скафус лежит с ноутбуком',         en: 'Scafus lying with a laptop' },
    'hat-selfie':    { ru: 'Скафус в шляпе делает селфи',      en: 'Scafus in a hat taking a selfie' },
    'bags':          { ru: 'Скафус с пакетами покупок',        en: 'Scafus with shopping bags' },
    'hug-knees':     { ru: 'Скафус обнимает колени',           en: 'Scafus hugging his knees' },
    'sleep':         { ru: 'Скафус спит',                      en: 'Scafus sleeping' }
  },

  /* ---------- Все остальные тексты ---------- */
  i18n: {
    ru: {
      'meta.title': 'SCAFUS. — студия сайтов с характером',
      'meta.desc': 'SCAFUS — двое ребят, которые делают сайты с характером: уникальный дизайн, живые анимации, RU / EN.',
      'skip': 'Перейти к содержимому',
      'nav.home': 'Главная',
      'nav.works': 'Работы',
      'nav.landings': 'Лендинги',
      'nav.sites': 'Сайты',
      'nav.prices': 'Цены',
      'nav.process': 'Как работаем',
      'nav.faq': 'FAQ',
      'nav.contacts': 'Контакты',
      'nav.cta': 'Обсудить проект',
      'nav.menu': 'Меню',
      'nav.lang': 'Язык сайта',

      'hero.title': 'SCAFUS.',
      'hero.tagline': 'Сайты, которые продают с первого экрана',
      'hero.meta': 'Дизайн · Анимации · Разработка · RU / EN',
      'hero.scroll': 'Листайте',

      /* Главная: три перехода */
      'gate.landings.d': 'Одна страница, которая рассказывает о главном и ведёт к заявке.',
      'gate.landings.a': 'Смотреть лендинги',
      'gate.sites.d': 'Каталог, меню, запись и заказ на отдельных страницах, но в одном характере.',
      'gate.sites.a': 'Смотреть сайты',
      'gate.prices.d': 'Шесть пакетов: что входит, сколько правок и какой срок.',
      'gate.prices.a': 'Открыть прайс',
      'gate.prices.cap': 'лендинг «Старт», стартовая цена',
      'gate.shots': 'На превью концепт-проекты:',
      'from': 'от',

      /* Переход к прайсу внизу страниц работ */
      'band.landings.t': 'Сколько стоит лендинг',
      'band.sites.t': 'Сколько стоит многостраничный сайт',
      'band.d': 'Три пакета с фиксированной ценой до старта.',
      'band.a': 'Сравнить пакеты',

      /* Страница цен */
      'meta.prices.title': 'Цены на сайты — SCAFUS.',
      'meta.prices.desc': 'Пакеты и цены студии SCAFUS: лендинги от 15 000 ₽, многостраничные сайты от 35 000 ₽. Что входит, сколько правок и какой срок.',
      'prices.h1': 'Цены',
      'prices.revs': 'Правки',
      'pay.title': 'Оплата двумя частями',
      'pay.1.t': 'до старта',
      'pay.1.d': 'Предоплата. После неё начинаем работу.',
      'pay.2.t': 'после приёмки',
      'pay.2.d': 'Когда вы приняли готовый сайт.',

      /* Страница контактов */
      'meta.contacts.title': 'Контакты и заявка — SCAFUS.',
      'meta.contacts.desc': 'Оставьте заявку на сайт или напишите студии SCAFUS в Telegram и на почту. Отвечаем в течение дня.',
      'contacts.title': 'Расскажите о проекте',
      'contacts.sub': 'Обсуждение бесплатное. Предложим характер, сроки и цену.',
      'contacts.direct': 'Или напишите напрямую',
      'form.aria': 'Заявка на сайт',
      'form.name': 'Как вас зовут',
      'form.contact': 'Telegram или телефон',
      'form.contactHint': 'Например, @username или +7 900 000-00-00',
      'form.type': 'Какой сайт нужен',
      'form.type.landing': 'Лендинг',
      'form.type.multi': 'Многостраничный',
      'form.type.unknown': 'Не знаю',
      'form.plan': 'Пакет',
      'form.plan.none': 'Пока не знаю',
      'form.msg': 'Пара слов о задаче',
      'form.optional': 'необязательно',
      'form.consent': 'Даю согласие на обработку данных, как описано в',
      'form.consentLink': 'политике конфиденциальности',
      'form.send': 'Оставить заявку',
      'form.where': 'форма на сайте',
      'form.sending': 'Отправляем…',
      'form.ok': 'Заявка отправлена, ответим в течение дня',
      'form.okPlan': 'Пакет:',
      'form.again': 'Отправить ещё одну',
      'form.err.name': 'Напишите, как к вам обращаться.',
      'form.err.contact': 'Оставьте Telegram или телефон, иначе мы не сможем ответить.',
      'form.err.contactBad': 'Не похоже на Telegram или телефон. Пример: @username или +7 900 000-00-00.',
      'form.err.consent': 'Без согласия мы не можем принять заявку.',
      'form.err.send': 'Не получилось отправить заявку. Текст сохранился: попробуйте ещё раз или напишите в Telegram.',
      'form.err.net': 'Сервис не ответил, и мы не знаем, дошла ли заявка. Проверьте интернет и попробуйте ещё раз или напишите в Telegram.',
      'form.err.limit': 'Слишком много попыток подряд. Подождите пару минут или напишите в Telegram.',
      'form.err.off': 'Форма ещё не подключена. Напишите нам в Telegram, ответим там.',

      'about.eyebrow': 'Кто мы',
      'about.title': 'Двое ребят, которые делают сайты так, чтобы их хотелось листать.',
      'about.text': 'Привет, мы Фуган и Аид. Сайт вам делают те же двое, с кем вы переписываетесь: без посредников, без пересказов и без потерянных правок. Вы говорите, что нужно, а мы сразу показываем, как это может выглядеть.',
      'about.stat1': 'проектов в портфолио',
      'about.stat2': 'каждый сайт на двух языках',
      'about.stat3': 'уникальный дизайн, без шаблонов',
      'why.eyebrow': 'Почему с нами',
      'why.title': 'Сайт, который запоминают',

      'why.1.t': 'Свой характер',
      'why.1.d': 'Никаких шаблонов: под каждый проект придумываем свой визуальный язык, шрифты и настроение.',
      'why.2.t': 'Живые анимации',
      'why.2.d': 'Интро, скролл-сцены и микродвижения, которые ведут взгляд к кнопке, а не отвлекают от неё.',
      'why.3.t': 'Удобно на телефоне',
      'why.3.d': 'Большинство заходит с мобильного, поэтому телефонную версию продумываем отдельно, а не «сжимаем».',
      'why.4.t': 'Два языка',
      'why.4.d': 'RU и EN из коробки: переключатель без перезагрузки и тексты, которые звучат естественно на обоих.',
      'why.4.switch': 'Язык этой карточки',

      /* карточка-приглашение в стопке на странице sites/ */
      'works.inviteTitle': 'Следующий проект — ваш',
      'works.inviteText': 'Расскажите о задаче — предложим характер, сроки и цену. Здесь появится ваш сайт.',
      'works.note': 'Это концепт-проекты: вымышленные бренды, на которых мы показываем, что умеем. Ваш сайт будет следующим настоящим.',
      'works.concept': 'Концепт',
      'works.case': 'Кейс',
      'works.view': 'Смотреть сайт →',
      'works.shotSoon': 'Скриншот скоро',
      'works.newTab': '(откроется в новой вкладке)',

      /* Страницы «Лендинги» (landings/) и «Многостраничные сайты» (sites/) */
      'meta.landings.title': 'Лендинги — SCAFUS.',
      'meta.landings.desc': 'Лендинги студии SCAFUS: работы и цены. Уникальный дизайн, живые анимации, RU / EN.',
      'meta.sites.title': 'Многостраничные сайты — SCAFUS.',
      'meta.sites.desc': 'Многостраничные сайты студии SCAFUS: работы и цены. Меню, каталог, блог, заказ — с характером и анимациями.',
      'lp.eyebrow': 'Работы',
      'lp.title': 'Лендинги',
      'lp.sub': 'Одна страница, которая продаёт: яркий первый экран, живые анимации и понятный путь к заявке. Ниже — наши лендинги и сколько стоит такой же.',
      'sp.eyebrow': 'Работы',
      'sp.title': 'Многостраничные сайты',
      'sp.sub': 'Когда одного экрана мало: меню, каталог, блог, адреса и заказ — на нескольких страницах, но в одном характере. Ниже — наши работы и цены.',
      'prices.tabs': 'Тип сайта',
      'prices.tab.landing': 'Лендинги',
      'prices.tab.multi': 'Многостраничные сайты',

      /* Страница 404 */
      'meta.404.title': 'Страница не найдена — SCAFUS.',
      'meta.404.desc': 'Такой страницы нет на сайте SCAFUS.',
      'nf.title': 'Такой страницы нет',
      'nf.text': 'Похоже, ссылка устарела или в адресе опечатка. Скафус тоже не понял, куда она вела.',
      'nf.home': 'На главную',
      'nf.landings': 'Лендинги',
      'nf.sites': 'Многостраничные сайты',

      /* Политика (privacy.html) */
      'meta.privacy.title': 'Политика конфиденциальности — SCAFUS.',
      'meta.privacy.desc': 'Как студия SCAFUS обращается с данными, которые вы нам передаёте.',

      'process.eyebrow': 'Как работаем',
      'process.title': 'Четыре шага от идеи до запуска',
      'process.1.t': 'Бриф',
      'process.1.d': 'Созваниваемся или переписываемся, узнаём задачу, аудиторию и что должно продавать.',
      'process.2.t': 'Концепт',
      'process.2.d': 'Показываем характер сайта: первый экран, шрифты, цвета и как всё будет двигаться.',
      'process.3.t': 'Разработка',
      'process.3.d': 'Собираем все секции, анимации и мобильную версию. Вы видите прогресс по ссылке.',
      'process.4.t': 'Запуск',
      'process.4.d': 'Вносим правки, проверяем на устройствах, помогаем выложить сайт и подключить домен.',

      'prices.eyebrow': 'Цены',
      'prices.sub': 'Фиксированная цена до старта. Нужно что-то особенное — обсудим.',
      'prices.popular': '★ Популярный',
      'prices.term': 'Срок',
      'prices.cta': 'Оставить заявку',
      'prices.legal': 'Работаем официально: на каждую оплату — чек самозанятого',
      'prices.launch': 'Мы только начинаем — поэтому первые проекты делаем по стартовым ценам',
      'prices.oldLabel': 'Обычная цена',
      'prices.newLabel': 'Стартовая цена',

      'pack.eyebrow': 'В каждом пакете',
      'pack.title': 'То, что мы делаем всегда',
      'pack.1.t': 'Плавность',
      'pack.1.d': 'Анимации на 60 fps: двигаем только то, что браузер рисует легко.',
      'pack.2.t': 'Забота о каждом',
      'pack.2.d': 'Учитываем reduced motion, работу с клавиатуры и видимый фокус.',
      'pack.3.t': 'Легко поменять',
      'pack.3.d': 'Тексты, цены и ссылки вынесены в один файл — правите сами за минуту.',
      'pack.4.t': 'Прямая связь',
      'pack.4.d': 'Пишете напрямую нам двоим. Без менеджеров и ожидания ответа по три дня.',

      'meet.title': 'Знакомьтесь, Скафус',
      'meet.sub': 'Наш маскот. Тоже немного вайбкодит.',
      'meet.wake': 'Нажми — разбудишь',
      'meet.again': 'Ещё раз — новый образ',
      'meet.wakeAria': 'Разбудить Скафуса',
      'meet.againAria': 'Сменить образ Скафуса',
      'meet.idleAria': 'Скафус',

      'faq.eyebrow': 'Вопросы',
      'faq.title': 'Частые вопросы',
      'faq.1.q': 'Нужна ли предоплата?',
      'faq.1.a': 'Да, 50% до старта и 50% после того, как вы приняли готовый сайт. Так честно для обеих сторон.',
      'faq.2.q': 'Что с доменом и хостингом?',
      'faq.2.a': 'Поможем выбрать и подключить домен (адрес сайта). Он оформляется на вас, оплачиваете вы — обычно $10–15 в год. Хостинг для лендинга бесплатный, всё настроим сами.',
      'faq.3.q': 'А если нужный домен занят?',
      'faq.3.a': 'Подберём близкий свободный вариант: другая зона (.studio, .site, .shop, .ru), добавка к названию (get-, -studio, город). Если занятый домен продаётся — подскажем, как купить, но обычно это дорого.',
      'faq.4.q': 'Сколько правок входит?',
      'faq.4.a': 'Как в пакете: 1, 2 или 3 круга. Круг — это когда вы присылаете все замечания одним списком, а мы их вносим. Мелочи вроде опечатки правим без счёта.',
      'faq.5.q': 'Смогу потом менять тексты сам?',
      'faq.5.a': 'Да: все тексты и цены лежат в одном файле, покажем, как менять. Или напишите нам — в первый месяц мелкие правки бесплатно.',
      'faq.6.q': 'А если не понравится?',
      'faq.6.a': 'Перед разработкой показываем концепт первого экрана и согласуем стиль. Не попали — переделываем до старта, поэтому сюрпризов в конце не бывает.',
      'faq.7.q': 'Сколько это займёт?',
      'faq.7.a': 'От 5 до 30 дней в зависимости от пакета. Точный срок назовём после брифа.',

      'cta.title': 'Напишите нам — обсудим проект бесплатно',
      'cta.sub': 'Расскажите, что за проект, а мы предложим характер, сроки и цену. Отвечаем в течение дня.',

      'footer.rights': '© {year} SCAFUS. Сайты с характером.',
      'footer.privacy': 'Политика конфиденциальности',
      'footer.top': 'Наверх ↑',
      'prices.note': 'Цены на сайте — ориентир и не являются публичной офертой. Точную стоимость и состав работ фиксируем после брифа, до начала работы.',
      'contacts.soon': 'скоро'
    },

    en: {
      'meta.title': 'SCAFUS. — website studio with character',
      'meta.desc': 'SCAFUS is a duo building websites with character: unique design, lively animation, RU / EN.',
      'skip': 'Skip to content',
      'nav.home': 'Home',
      'nav.works': 'Work',
      'nav.landings': 'Landing pages',
      'nav.sites': 'Websites',
      'nav.prices': 'Pricing',
      'nav.process': 'Process',
      'nav.faq': 'FAQ',
      'nav.contacts': 'Contact',
      'nav.cta': 'Discuss a project',
      'nav.menu': 'Menu',
      'nav.lang': 'Site language',

      'hero.title': 'SCAFUS.',
      'hero.tagline': 'Websites that sell from the very first screen',
      'hero.meta': 'Design · Motion · Development · RU / EN',
      'hero.scroll': 'Scroll',

      'gate.landings.d': 'One page that tells the main story and leads to an enquiry.',
      'gate.landings.a': 'See landing pages',
      'gate.sites.d': 'Catalogue, menu, booking and ordering on separate pages, in one character.',
      'gate.sites.a': 'See websites',
      'gate.prices.d': 'Six packages: what’s included, how many revisions and how long it takes.',
      'gate.prices.a': 'Open pricing',
      'gate.prices.cap': '“Start” landing page, launch price',
      'gate.shots': 'Concept projects shown:',
      'from': 'from',

      'band.landings.t': 'What a landing page costs',
      'band.sites.t': 'What a website costs',
      'band.d': 'Three packages with a price fixed before we start.',
      'band.a': 'Compare packages',

      'meta.prices.title': 'Website pricing — SCAFUS.',
      'meta.prices.desc': 'SCAFUS packages and prices: landing pages from $185, multi-page websites from $430. What’s included, revisions and timelines.',
      'prices.h1': 'Pricing',
      'prices.revs': 'Revisions',
      'pay.title': 'Pay in two parts',
      'pay.1.t': 'before we start',
      'pay.1.d': 'A deposit. Work begins once it’s in.',
      'pay.2.t': 'after approval',
      'pay.2.d': 'Once you’ve approved the finished site.',

      'meta.contacts.title': 'Contact and enquiry — SCAFUS.',
      'meta.contacts.desc': 'Send SCAFUS an enquiry, or write to us on Telegram or by email. We reply within a day.',
      'contacts.title': 'Tell us about your project',
      'contacts.sub': 'Talking it through is free. We’ll suggest a character, timeline and price.',
      'contacts.direct': 'Or write to us directly',
      'form.aria': 'Website enquiry',
      'form.name': 'Your name',
      'form.contact': 'Telegram or phone',
      'form.contactHint': 'For example, @username or +44 7000 000000',
      'form.type': 'What kind of site',
      'form.type.landing': 'Landing page',
      'form.type.multi': 'Multi-page',
      'form.type.unknown': 'Not sure',
      'form.plan': 'Package',
      'form.plan.none': 'Not sure yet',
      'form.msg': 'A few words about the project',
      'form.optional': 'optional',
      'form.consent': 'I agree to my data being processed under the',
      'form.consentLink': 'privacy policy',
      'form.send': 'Send enquiry',
      'form.where': 'form on this site',
      'form.sending': 'Sending…',
      'form.ok': 'Enquiry sent. We’ll reply within a day',
      'form.okPlan': 'Package:',
      'form.again': 'Send another one',
      'form.err.name': 'Tell us what to call you.',
      'form.err.contact': 'Leave a Telegram username or phone number so we can reply.',
      'form.err.contactBad': 'That doesn’t look like Telegram or a phone number. Example: @username or +44 7000 000000.',
      'form.err.consent': 'We can’t accept the enquiry without your consent.',
      'form.err.send': 'We couldn’t send your enquiry. Your text is still here: try again or write to us on Telegram.',
      'form.err.net': 'The service didn’t respond, so we don’t know if your enquiry arrived. Check your connection and try again, or write to us on Telegram.',
      'form.err.limit': 'Too many attempts in a row. Wait a couple of minutes or write to us on Telegram.',
      'form.err.off': 'The form isn’t connected yet. Write to us on Telegram and we’ll reply there.',

      'about.eyebrow': 'Who we are',
      'about.title': 'Two guys who build websites you actually want to scroll.',
      'about.text': 'Hi, we\'re Fuhan and Aid. Your site is built by the same two people you\'re chatting with: no middlemen, no lost-in-translation briefs, no forgotten edits. Tell us what you need, and we\'ll show you how it could look right away.',
      'about.stat1': 'portfolio projects',
      'about.stat2': 'every site in two languages',
      'about.stat3': 'unique design, no templates',
      'why.eyebrow': 'Why us',
      'why.title': 'A website people remember',

      'why.1.t': 'Its own character',
      'why.1.d': 'No templates: every project gets its own visual language, typefaces and mood.',
      'why.2.t': 'Lively motion',
      'why.2.d': 'Intros, scroll scenes and micro-interactions that lead the eye to the button, not away from it.',
      'why.3.t': 'Great on mobile',
      'why.3.d': 'Most visitors come from phones, so we design the mobile version on purpose instead of just shrinking it.',
      'why.4.t': 'Two languages',
      'why.4.d': 'RU and EN out of the box: an instant switch and copy that sounds natural in both.',
      'why.4.switch': 'Language of this card',

      'works.inviteTitle': 'Your project is next',
      'works.inviteText': 'Tell us what you need — we’ll suggest a character, timeline and price. Your website will appear here.',
      'works.note': 'These are concept projects: fictional brands we built to show what we can do. Yours could be the first real one.',
      'works.concept': 'Concept',
      'works.case': 'Case',
      'works.view': 'View site →',
      'works.shotSoon': 'Screenshot coming soon',
      'works.newTab': '(opens in a new tab)',

      'meta.landings.title': 'Landing pages — SCAFUS.',
      'meta.landings.desc': 'SCAFUS landing pages: work and pricing. Unique design, lively animation, RU / EN.',
      'meta.sites.title': 'Websites — SCAFUS.',
      'meta.sites.desc': 'SCAFUS multi-page websites: work and pricing. Menus, catalogues, blogs, ordering — with character and motion.',
      'lp.eyebrow': 'Work',
      'lp.title': 'Landing pages',
      'lp.sub': 'One page that sells: a bold first screen, lively motion and a clear path to the enquiry. Below are our landing pages and what one like them costs.',
      'sp.eyebrow': 'Work',
      'sp.title': 'Websites',
      'sp.sub': 'When one screen isn’t enough: menus, catalogues, blogs, locations and ordering — across several pages, in one character. Below are our projects and prices.',
      'prices.tabs': 'Site type',
      'prices.tab.landing': 'Landing pages',
      'prices.tab.multi': 'Websites',

      'meta.404.title': 'Page not found — SCAFUS.',
      'meta.404.desc': 'This page does not exist on the SCAFUS website.',
      'nf.title': 'Page not found',
      'nf.text': 'The link may be outdated or there’s a typo in the address. Scafus has no idea where it was going either.',
      'nf.home': 'Home',
      'nf.landings': 'Landing pages',
      'nf.sites': 'Websites',

      'meta.privacy.title': 'Privacy policy — SCAFUS.',
      'meta.privacy.desc': 'How SCAFUS handles the data you share with us.',

      'process.eyebrow': 'Process',
      'process.title': 'Four steps from idea to launch',
      'process.1.t': 'Brief',
      'process.1.d': 'We call or chat to learn the goal, the audience and what the site needs to sell.',
      'process.2.t': 'Concept',
      'process.2.d': 'We show the site’s character: first screen, type, colours and how things will move.',
      'process.3.t': 'Build',
      'process.3.d': 'We build every section, the motion and the mobile version. You follow progress via a link.',
      'process.4.t': 'Launch',
      'process.4.d': 'We polish, test on devices and help you publish the site and connect a domain.',

      'prices.eyebrow': 'Pricing',
      'prices.sub': 'Fixed price agreed before we start. Need something special? Let’s talk.',
      'prices.popular': '★ Popular',
      'prices.term': 'Timeline',
      'prices.cta': 'Send enquiry',
      'prices.legal': 'We work officially: every payment comes with an official tax receipt',
      'prices.launch': 'We’re just getting started — so our first projects get launch prices',
      'prices.oldLabel': 'Regular price',
      'prices.newLabel': 'Launch price',

      'pack.eyebrow': 'In every package',
      'pack.title': 'What we always do',
      'pack.1.t': 'Smoothness',
      'pack.1.d': '60 fps motion: we only animate what the browser can draw cheaply.',
      'pack.2.t': 'Care for everyone',
      'pack.2.d': 'Reduced motion, keyboard navigation and a visible focus are built in.',
      'pack.3.t': 'Easy to change',
      'pack.3.d': 'Copy, prices and links live in one file — edit them yourself in a minute.',
      'pack.4.t': 'Direct contact',
      'pack.4.d': 'You talk straight to the two of us. No managers, no three-day waits.',

      'meet.title': 'Meet Scafus',
      'meet.sub': 'Our mascot. Does a bit of vibe coding too.',
      'meet.wake': 'Tap to wake him up',
      'meet.again': 'Tap again for a new look',
      'meet.wakeAria': 'Wake Scafus up',
      'meet.againAria': 'Give Scafus a new look',
      'meet.idleAria': 'Scafus',

      'faq.eyebrow': 'Questions',
      'faq.title': 'FAQ',
      'faq.1.q': 'Do you take a deposit?',
      'faq.1.a': 'Yes: 50% before we start and 50% once you’ve approved the finished site. Fair for both sides.',
      'faq.2.q': 'What about the domain and hosting?',
      'faq.2.a': 'We’ll help you pick and connect a domain (your site’s address). It’s registered in your name and you pay for it — usually $10–15 a year. Hosting a landing page is free, and we’ll set everything up.',
      'faq.3.q': 'What if the domain I want is taken?',
      'faq.3.a': 'We’ll find a close alternative that’s still free: a different ending (.studio, .site, .shop, .ru) or a small addition to the name (get-, -studio, your city). If the taken domain is for sale, we’ll tell you how to buy it, though that’s usually pricey.',
      'faq.4.q': 'How many revisions are included?',
      'faq.4.a': 'It depends on the package: 1, 2 or 3 rounds. A round is when you send all your notes in one list and we apply them. Small fixes like typos don’t count.',
      'faq.5.q': 'Can I edit the text myself later?',
      'faq.5.a': 'Yes: all the text and prices live in one file, and we’ll show you how to change them. Or just message us — small edits are free for the first month.',
      'faq.6.q': 'What if I don’t like it?',
      'faq.6.a': 'Before we build anything, we show you a concept of the first screen and agree on the style. If it misses the mark, we redo it before development starts, so there are no surprises at the end.',
      'faq.7.q': 'How long does it take?',
      'faq.7.a': '5 to 30 days, depending on the package. We’ll give you an exact timeline after the brief.',

      'cta.title': 'Write to us — let’s discuss your project for free',
      'cta.sub': 'Tell us about the project and we’ll suggest a character, timeline and price. We reply within a day.',

      'footer.rights': '© {year} SCAFUS. Websites with character.',
      'footer.privacy': 'Privacy policy',
      'footer.top': 'Back to top ↑',
      'prices.note': 'Prices on this site are a guide, not a binding offer. The exact price and scope are agreed after the brief, before work starts.',
      'contacts.soon': 'soon'
    }
  }
};
