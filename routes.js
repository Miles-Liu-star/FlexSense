// Keep the header mounted. Each standalone HTML file remains a direct entry point.
(() => {
  const nav = document.querySelector("header nav");
  const links = [...nav.querySelectorAll("a")];
  let current = nav.querySelector("[aria-current]");
  const base = new URL(".",location.href);
  const route = url => url.pathname === base.pathname ? links[0] :
    links.find(link => link.pathname === url.pathname);
  const point = link => nav.dispatchEvent(new CustomEvent("navtarget",{detail:link}));
  const local = location.protocol === "file:";
  let sequence = 0;

  const pages = new Map();
  const sheets = new Map();
  function styles(doc) {
    return [...doc.querySelectorAll('link[rel="stylesheet"]')]
      .filter(el => !/^(styles|navigation)\.css/.test(el.getAttribute("href")));
  }
  for (const el of styles(document)) sheets.set(new URL(el.href).pathname,Promise.resolve(el));
  const initialPage = {
    main:document.querySelector("main"), menu:document.querySelector("#links"),
    sheets:styles(document), description:document.querySelector('meta[name="description"]')
  };
  pages.set(current,Promise.resolve(initialPage));
  let active = initialPage;

  function load(el) {
    return new Promise((resolve,reject)=>{
      el.onload = () => resolve(el);
      el.onerror = reject;
      document.head.append(el);
    });
  }

  async function readPage(link) {
    const response = await fetch(link.href);
    if (!response.ok || response.redirected) throw Error("Could not load page");
    const doc = new DOMParser().parseFromString(await response.text(),"text/html");
    const main = doc.querySelector("main"), menu = doc.querySelector("#links");
    if (!main || !menu || doc.querySelector('nav [aria-current]')?.href !== link.href)
      throw Error("Unrecognized page");

    // A page is mounted only once. Its controls and listeners stay attached on return.
    main.hidden = true;
    document.body.append(main);
    const dialog = doc.querySelector("dialog");
    if (dialog) document.body.append(dialog);
    const css = styles(doc).map(source=>{
      const key = new URL(source.href).pathname;
      if (!sheets.has(key)) {
        const el = document.createElement("link");
        el.rel = "stylesheet";
        el.href = source.href;
        el.media = "not all";
        sheets.set(key,load(el));
      }
      return sheets.get(key);
    });
    const scripts = [...doc.querySelectorAll("script[src]")].filter(source=>
      !/^(script|navigation|routes)\.js/.test(source.getAttribute("src")));
    const resources = scripts.map(source=>{
      const el = document.createElement("script");
      el.async = false;
      el.src = source.src;
      return load(el);
    });
    const [loadedStyles] = await Promise.all([Promise.all(css), ...resources]);
    return {main,menu,sheets:loadedStyles,description:doc.querySelector('meta[name="description"]')};
  }

  async function navigate(link,url,back=false) {
    const ticket = ++sequence;
    point(link);
    if (local) return;
    try {
      if (!pages.has(link)) pages.set(link,readPage(link));
      const next = await pages.get(link);
      if (ticket !== sequence) return;
      if (!back && url.href !== location.href) {
        history.replaceState({...history.state,scroll:scrollY},"");
        history.pushState(null,"",url);
      }
      if (active !== next) {
        document.querySelector("dialog[open]")?.close();
        active.main.querySelectorAll("video").forEach(video=>video.pause());
        active.main.hidden = true;
        active.menu.replaceWith(next.menu);
        active.description?.remove();
        if (next.description) document.head.append(next.description);
        for (const sheet of active.sheets) sheet.media = "not all";
        for (const sheet of next.sheets) sheet.media = "all";
        current.removeAttribute("aria-current");
        current = link;
        current.setAttribute("aria-current","page");
        active = next;
        active.main.hidden = false;
        closeMenu();
        showPage();
      }
      if (!url.hash) window.scrollTo({top:back ? history.state?.scroll || 0 : 0,behavior:"instant"});
      else reveal();
    } catch {
      if (ticket === sequence) {
        if (url.href === location.href) location.reload();
        else location.assign(url);
      }
    }
  }

  document.addEventListener("click",event=>{
    const anchor = event.target.closest("a[href]");
    if (!anchor || anchor.target || anchor.hasAttribute("download") || event.defaultPrevented ||
        event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const url = new URL(anchor.href);
    if (url.origin !== location.origin || url.search) return;
    const link = route(url);
    if (!link || (link === current && !nav.contains(anchor) && anchor.pathname===location.pathname)) return;
    if (!local) event.preventDefault();
    navigate(link,url);
  });
  window.addEventListener("popstate",()=>{
    const url = new URL(location.href);
    const link = route(url);
    if (link && link !== current) navigate(link,url,true);
    else {
      ++sequence;
      point(current);
    }
  });
})();
