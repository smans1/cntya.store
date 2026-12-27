/* State aplikasi & persistensi localStorage */
window.CNTYAA = window.CNTYAA || {};

(function () {
  const { CONFIG, OUTLETS } = window.CNTYAA;

  const defaultState = {
    theme: "light",
    selectedOutletId: null,
    activeType: "all",       // all | single | bundle
    activeCategory: "all",   // all | kopi | tea | nonkopi | pastry | bundling
    sortBy: "default",
    searchQuery: "",
    cart: [],
    checkout: {
      name: "",
      wa: "",
      pickupMode: "now",     // now | schedule
      timezone: "WIB",       // WIB | WITA | WIT
      scheduleTime: "10:00",
      note: "",
    },
    pendingSwitchOutletId: null,
  };

  function loadPersisted() {
    try {
      const raw = localStorage.getItem(CONFIG.storageKey);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_err) {
      return {};
    }
  }

  const saved = loadPersisted();
  const validOutletIds = new Set(OUTLETS.map((o) => o.id));

  window.CNTYAA.state = {
    ...defaultState,
    theme: saved.theme === "dark" ? "dark" : "light",
    selectedOutletId: validOutletIds.has(saved.selectedOutletId) ? saved.selectedOutletId : null,
    cart: Array.isArray(saved.cart) ? saved.cart : [],
    checkout: {
      ...defaultState.checkout,
      ...(saved.checkout && typeof saved.checkout === "object" ? saved.checkout : {}),
    },
  };

  window.CNTYAA.saveState = function () {
    const s = window.CNTYAA.state;
    try {
      localStorage.setItem(
        CONFIG.storageKey,
        JSON.stringify({
          theme: s.theme,
          selectedOutletId: s.selectedOutletId,
          cart: s.cart,
          checkout: s.checkout,
        })
      );
    } catch (_err) {
      /* Abaikan jika storage diblokir browser */
    }
  };

  window.CNTYAA.getSelectedOutlet = function () {
    const id = window.CNTYAA.state.selectedOutletId;
    return OUTLETS.find((o) => o.id === id) || null;
  };
})();
