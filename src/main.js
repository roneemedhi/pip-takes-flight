(function () {
  "use strict";
  var L = window.PipLogic;
  var stage = document.getElementById("stage");
  var layer = document.getElementById("stickerLayer");
  var speech = document.getElementById("speech");
  var flying = false, snowing = false, stickerIndex = 0, placed = 0;
  var wind = 35;

  var SHAPES = {
    star: '<svg viewBox="0 0 100 100"><path d="M50 4l13 30 32 3-24 21 7 32-28-18-28 18 7-32L5 37l32-3z" fill="#ffd166" stroke="#16223a" stroke-width="5" stroke-linejoin="round"/></svg>',
    heart: '<svg viewBox="0 0 100 100"><path d="M50 88C14 62 8 38 22 22c10-11 26-7 28 6 2-13 18-17 28-6 14 16 8 40-28 66z" fill="#ec4899" stroke="#16223a" stroke-width="5" stroke-linejoin="round"/></svg>',
    bolt: '<svg viewBox="0 0 100 100"><path d="M58 4L18 56h24L34 96l46-58H54z" fill="#f59e0b" stroke="#16223a" stroke-width="5" stroke-linejoin="round"/></svg>',
    moon: '<svg viewBox="0 0 100 100"><path d="M70 8a42 42 0 1 0 22 62A48 48 0 0 1 70 8z" fill="#818cf8" stroke="#16223a" stroke-width="5" stroke-linejoin="round"/></svg>',
    flower: '<svg viewBox="0 0 100 100"><g fill="#f9a8d4" stroke="#16223a" stroke-width="4"><circle cx="50" cy="24" r="17"/><circle cx="74" cy="44" r="17"/><circle cx="64" cy="72" r="17"/><circle cx="36" cy="72" r="17"/><circle cx="26" cy="44" r="17"/></g><circle cx="50" cy="50" r="13" fill="#ffd166" stroke="#16223a" stroke-width="4"/></svg>'
  };

  function say(state) { speech.textContent = L.speechFor(state); }
  function updateStats() {
    document.getElementById("stickerCount").textContent = placed;
    document.getElementById("altitude").textContent = L.altitudeFor(flying, wind);
  }
  function addSticker(x, y, falling) {
    var el = document.createElement("div");
    el.className = "sticker" + (falling ? " falling" : "");
    el.innerHTML = SHAPES[L.stickerAt(stickerIndex++)];
    el.style.left = x + "px"; el.style.top = y + "px";
    el.style.setProperty("--rot", (Math.random() * 36 - 18) + "deg");
    el.style.setProperty("--dx", (Math.random() * 160 - 80 + wind) + "px");
    el.style.setProperty("--dur", (2.6 + Math.random() * 1.8) + "s");
    layer.appendChild(el);
    if (!falling) { placed++; updateStats(); }
    if (falling) setTimeout(function () { el.remove(); }, 5000);
    return el;
  }

  var takeoffBtn = document.getElementById("takeoffBtn");
  takeoffBtn.addEventListener("click", function () {
    flying = !flying;
    stage.classList.toggle("flying", flying);
    takeoffBtn.textContent = flying ? "Land" : "Take off";
    say(flying ? "flying" : "ready"); updateStats();
  });
  document.getElementById("stickerBtn").addEventListener("click", function () {
    var r = stage.getBoundingClientRect();
    for (var i = 0; i < 26; i++) {
      (function (n) { setTimeout(function () { addSticker(Math.random() * r.width, -30, true); }, n * 90); })(i);
    }
    say("wave");
  });
  stage.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button,a,input")) return;
    var r = stage.getBoundingClientRect();
    addSticker(e.clientX - r.left, e.clientY - r.top, false);
  });
  document.querySelectorAll("[data-sky-btn]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.body.dataset.sky = btn.dataset.skyBtn;
      document.querySelectorAll("[data-sky-btn]").forEach(function (b) { b.classList.toggle("active", b === btn); });
      document.getElementById("skyLabel").textContent = btn.textContent;
      say(btn.dataset.skyBtn);
    });
  });
  var windRange = document.getElementById("windRange");
  windRange.addEventListener("input", function () {
    wind = Number(windRange.value);
    document.getElementById("windOut").textContent = wind; updateStats();
  });
  var zoomRange = document.getElementById("zoomRange");
  zoomRange.addEventListener("input", function () {
    document.getElementById("zoomOut").textContent = zoomRange.value + "%";
    document.getElementById("planeRig").style.scale = zoomRange.value / 100;
  });
  document.getElementById("waveBtn").addEventListener("click", function () {
    stage.classList.remove("waving"); void stage.offsetWidth; stage.classList.add("waving"); say("wave");
  });
  var snowBtn = document.getElementById("snowBtn");
  snowBtn.addEventListener("click", function () {
    snowing = !snowing; snowBtn.setAttribute("aria-pressed", snowing);
    snowBtn.classList.toggle("active", snowing); if (snowing) say("snow");
  });
  document.getElementById("clearStickersBtn").addEventListener("click", function () {
    layer.innerHTML = ""; placed = 0; updateStats();
  });
  document.getElementById("resetBtn").addEventListener("click", function () {
    flying = false; snowing = false; stage.classList.remove("flying", "waving");
    takeoffBtn.textContent = "Take off"; layer.innerHTML = ""; placed = 0;
    wind = 35; windRange.value = 35; document.getElementById("windOut").textContent = 35;
    zoomRange.value = 100; document.getElementById("zoomOut").textContent = "100%";
    document.getElementById("planeRig").style.scale = 1;
    document.querySelector('[data-sky-btn="day"]').click(); say("ready"); updateStats();
  });

  // Canvas sky: stars at night, snow, speed lines when flying
  var canvas = document.getElementById("skyCanvas"), ctx = canvas.getContext("2d");
  var particles = [];
  function resize() {
    var r = stage.getBoundingClientRect();
    canvas.width = Math.max(300, r.width); canvas.height = Math.max(300, r.height);
  }
  window.addEventListener("resize", resize); resize();
  for (var i = 0; i < 130; i++) particles.push({ x: Math.random(), y: Math.random(), s: Math.random() * 2.4 + .6, v: Math.random() * .5 + .2 });
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var night = document.body.dataset.sky === "night";
    particles.forEach(function (p) {
      p.x -= (wind / 100) * .0016 * p.v + (flying ? .004 : 0);
      if (snowing) { p.y += .0022 * p.v; p.x += Math.sin(Date.now() / 700 + p.s * 9) * .0004; }
      if (p.x < 0) p.x = 1; if (p.y > 1) p.y = 0;
      var x = p.x * canvas.width, y = p.y * canvas.height * .82;
      if (snowing) { ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.beginPath(); ctx.arc(x, y, p.s + 1.4, 0, 7); ctx.fill(); }
      else if (night) { ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc(x, y, p.s, 0, 7); ctx.fill(); }
      else if (flying) { ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 44 + wind, y); ctx.stroke(); }
    });
    if (!reduced) requestAnimationFrame(draw);
  }
  draw(); if (reduced) setInterval(draw, 900);

  // Enquiry + admin (local demo storage, enquiry-only, no payments)
  var KEY = "pip-enquiries";
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  function renderAdmin() {
    var list = load();
    document.getElementById("adminCount").textContent = list.length + (list.length === 1 ? " enquiry" : " enquiries");
    document.getElementById("adminList").innerHTML = list.map(function (e) {
      return "<li><strong></strong> — <span></span></li>";
    }).join("");
    Array.prototype.forEach.call(document.querySelectorAll("#adminList li"), function (li, i) {
      li.querySelector("strong").textContent = list[i].name + " (" + list[i].email + ")";
      li.querySelector("span").textContent = list[i].idea;
    });
  }
  document.getElementById("enquiryForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var fd = new FormData(e.target);
    var entry = { name: fd.get("name"), email: fd.get("email"), idea: fd.get("idea"), at: new Date().toISOString() };
    var msg = document.getElementById("enquiryMsg");
    if (!L.validEnquiry(entry)) { msg.textContent = "Please add your name, a valid email and a short idea."; return; }
    var list = load(); list.push(entry); localStorage.setItem(KEY, JSON.stringify(list));
    msg.textContent = "Saved. Ronee will reply to your enquiry, no payment taken.";
    e.target.reset(); renderAdmin();
  });
  var adminPanel = document.getElementById("adminPanel");
  var adminToggle = document.getElementById("adminToggle");
  adminToggle.addEventListener("click", function () {
    var open = adminPanel.hidden;
    adminPanel.hidden = !open;
    adminToggle.setAttribute("aria-expanded", open);
    if (open) { renderAdmin(); adminPanel.scrollIntoView({ behavior: "smooth" }); }
  });
  document.getElementById("exportBtn").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(load(), null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "pip-enquiries.json"; a.click();
    URL.revokeObjectURL(a.href);
  });
  window.addEventListener("admin-unlocked", function () {
    document.getElementById("adminBadge").textContent = "admin unlocked";
  });
  updateStats(); renderAdmin();
})();
