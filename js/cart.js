/* Logika Keranjang, Harga, Format Opsi (tanpa duplikasi Ice) & Ringkasan Pesanan */
window.CNTYAA = window.CNTYAA || {};

(function () {
  const { CONFIG } = window.CNTYAA;

  window.CNTYAA.formatRp = function (num) {
    const value = Math.round(Number(num) || 0);
    return "Rp " + value.toLocaleString("id-ID");
  };

  window.CNTYAA.generateTimeSlots = function (intervalMin) {
    const step = intervalMin || CONFIG.scheduleIntervalMinutes || 30;
    const slots = [];
    for (let total = 0; total < 24 * 60; total += step) {
      const hh = String(Math.floor(total / 60)).padStart(2, "0");
      const mm = String(total % 60).padStart(2, "0");
      slots.push(hh + ":" + mm);
    }
    return slots;
  };

  /* Format rapi opsi minuman tanpa duplikasi teks "Ice" */
  window.CNTYAA.formatDrinkOptions = function (opts) {
    const parts = [opts.size || "Regular"];

    if (opts.serving === "Hot") {
      parts.push("Hot");
    } else if (opts.ice && opts.ice !== "Normal") {
      parts.push(opts.ice);
    } else {
      parts.push("Ice");
    }

    if (opts.sugar) {
      parts.push("Sugar: " + opts.sugar);
    }

    if (opts.topping && opts.topping.id !== "none") {
      parts.push("+ " + opts.topping.label);
    }

    return parts.join(" · ");
  };

  window.CNTYAA.getCartTotals = function () {
    const cart = window.CNTYAA.state.cart;
    let totalQty = 0;
    let feeUnits = 0;
    let subtotal = 0;

    cart.forEach((item) => {
      totalQty += item.qty;
      feeUnits += item.qty * (item.feeMultiplier || 1);
      subtotal += item.unitPrice * item.qty;
    });

    const fee = feeUnits * (Number(CONFIG.feePerItem) || 0);
    return {
      totalQty,
      feeUnits,
      subtotal,
      fee,
      total: subtotal + fee,
    };
  };

  window.CNTYAA.addCartItem = function (entry) {
    const cart = window.CNTYAA.state.cart;
    const existing = cart.find((item) => item.key === entry.key);
    if (existing) {
      existing.qty += entry.qty;
      if (!existing.itemType && entry.itemType) existing.itemType = entry.itemType;
    } else {
      cart.push({ itemType: "single", ...entry });
    }
    window.CNTYAA.saveState();
  };

  /* Validasi: jika ada item satuan (type !== 'bundle'), total qty satuan harus minimal 2 pcs */
  window.CNTYAA.getSingleItemValidation = function () {
    const cart = window.CNTYAA.state.cart || [];
    const singleItems = cart.filter((item) => (item.itemType || "single") !== "bundle");
    const singleQty = singleItems.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    const isValid = !(singleQty > 0 && singleQty < 2);
    return {
      isValid,
      singleQty,
      message: isValid
        ? ""
        : "Order menu satuan minimal 2 pcs (saat ini baru " + singleQty + " pcs). Tambah 1 pcs satuan lagi atau pilih paket bundling.",
    };
  };

  window.CNTYAA.updateCartQty = function (key, delta) {
    const cart = window.CNTYAA.state.cart;
    const idx = cart.findIndex((item) => item.key === key);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
    window.CNTYAA.saveState();
  };

  window.CNTYAA.removeCartItem = function (key) {
    window.CNTYAA.state.cart = window.CNTYAA.state.cart.filter((item) => item.key !== key);
    window.CNTYAA.saveState();
  };

  window.CNTYAA.buildOrderSummary = function () {
    const s = window.CNTYAA.state;
    const outlet = window.CNTYAA.getSelectedOutlet();
    const totals = window.CNTYAA.getCartTotals();
    const c = s.checkout;
    const sep = "------------------------";

    const pickupLabel =
      c.pickupMode === "schedule"
        ? "Atur Jadwal (" + c.scheduleTime + " " + c.timezone + ")"
        : "Pickup Sekarang";

    const lines = [
      "PESANAN " + CONFIG.storeName.toUpperCase(),
      "Brand: " + CONFIG.brandName,
      "Outlet: " + (outlet ? outlet.name : "-"),
      sep,
      "Nama Pemesan: " + c.name.trim(),
    ];

    if (c.wa.trim()) {
      lines.push("No. WA: " + c.wa.trim());
    }

    lines.push("Waktu Pickup: " + pickupLabel);

    if (c.note.trim()) {
      lines.push("Catatan: " + c.note.trim());
    }

    lines.push(sep);
    lines.push("Daftar Pesanan:");

    s.cart.forEach((item, index) => {
      lines.push(index + 1 + ". " + item.qty + "x " + item.name);
      if (item.metaText) {
        lines.push("   " + item.metaText);
      }
      lines.push("   " + window.CNTYAA.formatRp(item.unitPrice * item.qty));
    });

    lines.push(sep);
    lines.push("Subtotal Menu: " + window.CNTYAA.formatRp(totals.subtotal));
    if (totals.fee > 0) {
      lines.push("Biaya Jasa (" + totals.feeUnits + " item): " + window.CNTYAA.formatRp(totals.fee));
    }
    lines.push("Total Bayar: " + window.CNTYAA.formatRp(totals.total));

    return lines.join("\n");
  };
})();
