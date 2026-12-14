/* ==========================================================================
   LUX CLEAN — main.js (vanilla, no dependencies)
   1 config · 2 header/nav · 3 scroll-spy · 4 reveal · 5 order modal
   ========================================================================== */
(function () {
  "use strict";

  /* 1. CONFIG — edit here ------------------------------------------------- */
  var WHATSAPP_PHONE = "79663006350";

  /* EXAMPLE RATES — replace with real prices.
     rate = ₽ per m², min = minimum order price in ₽. */
  var SERVICES = {
    vip:     { label: "VIP УБОРКА",        rate: 400, min: 12000 },
    house:   { label: "ДОМА И КОТТЕДЖИ",   rate: 300, min: 15000 },
    general: { label: "ГЕНЕРАЛЬНАЯ УБОРКА", rate: 250, min: 8000 },
    repair:  { label: "ПОСЛЕ РЕМОНТА",     rate: 350, min: 10000 },
    windows: { label: "МЫТЬЁ ОКОН",        rate: 150, min: 3000 },
    sofa:    { label: "ХИМЧИСТКА МЕБЕЛИ",  rate: 200, min: 4000 }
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
  var fService = $("#fService"), fArea = $("#fArea"), fPrice = $("#fPrice"), err = $("#formErr");
  var title = $("#modal-title");
  var lastFocus = null;

  Object.keys(SERVICES).forEach(function (k) {
    var o = doc.createElement("option");
    o.value = k; o.textContent = SERVICES[k].label;
    fService.appendChild(o);
  });

  function fmt(n) { return n.toLocaleString("ru-RU").replace(/\u00a0/g, " ") + " ₽"; }
  function estimate() {
    var s = SERVICES[fService.value];
    var area = parseFloat(fArea.value);
    if (!s || !(area > 0)) { fPrice.textContent = "—"; return null; }
    var price = Math.max(s.min, Math.round(area * s.rate / 100) * 100);
    fPrice.textContent = "от " + fmt(price);
    return price;
  }
  fService.addEventListener("change", estimate);
  fArea.addEventListener("input", estimate);

  function openModal(mode, service) {
    lastFocus = doc.activeElement;
    title.textContent = mode === "calc" ? "Рассчитать стоимость" : "Заказать уборку";
    if (service && SERVICES[service]) fService.value = service;
    err.hidden = true;
    estimate();
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
    // focus the most relevant field
    setTimeout(function () { (mode === "calc" ? fArea : form.elements.name).focus(); }, 60);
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
    var price = estimate();
    var text = [
      "Здравствуйте! Хочу заказать уборку (LUX CLEAN).",
      "Имя: " + name,
      "Телефон: " + phone,
      "Услуга: " + s.label,
      "Площадь: " + (fArea.value || "—") + " м²",
      price ? "Ориентировочная стоимость: от " + fmt(price) : ""
    ].filter(Boolean).join("\n");
    var url = "https://wa.me/" + WHATSAPP_PHONE + "?text=" + encodeURIComponent(text);
    window.open(url, "_blank", "noopener");
    closeModal();
  });
})();
