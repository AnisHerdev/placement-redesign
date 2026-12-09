/**
 * RV UNIVERSITY PLACEMENTS REDESIGN INTERACTION ENGINE
 * Accessible, lightweight vanilla JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
  initStatCounters();
  initSchoolTabs();
  initAccordions();
  initPolicyFilters();
  initRecruiterModal();
  initStakeholderNavScroll();
  initCopyButtons();
});

/* 1. Animated Stat Counters with IntersectionObserver */
function initStatCounters() {
  const statElements = document.querySelectorAll('.rvu-stat-number[data-target]');
  if (!statElements.length) return;

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseFloat(el.getAttribute('data-target'));
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        const isDecimal = el.getAttribute('data-decimal') === 'true';
        
        animateValue(el, 0, target, 1600, prefix, suffix, isDecimal);
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.2 });

  statElements.forEach(el => observer.observe(el));
}

function animateValue(obj, start, end, duration, prefix, suffix, isDecimal) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    // Ease-out cubic
    const easeOutProgress = 1 - Math.pow(1 - progress, 3);
    const current = start + (end - start) * easeOutProgress;
    
    obj.textContent = prefix + (isDecimal ? current.toFixed(1) : Math.floor(current)) + suffix;
    
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      obj.textContent = prefix + (isDecimal ? end.toFixed(1) : end) + suffix;
    }
  };
  window.requestAnimationFrame(step);
}

/* 2. School-by-School Talent Directory Tab Switcher */
function initSchoolTabs() {
  const tabBtns = Array.from(document.querySelectorAll('.rvu-tab-btn'));
  const tabPanes = document.querySelectorAll('.rvu-tab-pane');

  tabBtns.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      const targetSchool = btn.getAttribute('data-school');

      tabBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const targetPane = document.getElementById(`school-pane-${targetSchool}`);
      if (targetPane) {
        targetPane.classList.add('active');
      }
    });

    // Keyboard arrow accessibility for WAI-ARIA tablist
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        const next = tabBtns[(index + 1) % tabBtns.length];
        next.focus();
        next.click();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = tabBtns[(index - 1 + tabBtns.length) % tabBtns.length];
        prev.focus();
        prev.click();
      }
    });
  });
}

/* 3. Accessible Accordion Toggle for Policies & FAQs */
function initAccordions() {
  const accordionButtons = document.querySelectorAll('.rvu-accordion-btn');

  accordionButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.rvu-accordion-item');
      const isOpen = item.classList.contains('open');

      // Close sibling items in the same group if desired, or allow multiple
      item.classList.toggle('open');
      btn.setAttribute('aria-expanded', !isOpen);
    });
  });
}

/* 4. Policy Filter Pills */
function initPolicyFilters() {
  const filterPills = document.querySelectorAll('.rvu-filter-pill');
  const accordionItems = document.querySelectorAll('.rvu-policy-drawer .rvu-accordion-item');

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const category = pill.getAttribute('data-filter');

      accordionItems.forEach(item => {
        const itemCat = item.getAttribute('data-category');
        if (category === 'all' || itemCat === category) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });
}

/* 5. Corporate Recruiter Modal */
function initRecruiterModal() {
  const openBtns = document.querySelectorAll('[data-open-modal="recruiter-modal"]');
  const modal = document.getElementById('recruiter-modal');
  const closeBtn = document.querySelector('.rvu-modal-close');

  if (!modal) return;

  const openModal = () => {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };

  openBtns.forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    const schoolSelect = btn.getAttribute('data-school-select');
    if (schoolSelect) {
      const selectEl = document.getElementById('target-school');
      if (selectEl) selectEl.value = schoolSelect;
    }
    openModal();
  }));

  if (closeBtn) closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  const form = document.getElementById('rvu-recruiter-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.textContent = 'Submitting Request...';
      submitBtn.disabled = true;

      setTimeout(() => {
        form.innerHTML = `
          <div style="text-align: center; padding: 30px 10px;">
            <div style="width: 56px; height: 56px; background-color: #d1fae5; color: #065f46; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 16px;">✓</div>
            <h4 style="color: #233039; font-size: 1.3rem; margin-bottom: 8px;">Expression of Interest Received!</h4>
            <p style="color: #475569; font-size: 0.95rem; margin-bottom: 20px;">Thank you for partnering with RV University. The Corporate & Alumni Relations (CAR) directorate will contact you within 24 business hours.</p>
            <button type="button" class="rvu-btn rvu-btn-primary" onclick="document.getElementById('recruiter-modal').classList.remove('active'); document.body.style.overflow='';">Close</button>
          </div>
        `;
      }, 900);
    });
  }
}

