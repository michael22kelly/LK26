const $ = selector => document.querySelector(selector);
const page = $('#page'), dialog = $('#chapters');
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const pad = n => String(n).padStart(2,'0');
const pages = [];
const camera = typeof waterfront==='undefined' ? null : waterfront;
function add(id, r, type, title, body, chapter=false) {
  pages.push({id, r, type, title, body, chapter});
}

const star = '<span class="star" aria-hidden="true"></span>';
const play = '<svg class="play" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1L15 8L3 15Z"/></svg>';
function note(x) {
  return x.note ? esc(x.note).split(/\n{2,}/).map(t=>'<p>'+t+'</p>').join('') : '<aside>Writing needed · '+esc(x.prompt)+'</aside>';
}

function media(x, duration='') {
  const video = x.kind==='video';
  if (!x.src) return '<figure><small>'+(video?'Video':'Photo')+' needed</small>'+esc(x.slot)+'</figure>';
  const attrs = ' data-slot="'+esc(x.slot)+'" src="'+esc(x.src)+'"';
  const caption = x.caption ? '<p>'+esc(x.caption)+'</p>' : '';
  if (!video) return '<img'+attrs+' alt="'+esc(x.alt||x.slot)+'">'+caption;
  const track = x.captions ? '<track kind="captions" srclang="en" src="'+esc(x.captions)+'">' : '';
  const button = duration ? '<button class="watch" aria-label="Play '+esc(x.slot)+'"><span>'+play+duration+'</span></button>' : '';
  return '<div class="player"><video'+attrs+' controls playsinline preload="'+(duration?'none':'metadata')+'" poster="'+esc(x.poster||'')+'" aria-label="'+esc(x.slot)+'">'+track+'</video>'+button+'</div>'+caption;
}

