"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

function syncMenu() {
  if (!menuToggle || !siteNav) return;
  const shouldHide = window.matchMedia("(max-width: 740px)").matches &&
    menuToggle.getAttribute("aria-expanded") !== "true";
  siteNav.inert = shouldHide;
  siteNav.setAttribute("aria-hidden", String(shouldHide));
}

if (menuToggle && siteNav) {
  syncMenu();
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    siteNav.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
    syncMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      menuToggle.setAttribute("aria-expanded", "false");
      siteNav.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      syncMenu();
    }
  });
  window.addEventListener("resize", syncMenu);
}
