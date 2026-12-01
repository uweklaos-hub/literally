// Browser stand-ins for @devvit/web/client in the local preview harness.
const toast = (t: string) => {
  const d = document.createElement('div');
  d.textContent = t;
  d.style.cssText = 'position:fixed;bottom:16px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:8px 14px;border-radius:8px;font:14px sans-serif;z-index:99';
  document.body.appendChild(d); setTimeout(() => d.remove(), 2500);
};
export const showToast = (t: string | { text: string }) => toast(typeof t === 'string' ? t : t.text);
export const showLoginPrompt = () => toast('(login prompt)');
export const navigateTo = () => {};
export const requestExpandedMode = () => { location.href = '/game.html' + location.search; };
export const showForm = async () => ({ action: 'CANCELED', values: {} });
export const context = {};
