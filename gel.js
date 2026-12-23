function initGel(){
  const scene = document.querySelector(".gel-scene");
  const canvas = scene.querySelector("#gel");
  const ctx = canvas.getContext("2d");
  const silk = [...scene.querySelectorAll(".silk:not(.upper) path")];
  const upper = [...scene.querySelectorAll(".silk.upper path")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const light = navigator.hardwareConcurrency <= 4;
  let frame = 0, last = 0, lastScroll = scrollY, offset = scrollY;
  let wave = 0, impulse = 0, checkOverlap = true;
  let pointer = null, hover = false, x = 0;
  let width, height, thickness, nodes, dirty = true;
  const photo = new Image();
  const limit = (v, min, max) => Math.min(max, Math.max(min, v));
  function wake() {
    if (!frame && !document.hidden && !scene.parentElement.hidden) frame = requestAnimationFrame(update);
  }

  function layout() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    // Former projected face plus rim: 269 of 400 units. Keep 1/3.5 of it.
    thickness = height - 10 - limit(document.documentElement.clientHeight*.04,28,46);
    const ratio = Math.min(devicePixelRatio,light?1.25:2);
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    const steps = Math.ceil(width/(light?7:4));
    nodes = Array.from({length:steps+1},(_,i)=>{
      const t=i/steps;
      const bend=Math.min(5,thickness*.12)*(Math.sin(7*t+.35)+.3*Math.sin(12*t-1));
      return {u:t*width,bend,depth:0,speed:0};
    });
    dirty = checkOverlap = true;
    wake();
  }

  function deform(dt) {
    if (!dirty) return false;
    const radius = limit(width*.086,48,104);
    const pressure = pointer!==null ? .31 : hover ? -.055 : 0;
    const force = pressure*thickness*(motion.matches ? .3 : 1);
    let moving = false;
    const top = new Path2D(), contact = new Path2D();
    for (const n of nodes) {
      const q=(n.u-x)/radius;
      const target=force*Math.exp(-q*q)*(1-.32*q*q);
      const spring=pointer!==null?225:72;
      n.speed+=((target-n.depth)*spring-n.speed*(pointer!==null?26:15))*dt;
      n.depth+=n.speed*dt;
      if(motion.matches || (Math.abs(target-n.depth)<.012 && Math.abs(n.speed)<.09)){
        n.depth=target;
        n.speed=0;
      }else moving=true;
      const low=10+thickness+n.bend+n.depth*.32;
      const high=10+n.bend*.84+n.depth;
      contact.lineTo(n.u,low);
      top.lineTo(n.u,high);
    }

    // The same contact path clips both fills, including under pressure.
    const below=new Path2D(contact);
    below.lineTo(width,height);below.lineTo(0,height);below.closePath();
    const layer=new Path2D(top);
    layer.lineTo(width,height);layer.lineTo(0,height);layer.closePath();
    layer.addPath(below);
    ctx.clearRect(0,0,width,height);
    const skinTone=ctx.createLinearGradient(0,10+thickness-6,0,height);
    skinTone.addColorStop(0,"rgba(230,177,150,.38)");
    skinTone.addColorStop(1,"rgba(255,219,197,.09)");
    ctx.fillStyle=skinTone;
    ctx.fill(below);
    ctx.save();
    ctx.clip(layer,"evenodd");
    const tint=ctx.createLinearGradient(0,10,0,10+thickness);
    tint.addColorStop(0,"rgba(137,188,222,.44)");
    tint.addColorStop(.22,"rgba(213,240,249,.5)");
    tint.addColorStop(1,"rgba(113,169,210,.38)");
    ctx.fillStyle=tint;
    ctx.fillRect(0,0,width,height);
    if(photo.naturalWidth){
      ctx.globalAlpha=.21;
      ctx.drawImage(photo,photo.width*.39,photo.height*.39,photo.width*.29,photo.height*.27,0,0,width,height);
      ctx.globalAlpha=1;
    }
    ctx.strokeStyle="rgba(255,255,255,.7)";
    ctx.lineWidth=5;
    ctx.stroke(top);
    ctx.restore();
    ctx.strokeStyle="rgba(86,150,189,.44)";
    ctx.lineWidth=1;
    ctx.stroke(top);
    ctx.strokeStyle="rgba(187,137,117,.45)";
    ctx.lineWidth=thickness*10/269;
    ctx.stroke(contact);
    dirty=moving;
    return moving;
  }

  function ribbon() {
    drawBand(silk,offset*.00145,55,1.36,wave);
    drawBand(upper,offset*.00085+2.4,43,.97,wave*.56);
  }

  function drawBand(paths,phase,amplitude,spacing,drift) {
    const knots = [0,1,2,3,4,5,6].map(i =>
      166 + Math.sin(phase+i*spacing)*amplitude + drift*Math.cos(i*1.78+phase*.6));
    paths.forEach((path,i) => {
      const a = knots.map((k,j) => k + i*16*Math.sin(j*.85+phase+.8));
      const b = a.map((k,j) => k + [39,22,11][i]*(1+.74*Math.cos(j+phase)));
      path.setAttribute("d", "M0 "+a[0]+" C180 "+a[1]+" 330 "+a[2]+" 500 "+a[3]+
        " S820 "+a[5]+" 1000 "+a[6]+" L1000 "+b[6]+
        " C820 "+b[5]+" 670 "+(2*b[3]-b[2])+" 500 "+b[3]+
        " S180 "+b[1]+" 0 "+b[0]+" Z");
    });
  }

  function update(now) {
    frame = 0;
    if (scene.parentElement.hidden) return;
    const dt = limit((now-last)/1000, .001, .033);
    last = now;
    if (checkOverlap) {
      checkOverlap = false;
      const box = canvas.getBoundingClientRect();
      const overlap = [...document.querySelectorAll("#technology-page>section>*")].some(el => {
        const r = el.getBoundingClientRect();
        return r.bottom > box.top+10 && r.top < box.top+thickness+18 && r.left < box.right && r.right > box.left;
      });
      canvas.classList.toggle("obscured",overlap);
      if (overlap && pointer === null && hover) {hover=false;dirty=true;}
    }
    const delta = scrollY - lastScroll;
    lastScroll = scrollY;
    if (motion.matches) {
      offset = wave = impulse = 0;
    } else {
      offset += (scrollY-offset)*(1-Math.exp(-dt*7));
      impulse = limit(impulse+delta*.65,-135,135);
      impulse += (-64*wave-13*impulse)*dt;
      wave += impulse*dt;
    }
    ribbon();
    const moving = deform(dt);
    if (moving || (!motion.matches && (Math.abs(scrollY-offset)>.1 || Math.abs(wave)+Math.abs(impulse)>.05))) wake();
  }

  function track(e) {
    if (pointer !== null && pointer !== e.pointerId) return;
    const r = canvas.getBoundingClientRect();
    x = limit(e.clientX-r.left,0,r.width);
    dirty = hover = true;
    wake();
  }
  canvas.onpointermove = track;
  canvas.onpointerdown = e => {
    if (pointer !== null || e.button !== 0) return;
    track(e);
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
  };
  canvas.onpointerleave = () => { if (pointer === null) {hover=false;dirty=true;wake()} };
  function release(e) {
    if (pointer !== e.pointerId) return;
    pointer = null;
    hover = false;
    dirty = true;
    wake();
  }
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = release;
  window.addEventListener("blur",()=>{pointer=null;hover=false;dirty=true;wake()});
  window.addEventListener("scroll",()=>{checkOverlap=true;wake()},{passive:true});
  scene.parentElement.addEventListener("transitionend",event=>{
    if(event.propertyName==="translate" || event.propertyName==="transform"){
      checkOverlap=true;
      wake();
    }
  });
  document.addEventListener("visibilitychange",wake);
  motion.addEventListener("change",()=>{dirty=true;wake()});
  const resize = new ResizeObserver(layout);
  resize.observe(canvas);
  const contentResize=new ResizeObserver(()=>{checkOverlap=true;wake()});
  document.querySelectorAll("#technology-page>section").forEach(el=>contentResize.observe(el));
  photo.onload=()=>{dirty=true;wake()};
  photo.src="assets/hydrogel.webp";
  layout();
}
