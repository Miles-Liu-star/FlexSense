"use strict";
const root = self.registration.scope;
const name = "flexsense-v1:" + root;

self.addEventListener("activate",event=>event.waitUntil((async()=>{
  // Wait for old tabs to close before pruning. Other projects share this origin.
  try {
    const cache = await caches.open(name);
    for (const key of await cache.keys()) {
      if (!assets.includes(key.url.slice(root.length))) await cache.delete(key);
    }
  } finally {
    await self.clients.claim();
  }
})()));

async function staticAsset(request,cache) {
  const cached = await cache.match(request).catch(()=>null);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.status === 200 && !response.redirected &&
      !/text\/html/i.test(response.headers.get("Content-Type") || "")) {
    // A full disk or private browsing must not make the original response unusable.
    try { await cache.put(request,response.clone()); } catch {}
  }
  return response;
}

self.addEventListener("fetch",event=>{
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(root)) return;
  const path = request.url.slice(root.length);
  if (request.mode === "navigate") {
    // Revalidate HTML. Bundles use content hashes and normal HTTP caching. Never substitute a cached page for a 404.
    event.respondWith(fetch(request,{cache:"no-cache"}));
    return;
  }
  // Leave all media requests (including open-ended ranges and seeks) to
  // the native HTTP range cache. Never substitute a partial response.
  if (!assets.includes(path) || path.includes(".mp4?") || request.headers.has("Range")) return;
  event.respondWith(caches.open(name).then(cache=>staticAsset(request,cache),()=>fetch(request)));
});

// The first page may have loaded before activation. Adopt its critical images
// from the HTTP cache without issuing another network request.
self.addEventListener("message",event=>{
  if (event.data !== "adopt-images") return;
  event.waitUntil((async()=>{
    const cache = await caches.open(name);
    for (const path of assets) {
      if (!path.includes(".webp?")) continue;
      const request = new Request(root+path,{cache:"only-if-cached",mode:"same-origin"});
      try { await staticAsset(request,cache); } catch { /* HTTP cache miss */ }
    }
  })());
});

// Generated asset list
const assets = [
  "assets/brand.webp?v=3c6da63127d784da",
  "assets/crew.webp?v=41ad42aeb50745b4",
  "assets/fig1_wear_verification_antispoof.png?v=fd2a25b5efc56d36",
  "assets/fig2_foundry_8h_compliance.png?v=26bf651bfc62708f",
  "assets/fig3_firefighter_flashover_rehab.png?v=96db1577a44fc479",
  "assets/fig4_monte_carlo_patent_evap.png?v=1a39107036a1af47",
  "assets/flexsense-worn.webp?v=ba01392b64d1f600",
  "assets/heat.webp?v=6eed46414fc9a2d4",
  "assets/hydrogel.mp4?v=81e1f116b29ad4a1",
  "assets/hydrogel.webp?v=093f9dc4f3542552",
  "assets/leaflet-leaflet.css?v=337bfca5cabd03b3",
  "assets/leaflet-leaflet.js?v=db49d009c841f5ca",
  "assets/mission-hero.webp?v=8da1cac9403cf2da",
  "assets/reader-final.webp?v=ccd786e5fc1e74e3",
  "assets/running.webp?v=5723cf643b6cf7cc",
  "assets/sample-model.js?v=b81a52fdecbdad5b",
  "assets/sample.bin?v=e59466e3ca1c1d4b",
  "assets/sample.mp4?v=df21db0829404902",
  "assets/sample.webp?v=cb071c6d2b479f7d",
  "assets/team-1.webp?v=7655c2b03395af76",
  "assets/team-2.webp?v=1deb15f2272149c5",
  "assets/team-3.webp?v=f40b8ecc54587233",
  "assets/team-lab.webp?v=0ac9e4d177c39cf6",
  "assets/three.min.js?v=170c6789f43217c9",
  "assets/wear-final.webp?v=74ddc0fd95be3ff3",
  "viewer.js?v=8f3ca52fb0a0d0df"
];
