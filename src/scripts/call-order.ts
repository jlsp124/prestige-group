import { motionEnabled } from './motion';

// Each signal has its own ordered list, including without JavaScript.
// The inactive one stays in the same grid track so both layouts are measurable.
const form = document.querySelector<HTMLElement>('[data-call-order]');
if (form) {
  const reducedColours = matchMedia('(forced-colors:active)');
  const rows = Array.from(form.querySelectorAll<HTMLOListElement>('ol'));
  let changes: Animation[] = [];
  const stop = () => {
    for (const change of changes) change.cancel();
    changes=[];
  };
  const timing={duration:645,easing:'cubic-bezier(.36,.06,.12,1)'};
  form.addEventListener('change',() => {
    const selected=form.querySelector<HTMLInputElement>(':checked');
    const index=selected?.value==='wrench' ? 1 : 0;
    const current=rows[index];
    const last=rows[1-index];
    const pictures=Array.from(current.querySelectorAll('img'));
    if (!motionEnabled() || !form.animate || reducedColours.matches || document.hidden ||
        !pictures.every(image=>image.naturalWidth)) return;
    // New input may interrupt a move. Read the painted positions first.
    const from=pictures.map(image=>last.querySelector<HTMLImageElement>(
      '[data-person="'+image.parentElement?.dataset.person+'"] img'
    )!.getBoundingClientRect());
    stop();
    const targets=pictures.map(el=>el.getBoundingClientRect());
    if (targets[0].width*1.9>current.clientWidth) return;
    for (const [i,image] of pictures.entries()) {
      const to=targets[i];
      if (!to.width || !from[i].width) continue;
      const dx=from[i].x-to.x+(from[i].width-to.width)/2;
      const dy=from[i].y-to.y+(from[i].height-to.height)/2;
      const scale=from[i].width/to.width;
      const arc=i===0 ? Math.min(132,to.width*.84) : -to.width*.59;
      changes.push(image.animate([
        {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'},
        {offset:.49,transform:'translate('+(dx*.46+arc)+'px,'+dy*.5+'px) scale('+(.5+.5*scale)+')'},
        {transform:'none'},
      ],timing));
    }
    const labels=current.querySelectorAll<HTMLElement>('.person,p');
    for (const item of labels) {
      changes.push(item.animate([
        {opacity:0,transform:'translateY(.3em)'},
        {opacity:1,transform:'none'},
      ],{duration:250,delay:386,fill:'backwards',easing:'ease-out'}));
    }
  });
  addEventListener('pagehide',stop);
  addEventListener('resize',stop,{passive:true});
  addEventListener('prestige:motion',stop);
  reducedColours.addEventListener('change',stop);
}
