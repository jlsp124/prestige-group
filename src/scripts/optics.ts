// The three camera positions are rendered on the same optical axis in Blender.
// Draw the visible region to one bounded surface. A failed enhancement leaves
// the responsive still in the document and never changes the scroll distance.
export function setupOptics(stage: HTMLElement) {
  const canvas = stage.querySelector('canvas')!;
  const body = stage.querySelector<HTMLElement>('[data-camera]')!;
  const cover = stage.querySelector<HTMLImageElement>('[data-camera-image]')!;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const fine = matchMedia('(hover:hover) and (pointer:fine)');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const lens = new Image();
  const pupil = new Image();
  function loadCrops() {
    if (!motion.matches || lens.src || location.hash === '#services') return;
    for (const [image,name] of [[lens,'glass'],[pupil,'pupil']] as const) {
      image.fetchPriority = 'low';
      image.decoding = 'async';
      image.src = '/images/' + name + '-800.webp';
      image.decode().then(queue, () => {});
    }
  }
  const smooth = (a: number,b: number,p: number) => {
    const t = Math.max(0,Math.min(1,(p-a)/(b-a)));
    return t*t*(3-2*t);
  };
  let pending = 0;
  let width = 0, height = 0, size = 0, x = 0, y = 0, header = 0;
  function measure() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    header = stage.parentElement!.getBoundingClientRect().top + scrollY;
    size = body.offsetWidth;
    x = body.offsetLeft;
    y = body.offsetTop;
    const scale = Math.min(1.5, devicePixelRatio, 1728 / Math.max(width,height));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round((height + 2*header) * scale);
    ctx!.setTransform(scale,0,0,scale,0,0);
    queue();
  }
  function reset() {
    canvas.hidden = true;
    stage.removeAttribute('data-moving');
    stage.style.removeProperty('opacity');
    stage.parentElement!.style.removeProperty('--shade');
  }
  function draw() {
    pending = 0;
    if (!motion.matches || !cover.naturalWidth || !size) return reset();
    const p = Math.max(0,scrollY) / (height + header);
    if (p < .001) return reset();
    const darkness = smooth(.76,1.23,p);
    stage.style.opacity = String(1-darkness);
    stage.parentElement!.style.setProperty('--shade',String(smooth(0,.24,p)));
    if (p >= 1.23) return;
    const t = smooth(0,1.27,p);
    const zoom = 2 ** (4.68 * t);
    const centreX = x + (width / 2 - x)*smooth(.19,.75,p);
    const centreY = header + y + ((height-header)*.50 - y)*smooth(.17,.78,p);
    ctx!.clearRect(0,0,width,height+2*header);
    function expose(image: HTMLImageElement, frame: number, alpha: number) {
      if (!image.complete || !image.naturalWidth || alpha <= 0) return;
      const side = size * zoom / 2 ** frame;
      ctx!.globalAlpha = alpha;
      ctx!.drawImage(image,centreX-side/2,centreY-side/2,side,side);
    }
    // Cross over only once each tighter field of view spans the centre.
    const mid = smooth(2.9,4.1,zoom);
    const close = smooth(8.4,10.8,zoom);
    expose(cover,0,smooth(0,.13,p));
    expose(lens,1.65,mid);
    expose(pupil,3.17,close);
    stage.style.setProperty('--still',String(1-smooth(0,.13,p)));
    if (!stage.hasAttribute('data-moving')) stage.dataset.moving = '';
    canvas.hidden = false;
  }
  function queue() {
    if (!pending) pending = requestAnimationFrame(draw);
  }
  function relight(event: PointerEvent) {
    if (!fine.matches || !motion.matches || scrollY > 8 || event.pointerType === 'touch') return;
    body.style.setProperty('--light-x', ((event.clientX/width-.5)*28).toFixed(1)+'%');
    body.style.setProperty('--light-y', ((event.clientY/height-.5)*21).toFixed(1)+'%');
  }
  new ResizeObserver(measure).observe(stage);
  addEventListener('resize',measure);
  addEventListener('pageshow',measure);
  addEventListener('scroll',queue,{passive:true});
  addEventListener('pointermove',relight,{passive:true});
  motion.addEventListener('change',() => { loadCrops(); measure(); });
  cover.decode().then(() => { loadCrops(); measure(); }, reset);
  measure();
}
