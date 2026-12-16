(function () {
  "use strict";
  const items = [...document.querySelectorAll(".gallery__item")].filter(item => item.querySelector("img"));
  const box = document.querySelector(".lightbox");
  if (!items.length || !box) return;
  const frame = box.querySelector(".lightbox__frame");
  const caption = box.querySelector(".lightbox__caption");
  const prev = box.querySelector("[data-lb-prev]");
  const next = box.querySelector("[data-lb-next]");
  const closeBtn = box.querySelector("[data-lb-close]");
  let index = 0, lastFocused, oldOverflow;
  prev.hidden = next.hidden = items.length < 2;
  function render() {
    const source = items[index].querySelector("img");
    const img = document.createElement("img");
    img.src = source.dataset.src || source.currentSrc || source.src;
    img.alt = source.alt;
    frame.replaceChildren(img);
    caption.textContent = items[index].querySelector("figcaption")?.textContent || img.alt;
    if (items.length > 1) caption.textContent += " · " + (index + 1) + " / " + items.length;
  }
  function close() {
    if (box.hidden) return;
    box.classList.remove("is-open");
    box.setAttribute("aria-hidden","true");
    box.hidden = true;
    document.querySelector("main").inert = false;
    document.body.style.overflow = oldOverflow;
    window.BS_SCROLL?.start();
    lastFocused?.focus();
  }
  function open(i) {
    lastFocused = document.activeElement;
    oldOverflow = document.body.style.overflow;
    index = i; render();
    box.hidden = false;
    box.classList.add("is-open");
    box.setAttribute("aria-hidden","false");
    document.querySelector("main").inert = true;
    document.body.style.overflow = "hidden";
    window.BS_SCROLL?.stop();
    closeBtn.focus();
  }
  const step = n => { index = (index + n + items.length) % items.length; render(); };
  items.forEach((item,i) => {
    item.setAttribute("tabindex","0");
    item.setAttribute("role","button");
    item.setAttribute("aria-label","Открыть фото: " + item.querySelector("img").alt);
    item.addEventListener("click",()=>open(i));
    item.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open(i);}});
  });
  prev.addEventListener("click",()=>step(-1));
  next.addEventListener("click",()=>step(1));
  closeBtn.addEventListener("click",close);
  box.addEventListener("click",e=>{if(e.target===box)close();});
  addEventListener("keydown", e => {
    if (box.hidden) return;
    if (e.key==="Escape") close();
    if (e.key==="ArrowLeft") step(-1);
    if (e.key==="ArrowRight") step(1);
    if (e.key==="Tab") {
      const list=[closeBtn];
      if (!prev.hidden) list.unshift(prev);
      if (!next.hidden) list.push(next);
      const first=list[0],last=list[list.length-1];
      if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault();}
      else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault();}
    }
  });
})();
