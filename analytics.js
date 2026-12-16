// Shared by the academic homepage and FoundLine on GitHub Pages.
(() => {
  'use strict';
  if (location.hostname !== 'qxstary.github.io') return;

  const id = 'G-09J2EQMR7V';
  const key = 'qxstary.analytics';
  const settings = document.querySelector('[data-privacy]');
  if (!settings) return;

  const notice = document.createElement('aside');
  notice.id = 'analytics-notice';
  notice.hidden = true;
  notice.setAttribute('aria-label', 'Analytics preferences');
  notice.innerHTML = `
    <style>
      #analytics-notice {
        position: fixed; z-index: 90; bottom: 16px; left: 50%; transform: translateX(-50%);
        box-sizing: border-box; width: min(480px, calc(100% - 28px));
        max-height: calc(100dvh - 32px); overflow: auto;
        padding: 18px; background: white; color: #283747; border: 1px solid #dde3e9;
        border-radius: 16px; box-shadow: 0 5px 24px #1423361a; font: 14px/1.5 system-ui, sans-serif;
      }
      #analytics-notice[hidden] { display: none; }
      #analytics-notice p { margin: 8px 0 14px; }
      #analytics-notice a, [data-privacy]:hover { text-decoration: underline; }
      #analytics-notice div { display: flex; flex-wrap: wrap; gap: 8px; }
      #analytics-notice button {
        cursor: pointer; font: inherit; padding: 7px 12px; border-radius: 22px;
        background: #eff3f7; color: #16324b; border: 0;
      }
      #analytics-notice button:hover { background: #dae5ef; }
      #analytics-notice button[aria-pressed="true"] {
        background: #16324b; color: white;
      }
    </style>
    <strong>Google Analytics</strong>
    <p>By default, the homepage and FoundLine send page views and clicks to Google without analytics cookies.
      You can allow cookies to measure returning visits or turn analytics off for both sites.
      <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">How Google uses data</a></p>
    <div>
      <button type="button" value="no">Off</button>
      <button type="button" value="basic">No cookies</button>
      <button type="button" value="yes">Allow cookies</button>
      <button type="button" value="close">Close</button>
    </div>`;
  document.body.append(notice);

  let loaded = false;
  let current;
  function gtag() { window.dataLayer.push(arguments); }
  function loadTag(storage) {
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    // Set the default before the tag loads. Only an explicit opt-in permits cookies.
    gtag('consent', 'default', {
      analytics_storage: storage, ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('set', {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      ads_data_redaction: true,
      page_location: location.origin + location.pathname
    });
    gtag('js', new Date());
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
    document.head.append(tag);

    // Enhanced measurement handles outbound links. Track same-site project links separately.
    document.addEventListener('click', event => {
      if (current === 'no') return;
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
    const next = choice === 'yes' || choice === 'no' ? choice : 'basic';
    if (next === current) return;
    const previous = current;
    current = next;
    const disabled = current === 'no';
    const storage = current === 'yes' ? 'granted' : 'denied';
    window['ga-disable-' + id] = disabled;
    if (loaded) {
      gtag('consent', 'update', { analytics_storage: storage });
    } else if (!disabled) {
      loadTag(storage);
    }
    if (previous === 'yes' && current !== 'yes') {
      for (const name of ['_ga', '_ga_' + id.slice(2)]) {
        document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname;
      }
    }
    notice.querySelectorAll('button:not([value="close"])').forEach(button => {
      button.setAttribute('aria-pressed', String(button.value === current));
    });
  }

  const browserOptOut = navigator.globalPrivacyControl || navigator.doNotTrack === '1'
    || window['ga-disable-' + id] === true;
  if (browserOptOut) {
    settings.textContent = 'Google Analytics is off in this browser';
    settings.disabled = true;
    settings.hidden = false;
    return;
  }
  function restore() {
    let saved;
    try { saved = localStorage.getItem(key); } catch { /* Storage is optional. */ }
    apply(saved);
  }
  restore();
  settings.textContent = 'Google Analytics · Privacy';
  settings.hidden = false;
  settings.setAttribute('aria-controls', notice.id);
  function toggle(open) {
    notice.hidden = !open;
    settings.setAttribute('aria-expanded', String(open));
    if (open) notice.querySelector('[aria-pressed="true"]').focus();
    else settings.focus({ preventScroll: true });
  }
  settings.setAttribute('aria-expanded', 'false');
  settings.addEventListener('click', () => toggle(notice.hidden));
  notice.addEventListener('click', event => {
    if (!event.target.matches('button')) return;
    const choice = event.target.value;
    if (choice !== 'close') {
      try { localStorage.setItem(key, choice); } catch { /* Only apply to this page. */ }
      apply(choice);
    }
    toggle(false);
  });
  notice.addEventListener('keydown', event => {
    if (event.key === 'Escape') toggle(false);
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
})();
