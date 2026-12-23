function initScenarios(){
  const flow = document.querySelector(".scene-flow");
  const photos = [...flow.querySelectorAll("img")];
  const copy = document.querySelector(".scene-copy");
  const captions = [...copy.children];
  const play = document.querySelector(".scene-play");
  const sides = [...flow.querySelectorAll("button")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const wrap = i => (i + photos.length) % photos.length;
  let current = 0, pending = 0, busy = false, paused = false, visible = false;
  let timer, gesture, resumeAt = 0;

  function labels() {
    const chinese = document.documentElement.lang === "zh-CN";
    photos.forEach((photo, i) => {
      photo.dataset.altEn ??= photo.alt;
      photo.alt = chinese ? photo.dataset.altZh : photo.dataset.altEn;
      photo.setAttribute("aria-hidden", String(i !== current));
    });
    for (const button of sides) {
      const i = wrap(current + Number(button.dataset.step));
      button.ariaLabel = (chinese ? "查看" : "Show ") + captions[i].firstElementChild.textContent;
    }
    play.textContent = paused ? (chinese ? "继续轮播" : "Resume slideshow")
      : (chinese ? "暂停轮播" : "Pause slideshow");
    copy.ariaLive = paused ? "polite" : "off";
  }

  function schedule() {
    clearTimeout(timer);
    if (paused || busy || gesture || !visible || document.hidden) return;
    const remaining = resumeAt - performance.now();
    timer = setTimeout(() => change(1), remaining > 0 ? remaining : 5500);
  }

  // The outgoing far preview has to enter from the opposite edge at the same time.
  function slide(step, duration) {
    const outgoing = photos[wrap(current - step)];
    const incoming = outgoing.cloneNode();
    incoming.ariaHidden = "true";
    flow.append(incoming);
    const moves = [
      [outgoing, -step, -2 * step], [photos[current], 0, -step],
      [photos[wrap(current + step)], step, 0], [incoming, 2 * step, step]
    ];
    const frame = slot => {
      const distance = Math.abs(slot);
      const x = distance > 1 ? 62.5 + (distance - 1) * 26.5 : distance * 62.5;
      const inset = distance === .5 ? 15.66 : distance ? 34.75 : 0;
      return {
        transform: `translateX(${Math.sign(slot) * x}%) scale(${1 - distance * .18})`,
        clipPath: `inset(0 ${inset}% round clamp(10px,1.6vw,24px))`,
        opacity: distance > 1 ? (2 - distance) * .62 : 1 - distance * .38,
        zIndex: distance < 1 ? 3 : 1
      };
    };
    const animations = moves.map(([el, from, to]) =>
      el.animate([frame(from), frame((from + to) / 2), frame(to)],
        {duration, easing:"cubic-bezier(.3,.05,.2,1)", fill:"both"}));
    return Promise.all(animations.map(a => a.finished)).then(() => {
      incoming.remove();
      animations.forEach(a => a.cancel());
    });
  }

  async function change(step) {
    pending += step;
    if (busy) return;
    busy = true;
    while (pending) {
      const direction = Math.sign(pending);
      pending -= direction;
      const speed = pending ? .48 : 1;
      if (!motion.matches) {
        await copy.animate([{opacity:1},{opacity:0,transform:"translateY(-5px)"}],
          {duration:110 * speed, easing:"ease-in"}).finished;
        copy.style.opacity = "0";
        await slide(direction, 420 * speed);
      }
      current = wrap(current + direction);
      for (const offset of [-1, 0, 1]) {
        const i = wrap(current + offset);
        photos[i].dataset.slot = offset;
        captions[i].setAttribute("aria-hidden", String(offset !== 0));
      }
      labels();
      copy.style.opacity = "";
      if (!motion.matches) {
        await copy.animate([{opacity:0, transform:"translateY(5px)"},{opacity:1}],
          {duration:170 * speed, easing:"ease-out"}).finished;
      }
    }
    busy = false;
    schedule();
  }

  function manual(step) {
    clearTimeout(timer);
    resumeAt = performance.now() + 8000;
    change(step);
  }
  let handled = false;
  sides.forEach(button => button.onclick = event => {
    if (!handled || !event.detail) manual(Number(button.dataset.step));
  });
  flow.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    clearTimeout(timer);
    handled = false;
    gesture = event;
    event.target.setPointerCapture(event.pointerId);
  };
  flow.onlostpointercapture = flow.onpointerup = flow.onpointercancel = event => {
    if (gesture?.pointerId !== event.pointerId) return;
    const dx = event.clientX - gesture.clientX, dy = event.clientY - gesture.clientY;
    const side = gesture.target.dataset.step;
    gesture = null;
    const swiped = Math.abs(dx) > Math.max(32, Math.abs(dy));
    handled = event.type === "pointerup" && (swiped || (event.pointerType === "touch" && !!side));
    if (handled) manual(swiped ? -Math.sign(dx) : Number(side));
    else schedule();
  };
  play.onclick = () => {
    paused = !paused;
    resumeAt = 0;
    labels();
    schedule();
  };
  document.addEventListener("language", () => queueMicrotask(labels));
  document.addEventListener("visibilitychange", schedule);
  labels();
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(flow);
}
