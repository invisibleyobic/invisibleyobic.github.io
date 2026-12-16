(function () {
  "use strict";
  const block = document.querySelector(".countdown-block");
  if (!block) return;
  const cfg = window.BS_CONFIG;
  const end = Date.parse(cfg.eventDate);
  const cells = Object.fromEntries(["d","h","m","s"].map(k => [k, block.querySelector('[data-unit="' + k + '"]')]));
  const msg = block.querySelector(".countdown-block__msg");
  const note = block.querySelector(".countdown-block__bonus");
  let timer;
  function tick() {
    const diff = end - Date.now();
    if (!Number.isFinite(diff) || diff <= 0) {
      Object.values(cells).forEach(el => { if (el) el.textContent = "00"; });
      msg.textContent = cfg.eventConfirmed ? "Дата встречи наступила. Уточни следующий мастермайнд у команды клуба." : "Ориентир перезапуска наступил. Актуальную дату уточни у команды клуба.";
      note.textContent = "";
      if (timer) clearInterval(timer);
      return false;
    }
    const values = {d:Math.floor(diff / 864e5), h:Math.floor(diff / 36e5) % 24, m:Math.floor(diff / 6e4) % 60, s:Math.floor(diff / 1e3) % 60};
    for (const k of Object.keys(cells)) if (cells[k]) cells[k].textContent = String(values[k]).padStart(2,"0");
    msg.textContent = cfg.eventConfirmed ? "До мастермайнда" : "До предварительной даты перезапуска";
    note.textContent = cfg.eventConfirmed ? "Уточни наличие мест у команды клуба." : "Таймер рассчитан на 20 октября, 18:00 МСК. День и время требуют подтверждения.";
    return true;
  }
  if (tick()) timer = setInterval(tick, 1000);
})();
