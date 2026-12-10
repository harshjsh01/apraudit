import { FYE_DEADLINE_COPY } from '../data/aprData';
import { createCountryFlag } from '../data/countryFlags';

export function initInteractions(prefersMotion: () => boolean): void {
  // Dynamic copyright year
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  // Two-state Sun/Moon color-scheme toggle (System default <-> Override)
  const themeToggle = document.getElementById('theme-toggle') as HTMLButtonElement | null;
  const colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');

  if (themeToggle && colorSchemeMeta) {
    const getSystemTheme = (): 'light' | 'dark' =>
      colorSchemeMedia.matches ? 'dark' : 'light';

    const getStoredTheme = (): 'light' | 'dark' | null => {
      try {
        const val = localStorage.getItem('color-scheme');
        return val === 'light' || val === 'dark' ? val : null;
      } catch {
        return null;
      }
    };

    const applySchemeMeta = () => {
      const stored = getStoredTheme();
      colorSchemeMeta.content = stored ?? 'light dark';
      window.dispatchEvent(new Event('themechange'));
    };

    themeToggle.addEventListener('click', () => {
      const systemTheme = getSystemTheme();
      const renderedTheme = getStoredTheme() ?? systemTheme;
      const targetTheme = renderedTheme === 'dark' ? 'light' : 'dark';

      try {
        if (targetTheme === systemTheme) {
          localStorage.removeItem('color-scheme');
        } else {
          localStorage.setItem('color-scheme', targetTheme);
        }
      } catch {
        // Fallback when storage is blocked
      }

      colorSchemeMeta.content =
        targetTheme === systemTheme ? 'light dark' : targetTheme;
      window.dispatchEvent(new Event('themechange'));
    });

    window.addEventListener('storage', (e) => {
      if (e.key === 'color-scheme') {
        applySchemeMeta();
      }
    });
  }

  // Responsive single-tree navbar measurement (inline when it fits, popover when narrow)
  const header = document.querySelector<HTMLElement>('.site-header');
  const headerInner = header?.querySelector<HTMLElement>('.header-inner');
  const siteMenu = document.getElementById('site-menu') as
    | (HTMLElement & { showPopover?: () => void; hidePopover?: () => void })
    | null;
  const menuBtn = header?.querySelector<HTMLButtonElement>('.menu-button');

  if (header && headerInner && siteMenu && menuBtn) {
    let lastWidth = header.clientWidth;

    const syncNavLayout = () => {
      const wasCollapsed = !header.classList.contains('is-wide');
      const wasOpen = wasCollapsed && siteMenu.matches(':popover-open');

      header.classList.add('is-measuring');
      header.classList.add('is-wide');
      siteMenu.removeAttribute('popover');

      const fits = headerInner.scrollWidth <= headerInner.clientWidth;

      if (!fits) {
        header.classList.remove('is-wide');
        siteMenu.setAttribute('popover', 'auto');
        if (wasOpen && typeof siteMenu.showPopover === 'function') {
          try {
            siteMenu.showPopover();
          } catch {
            // ignore popover race
          }
        }
      }

      requestAnimationFrame(() => {
        header.classList.remove('is-measuring');
      });
    };

    const ro = new ResizeObserver(() => {
      const w = header.clientWidth;
      const isWide = header.classList.contains('is-wide');
      if (isWide || w > lastWidth) {
        syncNavLayout();
      }
      lastWidth = w;
    });

    ro.observe(header);
    ro.observe(siteMenu);
    syncNavLayout();

    siteMenu.addEventListener('click', (e) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest('a') &&
        !header.classList.contains('is-wide') &&
        typeof siteMenu.hidePopover === 'function'
      ) {
        try {
          siteMenu.hidePopover();
        } catch {
          // ignore
        }
      }
    });
  }

  // Subtle 3D Pointer Card Tilt (hover + reduced-motion safe)
  if (prefersMotion() && window.matchMedia('(hover: hover)').matches) {
    for (const card of document.querySelectorAll<HTMLElement>('.card[data-tilt]')) {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--rx', `${(-py * 5).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${(px * 6).toFixed(2)}deg`);
      });

      card.addEventListener('pointerleave', () => {
        card.style.removeProperty('--rx');
        card.style.removeProperty('--ry');
      });
    }
  }

  // Scroll-reveal fallback when scroll-driven animation-timeline is unavailable
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    prefersMotion()
  ) {
    const revealEls = document.querySelectorAll<HTMLElement>('.reveal');
    if (revealEls.length) {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          }
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  // Platform Audience Tabs (Corporates vs. Audit Firms)
  const tabList = document.querySelector<HTMLElement>('.tablist');
  if (tabList) {
    const tabs = Array.from(tabList.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll<HTMLElement>('.tabs [role="tabpanel"]'));

    const activateTab = (nextTab: HTMLButtonElement) => {
      for (const tab of tabs) {
        const selected = tab === nextTab;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.setAttribute('tabindex', selected ? '0' : '-1');
      }

      for (const panel of panels) {
        const active = panel.getAttribute('aria-labelledby') === nextTab.id;
        if (active) {
          panel.removeAttribute('hidden');
          panel.setAttribute('tabindex', '0');
        } else {
          panel.setAttribute('hidden', 'until-found');
          panel.removeAttribute('tabindex');
        }
      }
    };

    tabList.addEventListener('click', (e) => {
      const tab = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>('[role="tab"]');
      if (tab) activateTab(tab);
    });

    tabList.addEventListener('keydown', (e) => {
      const activeEl = document.activeElement as HTMLButtonElement | null;
      const idx = activeEl ? tabs.indexOf(activeEl) : -1;
      if (idx === -1) return;
      let nextIdx = idx;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      else return;

      e.preventDefault();
      tabs[nextIdx].focus();
      activateTab(tabs[nextIdx]);
    });

    document.addEventListener('beforematch', (e) => {
      const panel = (e.target as HTMLElement | null)?.closest<HTMLElement>('.tabs [role="tabpanel"]');
      if (!panel) return;
      const tabId = panel.getAttribute('aria-labelledby');
      const tab = tabId ? (document.getElementById(tabId) as HTMLButtonElement | null) : null;
      if (tab) activateTab(tab);
    });
  }

  // Interactive Jurisdiction Filter (jurisdictions.html)
  const jurSearch = document.getElementById('jur-search') as HTMLInputElement | null;
  const jurPills = Array.from(document.querySelectorAll<HTMLButtonElement>('.filter-pills .pill'));
  const jurChips = Array.from(
    document.querySelectorAll<HTMLElement>('#jurisdictions .chip[data-region]')
  );
  const jurCount = document.getElementById('jur-count');

  if (jurChips.length) {
    let activeRegion = 'all';

    for (const chip of jurChips) {
      const flag = createCountryFlag(chip.textContent || '');
      if (flag) chip.prepend(flag);
    }

    const filterJurisdictions = () => {
      const query = (jurSearch?.value || '').trim().toLowerCase();
      let visible = 0;

      for (const chip of jurChips) {
        const matchesRegion = activeRegion === 'all' || chip.dataset.region === activeRegion;
        const matchesText = !query || (chip.textContent || '').toLowerCase().includes(query);
        const show = matchesRegion && matchesText;
        chip.hidden = !show;
        if (show) visible += 1;
      }

      if (jurCount) {
        jurCount.textContent =
          visible === jurChips.length
            ? `Showing all ${visible} featured jurisdictions (click any country to start a requirement)`
            : `Showing ${visible} matching jurisdiction${visible === 1 ? '' : 's'}`;
      }
    };

    for (const pill of jurPills) {
      pill.addEventListener('click', () => {
        activeRegion = pill.dataset.regionFilter || 'all';
        for (const p of jurPills) {
          p.setAttribute('aria-pressed', p === pill ? 'true' : 'false');
        }
        filterJurisdictions();
      });
    }

    jurSearch?.addEventListener('input', filterJurisdictions);
    filterJurisdictions();
  }

  // Service Bundle Launcher (services.html)
  const bundleForm = document.getElementById('service-bundle') as HTMLFormElement | null;
  const bundleCount = document.getElementById('bundle-count');
  if (bundleForm && bundleCount) {
    const syncBundleCount = () => {
      const selected = Array.from(
        bundleForm.querySelectorAll<HTMLInputElement>('input[name="bundle-svc"]:checked')
      );
      bundleCount.textContent =
        selected.length === 0
          ? 'No services selected yet — pick one or more above, or proceed directly.'
          : `${selected.length} service${selected.length === 1 ? '' : 's'} selected: ${selected
              .map((el) => el.value)
              .join(', ')}`;
    };

    bundleForm.addEventListener('change', syncBundleCount);
    bundleForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const selected = Array.from(
        bundleForm.querySelectorAll<HTMLInputElement>('input[name="bundle-svc"]:checked')
      ).map((el) => el.value);
      const params = new URLSearchParams();
      for (const svc of selected) {
        params.append('service', svc);
      }
      const query = params.toString();
      window.location.href = query ? `requirements.html?${query}` : 'requirements.html';
    });
    syncBundleCount();
  }

  // Interactive APR Deadline Quick Check
  const fyeButtons = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-fye-option]')
  );
  const fyeOutput = document.getElementById('fye-output');
  if (fyeButtons.length && fyeOutput) {
    for (const btn of fyeButtons) {
      btn.addEventListener('click', () => {
        for (const b of fyeButtons) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        }
        const key = btn.dataset.fyeOption === 'december' ? 'december' : 'march';
        fyeOutput.textContent = FYE_DEADLINE_COPY[key];
      });
    }
  }

  // FAQ Expand All / Collapse All
  const faqSection = document.getElementById('faq');
  if (faqSection) {
    const toggleBtn = faqSection.querySelector<HTMLButtonElement>('[command="--toggle-all"]');
    const faqItems = Array.from(faqSection.querySelectorAll<HTMLDetailsElement>('details'));

    const syncFaqButton = () => {
      if (!toggleBtn) return;
      const allOpen = faqItems.length > 0 && faqItems.every((d) => d.open);
      toggleBtn.setAttribute('aria-expanded', allOpen ? 'true' : 'false');
    };

    const runToggleAll = () => {
      if (!toggleBtn) return;
      const expand = toggleBtn.getAttribute('aria-expanded') !== 'true';
      faqItems.forEach((d) => {
        d.open = expand;
      });
      syncFaqButton();
    };

    if (Object.hasOwn(HTMLButtonElement.prototype, 'commandForElement')) {
      faqSection.addEventListener(
        'command',
        (e) => {
          const cmdEvent = e as Event & { command?: string };
          if (cmdEvent.command === '--toggle-all') runToggleAll();
        },
        { capture: true }
      );
    } else if (toggleBtn) {
      toggleBtn.addEventListener('click', runToggleAll);
    }

    faqSection.addEventListener(
      'toggle',
      (e) => {
        if ((e.target as HTMLElement | null)?.matches('details')) syncFaqButton();
      },
      { capture: true }
    );
  }
}
