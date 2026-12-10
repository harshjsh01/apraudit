(() => {
  // Conditional Popover polyfill only when native Popover API is unavailable
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
  }

  // Dynamic copyright year
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  const prefersMotion = () => window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  // Responsive single-tree navbar measurement (inline when it fits, popover when narrow)
  const header = document.querySelector('.site-header');
  const headerInner = header?.querySelector('.header-inner');
  const siteMenu = document.getElementById('site-menu');
  const menuBtn = header?.querySelector('.menu-button');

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
          } catch (_) {}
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

    // Close mobile popover after tapping an in-page link
    siteMenu.addEventListener('click', (e) => {
      if (
        e.target.closest('a') &&
        !header.classList.contains('is-wide') &&
        typeof siteMenu.hidePopover === 'function'
      ) {
        try {
          siteMenu.hidePopover();
        } catch (_) {}
      }
    });
  }

  // Scrollspy (native scroll-target-group when supported, IntersectionObserver fallback otherwise)
  const navLinks = Array.from(document.querySelectorAll('.site-menu a[href^="#"]'));
  if (navLinks.length) {
    if (CSS.supports('scroll-target-group: auto')) {
      const syncAriaCurrent = () => {
        const currentLink = document.querySelector('.site-menu a:target-current');
        for (const link of navLinks) {
          link.setAttribute('aria-current', link === currentLink ? 'true' : 'false');
        }
      };
      syncAriaCurrent();
      document.addEventListener('scrollend', syncAriaCurrent);
    } else {
      const sections = navLinks
        .map((l) => document.querySelector(l.getAttribute('href')))
        .filter(Boolean);
      const spyObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const id = `#${entry.target.id}`;
              for (const link of navLinks) {
                const active = link.getAttribute('href') === id;
                link.classList.toggle('target-current', active);
                link.setAttribute('aria-current', active ? 'true' : 'false');
              }
            }
          }
        },
        { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
      );
      sections.forEach((sec) => spyObserver.observe(sec));
    }
  }

  // Interactive 3D Global Audit Network Globe
  const globeCanvas = document.getElementById('apr-globe');
  const globeStage = document.querySelector('.globe-stage');
  const globeToggle = document.getElementById('globe-toggle');
  const globeFocusLabel = document.getElementById('globe-focus');

  if (globeCanvas && globeStage) {
    const ctx = globeCanvas.getContext('2d');
    const hubs = [
      { name: 'India (Mumbai)', lat: 19.07, lon: 72.87, primary: true },
      { name: 'UAE', lat: 25.2, lon: 55.27 },
      { name: 'Singapore', lat: 1.35, lon: 103.82 },
      { name: 'UK', lat: 51.5, lon: -0.12 },
      { name: 'USA', lat: 40.71, lon: -74.0 },
      { name: 'Germany', lat: 50.11, lon: 8.68 },
      { name: 'Mauritius', lat: -20.16, lon: 57.5 },
      { name: 'Australia', lat: -33.86, lon: 151.2 },
      { name: 'Netherlands', lat: 52.37, lon: 4.89 },
      { name: 'Switzerland', lat: 47.37, lon: 8.54 },
      { name: 'Saudi Arabia', lat: 24.71, lon: 46.67 },
      { name: 'Canada', lat: 43.65, lon: -79.38 },
      { name: 'Hong Kong', lat: 22.31, lon: 114.16 },
    ];

    let rotLon = -1.25;
    let rotLat = 0.28;
    let userPaused = !prefersMotion();
    let offscreenPaused = false;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let rafId = 0;
    let pulse = 0;

    const project = (latDeg, lonDeg, radius, cx, cy) => {
      const lat = (latDeg * Math.PI) / 180;
      const lon = (lonDeg * Math.PI) / 180 + rotLon;
      const x = Math.cos(lat) * Math.sin(lon);
      const y0 = Math.sin(lat);
      const z0 = Math.cos(lat) * Math.cos(lon);

      const y = y0 * Math.cos(rotLat) - z0 * Math.sin(rotLat);
      const z = y0 * Math.sin(rotLat) + z0 * Math.cos(rotLat);

      return {
        x: cx + x * radius,
        y: cy - y * radius,
        z,
      };
    };

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = globeCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      globeCanvas.width = Math.round(rect.width * dpr);
      globeCanvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawGlobe = () => {
      const rect = globeCanvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (!w || !h) return;

      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) * 0.41;

      // Ambient sphere glow
      const halo = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r * 1.15);
      halo.addColorStop(0, 'rgba(30, 82, 130, 0.55)');
      halo.addColorStop(0.7, 'rgba(10, 31, 51, 0.72)');
      halo.addColorStop(1, 'rgba(7, 22, 38, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Sphere outline
      ctx.strokeStyle = 'rgba(224, 181, 101, 0.35)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Latitude parallels
      ctx.lineWidth = 0.8;
      for (const lat of [-60, -30, 0, 30, 60]) {
        ctx.strokeStyle = lat === 0 ? 'rgba(224, 181, 101, 0.26)' : 'rgba(180, 204, 230, 0.14)';
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = project(lat, lon, r, cx, cy);
          if (p.z > -0.05) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // Longitude meridians
      for (let lon = -150; lon <= 180; lon += 30) {
        ctx.strokeStyle = 'rgba(180, 204, 230, 0.13)';
        ctx.beginPath();
        let started = false;
        for (let lat = -85; lat <= 85; lat += 5) {
          const p = project(lat, lon, r, cx, cy);
          if (p.z > -0.05) {
            if (!started) {
              ctx.moveTo(p.x, p.y);
              started = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // Great-circle arcs from India (Mumbai) to international hubs
      const originHub = hubs[0];
      const p0 = project(originHub.lat, originHub.lon, r, cx, cy);

      for (let i = 1; i < hubs.length; i++) {
        const hub = hubs[i];
        const p1 = project(hub.lat, hub.lon, r, cx, cy);
        if (p0.z < -0.15 && p1.z < -0.15) continue;

        const mx = (p0.x + p1.x) / 2;
        const my = (p0.y + p1.y) / 2;
        const dist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        const lift = Math.min(r * 0.45, dist * 0.35);
        const vx = mx - cx;
        const vy = my - cy;
        const vlen = Math.hypot(vx, vy) || 1;
        const ctrlX = mx + (vx / vlen) * lift;
        const ctrlY = my + (vy / vlen) * lift;

        ctx.strokeStyle =
          p0.z > 0 && p1.z > 0 ? 'rgba(224, 181, 101, 0.65)' : 'rgba(224, 181, 101, 0.22)';
        ctx.lineWidth = p0.z > 0 && p1.z > 0 ? 1.4 : 0.9;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.quadraticCurveTo(ctrlX, ctrlY, p1.x, p1.y);
        ctx.stroke();

        // Moving signal pulse along visible arcs
        if (p0.z > 0 && p1.z > 0) {
          const t = (pulse + i * 0.17) % 1;
          const omt = 1 - t;
          const sx = omt * omt * p0.x + 2 * omt * t * ctrlX + t * t * p1.x;
          const sy = omt * omt * p0.y + 2 * omt * t * ctrlY + t * t * p1.y;
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw hub dots + non-overlapping labels for front-facing nodes
      let frontHubName = 'India → 27+ Jurisdictions';
      let bestZ = -1;
      const drawnLabels = [];
      for (const hub of hubs) {
        const p = project(hub.lat, hub.lon, r, cx, cy);
        if (p.z < -0.05) continue;
        if (!hub.primary && p.z > bestZ) {
          bestZ = p.z;
          frontHubName = `India ↔ ${hub.name}`;
        }

        const alpha = Math.min(1, Math.max(0.35, (p.z + 0.2) * 0.9));
        ctx.fillStyle = hub.primary
          ? `rgba(255, 255, 255, ${alpha})`
          : `rgba(224, 181, 101, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, hub.primary ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (hub.primary || p.z > 0.35) {
          const lx = p.x + 7;
          const ly = p.y + 3;
          const collides =
            !hub.primary &&
            drawnLabels.some((b) => Math.abs(lx - b.x) < 62 && Math.abs(ly - b.y) < 16);
          if (!collides) {
            ctx.font = hub.primary ? '600 11.5px sans-serif' : '500 10.5px sans-serif';
            ctx.fillStyle = `rgba(235, 243, 252, ${alpha})`;
            ctx.fillText(hub.name, lx, ly);
            drawnLabels.push({ x: lx, y: ly });
          }
        }
      }

      if (globeFocusLabel && !dragging) {
        globeFocusLabel.textContent = frontHubName;
      }
    };

    const tick = () => {
      rafId = 0;
      if (userPaused || offscreenPaused) return;
      if (!dragging) {
        rotLon += 0.0032;
        pulse = (pulse + 0.007) % 1;
      }
      drawGlobe();
      rafId = requestAnimationFrame(tick);
    };

    const startGlobe = () => {
      if (!rafId && !userPaused && !offscreenPaused) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopGlobe = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const syncGlobeButton = () => {
      if (!globeToggle) return;
      globeToggle.textContent = userPaused ? 'Play rotation' : 'Pause rotation';
    };

    resizeCanvas();
    drawGlobe();
    syncGlobeButton();
    startGlobe();

    window.addEventListener('resize', () => {
      resizeCanvas();
      drawGlobe();
    });

    if (globeToggle) {
      globeToggle.addEventListener('click', () => {
        userPaused = !userPaused;
        syncGlobeButton();
        if (userPaused) {
          stopGlobe();
          drawGlobe();
        } else {
          startGlobe();
        }
      });
    }

    // Drag rotation interaction
    globeCanvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      globeCanvas.setPointerCapture(e.pointerId);
    });

    globeCanvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotLon += dx * 0.007;
      rotLat = Math.max(-0.85, Math.min(0.85, rotLat + dy * 0.005));
      drawGlobe();
    });

    const endDrag = () => {
      dragging = false;
    };
    globeCanvas.addEventListener('pointerup', endDrag);
    globeCanvas.addEventListener('pointercancel', endDrag);

    // Pause animation when off-screen using contentvisibilityautostatechange + IO fallback
    if ('contentVisibility' in document.documentElement.style) {
      globeStage.addEventListener('contentvisibilityautostatechange', (e) => {
        offscreenPaused = e.skipped;
        if (offscreenPaused) stopGlobe();
        else startGlobe();
      });
    } else {
      const globeObserver = new IntersectionObserver(
        (entries) => {
          offscreenPaused = !entries[0]?.isIntersecting;
          if (offscreenPaused) stopGlobe();
          else startGlobe();
        },
        { rootMargin: '150px' }
      );
      globeObserver.observe(globeStage);
    }
  }

  // Subtle 3D Pointer Card Tilt (hover + reduced-motion safe)
  if (prefersMotion() && window.matchMedia('(hover: hover)').matches) {
    for (const card of document.querySelectorAll('.card[data-tilt]')) {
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
    const revealEls = document.querySelectorAll('.reveal');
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
  const tabList = document.querySelector('.tablist');
  if (tabList) {
    const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('.tabs [role="tabpanel"]'));

    const activateTab = (nextTab) => {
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
      const tab = e.target.closest('[role="tab"]');
      if (tab) activateTab(tab);
    });

    tabList.addEventListener('keydown', (e) => {
      const idx = tabs.indexOf(document.activeElement);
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
      const panel = e.target.closest?.('.tabs [role="tabpanel"]');
      if (!panel) return;
      const tab = document.getElementById(panel.getAttribute('aria-labelledby'));
      if (tab) activateTab(tab);
    });
  }

  // Interactive Jurisdiction Filter (index.html)
  const jurSearch = document.getElementById('jur-search');
  const jurPills = Array.from(document.querySelectorAll('.filter-pills .pill'));
  const jurChips = Array.from(document.querySelectorAll('#jurisdictions .chip[data-region]'));
  const jurCount = document.getElementById('jur-count');

  if (jurChips.length) {
    let activeRegion = 'all';

    const filterJurisdictions = () => {
      const query = (jurSearch?.value || '').trim().toLowerCase();
      let visible = 0;

      for (const chip of jurChips) {
        const matchesRegion = activeRegion === 'all' || chip.dataset.region === activeRegion;
        const matchesText = !query || chip.textContent.toLowerCase().includes(query);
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

  // Interactive APR Deadline Helper
  const fyeButtons = Array.from(document.querySelectorAll('[data-fye-option]'));
  const fyeOutput = document.getElementById('fye-output');
  if (fyeButtons.length && fyeOutput) {
    const fyeCopy = {
      march:
        'For a foreign entity accounting year ending on or before 31 March, the APR is generally due by 31 December of the same calendar year. Please confirm the position for your case.',
      december:
        'For a foreign entity accounting year ending on 31 December, the APR is generally due by 31 December of the following calendar year. Please confirm the position for your case.',
    };

    for (const btn of fyeButtons) {
      btn.addEventListener('click', () => {
        for (const b of fyeButtons) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        }
        fyeOutput.textContent = fyeCopy[btn.dataset.fyeOption] || fyeCopy.march;
      });
    }
  }

  // FAQ Expand All / Collapse All (Invoker Command + fallback)
  const faqSection = document.getElementById('faq');
  if (faqSection) {
    const toggleBtn = faqSection.querySelector('[command="--toggle-all"]');
    const faqItems = Array.from(faqSection.querySelectorAll('details'));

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
          if (e.command === '--toggle-all') runToggleAll();
        },
        { capture: true }
      );
    } else if (toggleBtn) {
      toggleBtn.addEventListener('click', runToggleAll);
    }

    faqSection.addEventListener(
      'toggle',
      (e) => {
        if (e.target.matches('details')) syncFaqButton();
      },
      { capture: true }
    );
  }

  // Accessible Error Announcement & Validation Utility
  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);
  let announceTimer;
  let announcedField;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const labelText = el.labels?.[0]?.textContent?.trim();
    const prefix = labelText ? `${labelText}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = prefix + error.textContent.trim();
    }, 350);
  };

  const isFieldValid = (el) => {
    if (el.type === 'email') {
      return el.value.trim().length > 0 && /^\S+@\S+\.\S+$/.test(el.value.trim());
    }
    if (el.type === 'checkbox') {
      return !el.required || el.checked;
    }
    return !el.required || el.value.trim().length > 0;
  };

  const syncFieldState = (el, announce = false, forceShow = false) => {
    if (!el.matches?.('input, select, textarea')) return true;
    const valid = isFieldValid(el);
    const interacted = forceShow || el.matches(':user-invalid') || el.dataset.touched === 'true';

    if (!valid && interacted) {
      el.setAttribute('aria-invalid', 'true');
      el.classList.add('user-invalid-fallback');
      el.closest('.field')?.classList.add('has-error');
      linkError(el, true);
      if (announce) announceError(el);
      return false;
    }

    el.setAttribute('aria-invalid', 'false');
    el.classList.remove('user-invalid-fallback');
    el.closest('.field')?.classList.remove('has-error');
    linkError(el, false);
    if (announcedField === el) {
      clearTimeout(announceTimer);
      announcer.textContent = '';
    }
    return valid;
  };

  document.querySelectorAll('form input, form select, form textarea').forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
  });

  document.addEventListener(
    'blur',
    (e) => {
      if (e.target.matches?.('form input, form select, form textarea')) {
        e.target.dataset.touched = 'true';
        syncFieldState(e.target, true);
      }
    },
    true
  );

  document.addEventListener('input', (e) => {
    if (e.target.matches?.('form input, form textarea')) {
      syncFieldState(e.target, false);
    }
  });

  document.addEventListener(
    'change',
    (e) => {
      if (e.target.matches?.('form input[type="checkbox"], form select')) {
        e.target.dataset.touched = 'true';
        syncFieldState(e.target, true);
      }
    },
    true
  );

  // Render confirmation + Copy Email Draft fallback box after mailto launch
  const showDraftStatus = (container, subject, body, mailtoUrl) => {
    if (!container) return;
    container.hidden = false;
    container.innerHTML = '';

    const msg = document.createElement('p');
    msg.style.margin = '0';
    msg.textContent =
      'Your email app was opened with the draft ready for contact@apraudit.in. If your browser does not have a default mail app configured, copy the draft below and send it from webmail.';

    const actions = document.createElement('div');
    actions.className = 'actions';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn navy';
    copyBtn.textContent = 'Copy email draft';
    copyBtn.addEventListener('click', async () => {
      const fullText = `To: contact@apraudit.in\nSubject: ${subject}\n\n${body}`;
      try {
        await navigator.clipboard.writeText(fullText);
        copyBtn.textContent = 'Copied to clipboard';
      } catch (_) {
        copyBtn.textContent = 'Copy manually from mail app';
      }
    });

    const retryLink = document.createElement('a');
    retryLink.href = mailtoUrl;
    retryLink.className = 'btn subtle';
    retryLink.textContent = 'Open mail app again';

    actions.append(copyBtn, retryLink);
    container.append(msg, actions);
    container.scrollIntoView({ behavior: prefersMotion() ? 'smooth' : 'auto', block: 'nearest' });
  };

  // General Enquiry Form (index.html#enquiry)
  const enquiryForm = document.getElementById('enquiry');
  if (enquiryForm) {
    const statusBox = document.getElementById('enquiry-status');
    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameValid = syncFieldState(enquiryForm.name, false, true);
      const emailValid = syncFieldState(enquiryForm.email, false, true);

      if (!nameValid || !emailValid) {
        const firstBad = !nameValid ? enquiryForm.name : enquiryForm.email;
        firstBad.focus();
        announceError(firstBad);
        return;
      }

      const subject = 'Enquiry from apraudit.in';
      const body =
        `Name: ${enquiryForm.name.value.trim()}\n` +
        `Organisation: ${enquiryForm.org.value.trim()}\n` +
        `I am a: ${enquiryForm.role.value}\n` +
        `Country of foreign entity: ${enquiryForm.country.value.trim()}\n` +
        `Email: ${enquiryForm.email.value.trim()}\n\n` +
        `${enquiryForm.msg.value.trim()}`;

      const mailtoUrl = `mailto:contact@apraudit.in?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;

      showDraftStatus(statusBox, subject, body, mailtoUrl);
      window.location.href = mailtoUrl;
    });
  }

  // Requirement Intake Form (requirements.html#req)
  const reqForm = document.getElementById('req');
  if (reqForm) {
    const checkedValues = (name) =>
      Array.from(reqForm.querySelectorAll(`input[name="${name}"]:checked`)).map((x) => x.value);

    // Pre-select query-param service/country if navigated from index.html
    const params = new URLSearchParams(window.location.search);
    const paramCountry = params.get('country');
    const paramService = params.get('service');

    if (paramCountry) {
      const match = Array.from(reqForm.querySelectorAll('input[name="jur"]')).find(
        (el) => el.value.toLowerCase() === paramCountry.toLowerCase()
      );
      if (match) match.checked = true;
    }

    if (paramService) {
      const match = Array.from(reqForm.querySelectorAll('input[name="svc"]')).find(
        (el) => el.value.toLowerCase() === paramService.toLowerCase()
      );
      if (match) match.checked = true;
    }

    // Filter jurisdiction checkboxes inside requirements.html
    const reqJurSearch = document.getElementById('req-jur-search');
    const reqJurLabels = Array.from(reqForm.querySelectorAll('#jur-checks label'));
    if (reqJurSearch && reqJurLabels.length) {
      reqJurSearch.addEventListener('input', () => {
        const q = reqJurSearch.value.trim().toLowerCase();
        for (const lbl of reqJurLabels) {
          const text = lbl.textContent.trim().toLowerCase();
          const isChecked = lbl.querySelector('input')?.checked;
          lbl.hidden = Boolean(q) && !text.includes(q) && !isChecked;
        }
      });
    }

    // Live Summary Sidebar Sync
    const sumSvc = document.getElementById('summary-services');
    const sumJur = document.getElementById('summary-jurisdictions');
    const sumEntity = document.getElementById('summary-entity');
    const sumContact = document.getElementById('summary-contact');

    const syncSummary = () => {
      const svcs = checkedValues('svc');
      const jurs = checkedValues('jur');
      if (sumSvc) sumSvc.textContent = svcs.length ? svcs.join(', ') : 'None selected yet';
      if (sumJur) sumJur.textContent = jurs.length ? jurs.join(', ') : 'None selected yet';

      if (sumEntity) {
        const ent = reqForm.entity.value.trim();
        const fye = reqForm.fye.value.trim();
        const due = reqForm.due.value.trim();
        const parts = [ent, fye && `FYE: ${fye}`, due && `Due: ${due}`].filter(Boolean);
        sumEntity.textContent = parts.length ? parts.join(' • ') : 'Not entered yet';
      }

      if (sumContact) {
        const comp = reqForm.company.value.trim();
        const person = reqForm.cname.value.trim();
        const email = reqForm.email.value.trim();
        const parts = [comp, person, email].filter(Boolean);
        sumContact.textContent = parts.length ? parts.join(' • ') : 'Not entered yet';
      }
    };

    reqForm.addEventListener('input', syncSummary);
    reqForm.addEventListener('change', syncSummary);
    syncSummary();

    const svcFieldset = document.getElementById('svc-fieldset');
    const jurFieldset = document.getElementById('jur-fieldset');
    const svcError = document.getElementById('svc-error');
    const jurError = document.getElementById('jur-error');
    const consentInput = document.getElementById('consent');
    const statusBox = document.getElementById('req-status');

    const syncGroupErrors = () => {
      const hasSvc = checkedValues('svc').length > 0;
      const hasJur = checkedValues('jur').length > 0;
      if (svcFieldset) svcFieldset.classList.toggle('has-error', !hasSvc);
      if (svcError) svcError.style.display = hasSvc ? 'none' : 'block';
      if (jurFieldset) jurFieldset.classList.toggle('has-error', !hasJur);
      if (jurError) jurError.style.display = hasJur ? 'none' : 'block';
    };

    reqForm.addEventListener('change', (e) => {
      if (e.target.name === 'svc' || e.target.name === 'jur') {
        if (svcFieldset?.classList.contains('has-error') || jurFieldset?.classList.contains('has-error')) {
          syncGroupErrors();
        }
      }
    });

    reqForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const svcs = checkedValues('svc');
      const jurs = checkedValues('jur');

      syncGroupErrors();
      const companyValid = syncFieldState(reqForm.company, false, true);
      const cnameValid = syncFieldState(reqForm.cname, false, true);
      const emailValid = syncFieldState(reqForm.email, false, true);
      const consentValid = syncFieldState(consentInput, false, true);

      if (!svcs.length) {
        reqForm.querySelector('input[name="svc"]')?.focus();
        announcer.textContent = 'Please select at least one service needed.';
        return;
      }

      if (!jurs.length) {
        reqForm.querySelector('input[name="jur"]')?.focus();
        announcer.textContent = 'Please select at least one jurisdiction.';
        return;
      }

      if (!companyValid || !cnameValid || !emailValid || !consentValid) {
        const firstBad = !companyValid
          ? reqForm.company
          : !cnameValid
            ? reqForm.cname
            : !emailValid
              ? reqForm.email
              : consentInput;
        firstBad.focus();
        announceError(firstBad);
        return;
      }

      const subject = `Requirement from ${reqForm.company.value.trim()}`;
      const body =
        `REQUIREMENT\n` +
        `Services: ${svcs.join(', ')}\n` +
        `Jurisdictions: ${jurs.join(', ')}\n` +
        `Foreign entity: ${reqForm.entity.value.trim()}\n` +
        `Year end: ${reqForm.fye.value.trim()}\n` +
        `Deadline: ${reqForm.due.value.trim()}\n` +
        `Number of entities: ${reqForm.n.value.trim()}\n\n` +
        `Details:\n${reqForm.detail.value.trim()}\n\n` +
        `CONTACT\n` +
        `Company: ${reqForm.company.value.trim()}\n` +
        `Name: ${reqForm.cname.value.trim()}\n` +
        `Designation: ${reqForm.desig.value.trim()}\n` +
        `Phone: ${reqForm.phone.value.trim()}\n` +
        `Email: ${reqForm.email.value.trim()}`;

      const mailtoUrl = `mailto:contact@apraudit.in?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(body)}`;

      showDraftStatus(statusBox, subject, body, mailtoUrl);
      window.location.href = mailtoUrl;
    });
  }
})();
