import { followFrames } from './frames';

// Every choice is a link. Wait for its illustration without ever delaying navigation.
// A slow decode must not overwrite the visitor's newer selection.
for (const root of document.querySelectorAll<HTMLElement>('[data-choices]')) {
  const section = root.closest<HTMLElement>('.home-services');
  const frames = Array.from(root.querySelectorAll<HTMLElement>('[data-picture]'));
  const links = root.querySelectorAll<HTMLAnchorElement>('[data-choice]');
  let active = frames.find(frame => frame.hasAttribute('data-selected'));
  let last = 0;
  async function choose(link: HTMLAnchorElement) {
    const id = ++last;
    const frame = frames.find(item => item.dataset.picture === link.dataset.choice);
    if (!frame || frame === active) return;
    const template = frame.querySelector('template');
    if (template) template.replaceWith(template.content);
    const image = frame.querySelector('img');
    if (!image) return;
    if (image.dataset.full) {
      image.src = image.dataset.full;
      delete image.dataset.full;
    }
    image.loading = 'eager';
    frame.dataset.state = 'loading';
    try {
      await image.decode();
      frame.dataset.state = 'ready';
      if (id !== last) return;
      // Keep an opaque backing until the replacement covers it.
      root.querySelector('[data-previous]')?.removeAttribute('data-previous');
      active?.setAttribute('data-previous','');
      active?.removeAttribute('data-selected');
      root.dataset.direction = active && frames.indexOf(active)>frames.indexOf(frame) ? 'back' : 'next';
      active = frame;
      frame.setAttribute('data-selected','');
    } catch {
      frame.dataset.state = 'failed';
      if (id === last) lastLink = undefined;
    }
  }
  let lastLink: HTMLAnchorElement | undefined;
  const select = (link: HTMLAnchorElement) => {
    if (link === lastLink) return;
    lastLink = link;
    void choose(link);
  };
  if (section) {
    root.dataset.preview = '';
    followFrames(section, links.length, i => {
      if (!root.matches(':has(:focus-visible)')) select(links[i]);
    }, true);
  }
  // WebKit can emit a stationary pointermove after decoding a picture.
  // A repaint must not undo a newer keyboard selection.
  let pointerX: number | undefined;
  let pointerY: number | undefined;
  root.addEventListener('pointerleave', () => { pointerX = pointerY = undefined; });
  for (const link of links) {
    const point = (event: PointerEvent) => {
      if (event.pointerType === 'touch' ||
          (event.clientX === pointerX && event.clientY === pointerY)) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      select(link);
    };
    // Scrolling the list under a still pointer must not select a second row.
    if (!section) link.addEventListener('pointerenter', point);
    link.addEventListener('pointermove', point, {passive:true});
    link.addEventListener('focus', () => select(link));
  }
}
// Keep the matching preview beneath a failed picture. The original alt text
// stays available, and a successful source change on resize clears this state.
for (const image of document.querySelectorAll<HTMLImageElement>('.application img')) {
  const check = () => image.toggleAttribute('data-unavailable', image.complete && !image.naturalWidth);
  image.addEventListener('error', check);
  image.addEventListener('load', check);
  check();
}
export {};
