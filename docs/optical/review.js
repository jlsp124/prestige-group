// A private, static viewer. The recordings, index and stills also work
// directly from disk. Only explicit links lead to another document.
const byId = id=>document.getElementById(id);
const {catalog,media,actions}=reviewData;
const preview='http://127.0.0.1:4321';
const film=byId('film');
const chapters=byId('chapters');
const transcript=Array.from(byId('transcript').querySelectorAll('li'));
const relatedStudy=byId('chapter-study');
const studyLink=i=>transcript[i].querySelector('a');
const desktopLinks=transcript.map((_,i)=>studyLink(i).getAttribute('href'));
const picker=byId('pick');
const options=byId('options');
const sheet=byId('sheet');
const pad=n=>String(n).padStart(2,'0');
const time=ms=>Math.floor(ms/60000)+':'+pad(Math.floor(ms/1000)%60);
const create=(tag,label)=>Object.assign(document.createElement(tag),{textContent:label});
const placeImage=(tag,url,alt)=>{
  byId(tag).src=url;
  byId(tag).alt=alt;
};
let device,active=-1,selected=0,pair=0,group='All';
const entries=()=>media[device].chapters;
const where=()=>{
  const ms=film.currentTime*1000;
  return Math.max(0,entries().findLastIndex(ch=>ch.ms<=ms));
};
const highlight=(i,auto=true)=>{
  if(i===active)return;
  active=i;
  chapters.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const el=chapters.children[i]?.firstChild;
  if(!el)return;
  el.setAttribute('aria-current','step');
  relatedStudy.href=studyLink(i).href;
  relatedStudy.setAttribute('aria-label','Related motion study for '+entries()[i].what+' (new tab)');
  if(!auto||chapters.matches(':hover,:focus-within'))return;
  const offset=el.getBoundingClientRect().top-chapters.getBoundingClientRect().top;
  if(offset<0||offset+el.offsetHeight>=chapters.clientHeight)
    chapters.scrollTop+=offset-chapters.clientHeight*.33;
};
function jump(i) {
  if(!entries()[i])return;
  // Seeking to zero when the film is already there discards its first ready frame.
  const position=entries()[i].ms*.001;
  if (film.currentTime!==position) film.currentTime=position;
  highlight(i,false);
  film.play().catch(()=>{});
  const box=film.getBoundingClientRect();
  if(box.top<0||box.bottom>innerHeight)byId('film').scrollIntoView({block:'center'});
}
function filmView(index=0,fraction=0,playing=false) {
  const record=media[device];
  const otherEnd=record.chapters[index+1]?.ms??record.milliseconds;
  const position=record.chapters[index].ms;
  const offset=(position+fraction*(otherEnd-position))*.001;
  const url='films/'+device+'.mp4';
  film.pause();
  film.poster='openings/'+device+'/home.webp';
  film.src=url;
  byId('movie').href=url;
  byId('length').textContent=time(record.milliseconds);
  const buttons=record.chapters.map(({ms,what},i)=>{
    const alternative=transcript[i].dataset.phone;
    studyLink(i).href=device==='phone'&&alternative?'motion.html#'+alternative:desktopLinks[i];
    transcript[i].querySelector('.moment').textContent=time(ms);
    const li=document.createElement('li');
    const button=document.createElement('button');
    button.append(create('span',time(ms)),create('span',what));
    button.onclick=()=>jump(i);
    li.append(button);
    return li;
  });
  chapters.replaceChildren(...buttons);
  active=-1;
  film.onloadedmetadata=()=>{
    if(offset>0) film.currentTime=offset;
    highlight(index);
    if(playing)film.play().catch(()=>{});
  };
  film.load();
  highlight(index);
}
film.ontimeupdate=()=>{if(device&&film.readyState>0)highlight(where())};
window.addEventListener('pagehide',()=>film.pause());
for (const node of [relatedStudy,...transcript.map((_,i)=>studyLink(i))]){
  node.addEventListener('click',()=>film.pause());
}
byId('transcript').addEventListener('toggle',e=>{if(e.target.open)film.pause()});

const pairs=actions.map(([id,title,url,study])=>({id,title,url,study,kind:'Controls'}))
  .concat(catalog.filter(page=>page.before).map(p=>({...p,kind:'Pages'})));
