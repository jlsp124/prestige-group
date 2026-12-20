import { motionEnabled } from './motion';

const film = document.querySelector<HTMLElement>('[data-film]');
const video = film?.querySelector('video');
const control = film?.querySelector<HTMLButtonElement>('[data-video-control]');
if (film && video && control && video.canPlayType('video/mp4')) {
  const connection = (navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string }
  }).connection;
  const spare = connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? '');
  let seen = false;
  let choice: 'automatic' | 'play' | 'pause' = 'automatic';

  const label = () => {
    const state = video.ended ? 'Replay' : video.paused ? 'Play' : 'Pause';
    control.setAttribute('aria-label',state+' example video');
    control.dataset.state=state.toLowerCase();
  };
  const sync = () => {
    // Only a direct play request can override a preference to start still.
    const allowed = choice==='play' || (choice==='automatic' && motionEnabled() && !spare);
    if (!allowed || document.hidden || !seen) {
      video.pause();
      label();
      return;
    }
    if (video.error || video.ended) return;
    if (!video.getAttribute('src')) {
      video.muted=true;
      video.src='/optics/property.mp4';
    }
    void video.play().catch(()=>{
      if (video.paused) label();
    });
  };
  control.hidden=false;
  control.addEventListener('click',()=>{
    choice = video.paused || video.ended ? 'play' : 'pause';
    if (video.ended) video.currentTime=0;
    seen=true;
    sync();
  });
  video.addEventListener('play',label);
  video.addEventListener('playing',()=>{ video.hidden=false; label(); });
  video.addEventListener('pause',label);
  video.addEventListener('ended',label);
  video.addEventListener('error',()=>{
    video.hidden=true;
    control.hidden=true;
    const caption=film.querySelector('[data-film-caption]');
    if (caption) caption.textContent='Example property · Video unavailable';
  });
  if ('IntersectionObserver' in window) {
    // Pause should be within reach while the film runs automatically.
    new IntersectionObserver(([entry])=>{
      seen=entry.isIntersecting && entry.intersectionRatio>=.8;
      sync();
    },{threshold:.8}).observe(control);
  }
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('prestige:motion',()=>{
    if (!motionEnabled()) {
      if (choice==='play') choice='automatic';
      video.hidden=true;
    }
    sync();
  });
  window.addEventListener('pageshow',sync);
  window.addEventListener('pagehide',()=>video.pause());
}
