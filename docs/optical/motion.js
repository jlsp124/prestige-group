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
  focusCurrent();
  showDetails(id);
  node('where').textContent=pad(current+1)+' / '+studies.length+'　'+section;
  node('study-heading').textContent=name;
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
const filter=node('filter');
const browse=node('browse');
const compact=matchMedia('(max-width:68rem)');
const groups=[];
const aliases = {
  menu:'desktop dropdown navigation drawer hamburger', pair:'photos list preview menu', phone:'phone dropdown hamburger navigation',
  mist:'blur dropdown', close:'exit dropdown', fold:'exit dropdown phone',
  brand:'logo shimmer wordmark ripple', emblem:'logo scroll glass', opening:'homepage hero loader exposure',
  glass:'homepage hero shader shimmer light fluid', signature:'wordmark logo shimmer glass',
  title:'text wave title typography', link:'letters rollover ripple text', action:'letters rollover ripple button',
  arrow:'button rollover press', motion:'reduced motion button toggle', call:'telephone dialog popover',
  compare:'list service preview photo homepage', selector:'tabs switch radio pill', table:'list directory contacts',
  question:'accordion dropdown FAQ', plan:'installation accordion dropdown diagram shop',
  support:'list accordion dropdown search filter', cities:'list city glass', city:'page transition',
  fields:'quote form validation', typing:'form text focus', quote:'form radio pills dropdown',
  passes:'cards switch', lever:'switch toggle', places:'list contact', dates:'company history counter',
  fob:'error 404 keychain', turn:'scroll rotary', water:'ripples shimmer glass',
  roster:'list alarm priority', speech:'chat bubbles', copy:'clipboard success button',
};
const normalize=value=>value.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,' ').trim();
let matches=[];

function showDetails(id) {
  const [pace,colours,operation]=mechanics[id];
  node('rhythm').textContent=pace;
  node('operation').textContent=operation;
  const samples=colours.split(' ').map(colour=>{
    const chip=document.createElement('span');
    chip.dataset.chip=colour;
    const [name,hex]=pigments[colour];
    const code=document.createElement('code');
    code.textContent=hex;
    chip.append(name,code);
    return chip;
  });
  node('swatches').replaceChildren(...samples);
}
function focusCurrent(){
  const el=buttons[current];
  if(!el || el.hidden || !nav.clientHeight)return;
  const y=el.getBoundingClientRect().top-nav.getBoundingClientRect().top;
  if(y<4 || y+el.offsetHeight>nav.clientHeight-5)nav.scrollTop+=y-nav.clientHeight*.35;
}
function toggleChooser(show) {
  browse.setAttribute('aria-expanded',String(show));
  browse.querySelector('span').textContent=show?'−':'+';
  node('chooser').hidden=compact.matches&&!show;
  if(show)focusCurrent();
}
function choose(id,focus=false) {
  if(compact.matches) toggleChooser(false);
  if(location.hash.slice(1)===id) {
    pause();
    setTime(0);
  } else location.hash=id;
  if(focus) node('study-heading').focus({preventScroll:true});
  if(compact.matches || node('where').getBoundingClientRect().top<0)
    node('display').scrollIntoView({block:'start'});
}
function filterStudies(){
  const words=normalize(filter.value).split(' ').filter(Boolean);
  matches=[];
  for(const [i,button] of buttons.entries()) {
    const relevant=words.every(word=>button.dataset.match.includes(word));
    button.hidden=!relevant;
    if(relevant)matches.push(i);
  }
  for(const group of groups)group.hidden=!group.querySelector('a:not([hidden])');
  node('count').textContent=words.length ?
    matches.length ? matches.length+' of '+studies.length+' studies' : 'No match. Try “glass” or “menu”.' :
    studies.length+' comparisons';
  browse.firstChild.textContent=words.length ? 'Browse ('+matches.length+') ' : 'Browse ';
  node('clear').hidden=!filter.value;
  nav.scrollTop=0;
  if(!words.length)focusCurrent();
}
function step(direction){
  const list=matches.length?matches:buttons.map((_,i)=>i);
  const index=list.indexOf(current);
  const next=index<0 ? direction===1?0:list.length-1 : (index+direction+list.length)%list.length;
  choose(studies[list[next]][0]);
}
for (const [name,keys] of families) {
  const group=document.createElement('div');
  const heading=document.createElement('h2');
  heading.textContent=name;
  group.append(heading);
  nav.append(group);
  groups.push(group);
  for(const key of keys.split(' ')) {
    const i=buttons.length;
    const [id,topic,subtitle,source,local,path,instruction,treatment]=studies[i];
    const [site,,maker]=sources[source];
    const a=document.createElement('a');
    const span=document.createElement('span');
    span.textContent=pad(i+1);
    a.append(span,document.createTextNode(topic));
    a.href='#'+id;
    a.dataset.match=normalize([id,name,topic,subtitle,site,local,path,maker,maker==='off'?'OFF+BRAND offbrand':maker==='atlas'?'Lusion':'',aliases[id],instruction,treatment].join(' '));
    a.addEventListener('click',e=>{
      if(e.ctrlKey || e.shiftKey || e.metaKey || e.altKey || e.button!==0)return;
      e.preventDefault();
      choose(key,compact.matches);
    });
    buttons.push(a);
    group.append(a);
  }
}
filter.oninput=filterStudies;
filter.onkeydown=e=>{
  if(e.key==='Enter'&&matches.length){e.preventDefault();choose(studies[matches[0]][0],true)}
  if(e.key==='ArrowDown'&&matches.length){e.preventDefault();buttons[matches[0]].focus()}
};
node('clear').onclick=()=>{filter.value='';filterStudies();filter.focus()};
browse.onclick=()=>toggleChooser(browse.getAttribute('aria-expanded')!=='true');
compact.addEventListener('change',()=>{toggleChooser(false);focusCurrent()});
node('next').onclick=()=>step(1);
node('back').onclick=()=>step(-1);
toggleChooser(false);
filterStudies();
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
window.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(!node('chooser').hidden && filter.value) {
    e.preventDefault();
    node('clear').click();
  } else if(compact.matches && !node('chooser').hidden) {
    toggleChooser(false);
    browse.focus();
  } else pause();
});
window.addEventListener('hashchange',openStudy);
window.addEventListener('pagehide',pause);
openStudy();
