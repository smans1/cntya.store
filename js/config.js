/* Konfigurasi utama cntyaa.store — ubah nilai di sini sebelum deploy */
window.CNTYAA = window.CNTYAA || {};

window.CNTYAA.CONFIG = {
  storeName: "cntyaa.store",
  storeSubtitle: "Jasdor Kopi Kenangan",
  brandName: "Kopi Kenangan",
  /**
   * Nomor WhatsApp admin dalam format internasional tanpa "+" (contoh: "6281234567890").
   * Kosongkan ("") jika hanya ingin tombol Salin Pesan tanpa tombol Kirim via WhatsApp.
   */
  whatsappNumber: "6288994393556",
  /**
   * Biaya jasa per item/cup dalam Rupiah. Isi 0 jika tanpa biaya jasa.
   */
  feePerItem: 2000,
  /**
   * Biaya upgrade ukuran Large (Rupiah).
   */
  largePriceDiff: 6000,
  /**
   * Kunci localStorage untuk menyimpan state tema, outlet, dan keranjang.
   */
  storageKey: "cntyaa_kopken_state_v1",
  /**
   * Opsi zona waktu saat "Atur Jadwal" dipilih.
   */
  timezones: ["WIB", "WITA", "WIT"],
  /**
   * Interval waktu pickup dalam menit.
   */
  scheduleIntervalMinutes: 30,
  /**
   * Pengaturan status toko (OFF / ON) & overlay penanda toko sedang OFF.
   * Ubah `isOpen` menjadi `false` saat admin sedang OFF, atau isi `remoteStatusUrl`
   * dengan URL JSON publik (misal GitHub Raw / JSONBin) berisi:
   * {"isOpen": false, "closedTitle": "...", "closedMessage": "..."}
   */
  storeStatus: {
    isOpen: true,
    remoteStatusUrl: "",
    closedTitle: "Pemesanan Sementara Ditutup",
    closedMessage: "Admin cntyaa.store sedang off saat ini. Silakan kembali lagi saat jam operasional buka.",
    viewMenuLabel: "Lihat Menu Saja",
  },
};
