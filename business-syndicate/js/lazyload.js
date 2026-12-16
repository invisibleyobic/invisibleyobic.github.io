(function () {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function loadImage(img) {
    img.src = img.dataset.src;
    img.removeAttribute("data-src");
    img.decoding = "async";
  }
  if ("IntersectionObserver" in window) {
    const images = new IntersectionObserver(entries => {
      entries.forEach(e => {if(e.isIntersecting){loadImage(e.target);images.unobserve(e.target);}});
    }, {rootMargin:"300px"});
    document.querySelectorAll("img[data-src]").forEach(img=>images.observe(img));
    if (!reduced) {
      const videos = new IntersectionObserver(entries => {
        entries.forEach(e => {
          const v=e.target;
          if(e.isIntersecting) {
            if(v.dataset.src){v.src=v.dataset.src;v.removeAttribute("data-src");}
            v.play().catch(()=>{});
          } else v.pause();
        });
      },{rootMargin:"100px"});
      document.querySelectorAll("video[muted]").forEach(v=>videos.observe(v));
    }
  } else document.querySelectorAll("img[data-src]").forEach(loadImage);
  document.querySelectorAll(".video-card").forEach(card => {
    const thumb = card.querySelector(".video-card__thumb");
    const available = !!(card.dataset.videoLocal || card.dataset.video);
    if (!available) {
      card.removeAttribute("data-cursor");
      const label=document.createElement("span");
      label.className="video-card__availability";
      label.textContent="Видео ожидается";
      thumb.appendChild(label);
      return;
    }
    const button=document.createElement("button");
    button.className="video-card__play";
    button.type="button";
    button.textContent="Смотреть отзыв";
    button.setAttribute("aria-label","Смотреть видеоотзыв: "+card.querySelector(".video-card__info b").textContent);
    thumb.appendChild(button);
    function play() {
      if(thumb.querySelector("video, iframe")) return;
      const player=document.createElement(card.dataset.videoLocal ? "video" : "iframe");
      player.className="review-player";
      if(card.dataset.videoLocal) {
        player.src=card.dataset.videoLocal;
        player.controls=true;player.playsInline=true;player.preload="metadata";
        player.addEventListener("play",()=>document.querySelectorAll(".video-card video").forEach(v=>{if(v!==player)v.pause();}));
        player.addEventListener("error",()=>{
          player.remove();button.hidden=false;
          button.textContent="Повторить загрузку";
          let note=thumb.querySelector(".video-card__availability");
          if(!note){note=document.createElement("span");note.className="video-card__availability";note.setAttribute("role","status");thumb.appendChild(note);}
          note.textContent="Видео не загрузилось. Проверь соединение и попробуй снова.";
          button.focus();
        });
      } else {
        player.src=card.dataset.video;
        player.allow="autoplay; fullscreen";
        player.title=button.getAttribute("aria-label");
      }
      thumb.appendChild(player);
      button.hidden=true;
      if(card.dataset.videoLocal) player.play().catch(()=>{});
      player.focus();
    }
    button.addEventListener("click",play);
    card.addEventListener("click",e=>{if(!e.target.closest("video, iframe, button"))play();});
  });
})();