/* 6. Stakeholder Nav Active Tracker on Scroll & Smooth Click Navigation */
function initStakeholderNavScroll() {
  const navLinks = Array.from(document.querySelectorAll('.rvu-pill-link'));
  if (!navLinks.length) return;

  const targetMap = navLinks.map(link => {
    const id = link.getAttribute('href').replace('#', '');
    return {
      id,
      link,
      target: document.getElementById(id)
    };
  }).filter(item => item.target !== null);

  const onScroll = () => {
    const scrollPos = window.scrollY + 140;
    let activeId = '';

    targetMap.forEach(item => {
      const top = item.target.getBoundingClientRect().top + window.scrollY;
      const height = item.target.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        activeId = item.id;
      }
    });

    targetMap.forEach(item => {
      if (activeId && item.id === activeId) {
        item.link.classList.add('active');
      } else {
        item.link.classList.remove('active');
      }
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Smooth click scroll with sticky header offset
  targetMap.forEach(item => {
    item.link.addEventListener('click', (e) => {
      e.preventDefault();
      const headerOffset = 64;
      const elementPosition = item.target.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });

      if (history.pushState) {
        history.pushState(null, null, `#${item.id}`);
      }
    });
  });
}

/* 7. Interactive Clipboard Copy Buttons */
function initCopyButtons() {
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const text = btn.getAttribute('data-copy');
      if (!text) return;

      const performFeedback = () => {
        const originalContent = btn.innerHTML;
        btn.classList.add('copied');
        btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg> Copied!`;
        setTimeout(() => {
          btn.innerHTML = originalContent;
          btn.classList.remove('copied');
        }, 2200);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(performFeedback).catch(() => {
          fallbackCopy(text);
          performFeedback();
        });
      } else {
        fallbackCopy(text);
        performFeedback();
      }
    });
  });
}

function fallbackCopy(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
  } catch (err) {}
  document.body.removeChild(textArea);
}

/* 8. 2026 Hero Placement Highlights Dock (VARIANT-A) */
function initHeroPlacementDock() {
  const dock = document.getElementById('rvu-placement-dock');
  if (!dock || dock.dataset.dockInitialized === 'true') return;
  dock.dataset.dockInitialized = 'true';

  const tablist = dock.querySelector('[role="tablist"]');
  const tabs = Array.from(dock.querySelectorAll('[role="tab"]'));
  const panels = Array.from(dock.querySelectorAll('[role="tabpanel"]'));
  const panelsWrap = dock.querySelector('.rvu-dock-panels');
  const jumpButtons = Array.from(dock.querySelectorAll('[data-dock-jump]'));

  const reducedMotionQuery = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  const prefersReducedMotion = () => Boolean(reducedMotionQuery && reducedMotionQuery.matches);

  const activeCountRafs = new Map();
  let heightCleanupTimer = null;
  let activeHeightHandler = null;
  let enterCleanupTimer = null;
  let dockShellTimer = null;
  let hasInitialRevealed = false;

  // Create sliding gold indicator inside tablist (progressive enhancement over ::after)
  let tabIndicator = null;
  if (tablist && tabs.length) {
    tabIndicator = document.createElement('span');
    tabIndicator.className = 'rvu-dock-tab-indicator';
    tabIndicator.setAttribute('aria-hidden', 'true');
    tablist.appendChild(tabIndicator);
    tablist.classList.add('has-tab-indicator', 'is-indicator-instant');
  }

  function updateTabIndicator(targetTab, options = {}) {
    if (!tablist || !tabIndicator || !targetTab) return;
    const { instant = false } = options;
    const left = targetTab.offsetLeft;
    const width = targetTab.offsetWidth;
    if (!width) return;

    if (instant || prefersReducedMotion()) {
      tablist.classList.add('is-indicator-instant');
    } else {
      tablist.classList.remove('is-indicator-instant');
    }

    tabIndicator.style.transform = `translate3d(${left}px, 0, 0)`;
    tabIndicator.style.inlineSize = `${width}px`;

    if (instant) {
      void tabIndicator.offsetWidth;
      tablist.classList.remove('is-indicator-instant');
    }
  }

  // Assign bounded stagger indices once for KPIs, jump chips, and recruiter pills
  panels.forEach((panel) => {
    panel.querySelectorAll('.rvu-dock-kpi').forEach((card, idx) => {
      card.style.setProperty('--dock-stagger', String(idx));
    });
    panel.querySelectorAll('.rvu-jump-chip').forEach((chip, idx) => {
      chip.style.setProperty('--dock-stagger', String(idx));
    });
    panel.querySelectorAll('.rvu-recruiter-pills li').forEach((pill, idx) => {
      pill.style.setProperty('--dock-stagger', String(idx));
    });
  });

  // Prepare numeric KPI values with screen-reader-safe canonical text + visual count-up node
  const kpiRegistry = new WeakMap();
  dock.querySelectorAll('.rvu-dock-kpi-value').forEach((el) => {
    const rawText = el.textContent.trim();
    const match = rawText.match(/^([^\d-]*?)(\d[\d,]*(?:\.\d+)?)(\s*(?:LPA|%|Cr|K|\+)?)$/i);
    if (!match) return;

    const prefix = match[1];
    const numStr = match[2];
    const suffix = match[3];
    const hasCommas = numStr.includes(',');
    const decimalPart = numStr.includes('.') ? numStr.split('.')[1] : '';
    const decimals = decimalPart.length;
    const target = parseFloat(numStr.replace(/,/g, ''));
    if (!Number.isFinite(target)) return;

    const formatter = new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: hasCommas
    });

    const srSpan = document.createElement('span');
    srSpan.className = 'sr-only';
    srSpan.textContent = rawText;

    const visualSpan = document.createElement('span');
    visualSpan.className = 'rvu-kpi-num-visual';
    visualSpan.setAttribute('aria-hidden', 'true');
    visualSpan.textContent = rawText;

    el.textContent = '';
    el.append(srSpan, visualSpan);

    kpiRegistry.set(el, {
      rawText,
      prefix,
      suffix,
      target,
      decimals,
      formatter,
      visualSpan
    });
  });

  function cancelPanelCountUp(panel) {
    if (!panel) return;
    panel.querySelectorAll('.rvu-dock-kpi-value').forEach((el) => {
      const meta = kpiRegistry.get(el);
      if (!meta) return;
      const rafId = activeCountRafs.get(meta.visualSpan);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        activeCountRafs.delete(meta.visualSpan);
      }
      meta.visualSpan.textContent = meta.rawText;
    });
  }

  function runPanelCountUp(panel) {
    if (!panel) return;
    const reduced = prefersReducedMotion();
    const duration = 450;

    panel.querySelectorAll('.rvu-dock-kpi-value').forEach((el) => {
      const meta = kpiRegistry.get(el);
      if (!meta) return;

      const prevRaf = activeCountRafs.get(meta.visualSpan);
      if (prevRaf) {
        window.cancelAnimationFrame(prevRaf);
        activeCountRafs.delete(meta.visualSpan);
      }

      if (reduced) {
        meta.visualSpan.textContent = meta.rawText;
        return;
      }

      let startTime = null;
      const tick = (now) => {
        if (startTime === null) startTime = now;
        const progress = Math.max(0, Math.min((now - startTime) / duration, 1));
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = meta.target * eased;
        const formatted = meta.decimals > 0
          ? meta.formatter.format(Number(current.toFixed(meta.decimals)))
          : meta.formatter.format(Math.round(current));

        meta.visualSpan.textContent = `${meta.prefix}${formatted}${meta.suffix}`;

        if (progress < 1) {
          const id = window.requestAnimationFrame(tick);
          activeCountRafs.set(meta.visualSpan, id);
        } else {
          meta.visualSpan.textContent = meta.rawText;
          activeCountRafs.delete(meta.visualSpan);
        }
      };

      const firstId = window.requestAnimationFrame(tick);
      activeCountRafs.set(meta.visualSpan, firstId);
    });
  }

  function clearHeightAnimation() {
    if (heightCleanupTimer) {
      window.clearTimeout(heightCleanupTimer);
      heightCleanupTimer = null;
    }
    if (panelsWrap && activeHeightHandler) {
      panelsWrap.removeEventListener('transitionend', activeHeightHandler);
      activeHeightHandler = null;
    }
    if (panelsWrap) {
      panelsWrap.classList.remove('is-animating-height');
      panelsWrap.style.height = '';
    }
  }

  function triggerPanelEntrance(panel) {
    if (!panel) return;
    if (enterCleanupTimer) {
      window.clearTimeout(enterCleanupTimer);
      enterCleanupTimer = null;
    }

    panels.forEach((p) => p.classList.remove('is-entering'));
    void panel.offsetWidth;
    panel.classList.add('is-entering');

    const cleanupDelay = prefersReducedMotion() ? 180 : 560;
    enterCleanupTimer = window.setTimeout(() => {
      panel.classList.remove('is-entering');
      enterCleanupTimer = null;
    }, cleanupDelay);
  }

  function selectTab(targetKey, options = {}) {
    const { focusTab = false, scrollTab = true, animate = true } = options;
    const targetTab = tabs.find((t) => t.getAttribute('data-dock-tab') === targetKey);
    const targetPanel = panels.find((p) => p.getAttribute('data-dock-panel') === targetKey);
    if (!targetTab || !targetPanel) return;

    const alreadySelected = targetTab.getAttribute('aria-selected') === 'true' && !targetPanel.hasAttribute('hidden');
    if (alreadySelected) {
      if (focusTab) targetTab.focus();
      if (scrollTab) targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      return;
    }

    const startHeight = panelsWrap ? panelsWrap.getBoundingClientRect().height : 0;
    clearHeightAnimation();

    panels.forEach((p) => cancelPanelCountUp(p));

    for (const tab of tabs) {
      const isSelected = tab === targetTab;
      tab.setAttribute('aria-selected', isSelected ? 'true' : 'false');
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
    }

    for (const panel of panels) {
      if (panel === targetPanel) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', 'until-found');
      }
    }

    updateTabIndicator(targetTab, { instant: !animate });

    if (panelsWrap && animate && !prefersReducedMotion() && startHeight > 0) {
      panelsWrap.style.height = 'auto';
      const endHeight = panelsWrap.getBoundingClientRect().height;
      if (Math.abs(endHeight - startHeight) > 1) {
        panelsWrap.style.height = `${startHeight}px`;
        void panelsWrap.offsetHeight;
        panelsWrap.classList.add('is-animating-height');
        panelsWrap.style.height = `${endHeight}px`;

        activeHeightHandler = (e) => {
          if (e.target === panelsWrap && e.propertyName === 'height') {
            clearHeightAnimation();
          }
        };
        panelsWrap.addEventListener('transitionend', activeHeightHandler);
        heightCleanupTimer = window.setTimeout(clearHeightAnimation, 360);
      } else {
        panelsWrap.style.height = '';
      }
    }

    triggerPanelEntrance(targetPanel);
    runPanelCountUp(targetPanel);

    if (focusTab) {
      targetTab.focus();
    }
    if (scrollTab) {
      targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
      selectTab(tab.getAttribute('data-dock-tab'));
    });

    tab.addEventListener('keydown', (e) => {
      let nextIndex = null;
      if (e.key === 'ArrowRight') {
        nextIndex = (index + 1) % tabs.length;
      } else if (e.key === 'ArrowLeft') {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (e.key === 'Home') {
        nextIndex = 0;
      } else if (e.key === 'End') {
        nextIndex = tabs.length - 1;
      }
      if (nextIndex !== null) {
        e.preventDefault();
        selectTab(tabs[nextIndex].getAttribute('data-dock-tab'), { focusTab: true });
      }
    });
  });

  jumpButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetKey = btn.getAttribute('data-dock-jump');
      selectTab(targetKey, { focusTab: true });
    });
  });

  // Reveal tab automatically when browser Find-in-page matches inside hidden="until-found"
  dock.addEventListener('beforematch', (e) => {
    const matchedPanel = e.target.closest('[role="tabpanel"]');
    if (!matchedPanel) return;
    const key = matchedPanel.getAttribute('data-dock-panel');
    if (key) {
      selectTab(key, { focusTab: false, animate: !prefersReducedMotion() });
    }
  });

  // Sync sliding indicator on initial load, font load, and resize
  const getActiveTab = () => tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0];
  updateTabIndicator(getActiveTab(), { instant: true });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      updateTabIndicator(getActiveTab(), { instant: true });
    });
  }

  if (typeof ResizeObserver === 'function' && tablist) {
    const resizeObserver = new ResizeObserver(() => {
      updateTabIndicator(getActiveTab(), { instant: true });
    });
    resizeObserver.observe(tablist);
  } else {
    window.addEventListener('resize', () => {
      updateTabIndicator(getActiveTab(), { instant: true });
    }, { passive: true });
  }

  // One-shot initial entrance sequence when dock enters viewport
  const runInitialReveal = () => {
    if (hasInitialRevealed) return;
    hasInitialRevealed = true;

    const activePanel = panels.find((p) => !p.hasAttribute('hidden')) || panels[0];
    if (!prefersReducedMotion()) {
      dock.classList.add('is-dock-entering');
      dockShellTimer = window.setTimeout(() => {
        dock.classList.remove('is-dock-entering');
        dockShellTimer = null;
      }, 560);
      triggerPanelEntrance(activePanel);
      runPanelCountUp(activePanel);
    }
    updateTabIndicator(getActiveTab(), { instant: true });
  };

  if (typeof IntersectionObserver === 'function' && !prefersReducedMotion()) {
    const rect = dock.getBoundingClientRect();
    const inViewNow = rect.top < window.innerHeight && rect.bottom > 0;
    if (inViewNow) {
      runInitialReveal();
    } else {
      const dockObserver = new IntersectionObserver((entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            obs.unobserve(dock);
            runInitialReveal();
            break;
          }
        }
      }, { threshold: 0.12 });
      dockObserver.observe(dock);
    }
  } else {
    runInitialReveal();
  }

  // Scroll edge fade fallback when scroll-driven animations are unsupported
  if (tablist && typeof CSS !== 'undefined' && !CSS.supports('animation-timeline', 'scroll()') && tabs.length) {
    const first = tabs[0];
    const last = tabs[tabs.length - 1];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === first) {
          tablist.classList.toggle('more-start', entry.intersectionRatio < 1);
        } else if (entry.target === last) {
          tablist.classList.toggle('more-end', entry.intersectionRatio < 1);
        }
      }
    }, { root: tablist, threshold: 1, rootMargin: '1px' });
    observer.observe(first);
    observer.observe(last);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initHeroPlacementDock);
} else {
  initHeroPlacementDock();
}
