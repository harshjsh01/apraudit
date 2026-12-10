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

// Code-split Three.js WebGL bundle so it only loads on pages with #apr-globe
if (document.getElementById('apr-globe')) {
  import('./three/globeScene').then(({ initGlobeScene }) => {
    initGlobeScene(prefersMotion);
  });
}
