const menus = document.querySelectorAll<HTMLDetailsElement>('[data-menu]');
function dismiss(menu: HTMLDetailsElement, focus = false) {
  if (!menu.open) return;
  menu.open = false;
  if (focus) menu.querySelector('summary')?.focus({preventScroll:true});
}
function dismissAll() { menus.forEach(menu => dismiss(menu)); }
menus.forEach(menu => {
  menu.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.matches('.menu-shade')) dismiss(menu, true);
    else if (event.target instanceof Element && event.target.closest('a')) dismiss(menu);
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
window.addEventListener('pageshow', event => {
  if (event.persisted) dismissAll();
});
window.addEventListener('popstate', dismissAll);
matchMedia('(min-width: 64rem)').addEventListener('change', dismissAll);

const header = document.querySelector<HTMLElement>('.masthead')!;
header.setAttribute('data-menu-ready','');
// Labels can wrap onto a second row at large text sizes. Use the real banner
// height for in-page links, focus targets and the scrollable mobile menu.
if ('ResizeObserver' in window) {
  new ResizeObserver(([entry]) => {
    const height = entry.borderBoxSize[0]?.blockSize || header.offsetHeight;
    document.documentElement.style.setProperty('--header-box', height + 'px');
    menus.forEach(menu => {
      if (menu.open && !menu.getClientRects().length) dismiss(menu);
    });
  }).observe(header,{box:'border-box'});
}
function markHeader() { header.toggleAttribute('data-scrolled', window.scrollY > 8); }
markHeader();
window.addEventListener('scroll', markHeader, {passive: true});

// Reverse Tab can land on a field the browser considers on-screen, but
// underneath the sticky banner. Leave ordinary pointer and anchor behaviour alone.
document.addEventListener('focusin', event => {
  const el = event.target;
  if (!(el instanceof HTMLElement) || el.tabIndex < 0 || !el.matches(':focus-visible') ||
      !el.closest('main,footer') || getComputedStyle(header).position !== 'sticky') return;
  const top = el.getBoundingClientRect().top;
  const edge = header.getBoundingClientRect().bottom;
  if (top >= 0 && top < edge+6) window.scrollBy({top:top-edge-12, behavior:'instant'});
});

const sheet = document.querySelector<HTMLDialogElement>('[data-call-sheet]');
if (sheet && typeof sheet.showModal === 'function') {
  const show = () => {
    dismissAll();
    if (!sheet.open) sheet.showModal();
  };
  document.querySelectorAll<HTMLAnchorElement>('a[data-call]').forEach(link => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      if (!history.state?.prestigeCall) history.pushState({...history.state, prestigeCall:true},'');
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
    else if (sheet.open) sheet.close();
  };
  addEventListener('popstate', restore);
  addEventListener('pageshow',restore);
}

// Preserve normal anchor focus and history. Only the short, intentional move from
// the opening into the comparison benefits from smooth scrolling.
document.querySelector('.opening__copy a[href="#services"]')?.addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.explore = '';
  requestAnimationFrame(() => { delete root.dataset.explore; });
});

// A history restore or a fragment should land directly at its final position.
interface PageSwap extends Event {
  viewTransition?: { skipTransition():void };
  activation?: { navigationType?:string };
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
window.addEventListener('pageswap', (event:PageSwap) => {
  if (event.activation?.navigationType === 'traverse' || sheet?.open) event.viewTransition?.skipTransition();
});
window.addEventListener('pagereveal', (event:PageSwap) => {
  if (location.hash || reducedMotion.matches) event.viewTransition?.skipTransition();
});
export {};
