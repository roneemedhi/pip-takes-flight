(function (root) {
  "use strict";
  var STICKERS = ["star", "heart", "bolt", "moon", "flower"];
  function clamp(v, min, max) { return Math.min(max, Math.max(min, Number(v) || 0)); }
  function altitudeFor(flying, wind) { return flying ? Math.round(420 + clamp(wind, 0, 100) * 3.4) : 0; }
  function stickerAt(index) { return STICKERS[Math.abs(index) % STICKERS.length]; }
  function speechFor(state) {
    if (state === "flying") return "Wheee. Stickers look great from up here.";
    if (state === "night") return "Night flight. Stars on, worries off.";
    if (state === "sunset") return "Golden hour is my favourite runway.";
    if (state === "wave") return "Hello down there. Lovely day to fly.";
    if (state === "snow") return "Snow. Finally, weather with manners.";
    return "Ready when you are, captain.";
  }
  function validEnquiry(e) {
    return Boolean(e && e.name && e.name.trim().length >= 2 && /.+@.+\..+/.test(e.email || "") && e.idea && e.idea.trim().length >= 4);
  }
  var api = { STICKERS: STICKERS, clamp: clamp, altitudeFor: altitudeFor, stickerAt: stickerAt, speechFor: speechFor, validEnquiry: validEnquiry };
  root.PipLogic = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
