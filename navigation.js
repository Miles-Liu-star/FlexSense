(() => {
  const nav = document.querySelector("header nav");
  const links = [...nav.querySelectorAll("a")];
  const current = nav.querySelector('a[aria-current="page"]');
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  const pill = document.createElement("i");
  pill.className = "fluid";
  pill.ariaHidden = "true";
  const key = "flex.nav.motion";
  let boxes, destination, nextURL, frame, last;
  let center = 0, width = 0, speed = 0, stretch = 0;

  function measure() {
    const origin = nav.getBoundingClientRect().left;
    const pad = parseFloat(getComputedStyle(pill).paddingLeft);
    boxes = links.map(link => {
      const r = link.getBoundingClientRect();
      return {left:r.left-origin, center:r.left-origin+r.width/2, width:r.width+2*pad};
    });
  }

  function paint() {
    const left = center-width/2;
    pill.style.width = width+"px";
    pill.style.transform = "translate3d("+left+"px,0,0)";
    // Clip the contrasting ink to the moving highlight, even over intermediate links.
    links.forEach((link,i)=>{
      const start = left-boxes[i].left;
      link.style.setProperty("--start",start+"px");
      link.style.setProperty("--end",start+width+"px");
    });
  }

  function settle() {
    cancelAnimationFrame(frame);
    frame = 0;
    speed = stretch = 0;
    center = destination.center;
    width = destination.width;
    paint();
  }

  function tick(now) {
    const duration = Math.min(.04,Math.max(0,(now-last)/1000));
    last = now;
    // Small integration steps keep the damping consistent on slow frames.
    for(let remaining=duration; remaining>0; remaining-=.006) {
      const dt = Math.min(.006,remaining);
      const distance = destination.center-center;
      const frequency = 26-Math.min(6,Math.abs(distance)/60);
      speed += (frequency*frequency*distance-1.78*frequency*speed)*dt;
      center += speed*dt;
      const extra = Math.min(32,Math.abs(speed)*.017);
      stretch += (625*(destination.width+extra-width)-43*stretch)*dt;
      width += stretch*dt;
    }
    if(Math.abs(center-destination.center)+Math.abs(width-destination.width)<.12 &&
       Math.abs(speed)+Math.abs(stretch)<3) return settle();
    paint();
    frame = requestAnimationFrame(tick);
  }

  function move(link,animate) {
    destination = boxes[links.indexOf(link)];
    if (!animate || reduced.matches) return settle();
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function connect(restored) {
    let state;
    try {
      state = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
    } catch { /* Storage may be unavailable in private browsing. */ }
    nextURL = null;
    if (!current) return;
    measure();
    const type = performance.getEntriesByType("navigation")[0]?.type;
    const historyMove = restored || type==="back_forward";
    const recent = state && Date.now()-state.time<8000;
    const resume = recent && (historyMove || (type==="navigate" && state.to===current.href))
      && state.url!==current.href && state.lang===document.documentElement.lang
      && Math.abs(state.size-nav.offsetWidth)<2;
    if (resume) {
      center=state.center;
      width=state.width;
      speed=state.speed;
      stretch=state.stretch;
      paint();
    }
    move(current,resume);
    nav.classList.add("ready");
  }

  for(const link of [...links,document.querySelector("header .contact")]) {
    link.addEventListener("pointermove",event=>{
      if (event.pointerType!=="mouse" || !mouse.matches || reduced.matches) return;
      const r=link.getBoundingClientRect();
      link.style.setProperty("--mx",((event.clientX-r.left)/r.width-.5)*6+"px");
      link.style.setProperty("--my",((event.clientY-r.top)/r.height-.5)*5+"px");
    });
    link.addEventListener("pointerleave",()=>{
      link.style.removeProperty("--mx");
      link.style.removeProperty("--my");
    });
  }

  if(current) {
    nav.append(pill);
    nav.addEventListener("click",event=>{
      const link=event.target.closest("a");
      if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
          event.shiftKey || event.altKey) return;
      nextURL=link.href;
      move(link,true);
    });
    // Carry the rendered shape through normal multi-page navigation, without delaying links.
    window.addEventListener("pagehide",()=>{
      cancelAnimationFrame(frame);
      frame=0;
      try {
        sessionStorage.setItem(key,JSON.stringify({
          time:Date.now(),url:current.href,to:nextURL,lang:document.documentElement.lang,
          size:nav.offsetWidth,center,width,speed,stretch
        }));
      } catch { /* The next page can always use its own current link. */ }
    });
    const refresh=()=>{
      measure();
      move(current,false);
    };
    let initialized=false;
    const resize = new ResizeObserver(()=>{
      if (initialized) refresh();
      initialized=true;
    });
    resize.observe(nav);
    links.forEach(link=>resize.observe(link));
    window.addEventListener("resize",refresh);
    reduced.addEventListener("change",refresh);
    new MutationObserver(refresh).observe(nav,{childList:true,subtree:true});
  }
  connect(false);
  window.addEventListener("pageshow",event=>{if(event.persisted)connect(true)});
})();
