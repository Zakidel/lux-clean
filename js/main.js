/* ==========================================================================
   LUX CLEAN — main.js (vanilla, no dependencies)
   1 config · 2 header/nav · 3 scroll-spy · 4 reveal · 5 order modal
   ========================================================================== */
(function () {
  "use strict";

  /* 1. CONFIG — edit here ------------------------------------------------- */
  var WHATSAPP_PHONE = "79663006350";

  /* Prices — variant "в рынке premium", Moscow market check 14.12.2026.
     Sources: Cenerentola / Золушка (premium 140–160 ₽/м², химчистка дивана 2-мест. 4 000–5 000,
     3-мест. 5 000–6 000, угловой от 6 000, кресло 2 000 ₽), Клинстер via batop.ru (дом 180 ₽/м²,
     окно 650 ₽/створка), Чистый лис (генеральная от 200 ₽/м², после ремонта 250 ₽/м²), Nova,
     Домовёнок (мин. заказ химчистки 3 000 ₽).
     type: "area" (₽ per m²) | "sash" (₽ per створка) | "items" (₽ per item, see ITEMS).
     min = minimum order price in ₽. */
  var SERVICES = {
    vip:     { label: "VIP УБОРКА",         type: "area",  rate: 160, min: 14000 },
    house:   { label: "ДОМА И КОТТЕДЖИ",    type: "area",  rate: 180, min: 14400 },
    general: { label: "ГЕНЕРАЛЬНАЯ УБОРКА", type: "area",  rate: 200, min: 5900 },
    repair:  { label: "ПОСЛЕ РЕМОНТА",      type: "area",  rate: 250, min: 6900 },
    windows: { label: "МЫТЬЁ ОКОН",         type: "sash",  rate: 700, min: 3000 },
    sofa:    { label: "ХИМЧИСТКА МЕБЕЛИ",   type: "items", min: 3000 }
  };

  var ITEMS = {
    sofa2:    { label: "2-местный диван",       price: 4000 },
    sofa3:    { label: "3-местный диван",       price: 5000 },
    corner:   { label: "Угловой диван",         price: 6000 },
    armchair: { label: "Кресло",                price: 2000 }
  };

  /* defaults / limits of the quantity input per pricing type */
  var QTY_UI = {
    area:  { label: "Площадь, м²",          def: 60, max: 2000 },
    sash:  { label: "Количество створок",   def: 4,  max: 500 },
    items: { label: "Количество, шт.",      def: 1,  max: 50 }
  };

  var doc = document;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 2. HEADER + MOBILE MENU ---------------------------------------------- */
  var header = $("#header");
  var nav = $("#nav");
  var burger = $("#burger");

  function onScroll() { if (header) header.classList.toggle("is-stuck", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    if (!nav || !burger) return;
    nav.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  }
  if (burger) burger.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  if (nav) nav.addEventListener("click", function (e) { if (e.target.closest("a, button")) setMenu(false); });
  doc.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", function () { if (window.innerWidth > 1060) setMenu(false); });

  /* 3. SCROLL-SPY: highlight the nav link of the section in view ----------- */
  var links = $$(".nav__link");
  var sections = links.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
  function spy() {
    var y = window.scrollY + (header ? header.offsetHeight : 80) + window.innerHeight * 0.25;
    var current = sections[0];
    sections.forEach(function (s) { if (s.offsetTop <= y) current = s; });
    // bottom of page → last section
    if (window.innerHeight + window.scrollY >= doc.documentElement.scrollHeight - 4) current = sections[sections.length - 1];
    links.forEach(function (a) { a.classList.toggle("is-active", current && a.getAttribute("href") === "#" + current.id); });
  }
  if (sections.length) {
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", spy);
    spy();
  }

  /* 4. SCROLL REVEAL ------------------------------------------------------- */
  var revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* 5. ORDER MODAL --------------------------------------------------------- */
  var modal = $("#orderModal");
  var form = $("#orderForm");
  if (!modal || !form) return;
  var fService = $("#fService"), fQty = $("#fQty"), fPrice = $("#fPrice"), err = $("#formErr");
  var fItem = $("#fItem"), fItemWrap = $("#fItemWrap"), fQtyLabel = $("#fQtyLabel");
  var title = $("#modal-title");
  var lastFocus = null;

  Object.keys(SERVICES).forEach(function (k) {
    var o = doc.createElement("option");
    o.value = k; o.textContent = SERVICES[k].label;
    fService.appendChild(o);
  });
  Object.keys(ITEMS).forEach(function (k) {
    var o = doc.createElement("option");
    o.value = k; o.textContent = ITEMS[k].label + " — " + fmt0(ITEMS[k].price);
    fItem.appendChild(o);
  });

  function fmt0(n) { return n.toLocaleString("ru-RU").replace(/\u00a0/g, " ") + " ₽"; }
  function fmt(n) { return fmt0(n); }

  /* switch label / unit of the quantity field to match the selected service */
  function syncFields() {
    var s = SERVICES[fService.value];
    var ui = QTY_UI[s.type];
    fQtyLabel.textContent = ui.label;
    fQty.max = ui.max;
    fItemWrap.hidden = s.type !== "items";
    fQty.value = ui.def;
    estimate();
  }

  /* returns { price, detail } or null if quantity is invalid */
  function estimate() {
    var s = SERVICES[fService.value];
    var qty = parseFloat(fQty.value);
    if (!s || !(qty > 0)) { fPrice.textContent = "—"; return null; }
    qty = Math.min(qty, QTY_UI[s.type].max);
    var raw, detail;
    if (s.type === "items") {
      var it = ITEMS[fItem.value] || ITEMS.sofa2;
      raw = it.price * qty;
      detail = it.label + " × " + qty + " шт.";
    } else {
      raw = s.rate * qty;
      detail = s.type === "sash" ? qty + " створок" : qty + " м²";
    }
    var price = Math.max(s.min, Math.round(raw));
    fPrice.textContent = "от " + fmt(price);
    return { price: price, detail: detail };
  }
  fService.addEventListener("change", syncFields);
  fItem.addEventListener("change", estimate);
  fQty.addEventListener("input", estimate);

  function openModal(mode, service) {
    lastFocus = doc.activeElement;
    title.textContent = mode === "calc" ? "Рассчитать стоимость" : "Заказать уборку";
    if (service && SERVICES[service]) fService.value = service;
    err.hidden = true;
    syncFields();
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
    // focus the most relevant field
    setTimeout(function () { (mode === "calc" ? fQty : form.elements.name).focus(); }, 60);
  }
  function closeModal() {
    if (typeof modal.close === "function") modal.close(); else modal.removeAttribute("open");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  doc.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open-order]");
    if (t) { e.preventDefault(); openModal(t.getAttribute("data-open-order"), t.getAttribute("data-service")); }
    if (e.target.closest("[data-close]")) closeModal();
  });
  // click on backdrop closes
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = form.elements.name.value.trim();
    var phone = form.elements.phone.value.trim();
    var digits = phone.replace(/\D/g, "");
    $$(".field", form).forEach(function (f) { f.classList.remove("is-bad"); });
    var bad = [];
    if (name.length < 2) bad.push(form.elements.name);
    if (digits.length < 10) bad.push(form.elements.phone);
    if (bad.length) {
      bad.forEach(function (i) { i.closest(".field").classList.add("is-bad"); });
      err.textContent = "Пожалуйста, укажите имя и корректный номер телефона.";
      err.hidden = false; bad[0].focus();
      return;
    }
    err.hidden = true;
    var s = SERVICES[fService.value];
    var est = estimate();
    var qtyLabel = { area: "Площадь: ", sash: "Окна: ", items: "Мебель: " }[s.type];
    var text = [
      "Здравствуйте! Хочу заказать уборку (LUX CLEAN).",
      "Имя: " + name,
      "Телефон: " + phone,
      "Услуга: " + s.label,
      est ? qtyLabel + est.detail : "",
      est ? "Ориентировочная стоимость: от " + fmt(est.price) : ""
    ].filter(Boolean).join("\\n");
    var url = "https://wa.me/" + WHATSAPP_PHONE + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener");
    closeModal();
  });
})();
