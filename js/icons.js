/* Ilustrasi SVG minimalis untuk menu Kopi Kenangan & ikon antarmuka */
window.CNTYAA = window.CNTYAA || {};

(function () {
  function cupSvg(fillTop, fillBottom, lidColor, strawColor, hasIce) {
    const iceMarkup = hasIce
      ? '<rect x="33" y="34" width="9" height="8" rx="2" fill="rgba(255,255,255,0.42)" transform="rotate(-10 37 38)" />' +
        '<rect x="44" y="39" width="8" height="8" rx="2" fill="rgba(255,255,255,0.34)" transform="rotate(14 48 43)" />'
      : "";

    return (
      '<svg viewBox="0 0 88 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="44" cy="87" rx="22" ry="4" fill="rgba(22,64,53,0.12)" />' +
      '<rect x="42" y="6" width="5" height="20" rx="2.5" fill="' + strawColor + '" />' +
      '<path d="M23 26h42l-4 54a5 5 0 0 1-5 4H32a5 5 0 0 1-5-4l-4-54z" fill="' + fillTop + '" stroke="rgba(22,64,53,0.16)" stroke-width="1.5" />' +
      '<path d="M26 54h36l-2.3 26a4 4 0 0 1-4 3.5H32.3a4 4 0 0 1-4-3.5L26 54z" fill="' + fillBottom + '" />' +
      iceMarkup +
      '<rect x="20" y="21" width="48" height="7" rx="3.5" fill="' + lidColor + '" />' +
      '<rect x="26" y="44" width="36" height="5" rx="2.5" fill="rgba(255,255,255,0.28)" />' +
      "</svg>"
    );
  }

  function bunSvg() {
    return (
      '<svg viewBox="0 0 88 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="44" cy="80" rx="29" ry="5" fill="rgba(22,64,53,0.12)" />' +
      '<rect x="14" y="34" width="60" height="36" rx="18" fill="#df9f58" stroke="#9e6426" stroke-width="1.5" />' +
      '<path d="M24 44c9-5 31-5 40 0" stroke="#f7e2c6" stroke-width="4" stroke-linecap="round" fill="none" />' +
      '<circle cx="32" cy="54" r="3" fill="#6b4226" />' +
      '<circle cx="45" cy="58" r="2.8" fill="#6b4226" />' +
      '<circle cx="57" cy="53" r="3" fill="#6b4226" />' +
      "</svg>"
    );
  }

  function croissantSvg() {
    return (
      '<svg viewBox="0 0 88 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="44" cy="78" rx="30" ry="5" fill="rgba(22,64,53,0.12)" />' +
      '<path d="M16 58c6-24 50-24 56 0-6 10-16 14-28 14s-22-4-28-14z" fill="#df9f58" stroke="#9e6426" stroke-width="1.5" />' +
      '<path d="M32 42c-2 10-2 20 0 28M44 39v32M56 42c2 10 2 20 0 28" stroke="#b67630" stroke-width="2" stroke-linecap="round" />' +
      "</svg>"
    );
  }

  function toastSvg() {
    return (
      '<svg viewBox="0 0 88 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="44" cy="81" rx="26" ry="4.5" fill="rgba(22,64,53,0.12)" />' +
      '<rect x="19" y="24" width="50" height="50" rx="9" fill="#c98940" />' +
      '<rect x="24" y="29" width="40" height="40" rx="6" fill="#f7ead6" />' +
      '<path d="M24 44h40l-4 10H28l-4-10z" fill="#df9f58" />' +
      '<path d="M28 54h32l-3 7H31l-3-7z" fill="#6b4226" />' +
      "</svg>"
    );
  }

  function bundleSvg(countLabel) {
    return (
      '<svg viewBox="0 0 88 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="44" cy="85" rx="31" ry="4.5" fill="rgba(22,64,53,0.12)" />' +
      '<g transform="translate(-14,4) scale(0.84)">' +
      '<rect x="42" y="10" width="4" height="16" rx="2" fill="#df9f58" />' +
      '<path d="M24 28h40l-4 48a4 4 0 0 1-4 3.5H32a4 4 0 0 1-4-3.5l-4-48z" fill="#f0e4d2" />' +
      '<path d="M27 52h34l-2 24a3.5 3.5 0 0 1-3.5 3H32.5a3.5 3.5 0 0 1-3.5-3L27 52z" fill="#b7773c" />' +
      '<rect x="21" y="24" width="46" height="6" rx="3" fill="#164035" />' +
      "</g>" +
      '<g transform="translate(15,0) scale(0.88)">' +
      '<rect x="42" y="8" width="4" height="18" rx="2" fill="#164035" />' +
      '<path d="M24 28h40l-4 48a4 4 0 0 1-4 3.5H32a4 4 0 0 1-4-3.5l-4-48z" fill="#dce7e3" />' +
      '<path d="M27 50h34l-2 26a3.5 3.5 0 0 1-3.5 3H32.5a3.5 3.5 0 0 1-3.5-3L27 50z" fill="#164035" />' +
      '<rect x="21" y="24" width="46" height="6" rx="3" fill="#df9f58" />' +
      "</g>" +
      '<rect x="26" y="61" width="36" height="18" rx="9" fill="#164035" stroke="#df9f58" stroke-width="1.5" />' +
      '<text x="44" y="74" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="800" font-family="sans-serif">' + countLabel + "</text>" +
      "</svg>"
    );
  }

  window.CNTYAA.getMenuArt = function (artKey) {
    switch (artKey) {
      case "iced-aren":
        return cupSvg("#efe4d5", "#8a5a36", "#164035", "#df9f58", true);
      case "iced-dark":
        return cupSvg("#d9cfc3", "#4a2f1d", "#164035", "#df9f58", true);
      case "americano":
        return cupSvg("#5e4030", "#2f1e15", "#164035", "#df9f58", true);
      case "latte":
        return cupSvg("#f5eee4", "#b5855b", "#164035", "#df9f58", true);
      case "caramel":
        return cupSvg("#f6ecdc", "#c9853b", "#164035", "#df9f58", true);
      case "matcha":
        return cupSvg("#e7f0e6", "#4f7c54", "#164035", "#df9f58", true);
      case "tea-milk":
        return cupSvg("#f5ebd9", "#c79767", "#164035", "#df9f58", true);
      case "thai-tea":
        return cupSvg("#fbe8d5", "#d97b38", "#164035", "#df9f58", true);
      case "tea-fruit":
        return cupSvg("#faeac2", "#cb8a2c", "#164035", "#df9f58", true);
      case "berry":
        return cupSvg("#f4dce2", "#b44760", "#164035", "#df9f58", true);
      case "choco":
        return cupSvg("#dfd2c8", "#5a3625", "#164035", "#df9f58", true);
      case "milk":
        return cupSvg("#f4f3ef", "#dedad0", "#164035", "#df9f58", true);
      case "bun":
        return bunSvg();
      case "croissant":
        return croissantSvg();
      case "toast":
        return toastSvg();
      case "bundle-2":
        return bundleSvg("2x");
      case "bundle-pahe":
        return bundleSvg("PaHe");
      case "bundle-4":
        return bundleSvg("4x");
      default:
        return cupSvg("#efe4d5", "#8a5a36", "#164035", "#df9f58", true);
    }
  };

  window.CNTYAA.getHeroIllustration = function () {
    return (
      '<div class="hero-cup-item">' +
      cupSvg("#efe4d5", "#8a5a36", "#df9f58", "#ffffff", true) +
      "<span>Kopi</span>" +
      "</div>" +
      '<div class="hero-cup-item">' +
      cupSvg("#e7f0e6", "#4f7c54", "#df9f58", "#ffffff", true) +
      "<span>Tea &amp; Matcha</span>" +
      "</div>" +
      '<div class="hero-cup-item">' +
      croissantSvg() +
      "<span>Pastry</span>" +
      "</div>"
    );
  };

  window.CNTYAA.getUiIcon = function (name) {
    const map = {
      moon:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
      sun:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
        '<circle cx="12" cy="12" r="4"/>' +
        '<path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
      pin:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M12 21s-7-5.7-7-11a7 7 0 0 1 14 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
      info:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">' +
        '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/></svg>',
      store:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M3 10l1.5-5h15L21 10M4 10v10h16V10M9 20v-6h6v6"/></svg>',
      chat:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    };
    return map[name] || "";
  };
})();
