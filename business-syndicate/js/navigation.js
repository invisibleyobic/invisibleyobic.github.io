(function () {
  "use strict";
  const nav = document.querySelector(".nav");
  const toggle = nav?.querySelector(".nav__toggle");
  const links = nav?.querySelector(".nav__links");
  const mobile = matchMedia("(max-width: 980px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function menu(open, returnFocus = false) {
    nav.classList.toggle("is-menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Закрыть" : "Меню";
    links.inert = mobile.matches && !open;
    if (returnFocus) toggle.focus();
  }
  if (nav && toggle && links) {
    menu(false);
    nav.classList.add("is-visible");
    toggle.addEventListener("click", () => menu(toggle.getAttribute("aria-expanded") !== "true"));
    mobile.addEventListener("change", () => menu(false));
    document.addEventListener("click", e => {
      if (!nav.contains(e.target) && nav.classList.contains("is-menu-open")) menu(false);
    });
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && nav.classList.contains("is-menu-open")) menu(false, true);
    });
    const update = () => nav.classList.toggle("is-scrolled", scrollY > 40);
    addEventListener("scroll", update, {passive:true});
    update();
  }
  document.addEventListener("click", e => {
    const a = e.target.closest("a[href]");
    if (!a || !a.getAttribute("href").startsWith("#") || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const hash = a.getAttribute("href");
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    e.preventDefault();
    const key = a.dataset.tariffSelect || a.closest(".tariff[data-tariff]")?.dataset.tariff;
    if (hash === "#apply" && key) {
      const select = document.getElementById("f-tariff");
      select.value = key;
      select.dispatchEvent(new Event("change", {bubbles:true}));
      document.querySelector(".form").classList.remove("is-sent");
    }
    if (a.closest(".modal-overlay")) window.BS_MODAL?.close();
    if (nav && toggle && links) menu(false);
    const offset = nav ? nav.getBoundingClientRect().height + 20 : 20;
    const y = Math.max(0, target.getBoundingClientRect().top + scrollY - offset);
    if (window.BS_SCROLL && !reduced.matches) window.BS_SCROLL.scrollTo(y, {duration:1.1});
    else scrollTo({top:y, behavior:reduced.matches ? "instant" : "smooth"});
    history.pushState(null, "", hash);
    target.setAttribute("tabindex", "-1");
    target.focus({preventScroll:true});
  });
})();
