import {opticalLight} from './optical-light';

const clamp = (v:number) => Math.min(1,Math.max(0,v));
const smooth = (n:number) => {const v=clamp(n);return v*v*(3-2*v);};

// A choice always remains an ordinary link. A preview never takes focus or
// displaces the label, even if another one is selected during decoding.
function bindPreviews(scene: HTMLElement, reduced: MediaQueryList, request: () => void) {
  const surface = scene.querySelector<HTMLElement>('[data-lens-preview]')!;
  const sources:Record<string,string>={
    security:'/optics/door.mp4', monitoring:'/station/signal-480.webp',
    answering:'/optics/call.svg', safety:'/images/field-compact.webp',
  };
  let selected = '';
  let timer=0;
  const player = () => surface.querySelector('video');
  async function load(key:string) {
    const path = sources[key];
    const media = path.endsWith('mp4') ? document.createElement('video') : new Image();
    media.className='entering';
    try {
      if (media instanceof HTMLVideoElement) {
        media.muted=true;
        media.playsInline=true;
        await new Promise<void>((resolve,reject)=>{
          media.addEventListener('loadeddata',()=>resolve(),{once:true});
          media.addEventListener('error',reject,{once:true});
          media.src=path;
        });
      } else {
        media.alt='';
        media.src=path;
        await media.decode();
      }
      if (selected!==key || reduced.matches) return;
      player()?.pause();
      surface.replaceChildren(media);
      if (media instanceof HTMLVideoElement) void media.play().catch(()=>{});
      surface.classList.add('open');
      request();
    } catch {
      if (selected===key) clear();
    }
  }
  function clear() {
    clearTimeout(timer);
    selected='';
    player()?.pause();
    surface.classList.remove('open');
    request();
  }
  function select(key:string,mouse:boolean) {
    if (!key || key===selected || reduced.matches) return;
    document.documentElement.removeAttribute('data-exposing');
    selected=key;
    clearTimeout(timer);
    timer=window.setTimeout(()=>void load(key),mouse?90:0);
  }
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-service]')) {
    link.addEventListener('pointerenter',event=>{
      if(event.pointerType==='mouse') select(link.dataset.service!,true);
    });
    link.addEventListener('focus',()=>{ if(link.matches(':focus-visible')) select(link.dataset.service!,false); });
    link.addEventListener('pointerleave',clear);
    link.addEventListener('blur',clear);
  }
  reduced.addEventListener('change',clear);
  window.addEventListener('pagehide',clear);
  return () => surface.classList.contains('open')?1:0;
}

