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
    document.querySelector('meta[name="theme-color"]').content = dark ? '#15212b' : '#dbe8ef';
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
