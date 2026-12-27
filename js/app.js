/* Entry point & event handler cntyaa.store */
(function () {
  const app = window.CNTYAA;
  const {
    CONFIG,
    OUTLETS,
    CUSTOM_OPTIONS,
    MENU_ITEMS,
    BUNDLE_POOLS,
    state,
    saveState,
    getSelectedOutlet,
    applyTheme,
    openOverlay,
    closeAllOverlays,
    renderOutletBar,
    renderCategoryPills,
    syncSegmentedTabs,
    renderMenuGrid,
    renderCartIndicators,
    renderOutletSheet,
    renderSortSheet,
    renderProductDetail,
    renderBundleSheet,
    renderCartSheet,
    openInfoModal,
    addCartItem,
    getSingleItemValidation,
    updateCartQty,
    removeCartItem,
    formatDrinkOptions,
    buildOrderSummary,
    showToast,
    applyStoreStatus,
    getHeroIllustration,
    getUiIcon,
  } = app;

  let activeProduct = null;
  let productDraft = null;
  let activeBundle = null;
  let bundleSelections = [];
  let lastSummaryText = "";

  function isStoreOpen() {
    return CONFIG.storeStatus && CONFIG.storeStatus.isOpen !== false;
  }

  function blockIfStoreClosed() {
    if (isStoreOpen()) return false;
    const msg =
      (CONFIG.storeStatus && CONFIG.storeStatus.closedMessage) ||
      "Admin sedang off saat ini. Pemesanan sementara ditutup.";
    showToast(msg);
    applyStoreStatus(CONFIG.storeStatus, true);
    return true;
  }

  async function resolveStoreStatus() {
    const base = {
      ...(CONFIG.storeStatus || {}),
    };
    if (!base.remoteStatusUrl) {
      return base;
    }
    try {
      const res = await fetch(base.remoteStatusUrl, { cache: "no-store" });
      if (!res.ok) return base;
      const remote = await res.json();
      return {
        ...base,
        ...(typeof remote.isOpen === "boolean" ? { isOpen: remote.isOpen } : {}),
        ...(remote.closedTitle ? { closedTitle: String(remote.closedTitle) } : {}),
        ...(remote.closedMessage ? { closedMessage: String(remote.closedMessage) } : {}),
      };
    } catch (_err) {
      return base;
    }
  }

  /* Proteksi wajib pilih outlet sebelum memesan */
  function ensureOutletSelected() {
    if (!state.selectedOutletId) {
      openOverlay("outletWarningModal");
      return false;
    }
    return true;
  }

  function openProductFlow(itemId) {
    if (blockIfStoreClosed()) return;
    if (!ensureOutletSelected()) return;
    const item = MENU_ITEMS.find((m) => m.id === itemId);
    if (!item) return;

    if (item.type === "bundle") {
      activeBundle = item;
      bundleSelections = item.slots.map((slot) => (BUNDLE_POOLS[slot.pool] || [""])[0]);
      renderBundleSheet(item, bundleSelections);
      openOverlay("bundleSheet");
      return;
    }

    activeProduct = item;
    productDraft = {
      qty: 1,
      size: "Regular",
      serving: "Ice",
      sugar: "Normal",
      ice: "Normal",
      topping: CUSTOM_OPTIONS.toppings[0],
      foodWarm: CUSTOM_OPTIONS.foodWarm[0],
    };
    renderProductDetail(item, productDraft);
    openOverlay("productSheet");
  }

  function handleSelectOutlet(outletId) {
    if (blockIfStoreClosed()) return;
    if (outletId === state.selectedOutletId) {
      closeAllOverlays();
      return;
    }

    if (state.cart.length > 0 && state.selectedOutletId) {
      const target = OUTLETS.find((o) => o.id === outletId);
      state.pendingSwitchOutletId = outletId;
      document.getElementById("switchOutletText").textContent =
        "Kamu masih memiliki pesanan di keranjang. Berpindah ke " +
        (target ? target.name : "outlet baru") +
        " akan mengosongkan keranjang saat ini.";
      openOverlay("switchOutletModal");
      return;
    }

    state.selectedOutletId = outletId;
    saveState();
    renderOutletBar();
    renderCartIndicators();
    closeAllOverlays();
    const chosen = getSelectedOutlet();
    showToast("Outlet dipilih: " + (chosen ? chosen.name.replace("Kopi Kenangan - ", "") : ""));
  }

  function openSummaryModal() {
    if (blockIfStoreClosed()) return;
    const singleCheck = getSingleItemValidation();
    if (!singleCheck.isValid) {
      showToast(singleCheck.message);
      return;
    }
    const c = state.checkout;
    const nameInput = document.getElementById("checkoutName");
    const errName = document.getElementById("errName");

    if (!c.name.trim()) {
      if (nameInput) {
        nameInput.classList.add("is-invalid");
        nameInput.focus();
      }
      if (errName) errName.hidden = false;
      showToast("Isi nama pemesan terlebih dahulu.");
      return;
    }

    lastSummaryText = buildOrderSummary();
    document.getElementById("summaryPreview").textContent = lastSummaryText;

    const waBtn = document.getElementById("btnSendWa");
    const waDigits = (CONFIG.whatsappNumber || "").replace(/\D/g, "");
    if (waDigits) {
      waBtn.href =
        "https://wa.me/" + waDigits + "?text=" + encodeURIComponent(lastSummaryText);
      waBtn.hidden = false;
    } else {
      waBtn.hidden = true;
    }

    openOverlay("summaryModal");
  }

  function initStaticContent() {
    document.getElementById("headerStoreName").textContent = CONFIG.storeName;
    document.getElementById("headerStoreSub").textContent = CONFIG.storeSubtitle;
    document.getElementById("footerStoreName").textContent = CONFIG.storeName;
    document.getElementById("drawerStoreName").textContent = CONFIG.storeName;
    document.getElementById("heroIllustration").innerHTML = getHeroIllustration();

    document.querySelectorAll("[data-icon]").forEach((el) => {
      el.innerHTML = getUiIcon(el.dataset.icon);
    });
  }

  function bindEvents() {
    /* Drawer & Theme */
    document.getElementById("btnOpenDrawer").addEventListener("click", () => openOverlay("drawer"));

    function toggleTheme() {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
      saveState();
    }
    document.getElementById("btnThemeToggle").addEventListener("click", toggleTheme);
    document.getElementById("drawerThemeSwitch").addEventListener("click", toggleTheme);

    /* Drawer items */
    document.getElementById("drawerPickOutlet").addEventListener("click", () => {
      document.getElementById("outletSearchInput").value = "";
      renderOutletSheet("");
      openOverlay("outletSheet");
    });
    document.getElementById("drawerHowTo").addEventListener("click", () => openInfoModal("howto"));
    document.getElementById("drawerAbout").addEventListener("click", () => openInfoModal("about"));
    document.getElementById("drawerContact").addEventListener("click", () => openInfoModal("contact"));

    /* Hero CTAs */
    document.getElementById("btnHeroPickOutlet").addEventListener("click", () => {
      document.getElementById("outletSearchInput").value = "";
      renderOutletSheet("");
      openOverlay("outletSheet");
    });
    document.getElementById("btnHeroScrollMenu").addEventListener("click", () => {
      document.getElementById("menuSection").scrollIntoView({ behavior: "smooth" });
    });

    /* Outlet bar & warning modal */
    document.getElementById("outletBar").addEventListener("click", () => {
      document.getElementById("outletSearchInput").value = "";
      renderOutletSheet("");
      openOverlay("outletSheet");
    });
    document.getElementById("btnWarnPickOutlet").addEventListener("click", () => {
      document.getElementById("outletSearchInput").value = "";
      renderOutletSheet("");
      openOverlay("outletSheet");
    });

    /* Outlet search & click */
    document.getElementById("outletSearchInput").addEventListener("input", (e) => {
      renderOutletSheet(e.target.value);
    });
    document.getElementById("outletList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-outlet-id]");
      if (btn) handleSelectOutlet(btn.dataset.outletId);
    });

    /* Confirm switch outlet */
    document.getElementById("btnConfirmSwitchOutlet").addEventListener("click", () => {
      if (!state.pendingSwitchOutletId) return;
      state.selectedOutletId = state.pendingSwitchOutletId;
      state.pendingSwitchOutletId = null;
      state.cart = [];
      saveState();
      renderOutletBar();
      renderCartIndicators();
      closeAllOverlays();
      const chosen = getSelectedOutlet();
      showToast("Outlet diganti ke " + (chosen ? chosen.name.replace("Kopi Kenangan - ", "") : ""));
    });

    /* Search, Sort, Tabs, Categories */
    const searchInput = document.getElementById("searchInput");
    const clearBtn = document.getElementById("btnClearSearch");

    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      clearBtn.hidden = !state.searchQuery;
      renderMenuGrid();
    });
    clearBtn.addEventListener("click", () => {
      state.searchQuery = "";
      searchInput.value = "";
      clearBtn.hidden = true;
      renderMenuGrid();
      searchInput.focus();
    });

    document.getElementById("btnOpenSort").addEventListener("click", () => {
      renderSortSheet();
      openOverlay("sortSheet");
    });
    document.getElementById("sortList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-sort-id]");
      if (!btn) return;
      state.sortBy = btn.dataset.sortId;
      renderSortSheet();
      renderMenuGrid();
      closeAllOverlays();
    });

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeType = btn.dataset.type;
        if (state.activeType === "bundle") {
          state.activeCategory = "bundling";
        } else if (state.activeType === "single" && state.activeCategory === "bundling") {
          state.activeCategory = "all";
        }
        syncSegmentedTabs();
        renderCategoryPills();
        renderMenuGrid();
      });
    });

    document.getElementById("categoryPills").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.activeCategory = btn.dataset.cat;
      if (state.activeCategory === "bundling") {
        state.activeType = "bundle";
      } else if (state.activeType === "bundle") {
        state.activeType = "all";
      }
      syncSegmentedTabs();
      renderCategoryPills();
      renderMenuGrid();
    });

    document.getElementById("btnResetFilters").addEventListener("click", () => {
      state.activeType = "all";
      state.activeCategory = "all";
      state.searchQuery = "";
      state.sortBy = "default";
      searchInput.value = "";
      clearBtn.hidden = true;
      syncSegmentedTabs();
      renderCategoryPills();
      renderSortSheet();
      renderMenuGrid();
    });

    /* Menu Grid clicks */
    document.getElementById("menuGrid").addEventListener("click", (e) => {
      const target = e.target.closest("[data-item-id]");
      if (!target) return;
      openProductFlow(target.dataset.itemId);
    });

    /* Product Detail interactions */
    document.getElementById("productSheetBody").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-pd-field]");
      if (!chip || !activeProduct || !productDraft) return;
      const field = chip.dataset.pdField;
      const val = chip.dataset.pdVal;

      if (field === "topping") {
        const tp = CUSTOM_OPTIONS.toppings.find((t) => t.id === val);
        if (tp) productDraft.topping = tp;
      } else {
        productDraft[field] = val;
        if (field === "serving" && val === "Hot") {
          productDraft.ice = "Normal";
        }
      }
      renderProductDetail(activeProduct, productDraft);
    });

    document.getElementById("pdQtyMinus").addEventListener("click", () => {
      if (!productDraft || productDraft.qty <= 1) return;
      productDraft.qty -= 1;
      renderProductDetail(activeProduct, productDraft);
    });
    document.getElementById("pdQtyPlus").addEventListener("click", () => {
      if (!productDraft) return;
      productDraft.qty += 1;
      renderProductDetail(activeProduct, productDraft);
    });

    document.getElementById("pdAddBtn").addEventListener("click", () => {
      if (blockIfStoreClosed()) return;
      if (!ensureOutletSelected() || !activeProduct || !productDraft) return;

      const sizeAdd = productDraft.size === "Large" ? Number(CONFIG.largePriceDiff) || 6000 : 0;
      const toppingPrice =
        activeProduct.customKind === "drink" ? productDraft.topping.price : 0;
      const unitPrice = activeProduct.price + sizeAdd + toppingPrice;

      const metaText =
        activeProduct.customKind === "drink"
          ? formatDrinkOptions(productDraft)
          : productDraft.foodWarm;

      const key = activeProduct.id + "::" + metaText;
      addCartItem({
        key,
        id: activeProduct.id,
        name: activeProduct.name,
        itemType: "single",
        metaText,
        unitPrice,
        qty: productDraft.qty,
        feeMultiplier: 1,
      });

      renderCartIndicators();
      closeAllOverlays();
      showToast(activeProduct.name + " ditambahkan");
    });

    /* Bundle Sheet interactions */
    document.getElementById("bundleSheetBody").addEventListener("click", (e) => {
      const chip = e.target.closest("[data-bd-slot]");
      if (!chip || !activeBundle) return;
      const idx = Number(chip.dataset.bdSlot);
      bundleSelections[idx] = chip.dataset.bdVal;
      renderBundleSheet(activeBundle, bundleSelections);
    });

    document.getElementById("bdAddBtn").addEventListener("click", () => {
      if (blockIfStoreClosed()) return;
      if (!ensureOutletSelected() || !activeBundle) return;
      const metaText = bundleSelections
        .map((val, idx) => activeBundle.slots[idx].label + ": " + val)
        .join(" · ");
      const key = activeBundle.id + "::" + metaText;

      addCartItem({
        key,
        id: activeBundle.id,
        name: activeBundle.name,
        itemType: "bundle",
        metaText,
        unitPrice: activeBundle.price,
        qty: 1,
        feeMultiplier: activeBundle.bundleCupCount || 1,
      });

      renderCartIndicators();
      closeAllOverlays();
      showToast(activeBundle.name + " ditambahkan");
    });

    /* Cart Open */
    function openCart() {
      renderCartSheet();
      openOverlay("cartSheet");
    }
    document.getElementById("btnOpenCart").addEventListener("click", openCart);
    document.getElementById("floatingCartBtn").addEventListener("click", openCart);

    /* Cart Body interactions (qty, remove, pickup mode, tz, schedule, form inputs) */
    const cartBody = document.getElementById("cartSheetBody");

    cartBody.addEventListener("click", (e) => {
      const dec = e.target.closest("[data-cart-dec]");
      if (dec) {
        updateCartQty(dec.dataset.cartDec, -1);
        renderCartIndicators();
        renderCartSheet();
        return;
      }

      const inc = e.target.closest("[data-cart-inc]");
      if (inc) {
        updateCartQty(inc.dataset.cartInc, 1);
        renderCartIndicators();
        renderCartSheet();
        return;
      }

      const rem = e.target.closest("[data-cart-remove]");
      if (rem) {
        removeCartItem(rem.dataset.cartRemove);
        renderCartIndicators();
        renderCartSheet();
        return;
      }

      const modeBtn = e.target.closest("[data-pickup-mode]");
      if (modeBtn) {
        state.checkout.pickupMode = modeBtn.dataset.pickupMode;
        saveState();
        renderCartSheet();
        return;
      }

      const tzBtn = e.target.closest("[data-tz]");
      if (tzBtn) {
        state.checkout.timezone = tzBtn.dataset.tz;
        saveState();
        renderCartSheet();
        return;
      }

      const closeBtn = e.target.closest("[data-close]");
      if (closeBtn) closeAllOverlays();
    });

    cartBody.addEventListener("input", (e) => {
      if (e.target.id === "checkoutName") {
        state.checkout.name = e.target.value;
        e.target.classList.remove("is-invalid");
        const err = document.getElementById("errName");
        if (err) err.hidden = true;
        saveState();
      } else if (e.target.id === "checkoutWa") {
        state.checkout.wa = e.target.value;
        saveState();
      } else if (e.target.id === "checkoutNote") {
        state.checkout.note = e.target.value;
        saveState();
      }
    });

    cartBody.addEventListener("change", (e) => {
      if (e.target.id === "checkoutTimeSelect") {
        state.checkout.scheduleTime = e.target.value;
        saveState();
      }
    });

    /* Checkout -> Summary Modal */
    document.getElementById("btnCheckout").addEventListener("click", () => {
      if (blockIfStoreClosed()) return;
      if (!ensureOutletSelected()) return;
      const singleCheck = getSingleItemValidation();
      if (!singleCheck.isValid) {
        showToast(singleCheck.message);
        return;
      }
      openSummaryModal();
    });

    /* Direct WhatsApp send on primary button click */
    document.getElementById("btnCopyOrder").addEventListener("click", () => {
      if (blockIfStoreClosed()) return;
      const singleCheck = getSingleItemValidation();
      if (!singleCheck.isValid) {
        showToast(singleCheck.message);
        return;
      }
      if (!lastSummaryText) return;
      const waDigits = (CONFIG.whatsappNumber || "6288994393556").replace(/\D/g, "");
      if (!waDigits) return;
      const waUrl = "https://wa.me/" + waDigits + "?text=" + encodeURIComponent(lastSummaryText);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastSummaryText).catch(() => {});
      }
      const opened = window.open(waUrl, "_blank", "noopener,noreferrer");
      if (!opened) {
        window.location.href = waUrl;
      }
    });

    function fallbackCopy(text) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast("Ringkasan pesanan disalin");
      } catch (_err) {
        showToast("Gagal menyalin, salin manual dari kotak teks");
      }
      document.body.removeChild(ta);
    }

    document.getElementById("btnSendWa").addEventListener("click", (e) => {
      if (blockIfStoreClosed()) {
        e.preventDefault();
      }
    });

    const viewMenuOnlyBtn = document.getElementById("btnViewMenuOnly");
    if (viewMenuOnlyBtn) {
      viewMenuOnlyBtn.addEventListener("click", () => {
        applyStoreStatus(CONFIG.storeStatus, false);
      });
    }

    const reopenOverlayBtn = document.getElementById("btnReopenClosedOverlay");
    if (reopenOverlayBtn) {
      reopenOverlayBtn.addEventListener("click", () => {
        applyStoreStatus(CONFIG.storeStatus, true);
      });
    }

    /* Backdrop & close buttons */
    document.getElementById("backdrop").addEventListener("click", closeAllOverlays);
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", closeAllOverlays);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllOverlays();
    });
  }

  /* Boot */
  (async function boot() {
    initStaticContent();
    applyTheme();
    renderOutletBar();
    syncSegmentedTabs();
    renderCategoryPills();
    renderSortSheet();
    renderMenuGrid();
    renderCartIndicators();
    bindEvents();

    const activeStatus = await resolveStoreStatus();
    CONFIG.storeStatus = activeStatus;
    applyStoreStatus(activeStatus, true);
  })();
})();
