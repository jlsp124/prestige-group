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
function markHeader() { header.toggleAttribute('data-scrolled', window.scrollY > 8); }
markHeader();
window.addEventListener('scroll', markHeader, {passive: true});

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

export {};