export function setupOptics(scene: HTMLElement) {
  const root=document.documentElement;
  const stage=scene.closest<HTMLElement>('.glass-stage')!;
  const canvas=scene.querySelector('canvas')!;
  const cover=scene.querySelector<HTMLImageElement>('[data-camera-image]')!;
  const lamps=Array.from(scene.querySelectorAll('.emitter-layer i'));
  const skip=stage.querySelector<HTMLButtonElement>('.skip-reveal')!;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fine=matchMedia('(pointer: fine)');
  let draw:Awaited<ReturnType<typeof opticalLight>>;
  let wanted=0, progress=0, started=0, keyFrame=0, prev=0;
  let x=0,y=0,tx=0,ty=0,scroll=0,peek=0,glint=0,scale=1,frame=0;
  let active=true;

  const resize=()=> {
    scale=Math.round(Math.min(1280,scene.offsetWidth*Math.min(devicePixelRatio,1.75)));
    request();
  };
  function request(){
    if(!frame && !document.hidden && active) frame=requestAnimationFrame(paint);
  }
  const preview=bindPreviews(scene,reduced,request);
  function fallback() {
    draw=undefined;
    canvas.hidden=true;
    delete scene.dataset.rendered;
  }
  function finish() {
    delete root.dataset.exposing;
    started=0;
    progress=1;
    stage.style.removeProperty('--shine');
    stage.style.removeProperty('--luminance');
    stage.style.removeProperty('--fade');
    scene.dataset.ready='';
  }

  function paint(now:number) {
    frame=0;
    const dt=Math.min(140,Math.max(1,now-prev));prev=now;
    const slow=reduced.matches;
    const follow=slow?1:1-Math.exp(-dt/128);
    const zoom=slow||!fine.matches?0:clamp(scrollY/Math.max(420,innerHeight));
    const show=preview();
    x+=(tx-x)*follow;
    y+=(ty-y)*follow;
    scroll+=(zoom-scroll)*follow;
    peek+=(show-peek)*follow;
    const moving=Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(scroll-zoom)+Math.abs(peek-show)>.002;
    let beam=1, exposure=1;
    if (!slow && root.hasAttribute('data-exposing')) {
      progress=Math.min(wanted,progress+dt/(fine.matches?760:690));
      if (progress===1 && !started) {
        started=now;
        root.dataset.exposing='illuminate';
      }
      const elapsed=started?now-started:0;
      exposure=smooth(elapsed/620);
      beam=smooth(elapsed/790);
      if (!draw) {
        lamps.forEach((lamp,index)=>lamp.classList.toggle('on',index<progress*18));
      }
      scene.style.setProperty('--exposure',String(exposure));
      scene.style.setProperty('--iris',String(Math.max(exposure,.23+.37*progress)));
      stage.style.setProperty('--shine',((1-beam)*100).toFixed(2)+'%');
      stage.style.setProperty('--luminance',String(Math.sin(beam*Math.PI)));
      stage.style.setProperty('--fade',((.95-.37*exposure)*100)+'%');
      if (elapsed>=790) finish();
    } else {
      if (progress!==1 || started || !scene.hasAttribute('data-ready')) finish();
      if (!slow && keyFrame && now-keyFrame<760){
        glint=smooth((now-keyFrame)/760);
        stage.style.setProperty('--shine',((1-glint)*100).toFixed(2)+'%');
        stage.style.setProperty('--luminance',String(.46*Math.sin(glint*Math.PI)));
      } else if (keyFrame) {
        keyFrame=0;stage.style.removeProperty('--luminance');
      }
    }
    if (slow) {
      delete root.dataset.exposing;
      canvas.hidden=true;
      delete scene.dataset.rendered;
      scene.style.removeProperty('transform');
      scene.style.removeProperty('opacity');
      return;
    }
    // Move only the optical plane. No scroll cancellation, timers or input lock.
    scene.style.transform='translate3d('+(-x*4).toFixed(2)+'px,'+(scroll*72-y*3).toFixed(2)+'px,0) scale('+
      (.92+exposure*.08+scroll*.56+peek*.092).toFixed(4)+')';
    scene.style.opacity=String(1-.72*smooth(scroll*1.75));
    if (draw) {
      draw(scale,x,y,progress,exposure,beam,scroll,peek);
      scene.dataset.rendered='';
      canvas.hidden=false;
    } else {
      scene.style.setProperty('--fallback-x',(x*10).toFixed(1)+'%');
      scene.style.setProperty('--fallback-y',(y*9).toFixed(1)+'%');
    }
    if (moving||keyFrame||started||(progress<wanted&&progress<1)) request();
  }
  function ready(value:number) {
    wanted=Math.min(1,wanted+value);
    request();
  }
  async function prepare() {
    if (reduced.matches) {finish();request();return;}
    const wait=(task:Promise<unknown>,weight:number)=>task.catch(()=>null).then(()=>ready(weight));
    const touchOnly=!fine.matches;
    const assets = [
      wait(document.fonts.load('375 48px PrestigeLetters','PRESTIGE GROUP'),touchOnly ? .28 : .18),
      wait(document.fonts.load('500 24px "Barlow Semi Condensed"'),touchOnly ? .21 : .12),
      wait(cover.decode(),touchOnly ? .40 : .22),
    ];
    // The phone has no moving pointer. Use its responsive exposure and sweep
    // the studio strip over it without starting a second graphics context.
    if (touchOnly) {
      await Promise.all(assets);
      wanted=1;
      request();
      return;
    }
    const pixels=scene.clientWidth*Math.min(devicePixelRatio,1.75);
    const face=new Image(),reflection=new Image();
    face.src='/optics/lens-'+(pixels<780?640:pixels>1280?1600:1024)+'.webp';
    reflection.src='/optics/light-'+(pixels<780?640:1120)+'.webp';
    await Promise.all([...assets,wait(face.decode(),.19),wait(reflection.decode(),.18)]);
    wanted=1;
    request();
    if (!reduced.matches && face.naturalWidth && reflection.naturalWidth) {
      try {
        draw=await opticalLight(canvas,face,reflection);
        request();
      } catch { fallback(); }
    }
  }
  const stop=()=>{finish(); request()};
  skip.addEventListener('click',stop);
  // Let Tab expose the controls before focus is advanced.
  for (const type of ['keydown','pointerdown','wheel','pagehide']) {
    addEventListener(type,stop,{once:true,passive:true});
  }
  canvas.addEventListener('webglcontextlost',fallback);
  const observe=new ResizeObserver(resize);observe.observe(scene);
  const visible=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;request()});
  visible.observe(stage);
  addEventListener('pointermove',event=>{
    if (!fine.matches||reduced.matches||event.pointerType!=='mouse'||!active)return;
    tx=(event.clientX/innerWidth-.5)*2;
    ty=(event.clientY/innerHeight-.5)*2;
    request();
  },{passive:true});
  document.addEventListener('pointerleave',()=>{tx=ty=0; request()});
  const title=stage.querySelector('h1')!;
  title.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse'&&fine.matches&&!root.hasAttribute('data-exposing')&&!reduced.matches){
      keyFrame=performance.now();request();
    }
  });
  reduced.addEventListener('change',()=>{
    finish(); request();
    if(!reduced.matches&&!draw)void prepare();
  });
  document.addEventListener('visibilitychange',request);
  addEventListener('pageshow',request);
  addEventListener('scroll',()=>{ if(fine.matches&&!reduced.matches)request(); },{passive:true});
  window.setTimeout(()=>{if(progress<1)stop()},3250);
  ready(.11);
  // Avoid forcing style and layout in the parser's first module task.
  requestAnimationFrame(()=>{ resize(); void prepare().catch(stop); });
}