function resultTable(headers, rows) {
  return '<table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+
    '</tr></thead><tbody>'+rows.map(([name,...values])=>'<tr><th scope="row">'+esc(name)+'</th>'+
      values.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
}
function splitPage(r) {
  return '<div class="results"><div class="split-title"><small>'+esc(r.name)+'</small><h2>Official splits</h2><div class="bib">Bib '+r.bib+' &nbsp; / &nbsp; '+r.division+'</div></div>'+
    resultTable(['Leg','Time','Average'],r.splits)+
    '<details><summary>Rank by leg</summary>'+resultTable(['Leg',r.division,'Women','Overall'],r.ranks)+'</details></div>';
}

// Small engraved vignettes echo the two chapter landscapes.
function stamp(r) {
  return '<span class="stamp '+r.id+'" aria-hidden="true"><i></i></span>';
}
const mark = r => r.id==='jersey' ? 'Jersey City' : 'Michigan';
const when = r => esc(r.date)+', 2026';
const result = r => esc(r.official||r.time);
const source = r => esc(r.official?'Official finish':r.source);
const dateline = r => '<small>'+esc(r.name)+'</small>';

add('cover',null,'front','Cover',
  '<div class="cover"><small>Jersey City'+star+'Michigan</small><h1>Lindsay</h1><div class="year">2026</div></div>',true);
for (const [index,r] of races.entries()) {
  const title = r.id==='jersey' ? 'Jersey City<br>Marathon' : 'IRONMAN 70.3<br>Michigan';
  add(r.id,r,'opener',r.name,
    '<small>Chapter '+pad(index+1)+star+when(r)+'</small><h2>'+title+'</h2>',true);
  for (const [i,j] of r.journey.entries()) {
    add(r.id+'-'+(i+1),r,'story',j.title,
      '<div class="pair"><div class="photo">'+media(j)+'</div><div class="copy">'+dateline(r)+'<h2>'+esc(j.title)+'</h2>'+note(j)+'</div></div>');
  }
  add(r.id+'-finish',r,'finish','Finish',
    stamp(r)+dateline(r)+'<h2 class="time">'+result(r)+'</h2><small class="ruled">'+source(r)+'</small>');
  if (r.splits) add(r.id+'-splits',r,'splits','Official splits',splitPage(r));
  add(r.id+'-flyover',r,'film','Course flyover',
    '<div class="film-title"><small>'+when(r)+'</small><h2>'+title+'</h2></div>'+media(r.flyover,r.flyover.duration),true);
  if (showRaceReflections) add(r.id+'-reflection',r,'reflection','Reflection',dateline(r)+'<h2>Reflection</h2>'+note(r.reflection));
}
add('year',null,'recap','The year in review',
  '<small class="ruled">2026</small><h2>Two firsts.<br>Two incredible finishes.</h2><div class="duo">'+races.map(r=>
    '<article class="'+r.id+'">'+stamp(r)+'<div><small>'+esc(r.name)+'</small><h3>'+result(r)+'</h3><small>'+source(r)+'</small></div></article>'
  ).join('')+'</div>',true);
add('together',null,'after','After the finish',
  '<h2>After the finish</h2><div class="prints">'+postRace.map((x,i)=>
    '<div class="print '+races[i].id+'"><div class="photo">'+media(x)+'</div><small>'+esc(x.title)+star+esc(races[i].date)+'</small></div>'
  ).join('')+'</div>',true);
add('letter',null,'letter','Closing letter',
  '<div class="paper"><h2>For Lindsay</h2>'+note(letter)+'</div>',true);

page.addEventListener('error',event=>{
  const el=event.target;
  if (!el.matches('img,video')) return;
  const box=document.createElement('figure');
  box.textContent=el.dataset.slot+' · Unable to load '+el.getAttribute('src');
  (el.closest('.player')||el).replaceWith(box);
},true);

function prepareFilm() {
  const video=page.querySelector('video'), watch=page.querySelector('.watch');
  if (!video || !watch) return;
  video.controls=false;
  const reveal=()=>{
    watch.hidden=true;
    video.controls=true;
  };
  watch.onclick=()=>{
    reveal();
    video.focus({preventScroll:true});
    video.play().catch(()=>{video.controls=true;});
  };
  video.addEventListener('play',reveal,{once:true});
}

let n=0;
// Keep the closing page readable at any text size, even as the letter grows.
function moreLetter() {
  return pages[n].type==='letter' && page.scrollHeight-page.clientHeight-page.scrollTop>2;
}
function updateNext() {
  const more=moreLetter(), next=$('#next');
  next.classList.toggle('read-on',more);
  const label=more?'Read on':n===0?'Begin':n===pages.length-1?'Cover':'Next';
  if (next.firstElementChild.textContent!==label) next.firstElementChild.textContent=label;
}
const letterSize=new ResizeObserver(updateNext);
page.addEventListener('scroll',()=>{if (pages[n].type==='letter') updateNext()},{passive:true});
function show(i) {
  if (i<0 || i>=pages.length) return;
  page.querySelector('video')?.pause();
  letterSize.disconnect();
  const trip=camera?.begin(page,pages[n],pages[i]);
  n=i;
  const {id,r,type,title,body}=pages[i];
  const scenic=type==='front'||type==='opener';
  document.body.className=[r?.id,scenic?'scenic':'',type==='front'?'start':''].filter(Boolean).join(' ');
  page.className=type;
  $('#masthead').textContent=type==='film'?'Course flyover':type==='story'?'Chapter '+pad(races.indexOf(r)+1):type==='finish'?when(r):'Race journal';
  page.innerHTML='<section class="sheet">'+body+'</section>';
  page.setAttribute('aria-label',[r?.name!==title?r?.name:null,title].filter(Boolean).join(' — '));
  page.scrollTo({top:0,behavior:'instant'});
  $('#count').innerHTML=pad(i+1)+'<span>/</span>'+pad(pages.length);
  $('#prev').disabled=!i;
  if (type==='letter') {
    letterSize.observe(page);
    letterSize.observe(page.querySelector('.paper'));
  }
  updateNext();
  $('header').style.setProperty('--progress',100*i/(pages.length-1)+'%');
  let chapter=i;
  while (chapter>0 && !pages[chapter].chapter) chapter--;
  for (const b of document.querySelectorAll('nav button')) {
    if (Number(b.dataset.index)===chapter) b.setAttribute('aria-current','location');
    else b.removeAttribute('aria-current');
  }
  prepareFilm();
  camera?.finish(page,pages[i],trip);
  const heading=page.querySelector('h1,h2');
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
  // Replace the current fragment so a refresh returns to this page without filling history.
  if (location.protocol!=='file:') history.replaceState(null,'',i?'#'+id:location.pathname+location.search);
}

$('#home').onclick=()=>show(0);
$('#prev').onclick=()=>show(n-1);
$('#next').onclick=()=>{
  if (moreLetter()) page.scrollBy({top:Math.max(1,page.clientHeight-48)});
  else show((n+1)%pages.length);
};
$('#menu').onclick=()=>{
  page.querySelector('video')?.pause();
  dialog.showModal();
  dialog.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{
  if(e.target!==dialog) return;
  const box=dialog.getBoundingClientRect();
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) dialog.close();
};
for(const [i,{title,type,r,chapter}] of pages.entries()){
  if(!chapter)continue;
  const b=document.createElement('button');
  b.dataset.index=i;
  b.innerHTML='<span class="index">'+pad(i+1)+'</span>'+esc(title);
  if(type==='film'){
    b.className='film-link';
    b.innerHTML='<span class="index">'+pad(i+1)+'</span>'+play+mark(r)+' flyover';
    b.setAttribute('aria-label',r.name+' course flyover');
  }
  b.onclick=()=>{dialog.close();show(i)};
  $('nav').append(b);
}
document.addEventListener('keydown',e=>{
  if(dialog.open||e.target.closest('video,details')||e.altKey||e.metaKey)return;
  if(e.key==='ArrowRight')show(n+1);
  if(e.key==='ArrowLeft')show(n-1);
});
let start, swipeTime=-Infinity;
page.onclick=e=>{
  if(e.target.closest('button,video,a,details')||window.getSelection().toString()||performance.now()-swipeTime<450)return;
  if(page.scrollTop+page.clientHeight>=page.scrollHeight-2)show(n+1);
};
page.ontouchcancel=()=>{start=null};
page.ontouchstart=e=>{start=e.target.closest('video,details,button:not(.watch)')||e.touches.length!==1?null:e.touches[0]};
page.ontouchend=e=>{
  if(!start)return;
  const t=e.changedTouches[0],dx=t.clientX-start.clientX;
  if(Math.abs(dx)>10||Math.abs(t.clientY-start.clientY)>10)swipeTime=performance.now();
  if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(t.clientY-start.clientY))show(n-Math.sign(dx));
  start=null;
};
function openJournal(){
  show(Math.max(0,pages.findIndex(p=>location.hash==='#'+p.id)));
}
window.addEventListener('hashchange',openJournal);
openJournal();
