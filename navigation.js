(() => {
  const nav = document.querySelector("header nav");
  const links = [...nav.querySelectorAll("a")];
  const active = () => nav.querySelector('[aria-current="page"]');
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = matchMedia("(hover: hover) and (pointer: fine)");
  const pill = document.createElement("i");
  pill.className = "fluid";
  pill.ariaHidden = "true";
  nav.append(pill);

  let target = active(), boxes, height, frame, last;
  const state = {x:0, width:0, vx:0, vw:0, flow:0, vf:0};

  function measure() {
    const origin = nav.getBoundingClientRect().left;
    const pad = parseFloat(getComputedStyle(pill).paddingLeft);
    height = pill.getBoundingClientRect().height;
    boxes = links.map(link => {
      const r = link.getBoundingClientRect();
      return {left:r.left-origin, x:r.left-origin+r.width/2, width:r.width+2*pad};
    });
  }

  // Draw from tail to nose in local coordinates. The neck lags behind the leading lobe.
  function contour(w, h, flow) {
    const r = h/2, f = Math.min(1,Math.abs(flow));
    const tail = r*(1-.19*f), nose = w-r*(1+.09*f);
    const waist = tail+(nose-tail)*(.5-.16*f);
    const pinch = r*f*.31, rear = r-tail;
    const x = value => flow < 0 ? w-value : value;
    const side = (sign) => {
      const y = depth => r+sign*(r-depth);
      return [
        [0, r], [0, y(rear+.45*tail)], [tail*.42,y(rear)], [tail,y(rear)],
        [tail+(waist-tail)*.48,y(rear)], [waist-(waist-tail)*.3,y(pinch)], [waist,y(pinch)],
        [waist+(nose-waist)*.36,y(pinch)], [nose-(nose-waist)*.51,y(0)], [nose,y(0)],
        [nose+(w-nose)*.56,y(0)], [w,y(.45*r)], [w,r]
      ].map(([px,py])=>x(px).toFixed(2)+" "+py.toFixed(2));
    };
    const top=side(-1), bottom=side(1).reverse();
    return 'path("M '+top[0]+' C '+top.slice(1).join(" ")+' '+bottom.slice(1).join(" ")+' Z")';
  }

  function paint() {
    const {x,width,flow} = state;
    const left = x-width/2;
    pill.style.width = width+"px";
    pill.style.transform = "translate3d("+left+"px,0,0)";
    pill.style.clipPath = contour(width,height,flow);
    links.forEach((link,i)=>{
      const start = left-boxes[i].left;
      link.style.setProperty("--start",start+"px");
      link.style.setProperty("--end",start+width+"px");
    });
  }

  function settle() {
    cancelAnimationFrame(frame);
    frame = 0;
    const {x,width} = boxes[links.indexOf(target)];
    Object.assign(state,{x,width,vx:0,vw:0,flow:0,vf:0});
    paint();
  }

  function tick(now) {
    const dt = Math.min(.05,Math.max(0,(now-last)/1000));
    last = now;
    const goal = boxes[links.indexOf(target)];
    const s = state;
    for(let remaining=dt; remaining>0; remaining-=.005) {
      const step = Math.min(.005,remaining);
      const dx = goal.x-s.x;
      const rate = 25-Math.min(7,Math.abs(dx)/42);
      s.vx += (rate*rate*dx-1.8*rate*s.vx)*step;
      s.x += s.vx*step;
      // Signed velocity bends the silhouette. A separate damped response lets it
      // relax after the center stops, including when the user reverses mid-flight.
      const bias = Math.tanh(s.vx/(height*21));
      s.vf += (1156*(bias-s.flow)-48*s.vf)*step;
      s.flow += s.vf*step;
      const elongation = height*(.86*Math.abs(bias)+.46*Math.abs(s.flow));
      s.vw += (900*(goal.width+elongation-s.width)-46*s.vw)*step;
      s.width = Math.max(height,s.width+s.vw*step);
    }
    if(Math.abs(s.x-goal.x)+Math.abs(s.width-goal.width)<.1 &&
       Math.abs(s.vx)+Math.abs(s.vw)<3 && Math.abs(s.flow)<.01) return settle();
    paint();
    frame = requestAnimationFrame(tick);
  }

  function move(link) {
    target = link;
    if (reduced.matches) return settle();
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  for(const link of links) {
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

  measure();
  settle();
  nav.classList.add("ready");
  nav.addEventListener("navtarget", event=>move(event.detail));
  const resize = new ResizeObserver(()=>{
    measure();
    if (!frame) settle();
  });
  resize.observe(nav);
  links.forEach(link=>resize.observe(link));
  reduced.addEventListener("change",settle);

  // Native navigation fallback for local files and cross-document history.
  const key = "flex.nav.liquid";
  window.addEventListener("pagehide",()=>{
    cancelAnimationFrame(frame);
    frame = 0;
    try {
      sessionStorage.setItem(key,JSON.stringify({
        time:Date.now(),from:active().href,size:nav.offsetWidth,state
      }));
    } catch {}
  });
  function resume(restored) {
    let saved;
    try {
      saved = JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
    } catch {}
    measure();
    target = active();
    if (!saved || saved.from===target.href || Date.now()-saved.time>8000 ||
        Math.abs(saved.size-nav.offsetWidth)>2 ||
        (!restored && performance.getEntriesByType("navigation")[0]?.type==="reload")) return settle();
    Object.assign(state,saved.state);
    paint();
    move(target);
  }
  resume(false);
  window.addEventListener("pageshow",e=>{if(e.persisted)resume(true)});
})();
