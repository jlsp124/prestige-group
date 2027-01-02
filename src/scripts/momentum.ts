import { motionEnabled } from './motion';

// Precision trackpads can deliver most of a screen in two or three events.
// Preserve small native movements, then distribute large bursts across paints.
const desktop = matchMedia('(width > 54rem) and (height > 31rem) and (hover: hover)');
const header = document.querySelector<HTMLElement>('.masthead')!;
let last = 0;
let start = 0;
let distance = 0;
let previous = 0;
let direction = 0;
let view = 0;
let pending = 0;
let frame = 0;
let painted = 0;
let written: number | undefined;

function cancel() {
  cancelAnimationFrame(frame);
  direction = frame = pending = 0;
  written = undefined;
}

function advance(time: number) {
  // An anchor, focus change or scrollbar drag takes priority.
  if (written !== undefined && Math.abs(scrollY - written) > 1) return cancel();
  const dt = Math.min(34, Math.max(1, time - painted));
  painted = time;
  const distanceLeft = Math.abs(pending);
  const speedLimit = view * dt / 585;
  const eased = distanceLeft * (1 - Math.exp(-dt / 75));
  const move = Math.sign(pending) * Math.ceil(Math.min(eased, speedLimit));
  const before = scrollY;
  window.scrollBy({top:move, behavior:'instant'});
  written = scrollY;
  pending -= written - before;
  if (written === before || Math.abs(pending) < 1) {
    frame = pending = 0;
    written = undefined;
    return;
  }
  frame = requestAnimationFrame(advance);
}

// The browser owns controls, overlays and any nested scrolling surface.
function usesNativeWheel(target: EventTarget | null) {
  if (!(target instanceof Element)) return true;
  if (target.closest('dialog, [data-menu][open], input, select, textarea, [contenteditable]')) return true;
  for (let el: Element | null = target; el && el !== document.body; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight && /^(auto|scroll)$/.test(getComputedStyle(el).overflowY)) return true;
  }
  return false;
}

function onWheel(event: WheelEvent) {
  const { deltaY, deltaX, timeStamp } = event;
  if (event.defaultPrevented || !event.cancelable || event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || Math.abs(deltaX) >= Math.abs(deltaY) ||
      usesNativeWheel(event.target)) {
    return cancel();
  }
  const sign = Math.sign(deltaY);
  if ((sign < 0 && scrollY <= 0) ||
      (sign > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 1)) return cancel();
  if (direction !== sign) cancel();
  const amount = Math.abs(deltaY);
  const gap = timeStamp - last;
  // A slow paint can split either side of a fast flick. Allow for the gap
  // only between comparable deltas in a burst already underway. A new
  // stroke after a single wheel step always starts with a fresh allowance.
  const continuing = distance > previous && previous > view * .03 &&
    amount >= previous / 2 && amount <= previous * 2;
  const paused = gap > (continuing ? 460 : 210);
  const rising = amount > previous && amount > view * .12;
  const renewed = distance > view / 2 && previous < view * .06 &&
    amount > Math.max(previous * 1.7, view * .04);
  const sustained = !rising && amount >= previous &&
    (timeStamp - start > 400 || gap > 90 || (amount === previous && distance >= view));
  if (direction !== sign || paused || renewed || sustained) {
    direction = sign;
    start = timeStamp;
    distance = 0;
    view = innerHeight - header.offsetHeight;
  }
  last = timeStamp;
  const from = distance;
  previous = amount;
  distance += previous;
  // Only ease the tail of a large burst. The distance calculation never
  // depends on sections, selected photos or their position in the page.
  if (view <= 0 || (!frame && distance <= 120)) return;
  const range = view * .55;
  const threshold = view - range;
  const ease = (pixels: number) => {
    const excess = Math.max(0, pixels - threshold);
    const tail = .016;
    return pixels - excess + excess * ((1 - tail) / (1 + excess / range) + tail);
  };
  event.preventDefault();
  // Holding a wheel down must not leave seconds of movement queued.
  pending = sign * Math.min(view, Math.abs(pending) + ease(distance) - ease(from));
  if (!frame && Math.abs(pending) >= 1) {
    painted = performance.now();
    frame = requestAnimationFrame(advance);
  }
}

function sync() {
  cancel();
  if (motionEnabled() && desktop.matches) addEventListener('wheel', onWheel, { passive:false });
  else removeEventListener('wheel', onWheel);
}
for (const event of ['keydown','pointerdown','touchstart','resize','pagehide','blur','focusin','hashchange']) {
  addEventListener(event, cancel, {capture:true, passive:true});
}
sync();
desktop.addEventListener('change', sync);
addEventListener('prestige:motion', sync);
