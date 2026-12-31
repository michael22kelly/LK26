// One horizon, seen from Jersey City (-1), the cover (0), and Michigan (+1).
const waterfront = (() => {
  const view = document.querySelector('#landscape');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const enabled = ctx && 'animate' in view && typeof shorelineDrawing === 'object';
  view.append(canvas);
  let sheets, resolution, position=0, build=0, resize;

  // Crop the transparent margins before caching the vector planes. Bounds are
  // fractions of the view. A little extra width lets the shore travel past its edges.
  const bounds = {
    clouds:[-.06,.2,1.06,.54],gulls:[.29,.22,.58,.38],hills:[-.03,.47,1.03,.57],
    mist:[0,.32,1,.54],bluffs:[.41,.34,1,.58],dunes:[-.19,.24,.58,.58],
    city:[-.06,.29,.37,.57],tower:[0,.22,.15,.57],brick:[0,.38,.23,.58],
    east:[.7,.26,1.16,.58],waves:[-.1,.55,1.1,1],glow:[.24,.55,.76,.93],
    island:[-.02,.23,.38,.77],jetty:[.75,.49,1.16,.65],ferry:[.4,.55,.85,.71],
    forest:[.69,.19,1.04,.63],pier:[.63,.26,1,.8],sailboat:[.54,.51,.71,.65],
    firs:[.85,.1,1.05,.71],left:[0,.53,.34,1],right:[.58,.54,1,1],bank:[0,.91,1,1],
    sky:[0,0,1,.57],sun:[.3,.38,.7,.62],sea:[0,.55,1,1]
  };

  async function renderPlane([name,[refs,drawing]],w,h) {
    const box=bounds[name] || bounds[name.split('-')[0]];
    const [x,y,right,bottom]=box.map((v,i)=>Math.round(v*(i%2?h:w)));
    const plate=document.createElement('canvas');
    // Keep the torch, lantern and cabin windows sharp at the closest zoom.
    const fine=['island','pier','ferry','sailboat'].includes(name)?1.55:1;
    const width=right-x, height=bottom-y;
    plate.width=Math.ceil(width*fine);
    plate.height=Math.ceil(height*fine);
    const defs=refs.map(id=>shorelineDrawing.symbols[id]).join('');
    const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '+
      'width="'+plate.width+'" height="'+plate.height+'" viewBox="0 0 '+width+' '+height+'"><defs>'+defs+'</defs>'+
      '<svg x="'+(-x)+'" y="'+(-y)+'" width="'+w+'" height="'+h+'" overflow="visible">'+drawing+'</svg></svg>';
    const img=new Image();
    const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));
    try {
      img.src=url;
      await img.decode();
      plate.getContext('2d').drawImage(img,0,0);
      return {name,plate,x,y,width,height};
    } finally { URL.revokeObjectURL(url); }
  }

  // A small paper texture avoids re-running an SVG noise filter every frame.
  function paper() {
    const tile=document.createElement('canvas');
    tile.width=tile.height=128;
    const brush=tile.getContext('2d'), pixels=brush.createImageData(128,128);
    let seed=26;
    for (let i=3;i<pixels.data.length;i+=4) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      pixels.data[i]=55+(seed>>>25);
    }
    brush.putImageData(pixels,0,0);
    document.body.style.setProperty('--paper-grain','url('+tile.toDataURL()+')');
  }

  function release(plates) {
    // Mobile Safari limits total canvas memory, especially on orientation changes.
    for (const {plate} of plates || []) plate.width=plate.height=0;
  }

  async function prepare() {
    if (!enabled || reduced.matches) return;
    const width=view.clientWidth, height=view.clientHeight;
    if (!width || !height) return;
    const scale=Math.min(Math.max(1,devicePixelRatio),2.5,2100/width,1150/height);
    const w=Math.round(width*scale), h=Math.round(height*scale);
    if (resolution===w+'x'+h) return;
    const version=++build;
    resolution=w+'x'+h;
    try {
      const layers=await Promise.all(Object.entries(shorelineDrawing.planes).map(p=>renderPlane(p,w,h)));
      if (version!==build) return release(layers);
      release(sheets);
      sheets=layers;
      canvas.width=w;
      canvas.height=h;
      paint(position);
      view.classList.add('illustrated');
    } catch(error) {
      // The ready-to-use still illustrations are also the no-motion fallback.
      if (version===build) {
        resolution=null;
        sheets=null;
        view.classList.remove('illustrated');
        console.warn('Using still waterfront art.',error);
      }
    }
  }

  function paint(t) {
    position=t;
    if (!sheets) return;
    const w=canvas.width, h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const frames=shot(t);
    for (const {name,plate,x,y,width,height} of sheets) {
      const [dx,dy,k,opacity,ox,oy]=frames[name];
      if (opacity<=0) continue;
      ctx.globalAlpha=opacity;
      const left=w*(dx+ox*(1-k))/100+x*k, top=h*(dy+oy*(1-k))/100+y*k;
      ctx.drawImage(plate,left,top,width*k,height*k);
    }
  }

  function shot(t) {
    // Tangents join at the middle of the pan, including the flock and sunset.
    const ramp=v=>v>0?v*v*(2-v):0;
    const east=ramp(-t), west=ramp(t);
    const x=-5.5*t-2.5*t*t;
    const frames={};
    function set(name,dx=0,dy=0,scale=1,opacity=1,ox=50,oy=56) {
      frames[name]=[dx,dy,scale,opacity,ox,oy];
    }
    // One disc and its reflection travel together. Only the inks change.
    for (const [tint,strength] of [['',1],['-jersey',east],['-michigan',west]]) {
      set('sky'+tint,0,0,1,strength);
      set('sea'+tint,0,0,1,strength);
      set('sun'+tint,x,-4.25*east,1-22/87*east,strength,50,49.75);
    }
    set('glow',x,0,1-.23*east+.08*west,1,50,56.25);
    set('clouds',-4*t);
    set('hills',-2*t);
    set('waves',-9*t);
    set('gulls',-15*t+7*t*t,4*east,1-.37*east-.08*west,1,42,31);
    set('mist',-10*(1-east),0,1,east);
    // As the camera turns, the near shore moves faster than the distant skyline.
    const left=-4*t-42*west*west, right=-4*t+42*east*east;
    const city=1-west**4, lake=1-east**4;
    set('city',-1-t-31*west*west,0,.71+.29*east,city,13,56);
    set('tower',-2*t-32*west*west,0,1,city);
    set('brick',-32*west*west,0,1,city*(1-east));
    set('brick-dawn',0,0,1,east);
    set('east',-9*(1-east),0,1,east**2);
    set('jetty',-15*(1-east),0,1,east);
    set('ferry',-14*(1-east),-3*(1-east),.66+.34*east,east**2,67,65);
    set('island',left,0,1+.25/.87*east,1,20,61.625);
    set('bluffs',10*east,0,1,lake);
    set('dunes',15*(1-west),0,1,west);
    set('forest',.7*right,0,1,lake);
    set('pier',right,0,1+.31/.92*west,1,79,62.625);
    set('sailboat',-7*t+32*east*east,3.75*west,1+.16/.42*west,lake,63,59);
    set('firs',.88*right,0,1,lake);
    set('left',-22*west,0,1+.22*east,1,1,86);
    set('right',22*east,0,1+.22*west,1,99,90.25);
    set('bank');
    return frames;
  }

  // The same shoreline stays on the page as the chapter turns. The closing
  // pages return to the two shores on the cover. A still page runs no clock.
  const shore=slide=>slide.r?.id==='jersey' ? -1 : slide.r?.id==='michigan' ? 1 : 0;
  const quiet=slide=>Number(slide.type!=='opener' && slide.type!=='front');
  let running=[], outgoing, repaint, wash=0, drop=0;

  function light(fade,lower) {
    wash=fade;
    drop=lower;
    view.style.setProperty('--wash',fade);
    view.style.setProperty('--lower',lower);
    document.body.classList.toggle('deep',fade<.46);
  }
  function clear() {
    cancelAnimationFrame(repaint);
    for (const item of running) {
      item.onfinish=null;
      item.cancel();
    }
    running=[];
    outgoing?.remove();
    outgoing=null;
    view.classList.remove('crossing');
  }
  function move(el, frames, duration, delay=0, easing='ease-in-out') {
    const effect=el.animate(frames,{duration,delay,easing,fill:'both'});
    running.push(effect);
    return effect;
  }

  function keepSheet(page,previous) {
    const sheet=page.firstElementChild;
    const rect=sheet.getBoundingClientRect();
    outgoing=document.createElement('div');
    outgoing.className=['outgoing',previous.type,previous.r?.id].filter(Boolean).join(' ');
    outgoing.inert=true;
    outgoing.setAttribute('aria-hidden','true');
    Object.assign(outgoing.style,{width:rect.width+'px',height:rect.height+'px',top:rect.top+'px',left:rect.left+'px'});
    const bounds=page.getBoundingClientRect();
    const above=Math.max(0,bounds.top-rect.top);
    const below=Math.max(0,rect.bottom-bounds.bottom);
    if (above || below) outgoing.style.clipPath='inset('+above+'px 0 '+below+'px)';
    outgoing.append(sheet);
    document.body.append(outgoing);
  }

  function begin(page,previous,next) {
    const opacity=page.firstElementChild ? Number(getComputedStyle(page.firstElementChild).opacity) : 0;
    clear();
    if (!sheets || reduced.matches || !page.firstElementChild || previous===next) return;
    const start=position, end=shore(next), dim=quiet(next);
    const pan=Math.abs(end-start)>.01;
    const lifting=dim===0 && wash>.01;
    const lowering=dim===1 && wash<.99;
    // Story pages share one still background. Only the paper content dissolves.
    const crossing=pan || lifting || lowering;
    if (opacity>.04) keepSheet(page,previous);
    return {start,end,dim,fromWash:wash,fromDrop:drop,opacity,pan,crossing,lifting,lowering,
      cover:previous.type==='front' || next.type==='front'};
  }

  const ease=t=>t<=0 ? 0 : t>=1 ? 1 : t*t*(3-2*t);
  const mix=(a,b,t)=>a+(b-a)*t;

  function settle(slide) {
    const end=shore(slide);
    if (position!==end) paint(end);
    light(quiet(slide),quiet(slide));
  }

  function finish(page,slide,trip) {
    if (!trip) { settle(slide); return; }
    const {start,end,dim,fromWash,fromDrop,opacity,pan,crossing,lifting,lowering,cover}=trip;
    light(fromWash,fromDrop);
    const distant=pan && Math.abs(end-start)>1.05;
    const full=pan && (lifting || lowering || !dim);
    const duration=full ? (distant?1850:1280) : pan?860:crossing?720:330;
    // Blend two photographs, but always release one caption before the next.
    const photoTurn=!crossing && slide.type==='story' && outgoing?.classList.contains('story');
    const fadeOut=crossing ? (lifting && pan?350:235) : (photoTurn?190:142);
    let reveal=fadeOut;
    if (lowering && pan) reveal=duration-435;
    else if (lifting && pan) reveal=duration*.31;
    else if (photoTurn) reveal=92;
    const fadeIn=Math.min(duration-reveal,full && !lowering?duration*.51:470);
    const clock=move(canvas,[{},{}],duration,0,'linear');
    if (crossing) view.classList.add('crossing');
    const ghost=outgoing;
    if (photoTurn) move(ghost.querySelector('.copy'),[{opacity:1},{opacity:0}],reveal);
    if (ghost) move(ghost,[{opacity},{opacity:0}],fadeOut).onfinish=()=>ghost.remove();
    move(page.firstElementChild,[{opacity:0},{opacity:1}],fadeIn,reveal,'ease-out');
    if (cover) {
      for (const button of document.querySelector('footer').children) move(button,[{opacity:0},{opacity:1}],355,90);
    }
    if (crossing) {
      // Reveal the coast only after the old words have lifted. Reversing a turn
      // starts at its current pose, including its height and ink density.
      const tick=()=>{
        const t=clock.effect.getComputedTiming().progress ?? 0;
        const ms=duration*t;
        if (pan) {
          const delay=lifting?130:0;
          const span=duration-delay-(lowering?150:0);
          paint(mix(start,end,ease((ms-delay)/span)));
        }
        if (lifting) light(mix(fromWash,0,ease((ms-80)/540)),mix(fromDrop,0,ease(ms/674)));
        else if (lowering) {
          const local=ms-(pan?duration-672:0);
          light(mix(fromWash,1,ease(local/413)),mix(fromDrop,1,ease(local/667)));
        }
        repaint=requestAnimationFrame(tick);
      };
      tick();
    }
    clock.onfinish=()=>{settle(slide);clear()};
  }

  function reset() {
    clear();
    build++;
    release(sheets);
    sheets=resolution=null;
    view.classList.remove('illustrated');
    settle(pages[n]);
    if (!reduced.matches) prepare();
  }
  if (enabled) {
    paper();
    prepare();
    reduced.addEventListener('change',reset);
    new ResizeObserver(()=>{
      clearTimeout(resize);
      resize=setTimeout(prepare,90);
    }).observe(view);
  }
  return {begin,finish};
})();
