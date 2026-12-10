import './styles/main.css';
import { initInteractions } from './ui/interactions';
import { initForms } from './ui/forms';

// Conditional Popover polyfill only when native Popover API is unavailable
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('@oddbird/popover-polyfill').catch(() => {});
}

const prefersMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

initInteractions(prefersMotion);
initForms(prefersMotion);

// Load Three.js full-background rotating 3D Earth when #apr-bg-globe exists
if (document.getElementById('apr-bg-globe')) {
  import('./three/globeScene').then(({ initGlobeScene }) => {
    initGlobeScene(prefersMotion);
  });
}
