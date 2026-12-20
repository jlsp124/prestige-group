const menus = document.querySelectorAll<HTMLDetailsElement>('[data-menu]');
function dismiss(menu: HTMLDetailsElement, focus = false) {
  if (!menu.open) return;
  menu.open = false;
  if (focus) menu.querySelector('summary')?.focus({preventScroll:true});
}
function dismissAll() { menus.forEach(menu => dismiss(menu)); }
menus.forEach(menu => {
  // During a discrete content-visibility transition Firefox still includes
  // links from the closing disclosure in Tab order. Mirror the real open
  // attribute before the next input, including a rapid native re-open.
  const panel=menu.querySelector<HTMLElement>('.menu-panel')!;
  const sync=()=>{ panel.inert=!menu.open; };
  new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:['open']});
  sync();
  // Request the photographic index on first intent. Keep the plates in
  // place when <details> drops its open attribute at the start of closing.
  const prepare = () => { menu.setAttribute('data-prepared',''); };
  menu.addEventListener('pointerenter',prepare,{once:true});
  menu.addEventListener('focusin',prepare,{once:true});
  menu.addEventListener('toggle',prepare,{once:true});
  menu.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.matches('.menu-shade')) dismiss(menu, true);
    else if (event.target instanceof Element) {
      const link = event.target.closest('a');
      // A new page replaces the menu directly, even on a slow connection.
      // Only a same-page destination needs to uncover the current document.
      if (link && link.pathname === location.pathname && link.search === location.search) dismiss(menu);
    }
  });
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget instanceof Node && !menu.contains(event.relatedTarget)) dismiss(menu);
  });
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') menus.forEach(menu => dismiss(menu, true));
});
document.addEventListener('pointerdown', event => {
  for (const menu of menus) {
    if (menu.open && event.target instanceof Node && !menu.contains(event.target)) dismiss(menu);
  }
});
window.addEventListener('pagehide', dismissAll);
window.addEventListener('pageshow', event => {
  if (event.persisted) dismissAll();
});
window.addEventListener('popstate', dismissAll);
// The container query uses the current text scale. A late viewport
// event at 1024px can arrive after the same mobile menu has reopened.
// Only release menus that have actually left the layout.
function dismissHidden() {
  menus.forEach(menu => {
    if (menu.open && !menu.getClientRects().length) dismiss(menu);
  });
}

const header = document.querySelector<HTMLElement>('.masthead')!;
header.setAttribute('data-menu-ready','');
// Labels can wrap onto a second row at large text sizes. Use the real banner
// height for in-page links, focus targets and the scrollable mobile menu.
if ('ResizeObserver' in window) {
  new ResizeObserver(([entry]) => {
    const height = entry.borderBoxSize[0]?.blockSize || header.offsetHeight;
    document.documentElement.style.setProperty('--header-box', height + 'px');
    dismissHidden();
  }).observe(header,{box:'border-box'});
} else window.addEventListener('resize', dismissHidden);
function markHeader() { header.toggleAttribute('data-scrolled', window.scrollY > 8); }
markHeader();
window.addEventListener('scroll', markHeader, {passive: true});

// Native Tab sometimes leaves a field under the banner or clips its bottom
// edge at large text sizes. Leave ordinary pointer and anchor behaviour alone.
document.addEventListener('focusin', event => {
  const el = event.target;
  if (!(el instanceof HTMLElement) || el.tabIndex < 0 || !el.matches(':focus-visible') ||
      !el.closest('main,footer') || getComputedStyle(header).position !== 'sticky') return;
  const {top, bottom, height} = el.getBoundingClientRect();
  const edge = header.getBoundingClientRect().bottom;
  if (top >= 0 && top < edge+6) window.scrollBy({top:top-edge-12, behavior:'instant'});
  else if (top < innerHeight && bottom > innerHeight-6 && height <= innerHeight-edge-24) {
    window.scrollBy({top:bottom-innerHeight+12, behavior:'instant'});
  }
});

const sheet = document.querySelector<HTMLDialogElement>('[data-call-sheet]');
if (sheet && typeof sheet.showModal === 'function') {
  const triggers = document.querySelectorAll<HTMLAnchorElement>('a[data-call]');
  let opener: HTMLAnchorElement | undefined;
  const show = () => {
    dismissAll();
    const { callIndex, callY } = history.state;
    opener = triggers[callIndex] || triggers[0];
    if (!sheet.open) sheet.showModal();
    // Back from Support can reconstruct the document under an open dialog.
    if (Number.isFinite(callY) && scrollY !== callY) scrollTo({top:callY,behavior:'instant'});
  };
  triggers.forEach((link, index) => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      if (!history.state?.prestigeCall) {
        // The entries have the same URL. Resolving a stale fragment again on
        // Back would move the reader from the current paragraph to that anchor.
        if (location.hash) history.scrollRestoration = 'manual';
        history.pushState({...history.state, prestigeCall:true, callIndex:index, callY:scrollY},'');
      }
      show();
    });
  });
  sheet.addEventListener('click', event => {
    if (event.target === sheet) sheet.close();
  });
  sheet.addEventListener('close', () => {
    if (history.state?.prestigeCall && !sheet.open) history.back();
  });
  const restore = () => {
    if (history.state?.prestigeCall) show();
    else if (opener) {
      const link = opener;
      opener = undefined;
      if (sheet.open) sheet.close();
      requestAnimationFrame(() => {
        if (sheet.open) return;
        // Chromium resolves the fragment after popstate. Resume normal browser
        // restoration only once that traversal (including focus) has settled.
        if (location.hash) history.scrollRestoration = 'auto';
        const active = document.activeElement;
        if (active === document.body || (location.hash && active === document.getElementById(location.hash.slice(1)))) {
          link.focus({preventScroll:true});
        }
      });
    }
  };
  addEventListener('popstate', restore);
  addEventListener('pageshow',restore);
}

// Keep history, focus and interruption native. Only these two explicit
// direction controls get a smooth jump, and only with motion enabled.
for (const link of document.querySelectorAll('.opening__copy a[href="#services"], .back-top')) {
  link.addEventListener('click', () => {
    const root = document.documentElement;
    root.dataset.explore = '';
    requestAnimationFrame(() => { delete root.dataset.explore; });
  });
}

export {};
