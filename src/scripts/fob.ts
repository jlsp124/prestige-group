import { motionEnabled } from './motion';

const art=document.querySelector<HTMLElement>('[data-fob]');
const button=art?.querySelector('button');
const canvas=art?.querySelector('canvas');
const image=art?.querySelector('img');
const status=art?.querySelector<HTMLElement>('[role="status"]');

if (art && button && canvas && image && status) {
  const front=image.src;
  const rear=new URL('/optics/key-back.webp',location.href).href;
  const zero=art.querySelector<HTMLElement>('.digit-zero');
  const back=new Image();
  back.fetchPriority='low';
  back.src=rear;
  const connection=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection;
  let available=true;
  let frontOnly=false;
  const allow=()=>available && motionEnabled() && !document.hidden && !connection?.saveData;
  const rest=.29;
  const pitch=-.068;
  let side=0;
  let swing=0, velocity=0, yaw=rest, spin=0, destination=rest;
  let last=0, started=0, frame=0;
  let over=-Infinity;
  let pending=0;
  let direction=1;
  let draw:((angle:number,yaw:number,tilt:number)=>void) | undefined;
  let unsupported=false;
  let preparing:Promise<void> | undefined;

  const reveal=()=>{
    cancelAnimationFrame(frame);
    frame=0;
    pending++;
    swing=velocity=spin=0;
    yaw=destination=rest+side*Math.PI;
    const next=side?rear:front;
    if (available && image.src!==next) image.src=next;
    image.hidden=!available && !frontOnly;
    canvas.hidden=true;
  };
  const render=(now:number)=>{
    frame=0;
    if (!draw || !allow() || now-started>2380) return reveal();
    // Damped pendulum in the plane of the split ring. A separate torsion
    // spring settles the tag on its other face. Bound substeps on a slow frame.
    let dt=Math.min(.055,Math.max(0,(now-last)*.001));
    last=now;
    while (dt>0) {
      const step=Math.min(1/120,dt);
      velocity+=(-82*Math.sin(swing)-4.25*velocity)*step;
      swing+=velocity*step;
      spin+=(36*(destination-yaw)-9.35*spin)*step;
      yaw+=spin*step;
      dt-=step;
    }
    if (Math.abs(swing)+Math.abs(velocity)*.1+Math.abs(yaw-destination)+Math.abs(spin)*.1<.003) return reveal();
    draw(swing,yaw,pitch+velocity*.046);
    frame=requestAnimationFrame(render);
  };
  const launch=(dir:number,change=true)=>{
    if (change) side=1-side;
    if (!allow() || unsupported) return reveal();
    const rev=++pending;
    preparing??=Promise.all([import('./fob-render'),document.fonts.ready]).then(([scene])=>{
      draw=scene.createFob(canvas);
      if (!draw) unsupported=true;
    }).catch(()=>{unsupported=true;});
    void preparing.then(()=>{
      if (rev!==pending) return;
      if (!draw || !allow()) return reveal();
      const size=Math.max(256,Math.min(880,Math.round(art.offsetHeight*Math.max(1.5,devicePixelRatio))));
      if (canvas.width!==size) canvas.width=canvas.height=size;
      const target=rest+side*Math.PI;
      const turn=Math.PI*2;
      const turns=Math.round((yaw-target)/turn);
      destination=target+turn*turns;
      if(Math.abs(destination-yaw)>Math.PI*.92) destination=target+turn*(dir>0 ?
        Math.ceil((yaw-target)/turn) : Math.floor((yaw-target)/turn));
      velocity=dir*(change ? 2.92:1.75);
      spin=Math.sign(destination-yaw)*Math.min(5.6,Math.abs(destination-yaw)*4);
      started=last=performance.now();
      draw(swing,yaw,pitch);
      canvas.hidden=false;
      image.hidden=true;
      if (!frame) frame=requestAnimationFrame(render);
    });
  };

  const fallback=()=>{
    // If the reverse image alone is missing, keep the original face.
    if (!available) return;
    const recover=image.src===rear;
    available=false;
    reveal();
    button.hidden=true;
    status.textContent='';
    if (recover) {
      image.addEventListener('load',()=>{ frontOnly=true;image.hidden=false; },{once:true});
      image.addEventListener('error',()=>{ if (zero) zero.hidden=false; },{once:true});
      image.src=front;
    } else if (zero) zero.hidden=false;
  };
  button.hidden=false;
  image.addEventListener('error',fallback);
  if (image.complete && !image.naturalWidth) fallback();
  button.addEventListener('pointerenter', event=>{
    if (event.pointerType==='touch'||event.buttons||!allow()||performance.now()-over<720) return;
    const rect=button.getBoundingClientRect();
    direction=event.clientX<rect.x+rect.width/2?1:-1;
    over=performance.now();
    status.textContent='';
    launch(direction);
  });
  button.addEventListener('click',event=>{
    // Moving across the edge and immediately clicking constitutes one flip.
    const justEntered=event.detail && performance.now()-over<560;
    launch(justEntered?direction:side?-1:1,!justEntered);
    over=-Infinity;
    status.textContent=side?'The back reads 404.':'The front shows a contactless symbol.';
  });
  canvas.addEventListener('webglcontextlost',()=>{
    unsupported=true;
    draw=undefined;
    reveal();
  });
  document.addEventListener('visibilitychange',reveal);
  addEventListener('prestige:motion',reveal);
  addEventListener('pagehide',reveal);
}
