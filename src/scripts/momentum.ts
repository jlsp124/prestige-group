import { motionEnabled } from './motion';

// Some precision trackpads send several screens of pixel deltas in the tail
// of one flick. Ease that tail on the wide home view. Ordinary wheel steps,
// short movements, reversals, touch, keyboard and browser zoom stay native.
const desktop = matchMedia('(width > 54rem) and (height > 31rem) and (hover: hover)');
const header = document.querySelector<HTMLElement>('.masthead')!;
let last = 0;
let start = 0;
let distance = 0;
let previous = 0;
let direction = 0;
let remainder = 0;
let view = 0;

function onWheel(event: WheelEvent) {
  const { deltaY, deltaX, timeStamp } = event;
  if (event.defaultPrevented || !event.cancelable || event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || Math.abs(deltaX) >= Math.abs(deltaY) ||
      (event.target instanceof Element && event.target.closest('dialog, [data-menu][open]'))) {
    direction = 0;
    return;
  }
  const sign = Math.sign(deltaY);
  // A burst must start fast. Slow continuous scrolling should never grow
  // heavier. Further swipes and held input always have a fresh starting point.
  const amount = Math.abs(deltaY);
  // A busy frame can delay a large, still accelerating movement. Allow a
  // little more time for that peak without merging ordinary wheel steps.
  const rising = amount > previous && amount > view * .15;
  const paused = timeStamp - last > (rising ? 300 : 210);
  const renewed = distance > view && amount > Math.max(previous * 1.7, view * .04);
  const sustained = !rising && timeStamp - start > 650 && amount >= previous;
  if (direction !== sign || paused || renewed || sustained ||
      (!rising && distance < view * .45 && timeStamp - start > 170)) {
    direction = sign;
    start = timeStamp;
    distance = 0;
    remainder = 0;
    view = innerHeight - header.offsetHeight;
  }
  last = timeStamp;
  const from = distance;
  previous = amount;
  distance += previous;
  if (view <= 0 || distance <= view * .45 || (!from && distance <= view * .7)) return;

  // Continuous travel with a positive slope, even for a very long flick.
  // There is no destination, snap timer, input lock or animated scroll loop.
  const ease = (pixels: number) => {
    const excess = Math.max(0, pixels - view * .45);
    return pixels - excess + excess * (.984 / (1 + excess / (view * .55)) + .016);
  };
  const move = remainder + sign * (ease(distance) - ease(from));
  event.preventDefault();
  scrollBy({ top: Math.round(move), behavior: 'instant' });
  remainder = move - Math.round(move);
}

function sync() {
  direction = 0;
  if (motionEnabled() && desktop.matches) addEventListener('wheel', onWheel, { passive:false });
  else removeEventListener('wheel', onWheel);
}
sync();
desktop.addEventListener('change', sync);
addEventListener('prestige:motion', sync);
