(function () {
  var stage = document.getElementById("tryStage");
  if (!stage) return;
  var dock = stage.querySelector(".tdock");
  var row = stage.querySelector(".trow");
  var tip = stage.querySelector(".ttip");
  var pop = stage.querySelector(".tpop");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function lang() { return document.documentElement.lang === "bg" ? "bg" : "en"; }
  function t(key, fallback) {
    var d = (window.I18N || {})[lang()] || {};
    return d[key] || fallback;
  }
  var uid = 0;
  function gid(p) { uid += 1; return p + uid; }

  function tile(inner, c1, c2) {
    var g = gid("g");
    return '<svg viewBox="0 0 56 56" aria-hidden="true"><defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient></defs><rect width="56" height="56" rx="13" fill="url(#' + g + ')"/>' + inner + '</svg>';
  }

  var ICONS = {
    apps: function () {
      var dots = "";
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) dots += '<circle cx="' + (16 + c * 12) + '" cy="' + (16 + r * 12) + '" r="3.3" fill="#fff"/>';
      return tile(dots, "#3a3d4a", "#17181f");
    },
    web: function () {
      return tile('<circle cx="28" cy="28" r="14" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M14 28h28M28 14c5 4 7 9 7 14s-2 10-7 14c-5-4-7-9-7-14s2-10 7-14z" fill="none" stroke="#fff" stroke-width="2.2"/>', "#35c2ff", "#1769e0");
    },
    files: function () {
      return tile('<path d="M11 19a3 3 0 0 1 3-3h9l4 4h15a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z" fill="#fff" fill-opacity=".95"/><rect x="11" y="24" width="34" height="3" fill="#fff" fill-opacity=".0"/>', "#ffd86b", "#f2a31b");
    },
    mail: function () {
      return tile('<rect x="10" y="15" width="36" height="26" rx="4" fill="#fff"/><path d="M11 18l17 13 17-13" fill="none" stroke="#2b7de9" stroke-width="3" stroke-linejoin="round"/>', "#4db4ff", "#1a62d6");
    },
    photos: function () {
      return tile('<circle cx="38" cy="19" r="4.5" fill="#fff"/><path d="M8 42l12-16 9 11 6-7 13 12z" fill="#fff" fill-opacity=".95"/>', "#4a73d8", "#1c2f78");
    },
    maps: function () {
      return tile('<path d="M28 11c-7 0-12 5-12 11 0 8 12 22 12 22s12-14 12-22c0-6-5-11-12-11z" fill="#fff"/><circle cx="28" cy="22" r="4.6" fill="#e0452c"/>', "#ff8a4d", "#d83c1f");
    },
    store: function () {
      return tile('<path d="M14 20h28l-2 20a3 3 0 0 1-3 3H19a3 3 0 0 1-3-3z" fill="#fff"/><path d="M21 22v-3a7 7 0 0 1 14 0v3" fill="none" stroke="#fff" stroke-width="2.6"/><rect x="21" y="27" width="6" height="6" fill="#f35325"/><rect x="29" y="27" width="6" height="6" fill="#81bc06"/><rect x="21" y="35" width="6" height="5" fill="#05a6f0"/><rect x="29" y="35" width="6" height="5" fill="#ffba08"/>', "#8c9bb0", "#56627a");
    },
    calc: function () {
      var keys = "";
      for (var r = 0; r < 4; r++) for (var c = 0; c < 3; c++) keys += '<rect x="' + (15 + c * 10) + '" y="' + (26 + r * 7) + '" width="7" height="4.6" rx="1.4" fill="#fff" fill-opacity=".9"/>';
      return tile('<rect x="14" y="11" width="28" height="11" rx="2.5" fill="#bfe3ff"/>' + keys, "#2f8de0", "#154f99");
    },
    settings: function () {
      var teeth = "";
      for (var i = 0; i < 8; i++) teeth += '<rect x="26" y="9" width="4" height="9" rx="1.5" fill="#fff" transform="rotate(' + (i * 45) + ' 28 28)"/>';
      return '<svg viewBox="0 0 56 56" aria-hidden="true">' + teeth + '<circle cx="28" cy="28" r="14" fill="#fff"/><circle cx="28" cy="28" r="6" fill="#8d96a8"/></svg>';
    },
    clock: function () {
      return '<div class="w w-clock"><b class="wt">00:00</b><span class="wd">1 Jan</span></div>';
    },
    calendar: function () {
      return '<div class="w w-cal"><i class="wm">NOV</i><b class="wn">1</b><span class="wk">Monday</span></div>';
    },
    weather: function () {
      return '<div class="w w-wx"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="#e9edff"/></svg><b>6°</b><span>Sofia</span></div>';
    },
    note: function () {
      return '<div class="w w-note"><i></i><span>New note</span></div>';
    }
  };

  var ITEMS = [
    { id: "apps", name: "app.apps", def: "All programs" },
    { id: "web", name: "app.web", def: "Browser" },
    { id: "files", name: "app.files", def: "Files" },
    { id: "mail", name: "app.mail", def: "Mail" },
    { id: "photos", name: "app.photos", def: "Photos" },
    { id: "maps", name: "app.maps", def: "Maps" },
    { id: "store", name: "app.store", def: "Store" },
    { id: "calc", name: "app.calc", def: "Calculator" },
    { id: "settings", name: "app.settings", def: "Settings" },
    { sep: true },
    { id: "clock", name: "app.clock", def: "Clock" },
    { id: "calendar", name: "app.calendar", def: "Calendar", open: "cal" },
    { id: "weather", name: "app.weather", def: "Weather" },
    { id: "note", name: "app.note", def: "Quick note", open: "note" }
  ];

  var els = [];
  var seps = [];
  ITEMS.forEach(function (it) {
    if (it.sep) {
      var s = document.createElement("span");
      s.className = "tsep";
      row.appendChild(s);
      seps.push({ el: s, after: els.length });
      return;
    }
    var b = document.createElement("button");
    b.type = "button";
    b.className = "tit";
    b.dataset.id = it.id;
    b.innerHTML = '<span class="tic">' + ICONS[it.id]() + "</span>";
    row.appendChild(b);
    it.el = b;
    it.scale = 1;
    it.target = 1;
    it.shift = 0;
    els.push(it);
  });

  function labels() {
    els.forEach(function (it) {
      var name = t(it.name, it.def);
      it.el.setAttribute("aria-label", name);
      it.label = name;
    });
  }
  labels();
  new MutationObserver(function () { labels(); updateWidgets(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  function locale() { return lang() === "bg" ? "bg-BG" : "en-GB"; }

  function updateWidgets() {
    var now = new Date();
    var wt = dock.querySelector(".w-clock .wt");
    if (wt) wt.textContent = ("0" + now.getHours()).slice(-2) + ":" + ("0" + now.getMinutes()).slice(-2);
    var wd = dock.querySelector(".w-clock .wd");
    if (wd) wd.textContent = now.toLocaleDateString(locale(), { day: "numeric", month: "short" });
    var wm = dock.querySelector(".w-cal .wm");
    if (wm) wm.textContent = now.toLocaleDateString(locale(), { month: "short" }).replace(".", "").toUpperCase();
    var wn = dock.querySelector(".w-cal .wn");
    if (wn) wn.textContent = String(now.getDate());
    var wk = dock.querySelector(".w-cal .wk");
    if (wk) wk.textContent = now.toLocaleDateString(locale(), { weekday: "long" });
    var nt = dock.querySelector(".w-note span");
    if (nt) nt.textContent = t("note.new", "New note");
  }
  updateWidgets();
  setInterval(updateWidgets, 15000);

  var MAX = 1.72;
  var RADIUS = 125;
  var mouseX = null;
  var raf = 0;
  var hot = -1;

  function centers() {
    return els.map(function (it) { return it.el.offsetLeft + it.el.offsetWidth / 2; });
  }

  function setTargets() {
    var c = centers();
    els.forEach(function (it, i) {
      if (mouseX === null) { it.target = 1; return; }
      var d = Math.abs(mouseX - c[i]);
      it.target = d >= RADIUS ? 1 : 1 + (MAX - 1) * Math.pow(Math.cos((Math.PI / 2) * (d / RADIUS)), 2);
    });
  }

  function frame() {
    raf = 0;
    var busy = false;
    var extra = 0;
    var total = 0;
    var best = -1, bestS = 1.04;
    els.forEach(function (it, i) {
      var k = reduce ? 1 : 0.24;
      it.scale += (it.target - it.scale) * k;
      if (Math.abs(it.target - it.scale) > 0.002) busy = true; else it.scale = it.target;
      total += (it.scale - 1) * it.el.offsetWidth;
      if (it.scale > bestS) { bestS = it.scale; best = i; }
    });
    seps.forEach(function (sp) {
      var before = 0;
      for (var q = 0; q < sp.after; q++) before += (els[q].scale - 1) * els[q].el.offsetWidth;
      sp.el.style.transform = "translate3d(" + (before - total / 2).toFixed(2) + "px,0,0)";
    });
    els.forEach(function (it) {
      it.shift = extra + ((it.scale - 1) * it.el.offsetWidth) / 2 - total / 2;
      extra += (it.scale - 1) * it.el.offsetWidth;
      it.el.style.transform = "translate3d(" + it.shift.toFixed(2) + "px,0,0) scale(" + it.scale.toFixed(3) + ")";
      it.el.firstChild.style.translate = "0 " + (-(it.scale - 1) * 8).toFixed(2) + "px";
      it.el.style.zIndex = String(Math.round(it.scale * 10));
    });
    var top = 1;
    els.forEach(function (it) { if (it.scale > top) top = it.scale; });
    dock.style.paddingLeft = dock.style.paddingRight = (14 + total / 2).toFixed(2) + "px";
    hot = best;
    placeTip();
    if (busy) raf = requestAnimationFrame(frame);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  function placeTip() {
    if (hot < 0 || mouseX === null) { tip.classList.remove("on"); return; }
    var it = els[hot];
    var r = it.el.getBoundingClientRect();
    var lift = (it.scale - 1) * 8 * it.scale * fitK;
    var sr = stage.getBoundingClientRect();
    tip.textContent = it.label;
    tip.style.left = (r.left - sr.left + r.width / 2).toFixed(1) + "px";
    tip.style.top = (r.top - sr.top - lift - 24).toFixed(1) + "px";
    tip.classList.add("on");
  }

  var fitK = 1;
  function fit() {
    var need = dock.offsetWidth;
    var room = stage.clientWidth - 24;
    fitK = need > 0 ? Math.min(1, room / need) : 1;
    dock.style.transform = fitK < 1 ? "scale(" + fitK.toFixed(3) + ")" : "";
  }
  fit();
  window.addEventListener("resize", fit);

  function pointer(clientX) {
    var dr = row.getBoundingClientRect();
    mouseX = (clientX - dr.left) / fitK;
    dock.classList.add("hot");
    var dk = dock.getBoundingClientRect();
    dock.style.setProperty("--mx", ((clientX - dk.left) / fitK).toFixed(1) + "px");
    setTargets();
    kick();
    stage.classList.add("used");
  }
  function leave() {
    mouseX = null;
    dock.classList.remove("hot");
    setTargets();
    kick();
  }

  dock.addEventListener("pointermove", function (e) { pointer(e.clientX); });
  dock.addEventListener("pointerdown", function (e) { pointer(e.clientX); });
  dock.addEventListener("pointerleave", leave);
  dock.addEventListener("pointercancel", leave);

  els.forEach(function (it) {
    it.el.addEventListener("focus", function () {
      if (!it.el.matches(":focus-visible")) return;
      var cr = it.el.offsetLeft + it.el.offsetWidth / 2;
      mouseX = cr;
      setTargets();
      kick();
    });
    it.el.addEventListener("blur", function () { if (!it.el.matches(":focus-visible") && mouseX !== null && dock.classList.contains("hot")) return; mouseX = null; setTargets(); kick(); });
    it.el.addEventListener("click", function () {
      var ic = it.el.querySelector(".tic");
      ic.classList.remove("bounce");
      void ic.offsetWidth;
      ic.classList.add("bounce");
      if (it.open) togglePop(it); else closePop();
    });
  });

  var openFor = null;
  function closePop() {
    pop.classList.remove("on");
    openFor = null;
  }
  function togglePop(it) {
    if (openFor === it.id) { closePop(); return; }
    openFor = it.id;
    pop.className = "tpop " + it.open;
    pop.innerHTML = it.open === "cal" ? calendarHtml() : noteHtml();
    var note = pop.querySelector("textarea");
    if (note) {
      try { note.value = localStorage.getItem("nd-try-note") || ""; } catch (e) {}
      note.addEventListener("input", function () { try { localStorage.setItem("nd-try-note", note.value); } catch (e) {} });
    }
    var sr = stage.getBoundingClientRect();
    var r = it.el.getBoundingClientRect();
    var half = pop.offsetWidth / 2;
    var cx = r.left - sr.left + r.width / 2;
    cx = Math.max(half + 12, Math.min(sr.width - half - 12, cx));
    pop.style.left = cx.toFixed(1) + "px";
    pop.style.bottom = (sr.bottom - r.top + 18).toFixed(1) + "px";
    requestAnimationFrame(function () { pop.classList.add("on"); });
  }
  document.addEventListener("pointerdown", function (e) {
    if (!openFor) return;
    if (pop.contains(e.target) || dock.contains(e.target)) return;
    closePop();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePop(); });

  function calendarHtml() {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth();
    var first = new Date(y, m, 1);
    var start = (first.getDay() + 6) % 7;
    var days = new Date(y, m + 1, 0).getDate();
    var head = "";
    for (var i = 0; i < 7; i++) {
      var d = new Date(2024, 0, 1 + i);
      head += "<i>" + d.toLocaleDateString(locale(), { weekday: "short" }).slice(0, 2) + "</i>";
    }
    var cells = "";
    for (var s = 0; s < start; s++) cells += "<span></span>";
    for (var n = 1; n <= days; n++) cells += '<span class="' + (n === now.getDate() ? "today" : "") + '">' + n + "</span>";
    var title = now.toLocaleDateString(locale(), { month: "long", year: "numeric" });
    return '<div class="ch">' + title + '</div><div class="cg">' + head + cells + "</div>";
  }
  function noteHtml() {
    return '<div class="nh">' + t("app.note", "Quick note") + '</div><textarea rows="5" placeholder="' + t("note.ph", "Type a note…") + '"></textarea>';
  }

  var themeBtns = document.querySelectorAll(".tthemes button");
  themeBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      stage.dataset.theme = b.dataset.theme;
      themeBtns.forEach(function (x) { x.classList.toggle("on", x === b); });
      try { localStorage.setItem("nd-try-theme", b.dataset.theme); } catch (e) {}
    });
  });
  var saved = null;
  try { saved = localStorage.getItem("nd-try-theme"); } catch (e) {}
  var init = saved && document.querySelector('.tthemes button[data-theme="' + saved + '"]') ? saved : "glass";
  stage.dataset.theme = init;
  themeBtns.forEach(function (x) { x.classList.toggle("on", x.dataset.theme === init); });
})();
