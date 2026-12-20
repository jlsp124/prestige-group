import { turnOnScroll } from './turn';

const building = document.querySelector<HTMLElement>('[data-building]');
const face = building?.querySelector<HTMLElement>('.fascia');
const view = building?.querySelector('video');
if (building && face && view) {
  const narrow=matchMedia('(max-width:49rem)');
  turnOnScroll({
    face,view,frames:47,src:'/optics/intercom.mp4',
    measure(){
      const shot=face.getBoundingClientRect();
      const extent=narrow.matches
        ? Math.min(420,Math.max(212,shot.height*.89))
        : Math.min(472,Math.max(245,building.offsetHeight-shot.height+4));
      const start=narrow.matches
        ? Math.max(8,shot.top+scrollY-innerHeight*.76)
        : 28;
      return (scrollY-start)/extent;
    }
  });
}
