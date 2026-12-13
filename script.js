"use strict";

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");
const navigationLinks = document.querySelectorAll('.site-nav a[href^="#"]');
const revealElements = document.querySelectorAll(".reveal");
const yearElement = document.querySelector("#current-year");

function closeNavigation() {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "打开导航菜单");
  navigation.classList.remove("is-open");
}

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    menuButton.setAttribute("aria-label", isExpanded ? "打开导航菜单" : "关闭导航菜单");
    navigation.classList.toggle("is-open", !isExpanded);
  });

  // 导航链接点击：精确滚动到目标区块，跳转后视角更靠下
  const NAV_OFFSET = -50; // 跳转后页面停在目标区块顶部，再往上 50px（视角更靠上）

  navigationLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;

      event.preventDefault();
      closeNavigation();

      const header = document.querySelector(".site-header");
      const headerHeight = header ? header.offsetHeight : 72;
      const targetTop = target.getBoundingClientRect().top + window.pageYOffset;
      const scrollTo = targetTop - headerHeight - NAV_OFFSET;

      window.scrollTo({
        top: Math.max(0, scrollTo),
        behavior: "smooth"
      });
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeNavigation();
  });
}

if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

if ("IntersectionObserver" in window) {
  const sections = document.querySelectorAll("main section[id]");
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navigationLinks.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
        if (isCurrent) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
        link.classList.toggle("is-active", isCurrent);
      });
    });
  }, { rootMargin: "-30% 0px -60% 0px" });

  sections.forEach((section) => sectionObserver.observe(section));
}
