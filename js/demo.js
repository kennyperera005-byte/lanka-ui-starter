/* Lanka UI Starter — demo page wiring. Uses only the public API in lanka-i18n.js. */
import { createI18n, truncate } from "./lanka-i18n.js";

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
}

async function start() {
  let i18n;
  try {
    i18n = await createI18n({ languages: ["en", "si", "ta"], basePath: "locales/" });
    await Promise.all(i18n.languages.map((code) => i18n.load(code)));
  } catch (err) {
    const main = $("#main");
    const msg = node("div", "lk-alert lk-alert--error");
    msg.setAttribute("role", "alert");
    msg.append(node("span", "lk-alert__icon", "!"), node("p", null,
      "The language files couldn't load. If you opened this file directly, run a local server instead: python3 -m http.server 8000"));
    main.prepend(msg);
    return;
  }

  buildPhones();
  let announced = false;

  function render() {
    i18n.translate(document);
    paintSwitcher();
    $("#plural-out").removeAttribute("aria-live");
    paintPlural();
    paintFormats();
    paintStatus();
    paintPasswordButton();
    revalidate();
    document.title = i18n.t("app.title");
  }

  /* ---------- Language switcher ---------- */
  function paintSwitcher() {
    $$("#switcher .lk-switcher__option").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.lang === i18n.language));
    });
  }
  $$("#switcher .lk-switcher__option").forEach((b) => {
    b.addEventListener("click", async () => {
      if (b.dataset.lang === i18n.language) return;
      announced = true;
      await i18n.setLanguage(b.dataset.lang);
    });
  });
  i18n.onChange(() => {
    render();
    if (announced) {
      $("#announcer").textContent = i18n.t("language.changed", { language: i18n.languageName(i18n.language) });
      announced = false;
    }
  });

  /* ---------- Toggles ---------- */
  $("#toggle-drafts").addEventListener("change", (e) => {
    document.body.classList.toggle("lk-show-drafts", e.target.checked);
  });
  $("#toggle-pseudo").addEventListener("change", (e) => i18n.setPseudo(e.target.checked));

  /* ---------- Form ---------- */
  const form = $("#demo-form");
  const name = $("#name");
  const nameError = $("#name-error");
  const result = $("#form-result");
  let touched = false;

  function revalidate() {
    if (!touched) return true;
    const ok = name.value.trim().length > 0;
    name.setAttribute("aria-invalid", String(!ok));
    nameError.textContent = ok ? "" : i18n.t("form.requiredError");
    return ok;
  }
  name.addEventListener("input", () => { if (touched) revalidate(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    touched = true;
    result.textContent = "";
    if (!revalidate()) { name.focus(); return; }
    const alert = node("div", "lk-alert lk-alert--success");
    alert.append(node("span", "lk-alert__icon", "✓"));
    const p = node("p", null, i18n.t("greeting", { name: truncate(name.value.trim(), 40, i18n.locale()) }));
    alert.append(p);
    result.append(alert);
  });
  form.addEventListener("reset", () => {
    touched = false;
    name.removeAttribute("aria-invalid");
    nameError.textContent = "";
    result.textContent = "";
  });

  const pw = $("#password");
  const pwToggle = $("#toggle-password");
  function paintPasswordButton() {
    // One signal only: a fixed "Show password" label with a pressed state
    pwToggle.setAttribute("aria-pressed", String(pw.type === "text"));
  }
  pwToggle.addEventListener("click", () => {
    pw.type = pw.type === "password" ? "text" : "password";
    paintPasswordButton();
  });

  /* ---------- Dialog ---------- */
  const dialog = $("#delete-dialog");
  $("#open-delete").addEventListener("click", () => {
    if (typeof dialog.showModal === "function") dialog.showModal();
  });

  /* ---------- Plurals ---------- */
  const range = $("#count");
  function paintPlural() {
    const n = Number(range.value);
    $("#plural-out").textContent = i18n.t("notifications.count", { count: n });
    $("#plural-cat").textContent = "Intl.PluralRules(\"" + i18n.locale() + "\") → \"" + i18n.pluralCategory(n) + "\"";
  }
  // Only announce the plural while the slider moves, not on a language switch
  range.addEventListener("input", () => {
    $("#plural-out").setAttribute("aria-live", "polite");
    paintPlural();
  });
  range.addEventListener("blur", () => $("#plural-out").removeAttribute("aria-live"));

  /* ---------- Formatting ---------- */
  function paintFormats() {
    const dl = $("#formats");
    dl.textContent = "";
    const now = new Date();
    const sample = {
      en: ["Galle", "Anuradhapura", "Colombo", "Kandy"],
      si: ["ගාල්ල", "අනුරාධපුරය", "කොළඹ", "මහනුවර"],
      ta: ["காலி", "அனுராதபுரம்", "கொழும்பு", "கண்டி"],
    }[i18n.language] || [];
    const rows = [
      ["fmt.today", i18n.formatDate(now, { dateStyle: "full" })],
      ["fmt.number", i18n.formatNumber(1234567.5)],
      ["fmt.money", i18n.formatMoney(2450, "LKR")],
      ["fmt.relative", i18n.formatRelative(-1, "day") + " · " + i18n.formatRelative(3, "hour")],
      ["fmt.list", i18n.formatList(sample.slice(0, 3))],
      ["fmt.sorted", sample.slice().sort((a, b) => i18n.compare(a, b)).join(" · ")],
    ];
    rows.forEach(([key, value]) => {
      const wrap = node("div", "demo-formats__row");
      const dt = node("dt", null, i18n.t(key));
      dt.setAttribute("data-lk-status", i18n.status(key));
      wrap.append(dt, node("dd", null, value));
      dl.append(wrap);
    });
  }

  /* ---------- Side by side ---------- */
  function buildPhones() {
    const tpl = $("#phone-template");
    const box = $("#phones");
    i18n.languages.forEach((code) => {
      const frag = tpl.content.cloneNode(true);
      const phone = frag.querySelector(".demo-phone");
      phone.setAttribute("lang", code);
      phone.setAttribute("data-lk-lang", code);
      const label = phone.querySelector(".demo-phone__label");
      label.textContent = i18n.languageName(code);
      label.setAttribute("lang", code);
      box.append(frag);
    });
  }

  /* ---------- Status ---------- */
  function paintStatus() {
    const box = $("#status");
    box.textContent = "";
    i18n.languages.forEach((code) => {
      const card = node("div", "lk-card demo-status__card");
      const title = node("h3", null, i18n.languageName(code));
      title.setAttribute("lang", code);
      card.append(title);
      const { total, counts } = i18n.summary(code);
      if (counts.source === total) {
        const b = node("span", "lk-badge lk-badge--source", i18n.t("status.source"));
        card.append(b);
      } else {
        const checked = (counts["native-reviewed"] || 0) + (counts["native-verified"] || 0);
        card.append(node("p", "demo-status__line", i18n.t("status.checked", { checked: i18n.formatNumber(checked), total: i18n.formatNumber(total) })));
        const bar = node("div", "demo-bar");
        bar.setAttribute("role", "img");
        bar.setAttribute("aria-label", i18n.t("status.checked", { checked, total }));
        ["native-verified", "native-reviewed", "community-draft", "missing"].forEach((s) => {
          if (!counts[s]) return;
          const seg = node("span", "demo-bar__seg demo-bar__seg--" + s);
          seg.style.flexGrow = String(counts[s]);
          bar.append(seg);
        });
        card.append(bar);
        const list = node("ul", "demo-status__list");
        ["community-draft", "native-reviewed", "native-verified", "missing"].forEach((s) => {
          if (!counts[s] && s === "missing") return;
          const li = node("li");
          li.append(node("span", "lk-badge lk-badge--" + (s === "missing" ? "source" : s), i18n.t("status." + s)));
          li.append(document.createTextNode(" " + i18n.formatNumber(counts[s] || 0)));
          list.append(li);
        });
        card.append(list);
      }
      box.append(card);
    });
  }

  render();
}

start();
