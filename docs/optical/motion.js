const node = id => document.getElementById(id);
const reference = node('reference');
const study = node('study');
const scrub = node('scrub');
const speed = node('rate');
const start = node('play');
const nav = node('index');
const buttons = [];
let current, frame, playing=false, tick=0;
const pad = n => String(n).padStart(2,'0');
const tracks = () => reference.hidden ? [study] : [study,reference];

function link(id,title,url) {
  node(id).textContent=title+' ↗';
  node(id).href=url;
}

function renderTime() {
  const t=study.currentTime || 0;
  const end=Number.isFinite(study.duration) ? study.duration : 0;
  scrub.max=String(end);
  scrub.value=String(t);
  node('time').textContent=t.toFixed(2)+' / '+end.toFixed(2)+' s';
}
function setTime(t) {
  for(const track of tracks())if(track.readyState>=1) track.currentTime=t;
  renderTime();
}
function pause() {
  tick++;
  playing=false;
  cancelAnimationFrame(frame);
  for(const v of tracks()) v.pause();
  start.textContent=study.ended?'Replay':reference.hidden?'Play':'Play together';
  renderTime();
}
function run() {
  if(!playing)return;
  if(study.ended) return pause();
  if(!reference.hidden&&!reference.seeking&&!study.seeking&&reference.readyState>=2&&
      Math.abs(study.currentTime-reference.currentTime)>.07)reference.currentTime=study.currentTime;
  renderTime();
  frame=requestAnimationFrame(run);
}
async function play() {
  if(playing) return pause();
  const id=++tick;
  playing=true;
  if(study.ended || study.duration-study.currentTime<.03)setTime(0);
  start.textContent='Pause';
  try {
    await Promise.all(tracks().map(v=>v.play()));
  } catch {
    if(id!==tick)return;
    if(study.error) return pause();
    // A checkout without the reference captures can still play the study.
    if(reference.error) missing();
    try{await study.play()}catch{if(id===tick)pause(); return}
  }
  if(id===tick)run();
}
function missing() {
  reference.hidden=true;
  node('lost').hidden=false;
  if(!playing) start.textContent='Play';
}

function openStudy(){
  const index=studies.findIndex(item=>item[0]===location.hash.slice(1));
  current=index<0?0:index;
  const [id,section,name,source,local,path,gesture,treatment,aspect]=studies[current];
  const [title,url,studio]=sources[source];
  const [prize,prizeURL,credit]=credits[studio];
  pause();
  document.title=section+' · Prestige motion studies';
  for(const el of buttons)el.removeAttribute('aria-current');
  const selected=buttons[current];
  selected.setAttribute('aria-current','page');
  if(nav.scrollHeight>nav.clientHeight+5){
    const y=selected.getBoundingClientRect().top-nav.getBoundingClientRect().top;
    if(y<4 || y+selected.offsetHeight>nav.clientHeight-5)
      nav.scrollTop+=y-nav.clientHeight*.4;
  } else if(nav.scrollWidth>nav.clientWidth) {
    nav.scrollLeft+=selected.getBoundingClientRect().left-nav.getBoundingClientRect().left-nav.clientWidth*.23;
  }
  node('where').textContent=pad(current+1)+' / '+studies.length+'　'+section;
  node('title').textContent=name;
  document.querySelector('.compare').className='compare '+(aspect||'');
  link('source',title,url);
  link('local',local,'http://127.0.0.1:4321'+path);
  link('award',prize,prizeURL);
  node('maker').hidden=!credit;
  if(credit)node('maker').href=credit;
  node('tag').textContent=['detail','wide','square'].includes(aspect)?'Detail · silent':aspect==='phone'?'Phone · silent':'Desktop · silent';
  node('gesture').textContent=gesture;
  node('treatment').textContent=treatment;
  node('lost').hidden=true;
  reference.hidden=false;
  start.textContent='Play together';
  study.src='gestures/'+id+'.mp4';
  reference.src='../../references/captures/encore/clips/'+id+'.mp4';
  for(const v of tracks()){
    v.muted=true;
    v.defaultPlaybackRate=v.playbackRate=speed.getAttribute('aria-pressed')==='true'?0.5:1;
  }
  renderTime();
}
studies.forEach(([id,name],i)=>{
  const a=document.createElement('a');
  const span=document.createElement('span');
  span.textContent=pad(i+1);
  a.append(span,document.createTextNode(name));
  a.href='#'+id;
  buttons.push(a);
  nav.append(a);
});
node('count').textContent=studies.length+' comparisons';
node('next').onclick=()=>location.hash=studies[(current+1)%studies.length][0];
node('back').onclick=()=>location.hash=studies[(current-1+studies.length)%studies.length][0];
reference.onerror=missing;
study.onloadedmetadata=renderTime;
study.onended=pause;
study.onseeked=renderTime;
speed.onclick=()=>{
  const slow=speed.getAttribute('aria-pressed')!=='true';
  speed.setAttribute('aria-pressed',String(slow));
  for(const v of tracks()) v.defaultPlaybackRate=v.playbackRate=slow?0.5:1;
};
start.onclick=play;
scrub.oninput=()=>{
  const t=Number(scrub.value);
  pause();
  setTime(t);
};
window.addEventListener('keydown',e=>{if(e.key==='Escape')pause()});
window.addEventListener('hashchange',openStudy);
window.addEventListener('pagehide',pause);
openStudy();
