# SCAFUS.

Студия лендингов с характером — сайт студии: https://scafus.github.io/

Landing page studio with character. Portfolio: SE1, Pinch, ORBI, FORM, LAYER, EMAL, VAMO, BLUSH.

## Контакты

- Telegram: [@ScafusStudio](https://t.me/ScafusStudio)
- Почта: scafus.studio@gmail.com

## Устройство сайта

Чистый HTML / CSS / JS без сборки, открывается и двойным кликом по `index.html`.

- Тексты RU / EN, цены, кейсы и контакты — в `js/content.js`.
- Шрифты — в `fonts/`, библиотеки (GSAP, ScrollTrigger, Lenis) — в `js/vendor/`: к сторонним серверам сайт обращается только при отправке заявки.
- Страницы: главная, `landings/`, `sites/`, `prices/`, `contacts/`, `privacy.html`, `404.html`.
- Форма заявки (`contacts/`) работает через Web3Forms, ключ — `form.accessKey` в `js/content.js`.
- Превью на главной — `assets/cases/preview/<id>.webp`, какие работы показать — `featured` в `js/content.js`.
- Маскот Скафус — `assets/scafus/` (позы) и `assets/scafus-anim-v2/` (кадры анимации; сайт берёт лёгкие копии из `web/`).
