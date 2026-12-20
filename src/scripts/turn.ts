import { motionEnabled } from './motion';

interface Turn {
  face: HTMLElement;
  view: HTMLVideoElement;
  frames: number;
  src: string;
  measure: () => number;
  settle?: (progress:number) => void;
}

// A sequence of rendered views shares the native page position.
// The original still stays visible until there is a decoded alternate view.
export function turnOnScroll({face,view,frames,src,measure,settle}: Turn) {
  if (!('IntersectionObserver' in window) || !view.canPlayType('video/mp4')) return;
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }).connection;
  let visible=false;
  let pending=0;
  let wanted=0;
  let requested=-1;
  const allow=()=>motionEnabled() && !view.error && !connection?.saveData &&
    !/2g|3g/.test(connection?.effectiveType ?? '');

  // One seek at a time. During a fast scroll any skipped positions are
  // discarded. There is no playback clock and nothing to cancel on reverse.
  function seek() {
    if (!visible || !allow() || view.readyState<2 || !Number.isFinite(view.duration) || view.seeking || document.hidden) return;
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
      settle?.(0);
      return;
    }
    if (!visible || document.hidden) return;
    const t=Math.max(0,Math.min(1,measure()));
    const progress=t*t*(3-2*t);
    settle?.(progress);
    wanted=Math.round(progress*(frames-1));
    if (!wanted) {
      view.hidden=true;
      if (view.src) seek();
      return;
    }
    if (!view.src) {
      view.muted=true;
      view.preload='auto';
      view.src=src;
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
  view.addEventListener('error',()=>{view.hidden=true;settle?.(0);});
  document.addEventListener('visibilitychange',queue);
  addEventListener('resize',queue,{passive:true});
  addEventListener('pageshow',queue);
  addEventListener('prestige:motion',queue);
}
