(function () {
  "use strict";
  const el=document.getElementById("ymap");
  if(!el)return;
  const cfg=window.BS_CONFIG;
  el.classList.add("location__map--static");
  const card=document.createElement("div");
  card.className="location-details";
  const city=document.createElement("strong");city.textContent=cfg.city;
  const text=document.createElement("p");text.textContent=cfg.eventPlaceConfirmed ? cfg.eventPlace : "Площадка встречи уточняется.";
  const link=document.createElement("a");link.className="btn btn--ghost";
  if(cfg.eventPlaceConfirmed){
    const url=new URL("https://yandex.ru/maps/");
    url.searchParams.set("text",cfg.eventPlace);
    link.href=url.href;link.textContent="Открыть карту";
  }else{link.href=cfg.links.tgPersonal;link.textContent="Уточнить место встречи";}
  link.target="_blank";link.rel="noopener noreferrer";
  card.append(city,text,link);el.replaceChildren(card);
})();