const descriptions={
  menu:'The same header carries into the open menu. Each photo and service name share one link.',
  phones:'Compare service names before choosing a number. Opening Call never places a call.',
  'provider-result':'Replay brings up the previous name and a link to Prince George.',
  'quote-errors':'The service options remain visible. Written messages identify missing fields.',
  urgent:'Switching to urgent connects a caller, the operator and the on-call technician.',
  missed:'The clock and the second branch show what happens after a missed check-in.',
  'station-alert':'The example begins with a shop door opening after closing time.',
  'station-review':'The next step connects the camera view with what the operator checks.',
  'station-plan':'The last step follows the contact instructions for this example property.',
};
for(const section of ['Controls','Pages']){
  const group=document.createElement('div');
  group.append(create('p',section));
  pairs.forEach((row,i)=>{
    if(row.kind!==section)return;
    const b=create('button',row.title);
    b.dataset.pair=i;
    b.onclick=()=>{showOptions(false,true);selectPair(i)};
    group.append(b);
  });
  options.append(group);
}
const positions=[...options.querySelectorAll('button')];
function selectPair(i){
  pair=(i+pairs.length)%pairs.length;
  const {id,title,kind,url,study}=pairs[pair];
  const previous='before/'+device+'/'+id+'.jpg';
  const current=(kind==='Controls'?'actions/':'openings/')+device+'/'+id+(kind==='Controls'?'.jpg':'.webp');
  byId('serial').textContent=pad(pair+1)+' / '+pairs.length;
  byId('picked').textContent=title;
  positions.forEach((b,index)=>b.setAttribute('aria-pressed',String(pair===index)));
  placeImage('old',previous,title+' in the previous build. Open at full size.');
  placeImage('after',current,title+' in the current build. Open at full size.');
  byId('old-image').href=previous;
  byId('new-image').href=current;
  byId('try').href=preview+url;
  byId('related').hidden=!study;
  if(study)byId('related').href='motion.html#'+study;
  const mobileMenu=device==='phone'&&id==='menu'?'The header stays in place. The menu lines turn into a cross and the four service names roll in.':'';
  byId('context').textContent=mobileMenu||descriptions[id]||title+' at '+(device==='desktop'?'1440 × 900':'390 × 844')+'. Open either image at full size.';
}
function showOptions(open,returnFocus=false) {
  picker.setAttribute('aria-expanded',String(open));
  options.hidden=!open;
  if(open) {
    const selected=positions[pair];
    selected.focus({preventScroll:true});
    options.scrollTop=selected.offsetTop-options.clientHeight*.4;
  } else if(returnFocus) picker.focus({preventScroll:true});
}
picker.onclick=()=>showOptions(options.hidden);
byId('next').onclick=()=>selectPair(pair+1);
byId('previous').onclick=()=>selectPair(pair-1);
document.addEventListener('pointerdown',e=>{
  if(!options.hidden&&!e.target.closest('.chooser')) showOptions(false);
});
document.addEventListener('focusin',e=>{
  if(!options.hidden&&!e.target.closest('.chooser'))showOptions(false);
});
const grid=byId('catalog');
const filters=['All',...new Set(catalog.map(item=>item.group))];
function included(item){return group==='All'||item.group===group}
function filterBy(name) {
  group=name;
  for(const b of byId('filters').children) b.setAttribute('aria-pressed',String(group===b.dataset.category));
  for (const [i,page] of catalog.entries()) grid.children[i].hidden=!included(page);
}
for(const category of filters) {
  const b=create('button',category);
  b.dataset.category=category;
  b.onclick=()=>filterBy(category);
  byId('filters').append(b);
}
const pictures=catalog.map((page,i)=>{
  const li=document.createElement('li');
  const b=document.createElement('button');
  const img=new Image();
  img.alt='';
  img.loading='lazy';
  img.decoding='async';
  const span=document.createElement('span');
  span.append(create('small',pad(i+1)),document.createTextNode(page.title));
  b.append(img,span);
  b.onclick=()=>{
    film.pause();
    selectPage(i);
    sheet.showModal();
  };
  li.append(b);
  grid.append(li);
  return img;
});
function selectPage(i) {
  selected=i;
  const item=catalog[selected];
  const w=device==='desktop'?1440:390;
  const path='screens/'+device+'/'+item.id+'.webp';
  byId('selected-page').textContent=item.title;
  byId('page-url').href=preview+item.url;
  byId('full-image').href=path;
  byId('dimensions').textContent=w+' × '+item[device];
  byId('full').width=w;
  byId('full').height=item[device];
  placeImage('full',path,item.title+' from header to footer');
  byId('inspection').scrollTop=0;
  const single=catalog.filter(included).length===1;
  byId('prev-page').hidden=byId('next-page').hidden=single;
}
function movePage(dir) {
  let i=selected;
  do { i=(i+catalog.length+dir)%catalog.length; } while(!included(catalog[i]));
  selectPage(i);
}
byId('close').onclick=()=>sheet.close();
byId('prev-page').onclick=()=>movePage(-1);
byId('next-page').onclick=()=>movePage(1);
sheet.onclick=e=>{if(e.target===sheet)sheet.close()};
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  if(sheet.open && (e.key==='ArrowRight'||e.key==='ArrowLeft')) {
    e.preventDefault();
    movePage(e.key==='ArrowLeft'?-1:1);
  } else if(!options.hidden){
    if(e.key==='Escape'){e.preventDefault();showOptions(false,true)}
    else if(e.key==='ArrowDown'||e.key==='ArrowUp') {
      e.preventDefault();
      const i=positions.indexOf(document.activeElement);
      positions[(i+(e.key==='ArrowDown'?1:-1)+positions.length)%positions.length].focus();
    }
  }
});
function posters() {
  const sheets=[
    ['openings','All 31 openings'],['screens','Five principal pages'],
    ['compare','13 page comparisons'],['actions','9 control comparisons']
  ];
  byId('posters').replaceChildren(...sheets.map(([id,title])=>{
    const a=create('a',title);
    a.append(create('span','↗'));
    a.href='sheets/'+id+'-'+device+'.jpg';
    a.target='_blank';
    a.rel='noreferrer';
    return a;
  }));
}
for(const group of document.querySelectorAll('.device')) {
  for (const kind of ['desktop','phone']) {
    const b=create('button',kind==='desktop'?'Desktop':'Phone');
    b.dataset.kind=kind;
    b.onclick=()=>{
      if (kind===device)return;
      const offset=b.getBoundingClientRect().top;
      useDevice(kind);
      // Preserve the control under the pointer even when the film or grid
      // above it changes size. Modal controls are fixed to the viewport.
      if (!sheet.open) scrollBy({top:b.getBoundingClientRect().top-offset,behavior:'instant'});
    };
    group.append(b);
  }
}
function useDevice(next) {
  if(device===next)return;
  const playing=device&&!film.paused;
  const index=device?where():0;
  const pos=device?entries()[index].ms:0;
  const end=device?(entries()[index+1]?.ms??media[device].milliseconds):1;
  const fraction=Math.max(0,Math.min(1,(film.currentTime*1000-pos)/Math.max(end-pos,1)));
  document.body.dataset.device=device=next;
  for(const el of document.querySelectorAll('.device button')) el.setAttribute('aria-pressed',String(el.dataset.kind===device));
  pictures.forEach((img,i)=>{img.src='openings/'+device+'/'+catalog[i].id+'.webp'});
  selectPair(pair);
  if(sheet.open)selectPage(selected);
  posters();
  filmView(index,fraction,playing);
}
function openLink(){
  const hash=location.hash.substring(1);
  if(['desktop','phone'].includes(hash)) {
    useDevice(hash);
    if(scrollY>innerHeight)byId('walkthrough').scrollIntoView();
  }
  if(hash.startsWith('compare-')) {
    const row=pairs.findIndex(p=>p.id===hash.slice(8));
    if(row!==-1){selectPair(row);byId('compare').scrollIntoView()}
  }
}
filterBy('All');
useDevice(location.hash==='#phone'||(location.hash!=='#desktop' && matchMedia('(max-width:40rem)').matches)?'phone':'desktop');
window.addEventListener('hashchange',openLink);
openLink();
