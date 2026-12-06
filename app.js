/* Sahifa qobig'i, marshrutlash va formalar. */
(function () {
  "use strict";
  var IY = window.IY, X = IY.x, esc = IY.esc, I = IY.icon;
  IY.routes = [];
  IY.actions = {};
  IY.route = function (pattern, fn) {
    var keys = [];
    var re = new RegExp("^" + pattern.replace(/:(\w+)/g, function (_, k) { keys.push(k); return "([^/]+)"; }) + "$");
    IY.routes.push({ re: re, keys: keys, fn: fn });
  };
  IY.go = function (hash) { if (location.hash === hash) render(); else location.hash = hash; };
  IY.path = function () { var h = location.hash.slice(1) || "/"; var i = h.indexOf("?"); return i < 0 ? h : h.slice(0, i); };
  IY.query = function () {
    var h = location.hash, i = h.indexOf("?"), q = {};
    if (i >= 0) h.slice(i + 1).split("&").forEach(function (p) { var kv = p.split("="); if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent((kv[1] || "").replace(/\+/g, " ")); });
    return q;
  };

  /* Ruxsat tekshiruvi: haqiqiy tizimdagi role_required bilan bir xil. */
  IY.need = function (roles) {
    var u = IY.user();
    if (!u) { IY.go("#/kirish/?next=" + encodeURIComponent(location.hash)); return null; }
    if (roles && roles.indexOf(u.role) < 0) { IY.forbidden = true; return null; }
    if (IY.isStaff(u) && !IY.S.session.mfa) { IY.go("#/kirish/2fa/"); return null; }
    if (u.role === "centre" && !IY.by("centres", u.centre)) { IY.forbidden = true; return null; }
    if (u.role === "firm") { var f = IY.firmOf(u); if (!f || ["active", "suspended"].indexOf(f.status) < 0) { IY.forbidden = true; return null; } }
    return u;
  };
  IY.canWrite = function (u) { return u && (u.role === "operator" || u.role === "admin"); };

  function unread(u) { return IY.S.notifications.filter(function (n) { return n.user === u.id && !n.read; }).length; }

  function demoBar() {
    var s = IY.S, u = IY.user();
    var people = [
      ["", X("Mehmon (kirmagan)")],
      ["c:" + findUser("Aziza Karimova"), "Fuqaro — Aziza Karimova"],
      ["c:" + findUser("Jasur Toshmatov"), "Fuqaro — Jasur Toshmatov"],
      ["c:" + findUser("Dilnoza Rahimova"), "Fuqaro — Dilnoza Rahimova"],
      ["s:" + findUser("Sardor Nazarov"), "Firma — Global Ish Servis"],
      ["s:" + findUser("Bekzod Aliyev"), "Firma — Silk Road Jobs"],
      ["s:" + findUser("Gulnora Saidova"), "O'quv markaz — Til Olami"],
      ["s:" + findUser("Shahzod Rahmonov"), "O'quv markaz — Hangug Markazi"],
      ["s:" + findUser("Operator Olimov"), "Agentlik — Operator"],
      ["s:" + findUser("Admin Birinchi"), "Agentlik — Admin Birinchi"],
      ["s:" + findUser("Admin Ikkinchi"), "Agentlik — Admin Ikkinchi"],
      ["s:" + findUser("Auditor Karimov"), "Agentlik — Auditor"]
    ];
    var cur = u ? (u.role === "citizen" ? "c:" : "s:") + u.id : "";
    return '<div class="demobar"><b>' + esc(X("TAQDIMOT NUSXASI")) + "</b><span>" + esc(X("Ma'lumotlar faqat shu brauzerda. Haqiqiy pul, OneID va bank ulanmagan.")) + "</span>" +
      '<label class="dq"><span>' + esc(X("Kim bo'lib ko'rish")) + ':</span><select id="demo-as">' +
      people.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === cur ? " selected" : "") + ">" + esc(p[1]) + "</option>"; }).join("") +
      '</select></label><button type="button" class="dbtn" id="demo-reset">' + esc(X("Boshlang'ich holat")) + "</button></div>";
  }
  function findUser(name) { var u = IY.S.users.find(function (x) { return x.full_name === name; }); return u ? u.id : ""; }

  function layout(content, sec) {
    var S = IY.S, u = IY.user(), st = S.settings, p = S.prefs, path = IY.path();
    var nav = [["/", "home", "Bosh sahifa", ""], ["/elonlar/", "search", "E'lonlar", "elon"], ["/kurslar/", "book", "Til kurslari", "kurs"],
      ["/yordam/", "life", "Chet elda yordam", "yordam"], ["/xavfsizlik/", "alert", "Firibgarlardan saqlaning", "xavfsizlik", "opt"], ["/tekshirish/", "shield", "Litsenziyani tekshirish", "tekshirish", "opt"]];
    var h = demoBar();
    h += '<div class="gov"><div class="wrap gov-in"><span class="emb">' + I("shield") + "<span>" + esc(X("Vazirlar Mahkamasi huzuridagi Migratsiya agentligi bilan hamkorlikda")) +
      '</span></span><span class="beta">' + I("alert") + esc(X("SINOV REJIMI — haqiqiy pul yo'q")) + '</span><div class="gov-ctl">' +
      '<label class="sr" for="lang-sel">' + esc(X("Til")) + '</label><select id="lang-sel">' +
      IY.LANGS.map(function (l) { return '<option value="' + l[0] + '"' + (l[0] === p.lang ? " selected" : "") + ">" + l[1] + "</option>"; }).join("") + "</select>" +
      '<button class="ub" data-pref="theme" data-v="' + (p.theme === "dark" ? "light" : "dark") + '" title="' + esc(X("Yorug' / tungi rejim")) + '">' + I(p.theme === "dark" ? "sun" : "moon") + "</button>" +
      ["0", "1", "2"].map(function (v, i) { return '<button class="ub" data-pref="fs" data-v="' + v + '" aria-pressed="' + (p.fs === v) + '">' + ["A", "A+", "A++"][i] + "</button>"; }).join("") +
      "</div></div></div>";
    h += '<header class="top"><div class="wrap top-in"><a class="logo" href="#/"><span class="mark">' + I("shield") + "</span><span><b>IshonchYo'l</b><small>" +
      esc(X("Himoyalangan to'lov bilan chet elga")) + '</small></span></a><nav class="nav" aria-label="' + esc(X("Asosiy menyu")) + '">' +
      nav.map(function (n) {
        var cur = n[3] ? sec === n[3] : path === "/";
        return '<a ' + (n[4] ? 'class="opt" ' : "") + 'href="#' + n[0] + '"' + (cur ? ' aria-current="page"' : "") + ">" + I(n[1]) + esc(X(n[2])) + "</a>";
      }).join("") + '</nav><div class="acct">';
    if (u) {
      var un = unread(u);
      h += '<a class="sosbtn" href="#/yordam/?sos=1" title="' + esc(X("Favqulodda yordam (SOS)")) + '" aria-label="' + esc(X("Favqulodda yordam (SOS)")) + '">SOS</a>';
      h += '<a class="bell" href="#/xabarnomalar/" aria-label="' + esc(X("Xabarnomalar")) + '">' + I("bell") + (un ? '<span class="bdg">' + un + "</span>" : "") + "</a>";
      if (u.role === "citizen") h += '<a class="btn outline sm" href="#/arizalarim/">' + I("doc") + "<span>" + esc(X("Arizalarim")) + "</span></a>";
      else if (u.role === "firm") h += '<a class="btn outline sm" href="#/firma/">' + I("brief") + "<span>" + esc(X("Firma paneli")) + "</span></a>";
      else if (u.role === "centre") h += '<a class="btn outline sm" href="#/markaz/">' + I("book") + "<span>" + esc(X("Markaz paneli")) + "</span></a>";
      else h += '<a class="btn outline sm" href="#/agentlik/">' + I("shield") + "<span>" + esc(X("Agentlik paneli")) + "</span></a>";
      h += '<a class="avbtn" href="#/profil/" aria-label="' + esc(X("Profilim")) + '">' + (u.avatar ? '<img src="' + esc(u.avatar) + '" alt="">' : esc(IY.initials(u.full_name))) + "</a>";
    } else {
      h += '<a class="btn oneid" href="#/kirish/">' + I("id") + "<span>" + esc(X("OneID orqali kirish")) + "</span></a>";
    }
    h += "</div></div></header>";
    if (u && u.role === "firm") h += '<div class="rolebar"><div class="wrap">' + I("brief") + "<span>" + esc(X("Siz firma xodimi sifatida kirgansiz")) + ": <b>" + esc(IY.firmOf(u).name) + '</b></span><a href="#/firma/">' + esc(X("Panelga o'tish")) + "</a></div></div>";
    else if (u && u.role === "centre") h += '<div class="rolebar"><div class="wrap">' + I("book") + "<span>" + esc(X("O'quv markaz xodimi")) + ": <b>" + esc(IY.by("centres", u.centre).name) + '</b></span><a href="#/markaz/">' + esc(X("Panelga o'tish")) + "</a></div></div>";
    else if (u && IY.isAgency(u)) h += '<div class="rolebar agency"><div class="wrap">' + I("shield") + "<span>" + esc(X("Agentlik xodimi")) + ": <b>" + esc(IY.roleLabel(u.role)) + "</b> · " + esc(X("Barcha amallar jurnalga yoziladi")) + '</span><a href="#/agentlik/">' + esc(X("Panelga o'tish")) + "</a></div></div>";
    if (st.banner_on && IY.tr(st.banner_text)) h += '<div class="notice ' + esc(st.banner_tone) + '"><div class="wrap notice-in">' + I("info") + "<span>" + esc(IY.tr(st.banner_text)) + "</span></div></div>";
    h += '<main id="main" class="main wrap">' + content + "</main>";
    h += '<footer class="foot"><div class="wrap foot-in"><div class="stack"><a class="logo" href="#/"><span class="mark">' + I("shield") + "</span><span><b>IshonchYo'l</b></span></a><p class=\"small\">" +
      esc(X("Pulingiz firmaga emas, hamkor bankdagi himoyalangan hisobga tushadi. Firma pulni faqat siz yetib borganingizdan keyin oladi.")) + "</p><div><small>" + esc(X("Ishonch telefoni")) +
      '</small><div class="hot">' + esc(st.hotline) + '</div></div></div><div class="stack"><b>' + esc(X("Fuqarolar uchun")) + '</b><div><a href="#/qanday/">' + esc(X("Qanday ishlaydi")) +
      '</a><a href="#/savollar/">' + esc(X("Ko'p so'raladigan savollar")) + '</a><a href="#/tayyorgarlik/">' + esc(X("Ketishdan oldin tayyorgarlik")) + '</a><a href="#/tekshirish/">' +
      esc(X("Firma yoki sertifikatni tekshirish")) + '</a></div></div><div class="stack"><b>' + esc(X("Hamkorlar")) + '</b><div><a href="#/firma/royxat/">' + esc(X("Firma sifatida ro'yxatdan o'tish")) +
      '</a><a href="#/kirish/eri/">' + esc(X("Xodimlar uchun kirish (ERI)")) + '</a><a href="#/xavfsizlik/">' + esc(X("Firibgarlik haqida xabar berish")) + "</a></div></div></div></footer>";
    h += '<nav class="bnav" aria-label="' + esc(X("Pastki menyu")) + '"><a href="#/"' + (path === "/" ? ' aria-current="page"' : "") + ">" + I("home") + esc(X("Bosh")) + "</a>" +
      '<a href="#/elonlar/"' + (sec === "elon" ? ' aria-current="page"' : "") + ">" + I("search") + esc(X("E'lonlar")) + "</a>" +
      '<a href="#/kurslar/"' + (sec === "kurs" ? ' aria-current="page"' : "") + ">" + I("book") + esc(X("Kurslar")) + "</a>" +
      '<a href="#/yordam/"' + (sec === "yordam" ? ' aria-current="page"' : "") + ">" + I("life") + esc(X("Yordam")) + "</a>" +
      (u ? '<a href="#/profil/">' + I("user") + esc(X("Profil")) + "</a>" : '<a href="#/kirish/">' + I("id") + esc(X("Kirish")) + "</a>") + "</nav>";
    var fl = S.flash.splice(0);
    h += '<div class="toasts" role="status" aria-live="polite">' + fl.map(function (f) { return '<div class="toast' + (f.k === "error" ? " error" : "") + '">' + I(f.k === "error" ? "alert" : "check") + esc(f.t) + "</div>"; }).join("") + "</div>";
    return h;
  }

  function forbidden() {
    return '<div class="empty">' + I("lock") + "<h1>" + esc(X("Bu sahifaga ruxsatingiz yo'q")) + "</h1><p>" + esc(X("Agar bu xato deb o'ylasangiz, ishonch telefoniga qo'ng'iroq qiling.")) +
      '</p><a class="btn primary" href="#/">' + esc(X("Bosh sahifa")) + "</a></div>";
  }
  function notFound() {
    return '<div class="empty">' + I("search") + "<h1>" + esc(X("Sahifa topilmadi")) + '</h1><a class="btn primary" href="#/">' + esc(X("Bosh sahifa")) + "</a></div>";
  }
  IY.notFound = notFound;

  var lastPath = null;
  function render() {
    var S = IY.S, path = IY.path(), q = IY.query();
    if (!/\/$/.test(path)) { location.replace("#" + path + "/" + (location.hash.indexOf("?") >= 0 ? location.hash.slice(location.hash.indexOf("?")) : "")); return; }
    IY.forbidden = false;
    IY.SV_outbox();
    var html = null, sec = path.split("/")[1] || "";
    sec = { elonlar: "elon", elon: "elon", kurslar: "kurs", kurs: "kurs" }[sec] || sec;
    for (var i = 0; i < IY.routes.length; i++) {
      var r = IY.routes[i], m = r.re.exec(path);
      if (m) {
        var params = {};
        r.keys.forEach(function (k, j) { params[k] = decodeURIComponent(m[j + 1]); });
        html = r.fn(params, q);
        if (html === null && !IY.forbidden) return; // yo'naltirildi
        break;
      }
    }
    if (IY.forbidden) html = forbidden();
    if (html == null) html = notFound();
    var root = document.documentElement;
    root.lang = S.prefs.lang === "uzc" ? "uz-Cyrl" : S.prefs.lang;
    if (S.prefs.theme) root.setAttribute("data-theme", S.prefs.theme); else root.removeAttribute("data-theme");
    if (S.prefs.fs !== "0") root.setAttribute("data-fs", S.prefs.fs); else root.removeAttribute("data-fs");
    document.getElementById("app").innerHTML = layout(html, sec);
    document.title = (IY.title ? IY.title + " — " : "") + "IshonchYo'l";
    IY.title = "";
    IY.save();
    if (path !== lastPath) { window.scrollTo(0, 0); lastPath = path; }
    setTimeout(function () { var ts = document.querySelectorAll(".toast"); ts.forEach(function (t) { t.remove(); }); }, 6000);
    var m = document.getElementById("msgs"); if (m) m.scrollTop = m.scrollHeight;
    if (IY.after) { var f = IY.after; IY.after = null; f(); }
  }
  IY.render = render;
  IY.SV_outbox = function () {
    if (IY.S.instructions.some(function (i) { return i.status === "queued"; }) && !IY._outboxTimer) {
      IY._outboxTimer = setTimeout(function () { IY._outboxTimer = null; if (IY.sv.runOutbox()) { IY.flash("Bank ko'rsatmani bajardi."); IY.save(); render(); } }, 1800);
    }
  };

  /* ------------------------------------------------------------ hodisalar */
  document.addEventListener("submit", function (e) {
    var form = e.target, name = form.getAttribute("data-f");
    if (!name) return;
    e.preventDefault();
    var fd = new FormData(form, e.submitter || undefined);
    var conf = e.submitter && e.submitter.getAttribute("data-confirm");
    if (conf && !IY.confirmOk) { askConfirm(conf, function () { IY.confirmOk = true; form.requestSubmit(e.submitter); }); return; }
    IY.confirmOk = false;
    var fn = IY.actions[name];
    if (!fn) return;
    Promise.resolve().then(function () { return fn(fd, form); }).catch(function (err) {
      if (err && (err.denied || err.invalid)) IY.flash(errText(err.message), "error");
      else { IY.flash("Xatolik yuz berdi.", "error"); if (window.console) console.error(err); }
    }).then(function () { IY.save(); render(); });
  });
  function errText(code) {
    return {
      release_not_ready: "Ko'rib chiqish muddati hali tugamagan.", reason_required: "Sababni yozing (kamida 5 belgi).",
      refund_not_allowed: "Bu holatda qaytarib bo'lmaydi.", "four eyes": "O'zingiz taklif qilgan amalni tasdiqlay olmaysiz (to'rt ko'z qoidasi).",
      pending_exists: "Bu buyurtma bo'yicha taklif allaqachon kutilmoqda.", chat_len: "Xabar yuborilmadi.", "chat closed": "Avval bog'lanish to'lovini amalga oshiring.",
      complaint_window_closed: "Shikoyat muddati tugagan.", listing_inactive: "Bu e'lon hozir faol emas.", transition: "Bu amalni hozir bajarib bo'lmaydi.",
      "only admin decides": "Qarorni faqat administrator qabul qiladi."
    }[code] || "Bu amalni hozir bajarib bo'lmaydi.";
  }
  IY.errText = errText;

  function askConfirm(text, ok) {
    var d = document.createElement("div");
    d.className = "cdlg";
    d.innerHTML = '<div class="cbox" role="dialog" aria-modal="true"><p>' + esc(text) + '</p><div class="row"><button class="btn primary" data-ok>' + esc(X("Ha")) +
      '</button><button class="btn outline" data-no>' + esc(X("Bekor qilish")) + "</button></div></div>";
    document.body.appendChild(d);
    d.querySelector("[data-ok]").focus();
    d.addEventListener("click", function (e) {
      if (e.target.closest("[data-ok]")) { d.remove(); ok(); }
      else if (e.target.closest("[data-no]") || e.target === d) d.remove();
    });
  }

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "lang-sel") { IY.S.prefs.lang = t.value; render(); }
    else if (t.id === "demo-as") {
      var v = t.value;
      if (!v) { IY.S.session = { user: null, mfa: false }; IY.go("#/"); return; }
      var id = v.slice(2), u = IY.by("users", id);
      IY.S.session = { user: id, mfa: true };
      IY.audit("auth.login", "user", id, { method: "demo" }, u);
      IY.go(u.role === "citizen" ? "#/arizalarim/" : u.role === "firm" ? "#/firma/" : u.role === "centre" ? "#/markaz/" : "#/agentlik/");
    }
    else if (t.matches("input[type=file][data-preview]")) {
      var img = document.getElementById(t.getAttribute("data-preview")), f = t.files && t.files[0];
      if (img && f && /^image\/(jpeg|png|webp)$/.test(f.type)) { img.src = URL.createObjectURL(f); document.querySelectorAll("input[name=gallery]").forEach(function (r) { r.checked = false; }); }
    }
    else if (t.name === "country" && t.type === "radio") { var d = t.closest(".box").querySelector("details"); if (d) d.open = t.value === "_new"; }
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-pref]");
    if (b) { IY.S.prefs[b.getAttribute("data-pref")] = b.getAttribute("data-v"); render(); return; }
    if (e.target.closest("#demo-reset")) {
      askConfirm(X("Barcha o'zgarishlar o'chib, taqdimot boshlang'ich holatga qaytadi. Davom etasizmi?"), function () { IY.reset(); IY.go("#/"); });
      return;
    }
    var pr = e.target.closest(".js-print");
    if (pr) { IY.flash("Chop etish haqiqiy saytda ishlaydi (Ctrl+P)."); render(); }
  });
  window.addEventListener("hashchange", render);

  /* Rasmni kichraytirib dataURL qilish (haqiqiy tizimda server Pillow bilan qayta kodlaydi). */
  IY.readImage = function (file, max) {
    return new Promise(function (res, rej) {
      if (!file || !file.size) return res(null);
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 5 * 1024 * 1024) return rej(Object.assign(new Error("upload"), { invalid: true }));
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); res(c.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = function () { rej(Object.assign(new Error("upload"), { invalid: true })); };
      img.src = url;
    });
  };

  IY.start = function () { IY.load(); render(); };
})();
