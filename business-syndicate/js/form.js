(function () {
  "use strict";
  const form = document.querySelector(".form");
  if (!form) return;
  const fields = [...form.querySelectorAll("input[name]:not([type=checkbox]), select[name]")];
  const consent = form.querySelector("[name=consent]");
  const consentError = document.getElementById("consent-error");
  const result = form.querySelector(".form__success");
  const draft = document.getElementById("application-draft");
  const link = document.getElementById("application-telegram");
  const status = document.getElementById("application-status");
  const rules = {
    name: v => v.trim().length >= 2 && v.trim().length <= 100,
    phone: v => /^[\d\s()+-]+$/.test(v) && /^\d{10,15}$/.test(v.replace(/\D/g, "")),
    biz: v => v.trim().length >= 2 && v.trim().length <= 500,
    tg: v => !v.trim() || /^@?[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(v.trim()),
    tariff: v => ["resident", "media", "vip", "unsure"].includes(v)
  };
  const messages = {name:"Укажи имя и фамилию",phone:"Укажи номер из 10–15 цифр",biz:"Напиши пару слов о своём деле",tg:"Проверь Telegram: @ник, от 5 до 32 символов",tariff:"Выбери круг"};
  function validate(input) {
    const valid = rules[input.name](input.value);
    input.setAttribute("aria-invalid", String(!valid));
    const field = input.closest(".field");
    field.classList.toggle("is-error", !valid);
    const error = field.querySelector(".field__error");
    error.id = input.id + "-error";
    error.textContent = valid ? "" : messages[input.name];
    input.setAttribute("aria-describedby", error.id);
    return valid;
  }
  fields.forEach(input => {
    input.addEventListener("blur", () => validate(input));
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") validate(input);
    });
    input.addEventListener("change", () => {
      if (input.getAttribute("aria-invalid") === "true") validate(input);
    });
  });
  consent.addEventListener("change", () => {
    if (consent.checked) {
      consentError.textContent = "";
      consent.setAttribute("aria-invalid", "false");
    }
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    let firstBad = null;
    fields.forEach(input => { if (!validate(input) && !firstBad) firstBad = input; });
    consent.setAttribute("aria-invalid", String(!consent.checked));
    consentError.textContent = consent.checked ? "" : "Подтверди согласие с кодексом и обработкой данных.";
    if (!consent.checked && !firstBad) firstBad = consent;
    if (firstBad) { firstBad.focus(); return; }
    const data = Object.fromEntries(new FormData(form));
    const tariff = form.querySelector("[name=tariff]").selectedOptions[0].textContent;
    const text = [
      "Заявка в " + window.BS_CONFIG.clubName,
      "Имя: " + data.name.trim(),
      "Телефон: " + data.phone.trim(),
      "Telegram: " + (data.tg.trim() || "—"),
      "Бизнес: " + data.biz.trim(),
      "Круг: " + tariff,
      "Кодекс принят"
    ].join("\n");
    draft.value = text;
    const url = new URL(window.BS_CONFIG.links.tgApply);
    url.searchParams.set("text", text);
    link.href = url.href;
    status.textContent = "Заявка ещё не отправлена. Отправь сообщение в чате Рафаэля.";
    form.classList.add("is-sent");
    result.focus();
  });
  document.getElementById("application-copy").addEventListener("click", async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(draft.value);
      status.textContent = "Текст скопирован. Вставь его в чат Рафаэля и отправь.";
    } catch {
      draft.focus();
      draft.select();
      status.textContent = "Выделили текст. Скопируй его вручную и отправь в чат Рафаэля.";
    }
  });
  document.getElementById("application-edit").addEventListener("click", () => {
    form.classList.remove("is-sent");
    fields[0].focus();
  });
})();
