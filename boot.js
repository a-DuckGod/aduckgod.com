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
