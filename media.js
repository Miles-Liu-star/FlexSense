// The build fingerprints literal asset paths, including those used only on scroll.
const charts = [
  "assets/fig1_wear_verification_antispoof.png", "assets/fig2_foundry_8h_compliance.png",
  "assets/fig3_firefighter_flashover_rehab.png", "assets/fig4_monte_carlo_patent_evap.png"
];
const connection = navigator.connection;
const limited = () => connection?.saveData || /2g|3g/.test(connection?.effectiveType)
  || (connection?.downlink && connection.downlink < 1.5);
const idle = callback => window.requestIdleCallback ?
  requestIdleCallback(callback, {timeout:2500}) : setTimeout(callback,350);

const dependencies = new Map();
function dependency(url, style=false) {
  if (!dependencies.has(url)) {
    const pending = new Promise((resolve,reject)=>{
      const el = document.createElement(style ? "link" : "script");
      if (style) {
        el.rel = "stylesheet";
        el.href = url;
      } else el.src = url;
      el.onload = resolve;
      el.onerror = reject;
      document.head.append(el);
    });
    dependencies.set(url,pending);
    pending.catch(()=>dependencies.delete(url));
  }
  return dependencies.get(url);
}

function prepareMap() {
  return Promise.all([dependency("assets/leaflet-leaflet.css",true), dependency("assets/leaflet-leaflet.js")]);
}

let modelBytes;
function prepareGeometry() {
  if (location.protocol === "file:") return dependency("assets/sample-model.js").then(()=>null);
  if (!modelBytes) {
    modelBytes = fetch("assets/sample.bin",{priority:"low"}).then(response=>{
      if (!response.ok || response.headers.get("content-type")?.includes("text/html"))
        throw Error("Missing model");
      return response.arrayBuffer();
    }).catch(error=>{modelBytes=null;throw error});
  }
  return modelBytes;
}

function prepareViewer() {
  return Promise.all([prepareGeometry(),dependency("assets/three.min.js"),dependency("viewer.js")]);
}

function initTechnology(main) {
  const media = new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) if (!isIntersecting) target.pause();
  });
  const nearby = new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      nearby.unobserve(target);
      if (target.matches("video")) {
        if (!limited() && target.readyState === 0) target.preload = "metadata";
        continue;
      }
      prepareViewer().then(([bytes])=>sampleAssembly(bytes)).then(mesh=>startViewer("",mesh))
        .catch(error=>{
          console.warn("3D preview",error);
          const stage = main.querySelector("#stage");
          stage.classList.add("blank-stage");
          const label = document.createElement("span");
          const update = ()=>label.textContent=t("3D view unavailable","三维视图暂不可用");
          document.addEventListener("language",update);
          update();
          stage.replaceChildren(label);
        });
    }
  },{rootMargin:"100px"});
  nearby.observe(main.querySelector("#stage"));
  for (let video of main.querySelectorAll("video")) {
    const prepared = preparedVideos.get(video.src);
    if (prepared && !prepared.error) {
      video.replaceWith(prepared);
      video = prepared;
    }
    nearby.observe(video);
    media.observe(video);
    video.onplay = ()=>main.querySelectorAll("video").forEach(other=>{if (other !== video) other.pause()});
  }
  preparedVideos.clear();
}

function warmImage(url) {
  const image = new Image();
  image.fetchPriority = "low";
  image.src = url;
  return image.decode();
}

// Keep the actual media elements: a separate fetch cannot reliably be reused
// by a browser's range cache. Native metadata loading can suspend after moov.
const preparedVideos = new Map();
function warmVideo(url,poster) {
  const mounted = document.querySelector('video[src="'+url+'"]');
  if (mounted && mounted.preload !== "none") return;
  const video = mounted || document.createElement("video");
  if (!mounted) {
    video.controls = video.muted = video.defaultMuted = video.playsInline = true;
    video.poster = poster;
    preparedVideos.set(new URL(url,location.href).href,video);
  }
  return new Promise(resolve=>{
    video.addEventListener("loadedmetadata",resolve,{once:true});
    video.addEventListener("error",resolve,{once:true});
    video.preload = "metadata";
    if (!mounted) video.src = url;
    setTimeout(resolve,5000);
  });
}

if (location.protocol !== "file:" && "serviceWorker" in navigator) {
  if (!navigator.serviceWorker.controller) {
    window.addEventListener("load",()=>navigator.serviceWorker.ready.then(registration=>{
      registration.active?.postMessage("adopt-images");
    }),{once:true});
  }
  navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"})
    .catch(error=>console.warn("Using HTTP cache",error));
}

for (const event of ["pointerover","focusin","touchstart"]) {
  document.querySelector("header nav").addEventListener(event,e=>{
    if (e.target.closest('a[href="contact.html"]')) prepareMap().catch(()=>{});
    if (e.target.closest('a[href="technology.html"]') && !limited()) prepareGeometry().catch(()=>{});
  },{passive:true});
}

// Let the parser and critical images go first. Only one optional transfer at a time.
window.addEventListener("load",()=>{
  for (const hint of document.querySelectorAll('link[rel="preload"][as="image"]')) {
    warmImage(hint.href).catch(()=>{});
  }
  const queue = [
    ()=>warmVideo("assets/sample.mp4","assets/sample.webp"), prepareGeometry,
    ()=>dependency("assets/three.min.js"), ()=>dependency("viewer.js"),
    ()=>warmVideo("assets/hydrogel.mp4","assets/hydrogel.webp"),
    ...[...charts,"assets/reader-final.webp","assets/team-1.webp","assets/team-2.webp","assets/team-3.webp"]
      .map(url=>()=>warmImage(url))
  ];
  async function step() {
    if (limited() || !queue.length) return;
    if (document.hidden) {
      document.addEventListener("visibilitychange",()=>idle(step),{once:true});
      return;
    }
    try { await queue.shift()(); } catch { /* The actual view can retry. */ }
    idle(step);
  }
  idle(step);
},{once:true});
