/*
  Google Analytics 4 + баннер согласия на cookie.
  Аналитика загружается ТОЛЬКО после того, как посетитель нажал «Принять».

  Что настроить:
  1. Замените GA_ID на свой идентификатор измерения из Google Analytics (вида G-XXXXXXXXXX).
     Пока там стоит заглушка, аналитика не подключается, баннер при этом работает.
*/
(function () {
  var GA_ID = 'G-XXXXXXXXXX';
  var KEY = 'cookie-consent';

  // Адрес страницы политики берём рядом с этим файлом, чтобы ссылка работала на любой странице
  var me = document.currentScript;
  var base = me && me.src ? me.src.replace(/analytics\.js.*$/, '') : '/';
  var PRIVACY_URL = base + 'privacy.html';

  function getChoice() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function gaConfigured() { return GA_ID && GA_ID.indexOf('XXXX') === -1; }

  var loaded = false;
  function loadGA() {
    if (loaded || !gaConfigured()) return;
    loaded = true;
    window['ga-disable-' + GA_ID] = false;
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }

  function injectStyles() {
    if (document.getElementById('cookie-banner-css')) return;
    var st = document.createElement('style');
    st.id = 'cookie-banner-css';
    st.textContent =
      '#cookie-banner{position:fixed;left:16px;right:16px;bottom:16px;z-index:50;max-width:720px;margin:0 auto;' +
      'background:#fff;color:var(--text,#2b2325);border:1px solid var(--line,#f0e1e0);border-radius:18px;' +
      'box-shadow:0 10px 30px rgba(0,0,0,.15);padding:16px 18px;display:flex;gap:14px;align-items:center;flex-wrap:wrap;' +
      'font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}' +
      '#cookie-banner p{margin:0;flex:1 1 260px}' +
      '#cookie-banner a{color:var(--accent,#c2577a);font-weight:600}' +
      '#cookie-banner .cb-actions{display:flex;gap:8px}' +
      '#cookie-banner button{font:inherit;font-weight:600;cursor:pointer;border-radius:999px;padding:10px 18px;' +
      'border:2px solid var(--accent,#c2577a);background:var(--accent,#c2577a);color:#fff}' +
      '#cookie-banner button.ghost{background:transparent;color:var(--accent,#c2577a)}' +
      'body.has-cookie-banner .sticky-cta{display:none!important}';
    document.head.appendChild(st);
  }

  function hideBanner() {
    var b = document.getElementById('cookie-banner');
    if (b) b.remove();
    document.body.classList.remove('has-cookie-banner');
  }

  function showBanner() {
    if (document.getElementById('cookie-banner')) return;
    injectStyles();
    var b = document.createElement('div');
    b.id = 'cookie-banner';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Использование cookie');
    b.innerHTML =
      '<p>Мы используем cookie и сервис аналитики Google Analytics, чтобы понимать, как работает сайт. ' +
      'Подробнее в <a href="' + PRIVACY_URL + '">политике конфиденциальности</a>.</p>' +
      '<div class="cb-actions">' +
      '<button type="button" data-cb="accept">Принять</button>' +
      '<button type="button" class="ghost" data-cb="decline">Отклонить</button>' +
      '</div>';
    b.addEventListener('click', function (e) {
      var act = e.target && e.target.getAttribute && e.target.getAttribute('data-cb');
      if (act === 'accept') {
        setChoice('accepted');
        loadGA();
        hideBanner();
      } else if (act === 'decline') {
        setChoice('declined');
        if (gaConfigured()) window['ga-disable-' + GA_ID] = true;
        hideBanner();
      }
    });
    document.body.appendChild(b);
    document.body.classList.add('has-cookie-banner');
  }

  // Ссылка «Настройки cookie» в подвале снова открывает баннер
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-cookie-settings]') : null;
    if (t) { e.preventDefault(); showBanner(); }
  });

  var choice = getChoice();
  if (choice === 'accepted') loadGA();
  else if (choice === null) showBanner();
})();
