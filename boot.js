document.documentElement.className = 'js';
if (document.currentScript && document.currentScript.hasAttribute('data-gate')) {
  try {
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var isReload = nav && nav.type === 'reload';
    if (!isReload && sessionStorage.getItem('adg_entered') === '1') {
      document.documentElement.classList.add('has-entered');
    } else {
      document.documentElement.classList.add('gate-pending');
    }
  } catch (e) {}
}

// The entry screen is an enhancement: a failed or very slow main script
// must not leave the real page hidden.
if (document.documentElement.classList.contains('gate-pending')) {
  const root = document.documentElement;
  const revealPage = () => {
    if (!root.classList.contains('gate-pending')) return;
    root.dataset.gateFallback = '';
    const gate = document.getElementById('enter-gate');
    const nav = document.querySelector('header.nav');
    const main = document.querySelector('main');
    const hadFocus = gate?.contains(document.activeElement);
    const theme = gate?.querySelector('.theme-toggle');
    const rain = gate?.querySelector('#rain-control');
    if (theme) nav?.append(theme);
    if (rain) gate.before(rain);
    for (const element of [nav, main, document.querySelector('.music-dock')]) {
      if (element) element.inert = false;
    }
    root.classList.remove('gate-pending');
    if (hadFocus) document.getElementById('profile-title')?.focus({ preventScroll: true });
  };
  const timeout = setTimeout(revealPage, 5000);
  const onScriptError = (event) => {
    if (event.target?.tagName !== 'SCRIPT' || !event.target.hasAttribute('data-main-script')) return;
    clearTimeout(timeout);
    window.removeEventListener('error', onScriptError, true);
    revealPage();
  };
  window.addEventListener('error', onScriptError, true);
  const stopWatch = () => {
    clearTimeout(timeout);
    window.removeEventListener('error', onScriptError, true);
    document.removeEventListener('DOMContentLoaded', onDocumentReady);
  };
  const onDocumentReady = () => {
    stopWatch();
    revealPage();
  };
  document.addEventListener('DOMContentLoaded', onDocumentReady, { once: true });
  document.addEventListener('adg:ready', stopWatch, { once: true });
}

// Apply the saved choice before the first stylesheet paints. Only a user
// interaction overrides the OS, even when storage is unavailable.
(() => {
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'adg_theme';
  let choice;
  try { choice = localStorage.getItem(key); } catch {}
  const apply = () => {
    const dark = choice === 'dark' || (choice !== 'light' && system.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#1b1b1a' : '#dbe8ef';
    const button = document.querySelector('.theme-toggle');
    if (button) {
      button.setAttribute('aria-checked', String(dark));
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }
  };
  apply();
  system.addEventListener('change', apply);
  addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    choice = event.newValue;
    apply();
  });
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelector('.theme-toggle')?.addEventListener('click', () => {
      choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, choice); } catch {}
      apply();
    });
  });
})();
