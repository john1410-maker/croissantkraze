/* ==========================================================================
   CROISSANT KRAZE — SITE LOGIC (vanilla JS, no dependencies)
   --------------------------------------------------------------------------
   All business details (phone, prices, delivery days...) come from
   js/config.js. This file only handles rendering and interactions.
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------------------------------------------------------------------
     0. SETUP + HELPERS
     --------------------------------------------------------------------- */
  const B = window.BIZ || {};
  const menu = Array.isArray(B.menu) ? B.menu : [];
  const delivery = B.delivery || {};
  const slots = Array.isArray(delivery.slots) ? delivery.slots : [];
  const zones = Array.isArray(delivery.zones) ? delivery.zones : [];
  const deliveryFee = Number(delivery.fee) || 0;
  const freeFrom = Number(delivery.freeFrom) || 0;
  const cutoffHour = Number.isFinite(delivery.cutoffHour) ? delivery.cutoffHour : 18;
  const cutoffMinute = Number(delivery.cutoffMinute) || 0;
  const bookingWindow = Number(B.bookingWindow) || 30;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const money = (n) =>
    new Intl.NumberFormat("en-MY", {
      style: "currency",
      currency: "MYR",
      minimumFractionDigits: 2
    }).format(Number(n) || 0);

  const dateMedium = new Intl.DateTimeFormat("en-MY", { weekday: "short", day: "numeric", month: "short" });
  const dateLong = new Intl.DateTimeFormat("en-MY", { weekday: "long", day: "numeric", month: "long" });
  const dateFull = new Intl.DateTimeFormat("en-MY", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: true });

  const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DAY_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const isoDate = (date) =>
    [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");

  const listJoin = (items) => {
    if (items.length <= 1) return items.join("");
    if (items.length === 2) return items.join(" & ");
    return items.slice(0, -1).join(", ") + " & " + items[items.length - 1];
  };

  function formatCutoffTime() {
    const d = new Date(2000, 0, 1, cutoffHour, cutoffMinute, 0);
    return timeFormat.format(d);
  }
  const cutoffTimeLabel = formatCutoffTime();

  /* WhatsApp setup guard -------------------------------------------------- */
  // WhatsApp stays active while config.js holds a valid number (digits, 8–15).
  const rawPhone = String(B.whatsapp || "");
  const phoneDigits = rawPhone.replace(/\D/g, "");
  const hasWhatsApp = !/x/i.test(rawPhone) && /^\d{8,15}$/.test(phoneDigits);

  const waUrl = (text) => "https://wa.me/" + phoneDigits + "?text=" + encodeURIComponent(text);
  const WA_SETUP_MSG = "WhatsApp isn't connected yet — add your number in js/config.js.";

  // wa.me is the universal link: phones open the installed WhatsApp app,
  // computers open WhatsApp Web. We still choose the tab behaviour per device
  // so a phone lands in the app and a laptop keeps this page open alongside it.
  const isMobileDevice =
    /Android|iPhone|iPad|iPod|Windows Phone|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent));

  function openWhatsApp(url) {
    if (isMobileDevice) {
      window.location.href = url; // the app takes over; this page stays in history
      return;
    }

    // Desktop: open WhatsApp Web in a new tab without touching this one.
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function initWhatsAppLinks() {
    $$("[data-wa-link]").forEach((link) => {
      const text = link.dataset.waText || "Hi " + (B.name || "Croissant Kraze") + "! I have a question.";
      if (hasWhatsApp) {
        link.href = waUrl(text);
      } else {
        link.href = "#contact";
      }
      link.addEventListener("click", (event) => {
        if (!hasWhatsApp) {
          event.preventDefault();
          toast(WA_SETUP_MSG);
        }
      });
    });
  }

  /* Toast ----------------------------------------------------------------- */
  let toastTimer;
  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 4200);
  }

  /* ---------------------------------------------------------------------
     1. BUSINESS TEXT FILLED FROM CONFIG
     --------------------------------------------------------------------- */
  function initBusinessText() {
    const daysShort = delivery.days ? delivery.days.map((d) => DAY_SHORT[d]).join(" & ") : "";
    const daysLong = delivery.days ? listJoin(delivery.days.map((d) => DAY_LONG[d])) : "";
    const map = {
      area: B.area,
      hours: B.hours,
      payment: B.payment,
      whatsappDisplay: B.whatsappDisplay,
      daysShort: daysShort ? daysShort + " drops" : "",
      daysLong: daysLong,
      cutoff: cutoffTimeLabel + " the day before delivery"
    };

    $$("[data-biz]").forEach((el) => {
      const value = map[el.dataset.biz];
      if (value) el.textContent = value;
    });

    const setText = (id, value) => {
      const el = document.getElementById(id);
      if (el && value) el.textContent = value;
    };

    setText("delivery-days-text", daysLong ? "Every " + daysLong : "");
    setText("cutoff-detail-text", cutoffTimeLabel + " the day before delivery");
    setText("slots-text", slots.join(" · "));
    setText("ticket-fee", deliveryFee > 0 ? money(deliveryFee) : "Free");
    setText("ticket-free", freeFrom > 0 ? money(freeFrom) : "—");

    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------------------
     2. MENU CARDS
     --------------------------------------------------------------------- */
  function renderMenu() {
    const grid = $("#menu-grid");
    if (!grid) return;

    grid.innerHTML = menu
      .map((item) => {
        const tagClass = String(item.tag).toLowerCase() === "savory" ? "savory" : "sweet";
        const fills = (item.fills || []).map((f) => "<span>" + f + "</span>").join("");
        const altText = item.photoAlt || item.name + " — " + String(item.tag || "").toLowerCase() + " croissant";
        const media = item.photo
          ? '<span class="menu-media__fallback" aria-hidden="true"><svg class="icon"><use href="#i-' + (item.icon || "croissant") + '"></use></svg></span>' +
            '<img class="menu-media__photo" src="' + esc(item.photo) + '" alt="' + esc(altText) + '" loading="lazy" decoding="async">'
          : '<span class="media-tag">Photo placeholder</span>' +
            '<span class="menu-media__plate"><svg class="icon" aria-hidden="true"><use href="#i-' + (item.icon || "croissant") + '"></use></svg></span>';
        return (
          '<article class="menu-card reveal" data-flavour="' + item.id + '">' +
          '<div class="menu-media menu-media--' + (item.tone || "savory") + '">' + media + "</div>" +
          '<div class="menu-card__body">' +
          '<div class="menu-card__head"><h3>' + item.name + '</h3>' +
          '<span class="tag tag--' + tagClass + '">' + item.tag + "</span></div>" +
          '<p class="menu-card__blurb">' + item.blurb + "</p>" +
          '<div class="menu-card__fills">' + fills + "</div>" +
          '<div class="menu-card__foot">' +
          '<span class="price"><small>RM</small>' + Number(item.price).toFixed(2) + "</span>" +
          '<button class="btn btn--ghost btn--sm" type="button" data-add="' + item.id + '">Add to order</button>' +
          "</div></div></article>"
        );
      })
      .join("");
  }

  /* ---------------------------------------------------------------------
     3. ORDER STATE + SUMMARY
     --------------------------------------------------------------------- */
  const qty = {};
  menu.forEach((item) => (qty[item.id] = 0));

  function totals() {
    let count = 0;
    let subtotal = 0;
    menu.forEach((item) => {
      const q = qty[item.id] || 0;
      count += q;
      subtotal += q * Number(item.price);
    });
    const deliveryCost = count === 0 ? 0 : freeFrom === 0 || subtotal >= freeFrom ? 0 : deliveryFee;
    return { count, subtotal, deliveryCost, total: subtotal + deliveryCost };
  }

  function renderOrder() {
    const t = totals();

    // Quantities + disabled states
    menu.forEach((item) => {
      const q = qty[item.id] || 0;
      $$('[data-qty="' + item.id + '"]').forEach((el) => (el.textContent = q));
      $$('[data-id="' + item.id + '"][data-step="-1"]').forEach((btn) => (btn.disabled = q === 0));
      $$('[data-id="' + item.id + '"][data-step="1"]').forEach((btn) => (btn.disabled = q >= 20));
    });

    // Summary line items
    const list = $("#summary-list");
    if (list) {
      const selected = menu.filter((item) => qty[item.id] > 0);
      if (selected.length === 0) {
        list.innerHTML =
          '<li class="summary-empty"><svg class="icon"><use href="#i-croissant"></use></svg>' +
          "Your box is empty. Add a croissant to see the total.</li>";
      } else {
        list.innerHTML = selected
          .map(
            (item) =>
              '<li class="summary-item"><span class="summary-item__name"><span class="qty">' +
              qty[item.id] +
              "×</span> " +
              item.name +
              '</span><span class="line-total">' +
              money(qty[item.id] * Number(item.price)) +
              "</span></li>"
          )
          .join("");
      }
    }

    const countEl = $("#summary-count");
    if (countEl) countEl.textContent = t.count + (t.count === 1 ? " item" : " items");

    const subtotalEl = $("#subtotal");
    if (subtotalEl) subtotalEl.textContent = money(t.subtotal);
    const feeEl = $("#delivery-fee");
    if (feeEl) feeEl.textContent = t.count === 0 ? "—" : t.deliveryCost === 0 ? "Free" : money(t.deliveryCost);
    const totalEl = $("#total");
    if (totalEl) totalEl.textContent = money(t.total);

    // Free delivery progress
    const progress = $("#free-progress");
    if (progress) {
      if (t.count === 0 || feeDeliverFreeDisabled()) {
        progress.hidden = true;
      } else {
        progress.hidden = false;
        const remaining = freeFrom - t.subtotal;
        const text = $("#free-progress-text");
        const fill = $("#free-progress-fill");
        const done = remaining <= 0;
        progress.classList.toggle("free-progress--done", done);
        if (text) {
          text.textContent = done
            ? "Free delivery unlocked — nice work 🎉"
            : "Add " + money(remaining) + " more for free delivery";
        }
        if (fill) fill.style.width = Math.min(100, (t.subtotal / freeFrom) * 100) + "%";
      }
    }

    // Disable submit buttons until there is something to order
    ["send-order", "send-order-mobile"].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = t.count === 0;
    });

    const itemsError = $("#items-error");
    if (itemsError && t.count > 0) itemsError.hidden = true;
  }

  function feeDeliverFreeDisabled() {
    return freeFrom === 0 || deliveryFee === 0;
  }

  function changeQty(id, delta) {
    if (!(id in qty)) return;
    qty[id] = Math.max(0, Math.min(20, qty[id] + delta));
    renderOrder();
  }

  function addToOrder(id) {
    if (!(id in qty)) return;
    qty[id] = Math.min(20, qty[id] + 1);
    renderOrder();
    const item = menu.find((entry) => entry.id === id);
    toast((item ? item.name : "Croissant") + " added — " + totals().count + " in your box");
  }

  function renderOrderItems() {
    const wrap = $("#order-items");
    if (!wrap) return;
    wrap.innerHTML = menu
      .map(
        (item) =>
          '<div class="order-row">' +
          '<div class="order-row__info"><strong>' + item.name + '</strong><small>' + money(item.price) + " each</small></div>" +
          '<div class="stepper">' +
          '<button class="stepper__btn" type="button" data-step="-1" data-id="' + item.id + '" aria-label="Remove one ' + item.name + '" disabled>&minus;</button>' +
          '<span class="stepper__qty" data-qty="' + item.id + '" aria-live="polite">0</span>' +
          '<button class="stepper__btn" type="button" data-step="1" data-id="' + item.id + '" aria-label="Add one ' + item.name + '">+</button>' +
          "</div></div>"
      )
      .join("");
  }

  /* ---------------------------------------------------------------------
     4. DELIVERY DATES + LIVE COUNTDOWN
     --------------------------------------------------------------------- */
  function getDeliveryOptions(limit) {
    const days = Array.isArray(delivery.days) ? delivery.days : [];
    const now = new Date();
    const options = [];
    const maxOffset = Math.max(bookingWindow, 7);

    for (let offset = 0; offset <= maxOffset && options.length < limit; offset++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
      if (!days.includes(date.getDay())) continue;

      // Cutoff = the day BEFORE delivery, at the configured time.
      const cutoff = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate() - 1,
        cutoffHour,
        cutoffMinute,
        0,
        0
      );
      if (cutoff.getTime() <= now.getTime()) continue;

      options.push({ date, cutoff });
    }
    return options;
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value != null) el.textContent = value;
  }

  function refreshDeliveryStatus() {
    const options = getDeliveryOptions(1);
    const pill = $("#status-pill");
    const label = $("#delivery-status-label");
    const countdown = $("#countdown");

    if (!options.length) {
      setText("delivery-status-label", "Message us");
      setText("next-delivery-long", "No drop scheduled right now");
      setText("cutoff-text", "Message us for the next delivery date");
      setText("announcement-date", "To be announced");
      setText("announcement-cutoff", "message us on WhatsApp");
      if (countdown) countdown.hidden = true;
      if (pill) pill.classList.remove("status--closing");
      return;
    }

    const next = options[0];
    const diff = Math.max(0, next.cutoff.getTime() - Date.now());
    const totalMinutes = Math.floor(diff / 60000);
    const days = Math.floor(totalMinutes / 1440);
    const hours = Math.floor((totalMinutes % 1440) / 60);
    const mins = totalMinutes % 60;
    const closingSoon = diff > 0 && diff <= 6 * 60 * 60 * 1000;

    if (countdown) countdown.hidden = false;
    setText("cd-days", String(days).padStart(2, "0"));
    setText("cd-hours", String(hours).padStart(2, "0"));
    setText("cd-mins", String(mins).padStart(2, "0"));

    setText("next-delivery-long", dateFull.format(next.date));
    setText("cutoff-text", dateLong.format(next.cutoff) + ", " + timeFormat.format(next.cutoff));
    setText("announcement-date", dateMedium.format(next.date));
    setText("announcement-cutoff", dateMedium.format(next.cutoff) + ", " + timeFormat.format(next.cutoff));

    if (pill) pill.classList.toggle("status--closing", closingSoon);
    if (label) label.textContent = closingSoon ? "Closing soon" : "Taking orders";
  }

  /* ---------------------------------------------------------------------
     5. ORDER FORM — selects, validation, WhatsApp message
     --------------------------------------------------------------------- */
  const orderFields = {
    name: $("#name"),
    phone: $("#phone"),
    zone: $("#zone"),
    address: $("#address"),
    date: $("#delivery-date"),
    slot: $("#delivery-slot")
  };

  const esc = (value) =>
    String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function renderZones() {
    const wrap = $("#zones");
    if (!wrap) return;
    wrap.innerHTML = zones.length
      ? zones
          .map(
            (zone) =>
              '<div class="zone"><svg class="icon" aria-hidden="true"><use href="#i-pin"></use></svg>' +
              "<div><strong>" + esc(zone.name) + "</strong>" +
              (zone.note ? "<span>" + esc(zone.note) + "</span>" : "") +
              "</div></div>"
          )
          .join("")
      : '<div class="zone"><svg class="icon"><use href="#i-pin"></use></svg><div><strong>Message us for drop-off options</strong><span>We will find a spot near you.</span></div></div>';
  }

  function populateOrderSelects() {
    const dateSelect = $("#delivery-date");
    const slotSelect = $("#delivery-slot");
    const zoneSelect = $("#zone");
    if (!dateSelect || !slotSelect || !zoneSelect) return;

    const options = getDeliveryOptions(4);

    zoneSelect.innerHTML =
      '<option value="">Choose a campus drop-off point</option>' +
      zones.map((zone) => '<option value="' + esc(zone.name) + '">' + esc(zone.name) + "</option>").join("") +
      '<option value="Other">Other / not listed (we will confirm on WhatsApp)</option>';

    dateSelect.innerHTML =
      '<option value="">Choose a delivery day</option>' +
      options.map((option) => '<option value="' + isoDate(option.date) + '">' + dateMedium.format(option.date) + "</option>").join("");
    dateSelect.disabled = options.length === 0;

    slotSelect.innerHTML =
      '<option value="">Choose a time slot</option>' +
      slots.map((slot) => '<option value="' + esc(slot) + '">' + esc(slot) + "</option>").join("");
  }

  function readForm() {
    const dateSelect = $("#delivery-date");
    const selectedDate = dateSelect && dateSelect.selectedOptions[0];
    return {
      name: $("#name") ? $("#name").value.trim() : "",
      phone: $("#phone") ? $("#phone").value.trim() : "",
      zone: $("#zone") ? $("#zone").value : "",
      address: $("#address") ? $("#address").value.trim() : "",
      date: dateSelect ? dateSelect.value : "",
      dateLabel: selectedDate && selectedDate.value ? selectedDate.textContent : "",
      slot: $("#delivery-slot") ? $("#delivery-slot").value : "",
      notes: $("#notes") ? $("#notes").value.trim() : ""
    };
  }

  function clearFieldError(key) {
    const input = orderFields[key];
    if (input) input.removeAttribute("aria-invalid");
    const error = document.getElementById("err-" + key);
    if (error) error.hidden = true;
  }

  function clearAllErrors() {
    Object.keys(orderFields).forEach(clearFieldError);
    const itemsError = $("#items-error");
    if (itemsError) itemsError.hidden = true;
  }

  function validateOrder() {
    clearAllErrors();
    const t = totals();
    let firstInvalid = null;

    const showError = (key, message) => {
      const input = orderFields[key];
      const error = document.getElementById("err-" + key);
      if (input) {
        input.setAttribute("aria-invalid", "true");
        if (!firstInvalid) firstInvalid = input;
      }
      if (error) {
        error.textContent = message;
        error.hidden = false;
      }
    };

    if (t.count === 0) {
      const itemsError = $("#items-error");
      if (itemsError) itemsError.hidden = false;
    }

    const name = $("#name") ? $("#name").value.trim() : "";
    if (name.length < 2) showError("name", "Please enter your full name.");

    const digits = ($("#phone") ? $("#phone").value : "").replace(/\D/g, "");
    if (digits.length < 8) showError("phone", "Enter a valid WhatsApp number (at least 8 digits).");

    if (!$("#zone") || !$("#zone").value) showError("zone", "Choose where you would like to meet us.");

    if (!$("#address") || $("#address").value.trim().length < 4) {
      showError("address", "Add a landmark, block or room number so we can find you.");
    }

    if (!$("#delivery-date") || !$("#delivery-date").value) showError("date", "Choose a delivery day.");

    if (!$("#delivery-slot") || !$("#delivery-slot").value) showError("slot", "Choose a time slot.");

    return { ok: t.count > 0 && !firstInvalid, firstInvalid };
  }

  function buildOrderMessage(data) {
    const t = totals();
    const selected = menu.filter((item) => qty[item.id] > 0);
    const lines = ["Hi " + (B.name || "Croissant Kraze") + "! I'd like to place an order. 🥐", "", "*ORDER*"];

    if (selected.length === 0) {
      lines.push("(no flavours selected yet)");
    } else {
      selected.forEach((item) => {
        lines.push("• " + qty[item.id] + " × " + item.name + " — " + money(qty[item.id] * Number(item.price)));
      });
    }

    lines.push("");
    lines.push("Subtotal: " + money(t.subtotal));
    lines.push("Delivery: " + (t.deliveryCost === 0 ? "Free" : money(t.deliveryCost)));
    lines.push("*Total: " + money(t.total) + "*");
    lines.push("");
    lines.push("*Name:* " + (data.name || "—"));
    lines.push("*WhatsApp:* " + (data.phone || "—"));
    lines.push("*Deliver to:* " + (data.zone || "—") + (data.address ? " — " + data.address : ""));
    lines.push("*When:* " + ((data.dateLabel || "—") + (data.slot ? ", " + data.slot : "")));
    if (data.notes) lines.push("*Notes:* " + data.notes);
    lines.push("", "Thank you!");

    return lines.join("\n");
  }

  function fallbackCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      toast("Order copied — paste it into WhatsApp.");
    } catch (error) {
      toast("Couldn't copy automatically — please select the text manually.");
    }
    document.body.removeChild(area);
  }

  function copyOrder(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => toast("Order copied — paste it into WhatsApp."))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function showOrderStatus(message) {
    const el = $("#order-status");
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }

  function initOrderEvents() {
    Object.keys(orderFields).forEach((key) => {
      const input = orderFields[key];
      if (!input) return;
      input.addEventListener("input", () => clearFieldError(key));
      input.addEventListener("change", () => clearFieldError(key));
    });

    document.addEventListener("click", (event) => {
      const addBtn = event.target.closest("[data-add]");
      if (addBtn) {
        addToOrder(addBtn.dataset.add);
        const original = addBtn.textContent;
        addBtn.textContent = "Added ✓";
        addBtn.disabled = true;
        setTimeout(() => {
          addBtn.textContent = original;
          addBtn.disabled = false;
        }, 1200);
        return;
      }

      const stepBtn = event.target.closest("[data-step]");
      if (stepBtn) {
        changeQty(stepBtn.dataset.id, Number(stepBtn.dataset.step));
      }
    });

    const form = $("#order-form");
    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const result = validateOrder();

        if (!result.ok) {
          toast("Please check the highlighted fields.");
          if (result.firstInvalid) {
            result.firstInvalid.focus();
          } else {
            const firstAdd = $("#order-items [data-step='1']");
            if (firstAdd) firstAdd.focus();
          }
          return;
        }

        const message = buildOrderMessage(readForm());

        if (hasWhatsApp) {
          openWhatsApp(waUrl(message));
          showOrderStatus(
            isMobileDevice
              ? "Opening WhatsApp — tap Send in the chat to confirm your order."
              : "WhatsApp Web opened in a new tab — press Send in the chat to confirm your order. Nothing opened? Message us at " +
                (B.whatsappDisplay || phoneDigits) +
                "."
          );
          toast("WhatsApp opened — hit send to confirm 🥐");
        } else {
          copyOrder(message);
          showOrderStatus("WhatsApp isn't connected yet. Your order was copied — add your number in js/config.js.");
          toast(WA_SETUP_MSG);
        }
      });
    }

    ["copy-order", "copy-order-mobile"].forEach((id) => {
      const button = document.getElementById(id);
      if (!button) return;
      button.addEventListener("click", () => {
        if (totals().count === 0) {
          toast("Add a croissant to your box first 🥐");
          return;
        }
        copyOrder(buildOrderMessage(readForm()));
      });
    });
  }

  /* ---------------------------------------------------------------------
     6. NAVIGATION, HEADER, REVEAL ANIMATIONS
     --------------------------------------------------------------------- */
  function initNav() {
    const toggle = $(".nav-toggle");
    const nav = $("#primary-nav");
    if (!toggle || !nav) return;

    const closeNav = () => {
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    };

    toggle.addEventListener("click", () => {
      const isOpen = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) closeNav();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 920) closeNav();
    });
  }

  function initHeaderShadow() {
    const header = $("#site-header");
    if (!header) return;
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initReveal() {
    const elements = $$(".reveal");
    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!("IntersectionObserver" in window) || reduceMotion) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* Broken-image fallback: hide the photo so the tinted frame and
     illustration behind it show instead. */
  function initImageFallback() {
    $$(".hero__photo, .menu-media__photo").forEach((img) => {
      const markMissing = () => img.classList.add("is-missing");
      if (img.complete && img.naturalWidth === 0) markMissing();
      img.addEventListener("error", markMissing);
    });
  }

  /* ---------------------------------------------------------------------
     7. START
     --------------------------------------------------------------------- */
  renderMenu();
  renderOrderItems();
  initBusinessText();
  renderZones();
  populateOrderSelects();
  refreshDeliveryStatus();
  renderOrder();
  initWhatsAppLinks();
  initOrderEvents();
  initImageFallback();
  initNav();
  initHeaderShadow();
  initReveal();
  setInterval(refreshDeliveryStatus, 30000);

  // Expose a tiny debug helper in the console (handy when editing config.js):
  // CroissantKraze.whatsappStatus()
  window.CroissantKraze = {
    whatsappStatus: () =>
      hasWhatsApp
        ? "WhatsApp number looks valid: " + phoneDigits
        : "WhatsApp number missing — set BIZ.whatsapp in js/config.js to digits only (e.g. 60123456789)."
  };
})();
