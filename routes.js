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
  const initialPage = {
    main:document.querySelector("main"), menu:document.querySelector("#links"),
    description:document.querySelector('meta[name="description"]')
  };
  const pages = new Map([[current,initialPage]]);
  let active = initialPage;

  function mount(link) {
    const template = document.createElement("template");
    template.innerHTML = pageMarkup[link.getAttribute("href")];
    const fragment = template.content;
    const main = fragment.querySelector("main"), menu = fragment.querySelector("#links");
    const description = fragment.querySelector('meta[name="description"]');
    if (!main || !menu) throw Error("Unrecognized page");
    main.hidden = true;
    document.body.append(main);
    const dialog = fragment.querySelector("dialog");
    if (dialog) document.body.append(dialog);
    pages.set(link,{main,menu,description});
  }

  function navigate(link,url,back=false) {
    point(link);
    if (local) return;
    try {
      if (!pages.has(link)) mount(link);
      const next = pages.get(link);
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
    } catch (error) {
      console.error(error);
      location.assign(url);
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
      point(current);
    }
  });
})();
