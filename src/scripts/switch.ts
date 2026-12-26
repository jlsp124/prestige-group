import { motionEnabled } from './motion';
import { followFrames } from './frames';

// Native radios are the real controls. This temporary plate crosses the
// space between them only when the next choice sits on the same line.
const forced = matchMedia('(forced-colors: active)');
const timing = {duration:385, easing:'cubic-bezier(.3,0,.08,1)'};
for (const group of document.querySelectorAll<HTMLElement>('[data-switch]')) {
  const radios = Array.from(group.querySelectorAll<HTMLInputElement>('input[type=radio]'));
  const read = () => radios.findIndex(item=>item.checked);
  let index = read();
  // At large font sizes the choices may form two lines. Each line then
  // returns to the standalone treatment and no highlight crosses text.
  const align = () => {
    const y = radios[0]?.getBoundingClientRect().top;
    group.toggleAttribute('data-inline', radios.every(r=>Math.abs(r.getBoundingClientRect().top-y)<2));
  };
  align();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(align);
    observer.observe(group);
    for (const r of radios) observer.observe(r);
  }
  let sweep: HTMLElement | undefined;
  let outgoing: HTMLElement | undefined;
  let incoming: Animation | undefined;
  const clear = () => {
    sweep?.remove();
    sweep = undefined;
    group.removeAttribute('data-travelling');
    incoming?.cancel();
    incoming = undefined;
    outgoing?.remove();
    outgoing = undefined;
  };

  function movePlate(source: DOMRect, target: DOMRect) {
    if (!group.hasAttribute('data-inline') || Math.abs(source.top-target.top)>2 || Math.abs(source.height-target.height)>2) return;
    const edge = group.getBoundingClientRect();
    const plate = document.createElement('span');
    plate.setAttribute('aria-hidden','true');
    plate.className = 'active-option';
    plate.style.left = (target.left-edge.left-group.clientLeft)+'px';
    plate.style.top = (target.top-edge.top-group.clientTop)+'px';
    plate.style.width = target.width+'px';
    plate.style.height = target.height+'px';
    group.prepend(plate);
    sweep = plate;
    group.setAttribute('data-travelling','');
    const move = plate.animate([
      {transform:'translateX('+(source.left-target.left)+'px)',width:source.width+'px'},
      {transform:'translateX(0px)',width:target.width+'px'},
    ],timing);
    move.onfinish = () => {
      plate.remove();
      if (sweep!==plate) return;
      sweep = undefined;
      group.removeAttribute('data-travelling');
    };
  }

  function movePhotograph(from: number, to: number) {
    const imageFor = (n:number) => {
      const id = radios[n].getAttribute('aria-controls');
      return id ? document.getElementById(id)?.querySelector<HTMLImageElement>('.photo img') : null;
    };
    const previous = imageFor(from);
    const current = imageFor(to);
    if (!previous?.naturalWidth || !current?.parentElement) return;
    const layer = document.createElement('span');
    layer.setAttribute('aria-hidden','true');
    layer.className = 'last-frame';
    layer.style.backgroundImage = 'url("'+previous.currentSrc+'")';
    current.parentElement.append(layer);
    outgoing = layer;
    const sign = Math.sign(to-from);
    const slide = {duration:590, easing:'cubic-bezier(.56,.03,.13,1)'};
    const exit = layer.animate([
      { transform:'translateX(0%)' },
      { transform:'translateX('+-104*sign+'%)' },
    ], slide);
    if (current.naturalWidth) {
      incoming = current.animate([
        { transform:'translateX('+104*sign+'%)' },
        { transform:'translateX(0%)' },
      ], slide);
    }
    exit.onfinish = () => {
      layer.remove();
      if (outgoing===layer) outgoing = undefined;
    };
  }

  const change = () => {
    const from = index;
    index = read();
    if (index<0 || from<0 || index===from) return;
    if (!motionEnabled() || forced.matches || !group.animate || document.hidden) return;
    const previous = sweep?.getBoundingClientRect() || radios[from].getBoundingClientRect();
    clear();
    movePlate(previous,radios[index].getBoundingClientRect());
    movePhotograph(from,index);
  };
  const section = group.closest<HTMLElement>('.applications');
  const follow = section && followFrames(section, radios.length, i => {
    // Never scroll a focused link out of the accessibility tree.
    if (section.querySelector('.application:focus-within') || radios[i].checked) return;
    radios[i].checked = true;
    change();
  }, true);
  group.addEventListener('change', () => {
    change();
    if (section?.hasAttribute('data-pinned')) follow?.(index);
  });
  addEventListener('pageshow', () => { index=read(); });
  addEventListener('pagehide',clear);
  addEventListener('resize',clear,{passive:true});
  addEventListener('prestige:motion',clear);
  document.addEventListener('visibilitychange',clear);
  forced.addEventListener('change',clear);
}
