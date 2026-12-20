import { motionEnabled } from './motion';

const building=document.querySelector<HTMLElement>('[data-building]');
const face=building?.querySelector<HTMLElement>('.fascia');
const view=building?.querySelector('video');
if (building && face && view && 'IntersectionObserver' in window && view.canPlayType('video/mp4')) {
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }).connection;
  const narrow=matchMedia('(max-width:49rem)');
  const frames=47;
  let visible=false;
  let pending=0;
  let wanted=0;
  let requested=-1;
  const allow=()=>motionEnabled() && !view.error && !connection?.saveData &&
    !/2g|3g/.test(connection?.effectiveType ?? '');

  // One seek at a time. During a fast scroll any skipped positions are
  // discarded. There is no playback clock and nothing to cancel on reverse.
  function seek() {
    if (!view || !visible || !allow() || view.readyState<2 || !Number.isFinite(view.duration) || view.seeking || document.hidden) return;
    // Some preview hosts return the whole file to a range request. A
    // clamped seek must never try itself again from the seeked event.
    if (wanted===requested || !view.duration || !view.seekable.length) return;
    const step=view.duration/frames;
    // Attach the first sample before jumping to an arbitrary angle.
    // A just-loaded media element can resolve its first seek at time zero.
    const frame=requested<0 ? 0 : wanted;
    const at=(frame+.35)*step;
    if (view.seekable.end(view.seekable.length-1)<at) return;
    requested=frame;
    if (Math.abs(view.currentTime-at)>.25*step) view.currentTime=at;
    else if (frame!==wanted) queue();
  }
  const settled=()=>{
    if (visible && allow() && wanted>0 && requested>0 && view.readyState>=2 && view.currentTime>view.duration/frames) view.hidden=false;
    if (requested!==wanted) seek();
  };
  const draw=()=>{
    pending=0;
    if (!allow()) {
      view.hidden=true;
      return;
    }
    if (!visible || document.hidden) return;
    const shot=face.getBoundingClientRect();
    const extent=narrow.matches
      ? Math.min(420,Math.max(212,shot.height*.89))
      : Math.min(472,Math.max(245,building.offsetHeight-shot.height+4));
    const start=narrow.matches
      ? Math.max(8,shot.top+scrollY-innerHeight*.76)
      : 28;
    const t=Math.max(0,Math.min(1,(scrollY-start)/extent));
    wanted=Math.round(t*t*(3-2*t)*(frames-1));
    if (!wanted) {
      view.hidden=true;
      if (view.src) seek();
      return;
    }
    if (!view.src) {
      view.muted=true;
      view.preload='auto';
      view.src='/optics/intercom.mp4';
    }
    if (!view.seeking && requested>0 && view.readyState>=2 && view.currentTime>view.duration/frames) view.hidden=false;
    seek();
  };
  const queue=()=>{ if (!pending) pending=requestAnimationFrame(draw); };
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) {
      addEventListener('scroll',queue,{passive:true});
      queue();
    } else removeEventListener('scroll',queue);
  }).observe(face);
  view.addEventListener('loadeddata',queue);
  view.addEventListener('canplay',queue);
  view.addEventListener('progress',queue);
  view.addEventListener('seeked',settled);
  view.addEventListener('error',()=>{view.hidden=true;});
  document.addEventListener('visibilitychange',queue);
  addEventListener('resize',queue,{passive:true});
  addEventListener('pageshow',queue);
  addEventListener('prestige:motion',queue);
}
