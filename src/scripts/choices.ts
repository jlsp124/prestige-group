// Every choice is a link. Wait for its illustration without ever delaying navigation.
// A slow decode must not overwrite the visitor's newer selection.
for (const root of document.querySelectorAll<HTMLElement>('[data-choices]')) {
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
    frame.dataset.state = 'loading';
    image.loading = 'eager';
    try {
      await image.decode();
      frame.dataset.state = 'ready';
      if (id !== last) return;
      // Keep an opaque backing until the replacement covers it.
      root.querySelector('[data-previous]')?.removeAttribute('data-previous');
      active?.setAttribute('data-previous','');
      active?.removeAttribute('data-selected');
      active = frame;
      frame.setAttribute('data-selected','');
    } catch {
      frame.dataset.state = 'failed';
    }
  }
  let lastLink: HTMLAnchorElement | undefined;
  const select = (link: HTMLAnchorElement) => {
    if (link === lastLink) return;
    lastLink = link;
    void choose(link);
  };
  for (const link of links) {
    const point = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') select(link);
    };
    link.addEventListener('pointerenter', point);
    link.addEventListener('pointermove', point, {passive:true});
    link.addEventListener('focus', () => select(link));
  }
}
export {};
