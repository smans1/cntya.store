/* Render komponen DOM, Bottom Sheet, Modal, dan Form Detail Pembayaran */
window.CNTYAA = window.CNTYAA || {};

(function () {
  const {
    CONFIG,
    OUTLETS,
    CATEGORIES,
    SORT_OPTIONS,
    CUSTOM_OPTIONS,
    MENU_ITEMS,
    BUNDLE_POOLS,
    state,
    getSelectedOutlet,
    getMenuArt,
    getUiIcon,
    formatRp,
    formatDrinkOptions,
    generateTimeSlots,
    getCartTotals,
    getSingleItemValidation,
  } = window.CNTYAA;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderMenuMedia(item) {
    const fallbackArt = getMenuArt(item.art);
    if (!item.image) return fallbackArt;
    return (
      '<img class="menu-img" src="' +
      escapeHtml(item.image) +
      '" alt="' +
      escapeHtml(item.name) +
      '" loading="lazy" decoding="async" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'flex\';" />' +
      '<span class="menu-art-fallback" style="display:none;">' +
      fallbackArt +
      "</span>"
    );
  }

  let toastTimer = null;
  window.CNTYAA.showToast = function (msg) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2400);
  };

  /* Theme */
  window.CNTYAA.applyTheme = function () {
    document.documentElement.setAttribute("data-theme", state.theme);
    const isDark = state.theme === "dark";
    const slot = document.getElementById("themeIconSlot");
    if (slot) slot.innerHTML = getUiIcon(isDark ? "sun" : "moon");
    const sw = document.getElementById("drawerThemeSwitch");
    if (sw) sw.setAttribute("aria-checked", String(isDark));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#0c1714" : "#164035");
  };

  /* Overlay manager */
  const OVERLAY_IDS = [
    "drawer",
    "outletSheet",
    "sortSheet",
    "productSheet",
    "bundleSheet",
    "cartSheet",
    "summaryModal",
    "outletWarningModal",
    "switchOutletModal",
    "infoModal",
  ];

  window.CNTYAA.closeAllOverlays = function () {
    OVERLAY_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.classList.remove("is-open");
        el.setAttribute("aria-hidden", "true");
      }
    });
    const bd = document.getElementById("backdrop");
    bd.classList.remove("is-open");
    setTimeout(() => {
      if (!document.querySelector(".is-open#drawer, .sheet.is-open, .modal.is-open")) {
        bd.hidden = true;
      }
    }, 200);
    document.body.classList.remove("no-scroll");
  };

  window.CNTYAA.openOverlay = function (id) {
    OVERLAY_IDS.forEach((otherId) => {
      if (otherId !== id) {
        const other = document.getElementById(otherId);
        if (other) {
          other.classList.remove("is-open");
          other.setAttribute("aria-hidden", "true");
        }
      }
    });
    const bd = document.getElementById("backdrop");
    bd.hidden = false;
    requestAnimationFrame(() => bd.classList.add("is-open"));
    const target = document.getElementById(id);
    if (target) {
      target.classList.add("is-open");
      target.setAttribute("aria-hidden", "false");
    }
    document.body.classList.add("no-scroll");
  };

  /* Outlet Bar */
  window.CNTYAA.renderOutletBar = function () {
    const outlet = getSelectedOutlet();
    const bar = document.getElementById("outletBar");
    const nameEl = document.getElementById("outletBarName");
    const labelEl = document.getElementById("outletBarLabel");
    const actionEl = document.getElementById("outletBarAction");

    if (outlet) {
      bar.classList.remove("is-empty");
      labelEl.textContent = "Outlet aktif · " + outlet.area;
      nameEl.textContent = outlet.name;
      actionEl.textContent = "Ganti";
    } else {
      bar.classList.add("is-empty");
      labelEl.textContent = "Wajib dipilih sebelum memesan";
      nameEl.textContent = "Pilih outlet Kopi Kenangan";
      actionEl.textContent = "Pilih";
    }
  };

  /* Category Pills */
  window.CNTYAA.renderCategoryPills = function () {
    const wrap = document.getElementById("categoryPills");
    wrap.innerHTML = CATEGORIES.map((cat) => {
      const active = state.activeCategory === cat.id;
      return (
        '<button type="button" role="tab" aria-selected="' +
        active +
        '" class="cat-pill' +
        (active ? " is-active" : "") +
        '" data-cat="' +
        cat.id +
        '">' +
        escapeHtml(cat.label) +
        "</button>"
      );
    }).join("");
  };

  /* Segmented Tabs */
  window.CNTYAA.syncSegmentedTabs = function () {
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      const active = btn.dataset.type === state.activeType;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
  };

  /* Filtered Menu */
  function getFilteredItems() {
    const q = state.searchQuery.trim().toLowerCase();
    const list = MENU_ITEMS.filter((item) => {
      if (state.activeType !== "all" && item.type !== state.activeType) return false;
      if (state.activeCategory !== "all" && item.category !== state.activeCategory) return false;
      if (q) {
        const hay = (item.name + " " + item.desc + " " + item.category).toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (state.sortBy === "price-asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === "price-desc") {
      list.sort((a, b) => b.price - a.price);
    } else if (state.sortBy === "name-asc") {
      list.sort((a, b) => a.name.localeCompare(b.name, "id"));
    }

    return list;
  }

  window.CNTYAA.renderMenuGrid = function () {
    const items = getFilteredItems();
    const grid = document.getElementById("menuGrid");
    const empty = document.getElementById("emptyState");
    const countEl = document.getElementById("catalogCount");
    const titleEl = document.getElementById("catalogTitle");

    const catObj = CATEGORIES.find((c) => c.id === state.activeCategory);
    titleEl.textContent =
      state.activeCategory === "all"
        ? "Menu Kopi Kenangan"
        : "Menu " + (catObj ? catObj.label : "");
    countEl.textContent = items.length + " item";

    if (items.length === 0) {
      grid.innerHTML = "";
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    const catLabelMap = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

    grid.innerHTML = items
      .map((item) => {
        const badgeHtml = item.badge
          ? '<span class="card-badge ' +
            (item.type === "bundle" ? "badge-bundle" : "badge-best") +
            '">' +
            escapeHtml(item.badge) +
            "</span>"
          : "";
        const strikeHtml = item.strikePrice
          ? '<span class="menu-strike">' + formatRp(item.strikePrice) + "</span>"
          : "";

        return (
          '<article class="menu-card" data-item-id="' +
          item.id +
          '">' +
          '<div class="menu-card-media" data-action="detail" data-item-id="' +
          item.id +
          '">' +
          badgeHtml +
          renderMenuMedia(item) +
          "</div>" +
          '<div class="menu-card-body">' +
          '<span class="menu-card-cat">' +
          escapeHtml(catLabelMap[item.category] || item.category) +
          "</span>" +
          '<h4 class="menu-card-title" data-action="detail" data-item-id="' +
          item.id +
          '">' +
          escapeHtml(item.name) +
          "</h4>" +
          '<p class="menu-card-desc">' +
          escapeHtml(item.desc) +
          "</p>" +
          '<div class="menu-card-foot">' +
          '<div class="price-block">' +
          '<span class="menu-price">' +
          formatRp(item.price) +
          "</span>" +
          strikeHtml +
          "</div>" +
          '<button type="button" class="add-mini-btn" data-action="quick-add" data-item-id="' +
          item.id +
          '" aria-label="Tambah ' +
          escapeHtml(item.name) +
          '">+</button>' +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  };

  /* Cart Badges & Floating Bar */
  window.CNTYAA.renderCartIndicators = function () {
    const totals = getCartTotals();
    const badge = document.getElementById("headerCartBadge");
    const floatWrap = document.getElementById("floatingCartWrap");
    const fcMeta = document.getElementById("fcMeta");
    const fcTotal = document.getElementById("fcTotal");
    const outlet = getSelectedOutlet();

    if (totals.totalQty > 0) {
      badge.hidden = false;
      badge.textContent = String(totals.totalQty);
      floatWrap.hidden = false;
      const shortOutlet = outlet ? outlet.name.replace("Kopi Kenangan - ", "") : "Kopi Kenangan";
      fcMeta.textContent = totals.totalQty + " item · " + shortOutlet;
      fcTotal.textContent = formatRp(totals.total);
    } else {
      badge.hidden = true;
      floatWrap.hidden = true;
    }
  };

  /* Outlet Sheet */
  window.CNTYAA.renderOutletSheet = function (filterText) {
    const q = (filterText || "").trim().toLowerCase();
    const list = document.getElementById("outletList");
    const filtered = OUTLETS.filter((o) => {
      if (!q) return true;
      return (
        o.name +
        " " +
        o.area +
        " " +
        (o.province || "") +
        " " +
        o.address +
        " " +
        (o.hours || "")
      )
        .toLowerCase()
        .includes(q);
    });

    if (filtered.length === 0) {
      list.innerHTML = '<p class="modal-text">Outlet tidak ditemukan. Coba kata kunci lain.</p>';
      return;
    }

    const visibleItems = filtered.slice(0, 120);
    const extraNote =
      filtered.length > visibleItems.length
        ? '<p class="modal-text" style="margin-top:8px;font-size:12px;opacity:0.8;">Menampilkan ' +
          visibleItems.length +
          " dari " +
          filtered.length +
          " outlet. Ketik nama kota, jalan, atau outlet untuk mempersempit.</p>"
        : "";

    list.innerHTML =
      visibleItems
        .map((o) => {
          const selected = o.id === state.selectedOutletId;
          const metaParts = [o.area, o.address];
          if (o.hours) metaParts.push("Jam: " + o.hours);
          return (
            '<button type="button" class="outlet-card' +
            (selected ? " is-selected" : "") +
            '" data-outlet-id="' +
            o.id +
            '">' +
            "<div>" +
            "<strong>" +
            escapeHtml(o.name) +
            "</strong>" +
            "<span>" +
            escapeHtml(metaParts.join(" · ")) +
            "</span>" +
            "</div>" +
            '<span class="outlet-check" aria-hidden="true">&#10003;</span>' +
            "</button>"
          );
        })
        .join("") + extraNote;
  };

  /* Sort Sheet */
  window.CNTYAA.renderSortSheet = function () {
    const list = document.getElementById("sortList");
    list.innerHTML = SORT_OPTIONS.map((opt) => {
      const active = opt.id === state.sortBy;
      return (
        '<button type="button" class="option-row' +
        (active ? " is-active" : "") +
        '" data-sort-id="' +
        opt.id +
        '">' +
        "<span>" +
        escapeHtml(opt.label) +
        "</span>" +
        (active ? "<span>&#10003;</span>" : "") +
        "</button>"
      );
    }).join("");
    const activeOpt = SORT_OPTIONS.find((s) => s.id === state.sortBy);
    document.getElementById("sortBtnLabel").textContent =
      state.sortBy === "default" ? "Urut" : activeOpt.label.split(" ")[0];
  };

  /* Product Detail Sheet */
  window.CNTYAA.renderProductDetail = function (item, draft) {
    document.getElementById("pdName").textContent = item.name;
    document.getElementById("pdQtyVal").textContent = String(draft.qty);

    const body = document.getElementById("productSheetBody");
    const sizeAdd = draft.size === "Large" ? Number(CONFIG.largePriceDiff) || 6000 : 0;
    const toppingPrice = draft.topping ? draft.topping.price : 0;
    const unitPrice = item.price + sizeAdd + toppingPrice;

    let customHtml = "";

    if (item.customKind === "drink") {
      const servings = item.allowHot ? CUSTOM_OPTIONS.servings : ["Ice"];
      customHtml +=
        '<div class="custom-group">' +
        '<span class="custom-label">Ukuran</span>' +
        '<div class="chip-row">' +
        CUSTOM_OPTIONS.sizes
          .map(
            (sz) =>
              '<button type="button" class="choice-chip' +
              (draft.size === sz.id ? " is-active" : "") +
              '" data-pd-field="size" data-pd-val="' +
              sz.id +
              '">' +
              sz.label +
              ((sz.id === "Large" ? Number(CONFIG.largePriceDiff) || 0 : sz.add) > 0 ? " (+" + formatRp(sz.id === "Large" ? Number(CONFIG.largePriceDiff) || 0 : sz.add) + ")" : "") +
              "</button>"
          )
          .join("") +
        "</div></div>";

      customHtml +=
        '<div class="custom-group">' +
        '<span class="custom-label">Penyajian</span>' +
        '<div class="chip-row">' +
        servings
          .map(
            (sv) =>
              '<button type="button" class="choice-chip' +
              (draft.serving === sv ? " is-active" : "") +
              '" data-pd-field="serving" data-pd-val="' +
              sv +
              '">' +
              sv +
              "</button>"
          )
          .join("") +
        "</div></div>";

      customHtml +=
        '<div class="custom-group">' +
        '<span class="custom-label">Level Gula</span>' +
        '<div class="chip-row">' +
        CUSTOM_OPTIONS.sugars
          .map(
            (sg) =>
              '<button type="button" class="choice-chip' +
              (draft.sugar === sg ? " is-active" : "") +
              '" data-pd-field="sugar" data-pd-val="' +
              sg +
              '">' +
              sg +
              "</button>"
          )
          .join("") +
        "</div></div>";

      if (draft.serving === "Ice") {
        customHtml +=
          '<div class="custom-group">' +
          '<span class="custom-label">Level Es</span>' +
          '<div class="chip-row">' +
          CUSTOM_OPTIONS.ices
            .map(
              (ic) =>
                '<button type="button" class="choice-chip' +
                (draft.ice === ic ? " is-active" : "") +
                '" data-pd-field="ice" data-pd-val="' +
                ic +
                '">' +
                ic +
                "</button>"
            )
            .join("") +
          "</div></div>";
      }

      customHtml +=
        '<div class="custom-group">' +
        '<span class="custom-label">Topping (Opsional)</span>' +
        '<div class="chip-row">' +
        CUSTOM_OPTIONS.toppings
          .map(
            (tp) =>
              '<button type="button" class="choice-chip' +
              (draft.topping.id === tp.id ? " is-active" : "") +
              '" data-pd-field="topping" data-pd-val="' +
              tp.id +
              '">' +
              tp.label +
              (tp.price > 0 ? " (+" + formatRp(tp.price) + ")" : "") +
              "</button>"
          )
          .join("") +
        "</div></div>";
    } else {
      customHtml +=
        '<div class="custom-group">' +
        '<span class="custom-label">Penyajian</span>' +
        '<div class="chip-row">' +
        CUSTOM_OPTIONS.foodWarm
          .map(
            (fw) =>
              '<button type="button" class="choice-chip' +
              (draft.foodWarm === fw ? " is-active" : "") +
              '" data-pd-field="foodWarm" data-pd-val="' +
              fw +
              '">' +
              fw +
              "</button>"
          )
          .join("") +
        "</div></div>";
    }

    body.innerHTML =
      '<div class="pd-preview">' +
      '<div class="pd-art">' +
      renderMenuMedia(item) +
      "</div>" +
      '<div class="pd-info">' +
      "<p>" +
      escapeHtml(item.desc) +
      "</p>" +
      "<strong>" +
      formatRp(unitPrice) +
      "</strong>" +
      "</div></div>" +
      customHtml;

    document.getElementById("pdAddBtn").textContent =
      "Tambah · " + formatRp(unitPrice * draft.qty);
  };

  /* Bundle Sheet */
  window.CNTYAA.renderBundleSheet = function (item, selections) {
    document.getElementById("bdName").textContent = item.name;
    document.getElementById("bdSub").textContent =
      item.desc + " (" + formatRp(item.price) + ")";

    const body = document.getElementById("bundleSheetBody");
    body.innerHTML = item.slots
      .map((slot, idx) => {
        const pool = BUNDLE_POOLS[slot.pool] || [];
        return (
          '<div class="bundle-slot">' +
          '<div class="bundle-slot-head"><strong>' +
          escapeHtml(slot.label) +
          "</strong><span>Pilih 1</span></div>" +
          '<div class="chip-row">' +
          pool
            .map((choice) => {
              const active = selections[idx] === choice;
              return (
                '<button type="button" class="choice-chip' +
                (active ? " is-active" : "") +
                '" data-bd-slot="' +
                idx +
                '" data-bd-val="' +
                escapeHtml(choice) +
                '">' +
                escapeHtml(choice) +
                "</button>"
              );
            })
            .join("") +
          "</div></div>"
        );
      })
      .join("");

    document.getElementById("bdAddBtn").textContent =
      "Tambah Paket · " + formatRp(item.price);
  };

  /* Cart Sheet — Detail Pembayaran TEPAT 5 kolom */
  window.CNTYAA.renderCartSheet = function () {
    const body = document.getElementById("cartSheetBody");
    const foot = document.getElementById("cartSheetFoot");
    const sub = document.getElementById("cartOutletSub");
    const outlet = getSelectedOutlet();

    sub.textContent = outlet ? outlet.name : "Belum ada outlet dipilih";

    if (state.cart.length === 0) {
      foot.hidden = true;
      body.innerHTML =
        '<div class="empty-state">' +
        '<p class="empty-title">Keranjang masih kosong</p>' +
        '<p class="empty-desc">Pilih outlet Kopi Kenangan lalu tambahkan menu favoritmu.</p>' +
        '<button type="button" class="btn btn-primary" data-close="cartSheet">Jelajahi Menu</button>' +
        "</div>";
      return;
    }

    foot.hidden = false;
    const totals = getCartTotals();
    const singleCheck = getSingleItemValidation();
    const checkoutBtn = document.getElementById("btnCheckout");
    if (checkoutBtn) {
      checkoutBtn.dataset.minSingleBlocked = singleCheck.isValid ? "0" : "1";
      checkoutBtn.style.opacity = singleCheck.isValid ? "" : "0.65";
    }
    const c = state.checkout;
    const timeSlots = generateTimeSlots(CONFIG.scheduleIntervalMinutes);

    const itemsHtml = state.cart
      .map(
        (item) =>
          '<div class="cart-item">' +
          '<div class="cart-item-top">' +
          "<div>" +
          '<h4 class="cart-item-title">' +
          escapeHtml(item.name) +
          "</h4>" +
          (item.metaText
            ? '<p class="cart-item-meta">' + escapeHtml(item.metaText) + "</p>"
            : "") +
          "</div>" +
          '<button type="button" class="cart-remove" data-cart-remove="' +
          escapeHtml(item.key) +
          '">Hapus</button>' +
          "</div>" +
          '<div class="cart-item-bottom">' +
          '<span class="cart-item-price">' +
          formatRp(item.unitPrice * item.qty) +
          "</span>" +
          '<div class="qty-control">' +
          '<button type="button" class="qty-btn" data-cart-dec="' +
          escapeHtml(item.key) +
          '" aria-label="Kurangi">&minus;</button>' +
          '<span class="qty-val">' +
          item.qty +
          "</span>" +
          '<button type="button" class="qty-btn" data-cart-inc="' +
          escapeHtml(item.key) +
          '" aria-label="Tambah">+</button>' +
          "</div></div></div>"
      )
      .join("");

    const tzButtons = CONFIG.timezones
      .map(
        (tz) =>
          '<button type="button" class="tz-btn' +
          (c.timezone === tz ? " is-active" : "") +
          '" data-tz="' +
          tz +
          '">' +
          tz +
          "</button>"
      )
      .join("");

    const slotOptions = timeSlots
      .map(
        (t) =>
          '<option value="' +
          t +
          '"' +
          (c.scheduleTime === t ? " selected" : "") +
          ">" +
          t +
          " " +
          c.timezone +
          "</option>"
      )
      .join("");

    const scheduleHtml =
      c.pickupMode === "schedule"
        ? '<div class="schedule-box" id="scheduleBox">' +
          '<div class="tz-row" role="group" aria-label="Zona waktu">' +
          tzButtons +
          "</div>" +
          '<select class="form-select" id="checkoutTimeSelect" aria-label="Pilih waktu pickup">' +
          slotOptions +
          "</select></div>"
        : "";

    body.innerHTML =
      '<div class="cart-items">' +
      itemsHtml +
      "</div>" +
      '<div class="payment-section">' +
      '<h4 class="section-mini-title">Detail Pembayaran</h4>' +
      // 1. Nama Pemesan
      '<div class="form-group">' +
      '<label class="form-label" for="checkoutName">Nama Pemesan <span class="req">*</span></label>' +
      '<input type="text" class="form-input" id="checkoutName" placeholder="Masukkan nama pemesan" value="' +
      escapeHtml(c.name) +
      '" />' +
      '<span class="form-error" id="errName" hidden>Nama pemesan wajib diisi.</span>' +
      "</div>" +
      // 2. No. WA (Opsional)
      '<div class="form-group">' +
      '<label class="form-label" for="checkoutWa">No. WA <span class="opt">(Opsional)</span></label>' +
      '<input type="tel" class="form-input" id="checkoutWa" placeholder="08xxxxxxxxxx" value="' +
      escapeHtml(c.wa) +
      '" />' +
      "</div>" +
      // 3. Waktu Pickup (Pickup Sekarang / Atur Jadwal + WIB/WITA/WIT + dropdown 30 menit)
      '<div class="form-group">' +
      '<span class="form-label">Waktu Pickup</span>' +
      '<div class="pickup-toggle" role="group" aria-label="Pilih waktu pickup">' +
      '<button type="button" class="toggle-btn' +
      (c.pickupMode === "now" ? " is-active" : "") +
      '" data-pickup-mode="now">Pickup Sekarang</button>' +
      '<button type="button" class="toggle-btn' +
      (c.pickupMode === "schedule" ? " is-active" : "") +
      '" data-pickup-mode="schedule">Atur Jadwal</button>' +
      "</div>" +
      scheduleHtml +
      "</div>" +
      // 4. Catatan Pesanan
      '<div class="form-group">' +
      '<label class="form-label" for="checkoutNote">Catatan Pesanan <span class="opt">(Opsional)</span></label>' +
      '<textarea class="form-textarea" id="checkoutNote" placeholder="Contoh: minta sedotan, es dipisah, dll.">' +
      escapeHtml(c.note) +
      "</textarea>" +
      "</div>" +
      // 5. Rincian Harga
      '<div class="form-group">' +
      '<span class="form-label">Rincian Harga</span>' +
      '<div class="price-summary">' +
      '<div class="price-row"><span>Subtotal Menu</span><span>' +
      formatRp(totals.subtotal) +
      "</span></div>" +
      (totals.fee > 0
        ? '<div class="price-row"><span>Biaya Jasa (' +
          totals.feeUnits +
          " item)</span><span>" +
          formatRp(totals.fee) +
          "</span></div>"
        : "") +
      '<div class="price-row is-total"><span>Total Bayar</span><span>' +
      formatRp(totals.total) +
      "</span></div>" +
      "</div>" +
      (!singleCheck.isValid
        ? '<p class="form-error" id="minSingleWarning">' + escapeHtml(singleCheck.message) + "</p>"
        : "") +
      "</div>" +
      "</div>";
  };

  /* Info Modal */
  window.CNTYAA.openInfoModal = function (kind) {
    const titleEl = document.getElementById("infoModalTitle");
    const bodyEl = document.getElementById("infoModalBody");

    if (kind === "howto") {
      titleEl.textContent = "Cara Order";
      bodyEl.innerHTML =
        '<ol class="modal-list">' +
        "<li>Tekan <strong>Pilih Outlet</strong> dan pilih 1 outlet Kopi Kenangan tujuan.</li>" +
        "<li>Pilih menu satuan atau paket bundling, lalu atur ukuran, es, gula, atau topping.</li>" +
        "<li>Buka keranjang, lengkapi detail pemesanan dan waktu pickup.</li>" +
        "<li>Tekan <strong>Lanjut ke Ringkasan Pesanan</strong>, lalu salin atau kirim format order ke admin.</li>" +
        "</ol>";
    } else if (kind === "about") {
      titleEl.textContent = "Tentang " + CONFIG.storeName;
      bodyEl.innerHTML =
        '<p class="modal-text">' +
        escapeHtml(CONFIG.storeName) +
        " adalah layanan jasdor khusus minuman dan pastry <strong>Kopi Kenangan</strong>. " +
        "Setiap pesanan diproses untuk satu outlet dalam satu waktu agar pengambilan dan pencatatan tetap rapi. " +
        "Harga akhir dapat menyesuaikan ketersediaan menu dan tarif di outlet terpilih.</p>";
    } else if (kind === "contact") {
      titleEl.textContent = "Hubungi Admin";
      const wa = (CONFIG.whatsappNumber || "").replace(/\D/g, "");
      if (wa) {
        bodyEl.innerHTML =
          '<p class="modal-text">Punya pertanyaan seputar slot open atau menu tersedia? Hubungi admin langsung lewat WhatsApp.</p>' +
          '<a class="btn btn-amber btn-block" style="margin-top:12px;" href="https://wa.me/' +
          wa +
          '" target="_blank" rel="noopener noreferrer">Chat Admin via WhatsApp</a>';
      } else {
        bodyEl.innerHTML =
          '<p class="modal-text">Silakan kirim pertanyaan atau konfirmasi jam buka langsung ke kontak admin <strong>' +
          escapeHtml(CONFIG.storeName) +
          "</strong>.</p>";
      }
    }

    window.CNTYAA.openOverlay("infoModal");
  };


  /* Store Open/Closed Overlay & Banner */
  window.CNTYAA.applyStoreStatus = function (statusCfg, showOverlayModal = true) {
    const cfg = statusCfg || CONFIG.storeStatus || {};
    const isOpen = cfg.isOpen !== false;
    const titleText = cfg.closedTitle || "Pemesanan Sementara Ditutup";
    const msgText =
      cfg.closedMessage ||
      "Admin cntyaa.store sedang off saat ini. Silakan kembali lagi saat jam operasional buka.";
    const btnText = cfg.viewMenuLabel || "Lihat Menu Saja";

    const overlay = document.getElementById("storeClosedOverlay");
    const titleEl = document.getElementById("storeClosedTitle");
    const msgEl = document.getElementById("storeClosedMessage");
    const viewBtn = document.getElementById("btnViewMenuOnly");
    const banner = document.getElementById("storeOffBanner");
    const bannerText = document.getElementById("storeOffBannerText");
    const checkoutBtn = document.getElementById("btnCheckout");
    const sendWaBtn = document.getElementById("btnSendWa");

    if (isOpen) {
      document.body.classList.remove("is-store-closed");
      if (overlay) {
        overlay.hidden = true;
        overlay.setAttribute("aria-hidden", "true");
      }
      if (banner) banner.hidden = true;
      if (checkoutBtn) {
        checkoutBtn.disabled = false;
        checkoutBtn.textContent = "Lanjut ke Ringkasan Pesanan";
      }
      if (sendWaBtn) {
        sendWaBtn.removeAttribute("aria-disabled");
      }
      return;
    }

    document.body.classList.add("is-store-closed");
    if (titleEl) titleEl.textContent = titleText;
    if (msgEl) msgEl.textContent = msgText;
    if (viewBtn) viewBtn.textContent = btnText;

    if (banner) {
      banner.hidden = false;
      if (bannerText) bannerText.textContent = msgText;
    }

    if (checkoutBtn) {
      checkoutBtn.disabled = true;
      checkoutBtn.textContent = "Toko Sedang OFF";
    }

    if (sendWaBtn) {
      sendWaBtn.setAttribute("aria-disabled", "true");
    }

    if (overlay && showOverlayModal) {
      overlay.hidden = false;
      overlay.setAttribute("aria-hidden", "false");
    }
  };

  /* Expose helper */
  window.CNTYAA.escapeHtml = escapeHtml;
  window.CNTYAA.formatDrinkOptions = formatDrinkOptions;
})();
