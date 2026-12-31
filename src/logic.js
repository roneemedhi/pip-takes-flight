(function (root) {
  "use strict";
  var STICKERS = ["star", "heart", "bolt", "moon", "flower"];
  var MAX_INPUT = 1000000;
  function clamp(v, min, max) {
    if (min === undefined) min = 0;
    if (max === undefined) max = MAX_INPUT;
    var n = Number(v);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }
  // Wind/zoom are clamped through 0..1,000,000, then to their real ranges.
  function sanitizeWind(v) { return Math.round(clamp(clamp(v), 0, 100)); }
  function sanitizeZoom(v) { return Math.round(clamp(clamp(v), 80, 125)); }
  function sanitizeOrbit(x, y) {
    return { x: clamp(Number.isFinite(Number(x)) ? Number(x) : 0, -8, 8),
             y: clamp(Number.isFinite(Number(y)) ? Number(y) : 0, -12, 12) };
  }
  function capText(v, max) { return typeof v === "string" ? v.slice(0, max) : ""; }
  function sanitizeEnquiries(list) {
    if (!Array.isArray(list)) return [];
    return list.filter(function (e) { return e && typeof e === "object"; }).slice(-100).map(function (e) {
      return { name: capText(e.name, 100), email: capText(e.email, 254),
               idea: capText(e.idea, 2000), at: capText(e.at, 40) };
    }).filter(function (e) { return e.name || e.idea; });
  }
  function altitudeFor(flying, wind) { return flying ? Math.round(420 + sanitizeWind(wind) * 3.4) : 0; }
  function stickerAt(index) { var i = Math.floor(clamp(index)); return STICKERS[i % STICKERS.length]; }
  function speechFor(state) {
    if (state === "flying") return "Wheee. Stickers look great from up here.";
    if (state === "night") return "Night flight. Stars on, worries off.";
    if (state === "sunset") return "Golden hour is my favourite runway.";
    if (state === "wave") return "Hello down there. Lovely day to fly.";
    if (state === "snow") return "Snow. Finally, weather with manners.";
    return "Ready when you are, captain.";
  }
  function validEnquiry(e) {
    if (!e || typeof e !== "object") return false;
    var name = capText(e.name, 100), email = capText(e.email, 254), idea = capText(e.idea, 2000);
    return Boolean(name.trim().length >= 2 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()) && idea.trim().length >= 4);
  }
  var api = { STICKERS: STICKERS, clamp: clamp, sanitizeWind: sanitizeWind, sanitizeZoom: sanitizeZoom, sanitizeOrbit: sanitizeOrbit, sanitizeEnquiries: sanitizeEnquiries, altitudeFor: altitudeFor, stickerAt: stickerAt, speechFor: speechFor, validEnquiry: validEnquiry };
  root.PipLogic = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
