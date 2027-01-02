for (const section of document.querySelectorAll<HTMLElement>('.after-hours')) {
  const controls = section.querySelector<HTMLElement>('.story-controls')!;
  const chapters = Array.from(section.querySelectorAll<HTMLElement>('[data-journey] li'));
  // Avoid downloading both alternate scenes while visitors compare services.
  const template = section.querySelector('template')!;
  const images = [section.querySelector('.after-scene picture')!, ...template.content.querySelectorAll('picture')];
  const load = () => template.replaceWith(template.content);
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      load();
      near.disconnect();
    }, { rootMargin: '240px' });
    near.observe(section);
  } else load();
  const markers = section.querySelectorAll<HTMLButtonElement>('[data-stage]');
  const arrows = section.querySelectorAll<HTMLButtonElement>('[data-move]');
  const last = chapters.length - 1;
  let current = -1;
  const select = (index: number) => {
    if (current === index) return;
    if (index && template.isConnected) load();
    current = index;
    controls.style.setProperty('--stage', String(index));
    chapters.forEach((chapter, i) => {
      chapter.toggleAttribute('data-current', i === index);
      images[i].toggleAttribute('data-current', i === index);
      images[i].toggleAttribute('data-past', i < index);
      markers[i].setAttribute('aria-current', String(i === index));
    });
    // Keep focus on a control even when it reaches the end of the story.
    arrows[0].setAttribute('aria-disabled', String(index === 0));
    arrows[1].setAttribute('aria-disabled', String(index === last));
  };
  select(0);
  controls.hidden = false;
  section.dataset.ready = '';
  const go = (index: number) => select(Math.max(0, Math.min(last, index)));
  for (const button of arrows) button.onclick = () => go(current + Number(button.dataset.move));
  markers.forEach((marker, i) => marker.onclick = () => go(i));
  controls.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    go(current + (event.key === 'ArrowRight' ? 1 : -1));
  });
}


export {};
