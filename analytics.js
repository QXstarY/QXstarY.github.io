// Shared by the academic homepage and FoundLine on GitHub Pages.
(() => {
  'use strict';
  if (location.hostname !== 'qxstary.github.io') return;

  const id = 'G-09J2EQMR7V';
  const key = 'qxstary.analytics';
  const settings = document.querySelector('[data-privacy]');
  if (!settings) return;
  const notice = document.createElement('aside');
  notice.setAttribute('aria-label', 'Analytics preferences');
  notice.id = 'analytics-notice';
  notice.innerHTML = `
    <style>
      #analytics-notice {
        position: fixed; z-index: 90; bottom: 16px; left: 50%; transform: translateX(-50%);
        box-sizing: border-box; width: max-content; max-width: calc(100% - 28px);
        max-height: calc(100dvh - 32px); overflow: auto;
        display: flex; align-items: center; gap: 18px; padding: 14px 18px;
        background: white; color: #283747; border: 1px solid #dde3e9; border-radius: 16px;
        box-shadow: 0 5px 24px #1423361a; font: 14px/1.5 system-ui, sans-serif;
      }
      #analytics-notice[hidden] { display: none; }
      #analytics-notice p { max-width: 470px; margin: 0; }
      #analytics-notice a, [data-privacy]:hover { text-decoration: underline; }
      #analytics-notice div { display: flex; flex-shrink: 0; gap: 8px; }
      #analytics-notice button {
        cursor: pointer; font: inherit; padding: 8px 14px; border-radius: 22px;
        background: #eff3f7; color: #16324b; border: 0;
      }
      #analytics-notice button:hover { background: #dae5ef; }
      @media (max-width: 720px) {
        #analytics-notice { flex-direction: column; gap: 10px; align-items: flex-start; }
        #analytics-notice div { align-self: flex-end; }
      }
    </style>
    <p>Allow Google Analytics cookies to measure visits and clicks on the homepage and FoundLine?
      <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">How Google uses data</a></p>
    <div>
      <button type="button" value="no">Decline</button>
      <button type="button" value="yes">Allow</button>
    </div>`;
  document.body.append(notice);

  // Never load the Google tag before opt-in. The two pages share this preference.
  let active = false;
  function start() {
    if (active) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    const gtag = window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('set', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: location.origin + location.pathname
    });
    gtag('js', new Date());
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
    document.head.append(tag);

    // Enhanced measurement handles outbound links. Track same-site project links separately.
    document.addEventListener('click', event => {
      const link = event.target.closest('a');
      if (!link || link.origin !== location.origin) return;
      if (link.pathname === '/FoundLine/' && ['/', '/index.html'].includes(location.pathname)) {
        gtag('event', 'foundline_project_click');
      } else if (link.matches('.resources a[href="#abstract"]')) {
        gtag('event', 'foundline_abstract_click');
      }
    }, true);
  }

  function apply(choice) {
    notice.hidden = choice === 'yes' || choice === 'no';
    if (choice === 'yes') start();
    else if (active) {
      window['ga-disable-' + id] = true;
      for (const name of ['_ga', '_ga_' + id.slice(2)]) {
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
      }
      location.reload();
    }
  }

  let saved;
  try { saved = localStorage.getItem(key); } catch { /* Storage is optional. */ }
  apply(saved);
  settings.hidden = false;
  settings.addEventListener('click', () => {
    notice.hidden = false;
    notice.querySelector('button').focus();
  });
  notice.addEventListener('click', event => {
    if (!event.target.matches('button')) return;
    const choice = event.target.value;
    try { localStorage.setItem(key, choice); } catch { /* Only apply to this page. */ }
    apply(choice);
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
})();
