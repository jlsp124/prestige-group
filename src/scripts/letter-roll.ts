import { motionEnabled } from './motion';

// Keep one readable label in the document. Measure the browser's actual
// letter positions, including kerning, before painting a temporary roll.
// The copy, hit area and accessible name never move or split into letters.
const active = new Map<HTMLElement, () => void>();
const forced = matchMedia('(forced-colors: active)');
const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)');
const controls = [
  '.action:not([href^="tel:"])', '.nav-link', '.service-index a',
  '.service-choice', '.teams .direct', '.menu-services a', '.menu-second a', '.text-link:not([href^="tel:"])',
  '.installation-types a', '.monitoring-options__links a', '.directory-results a', '.lookup [data-use]',
  '.site-footer .foot-link:not([href^="tel:"])',
].join(', ');

function roll(control: HTMLElement) {
  if (!motionEnabled() || forced.matches || active.has(control) || document.hidden ||
      control.matches(':disabled') || document.fonts.status !== 'loaded') return;
  const small = control.matches('.nav-link,.foot-link,.menu-second a');
  const menu = control.matches('.menu-services a');
  const label = control.querySelector<HTMLElement>('[data-label]') || control;
  const bounds = label.getBoundingClientRect();
  if (!bounds.width || !bounds.height || Math.abs(bounds.width - label.offsetWidth) > 1) return;

  const reader = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const chars: {letter:string; left:number}[] = [];
  let centre = 0;
  while (reader.nextNode()) {
    const node = reader.currentNode as Text;
    if (!node.data.trim() || node.parentElement?.closest('svg, [aria-hidden="true"]')) continue;
    // The interface uses Canadian English. Leave translated labels, complex
    // scripts, combining marks and wrapped lines to the native text renderer.
    if (!/^[a-zA-Z0-9 &’'.,?!-]+$/.test(node.data.trim())) return;
    for (let i=0;i<node.length;i++) {
      if (/\s/.test(node.data[i])) continue;
      range.setStart(node, i);
      range.setEnd(node, i+1);
      const r = range.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (chars.length && Math.abs(r.top+r.height/2-centre)>1) return;
      centre=r.top+r.height/2;
      let letter=node.data[i];
      if (!chars.length && control.matches('.service-index a')) letter=letter.toUpperCase();
      chars.push({letter,left:r.left-bounds.left-label.clientLeft});
    }
  }
  if (chars.length<2 || chars.length>35) return;

  const layer = document.createElement('span');
  layer.className = 'letter-roll';
  layer.setAttribute('aria-hidden','true');
  const interval = Math.min(small?24:18, (menu?188:152)/(chars.length-1));
  const endTime = (small?245:470) + interval*(chars.length-1);
  for (let i=0;i<chars.length;i++) {
    const glyph = document.createElement('span');
    glyph.dataset.glyph=chars[i].letter;
    glyph.style.left=chars[i].left+'px';
    glyph.style.animationDelay=(interval*(small?chars.length-1-i:i)).toFixed(1)+'ms';
    layer.append(glyph);
  }
  if (small) layer.classList.add('letter-roll--short');
  const restore = () => {
    clearTimeout(safety);
    layer.remove();
    label.removeAttribute('data-rolling');
    active.delete(control);
  };
  const safety = window.setTimeout(restore,endTime+200);
  active.set(control, restore);
  label.append(layer);
  label.setAttribute('data-rolling','');
  const last = (small?layer.firstElementChild:layer.lastElementChild)!;
  last.addEventListener('animationend',restore,{once:true});
  last.addEventListener('animationcancel',restore,{once:true});
  if (!last.getAnimations().length) restore();
}

for (const control of document.querySelectorAll<HTMLElement>(controls)) {
  control.addEventListener('pointerenter', event => {
    if (fine.matches && event.pointerType !== 'touch') roll(control);
  });
  control.addEventListener('focus', () => { if (control.matches(':focus-visible')) roll(control); });
}
const clear = () => { for (const end of active.values()) end(); };
addEventListener('prestige:motion',clear);
addEventListener('pagehide',clear);
addEventListener('resize',clear,{passive:true});
document.addEventListener('visibilitychange',clear);
forced.addEventListener('change',clear);
