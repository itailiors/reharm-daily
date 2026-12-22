/** GoatCounter page views, live site only. Shared by the hub and the games that live in this repo. */
export function loadGoatCounter(): void {
  if (!import.meta.env.PROD || !/\.github\.io$/.test(location.hostname)) return;
  const add = () => {
    const s = document.createElement('script');
    s.async = true;
    s.dataset.goatcounter = 'https://reharm-lab.goatcounter.com/count';
    s.src = 'https://gc.zgo.at/count.js';
    document.body.appendChild(s);
  };
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(add, { timeout: 4000 });
  else globalThis.setTimeout(add, 2000);
}
