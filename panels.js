/* Firma kabineti va agentlik paneli (web/views_firm.py, web/views_agency.py). */
(function () {
  "use strict";
  var IY = window.IY, C = IY.C, X = IY.x, esc = IY.esc, I = IY.icon, SV = IY.sv, R = IY.route, A = IY.actions, by = IY.by;
  var ex = function (s, p) { return esc(X(s, p)); };
  function S() { return IY.S; }
  var GALLERY = ["de", "gb", "jp", "kr", "work", "study", "city", "road", "road2", "earth", "night", "balloon", "book"];
  var FIRM_ACTIONS = { held: [["docs", "Hujjatlarni qabul qildim"]], docs: [["visa_pending", "Elchixonaga topshirildi"]], visa_pending: [["visa_ok", "Viza berildi"], ["visa_refused", "Viza rad etildi"]] };
  var AG_ACTIONS = { held: ["docs", "disputed"], docs: ["visa_pending", "disputed"], visa_pending: ["visa_ok", "visa_refused", "disputed"], visa_ok: ["disputed"], arrived: ["disputed"] };
  function tri(fd, p) { return { uz: String(fd.get(p + "_uz") || "").trim().slice(0, 200), ru: String(fd.get(p + "_ru") || "").trim().slice(0, 200), en: String(fd.get(p + "_en") || "").trim().slice(0, 200) }; }
  function triInputs(p, v, req) {
    v = v || {};
    return `<div class="tri">${["uz", "ru", "en"].map(function (l) { return `<label><input name="${p}_${l}" value="${esc(v[l] || "")}" maxlength="200"${req && l === "uz" ? " required" : ""}><span class="lg">${l.toUpperCase()}</span></label>`; }).join("")}</div>`;
  }
  function tbl(head, rows) { return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${head.map(function (h) { return "<th>" + ex(h) + "</th>"; }).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`; }

  /* ================================================================ FIRMA */
  function firmLayout(u, nav, body) {
    var f = IY.firmOf(u);
    function a(h, n, ic, t) { return `<a href="#${h}"${nav === n ? ' aria-current="page"' : ""}>${I(ic)}${ex(t)}</a>`; }
    return `<div class="panel firm"><aside class="pside"><div class="brand"><span class="bi">${esc(IY.initials(f.name))}</span><span><b>${esc(f.name)}</b><small>${ex("Litsenziya")} ${esc(f.licence_no)}</small></span></div>
      <nav>${a("/firma/", "home", "activity", "Umumiy")}${a("/firma/chat/", "chat", "chat", "Chatlar")}${a("/firma/elonlar/", "list", "list", "E'lonlarimiz")}${a("/firma/profil/", "prof", "brief", "Firma ma'lumotlari")}</nav></aside>
      <div class="pmain">${f.status === "suspended" ? `<div class="alert bad">${I("alert")}<span>${ex("Firma faoliyati agentlik tomonidan vaqtincha to'xtatilgan. Yangi xabar yozish va holat o'zgartirish mumkin emas.")}</span></div>` : ""}${body}</div></div>`;
  }
  R("/firma/", function () {
    var u = IY.need(["firm"]); if (!u) return null;
    var f = IY.firmOf(u), s = S(); IY.title = X("Firma paneli");
    var os = s.orders.filter(function (o) { return o.firm === f.id; }).sort(function (a, b) { return a.created < b.created ? 1 : -1; });
    var cs = s.contacts.filter(function (c) { return c.firm === f.id && c.status === "paid"; });
    var unread = cs.filter(function (c) { return s.messages.some(function (m) { return m.contact === c.id && m.sender_role === "citizen" && (!c.firm_read_at || m.created > c.firm_read_at); }); }).length;
    var week = cs.filter(function (c) { return Date.parse(c.paid_at) > Date.now() - 7 * 864e5; }).length;
    var active = os.filter(function (o) { return ["released", "refunded", "cancelled"].indexOf(o.status) < 0; }).length;
    var ev = s.notifications.filter(function (n) { return n.user === u.id; }).slice().reverse().slice(0, 12);
    var rows = os.map(function (o) {
      var l = by("listings", o.listing), acts = f.status === "active" ? FIRM_ACTIONS[o.status] || [] : [];
      return `<tr><td data-l="${ex("Raqam")}" class="mono">${esc(o.number)}</td><td data-l="${ex("Fuqaro")}">${esc(IY.short(by("users", o.citizen)))}</td><td data-l="${ex("Yo'nalish")}">${IY.flag(l.country)} ${esc(l.code)}</td><td data-l="${ex("Summa")}">${IY.usd(o.amount_usd)}</td><td data-l="${ex("Holat")}">${IY.status(o.status)}</td>
        <td><form class="acts" data-f="firmStep"><input type="hidden" name="id" value="${o.id}">${acts.map(function (a) { return `<button class="btn sm ${a[0] === "visa_refused" ? "outline danger-t" : "primary"}" name="to" value="${a[0]}" data-confirm="${ex("Holatni o'zgartirasizmi? Fuqaroga xabar boradi.")}">${ex(a[1])}</button>`; }).join("")}</form></td></tr>`;
    });
    return firmLayout(u, "home", `<div class="page-h"><div><h1>${ex("Xush kelibsiz")}, ${esc(IY.short(u))}</h1><p class="muted">${ex("Fuqarolar bog'lanish to'lovini qilgach, chat avtomatik ochiladi.")}</p></div></div>
      <div class="kpis"><a class="kpi" href="#/firma/chat/"><span class="ki">${I("users")}</span><span><b>${cs.length}</b><small>${ex("bog'langan fuqaro")}</small></span></a><a class="kpi" href="#/firma/chat/"><span class="ki">${I("plus")}</span><span><b>${week}</b><small>${ex("so'nggi 7 kunda")}</small></span></a>
      <a class="kpi warn" href="#/firma/chat/"><span class="ki">${I("chat")}</span><span><b>${unread}</b><small>${ex("javobsiz chat")}</small></span></a><a class="kpi" href="#/firma/"><span class="ki">${I("bank")}</span><span><b>${active}</b><small>${ex("faol shartnoma")}</small></span></a></div>
      <section class="box"><h2>${I("doc")}${ex("Shartnomalar")}</h2>${os.length ? tbl(["Raqam", "Fuqaro", "Yo'nalish", "Summa", "Holat", ""], rows) : `<div class="empty">${I("doc")}<p>${ex("Hali shartnoma yo'q")}</p></div>`}</section>
      <section class="box"><h2>${I("bell")}${ex("So'nggi voqealar")}</h2><ul class="log">${ev.map(function (e) { return `<li><span class="li">${I("bell")}</span><div><a href="#/xabarnomalar/${e.id}/">${esc(IY.t(e.key, e.params))}</a><small>${IY.date(e.created)}</small></div></li>`; }).join("") || `<li class="muted">${ex("Voqealar yo'q")}</li>`}</ul></section>
      <div class="alert info">${I("info")}<span>${ex("Pul firmaga faqat fuqaro yetib borib, ko'rib chiqish muddati tugagach va ikki agentlik xodimi tasdiqlagach o'tkaziladi.")}</span></div>`);
  });
  A.firmStep = function (fd) {
    var u = IY.user(), o = by("orders", fd.get("id")), to = fd.get("to");
    if (o.firm !== u.firm || !(FIRM_ACTIONS[o.status] || []).some(function (a) { return a[0] === to; })) SV.denied();
    SV.transition(o, to, u); IY.flash("Holat yangilandi. Fuqaroga xabar yuborildi.");
  };
  function firmChats(u, cid) {
    var f = IY.firmOf(u), s = S();
    var cs = s.contacts.filter(function (c) { return c.firm === f.id && c.status === "paid"; }).map(function (c) {
      var ms = s.messages.filter(function (m) { return m.contact === c.id; });
      return { c: c, last: ms.length ? ms[ms.length - 1].created : c.paid_at, n: ms.filter(function (m) { return m.sender_role === "citizen" && (!c.firm_read_at || m.created > c.firm_read_at); }).length };
    }).sort(function (a, b) { return a.last < b.last ? 1 : -1; });
    var cur = cid ? cs.find(function (x) { return x.c.id === cid; }) : null;
    if (cid && !cur) return IY.notFound();
    if (cur) { cur.c.firm_read_at = IY.now(); cur.n = 0; }
    IY.title = X("Chatlar");
    var body;
    if (!cs.length) body = `<div class="empty">${I("chat")}<p>${ex("Hali hech kim bog'lanmagan. Fuqaro bog'lanish to'lovini qilgach, chat shu yerda paydo bo'ladi.")}</p></div>`;
    else {
      body = `<div class="chatwrap${cur ? " open" : ""}"><nav class="cl">${cs.map(function (x) {
        var cz = by("users", x.c.citizen), l = by("listings", x.c.listing);
        return `<a href="#/firma/chat/${x.c.id}/" aria-current="${cur && cur.c.id === x.c.id}"><span class="av">${esc(IY.initials(cz.full_name))}</span><span class="tx"><b>${esc(IY.short(cz))}</b><small>${esc(IY.cname(l.country))} · ${esc(l.code)}${x.c.callback_at ? " · ☎" : ""}</small></span>${x.n ? `<em>${x.n}</em>` : ""}</a>`;
      }).join("")}</nav>`;
      if (cur) {
        var cz = by("users", cur.c.citizen), l = by("listings", cur.c.listing);
        body += `<div>${IY.chatBox(cur.c, "firm", cz.full_name, l.code, true, "firmChatSend")}${cur.c.callback_at ? `<div class="alert info">${I("phone")}<span>${ex("Fuqaro qo'ng'iroq so'radi")}: <b>${esc(cz.phone || "—")}</b></span></div>` : ""}</div>`;
      } else body += `<div class="empty">${I("chat")}<p>${ex("Chapdan suhbatni tanlang")}</p></div>`;
      body += "</div>";
    }
    return firmLayout(u, "chat", `<h1>${ex("Chatlar")}</h1>${body}`);
  }
  R("/firma/chat/", function () { var u = IY.need(["firm"]); return u ? firmChats(u) : null; });
  R("/firma/chat/:id/", function (p) { var u = IY.need(["firm"]); return u ? firmChats(u, p.id) : null; });
  A.firmChatSend = function (fd) {
    var u = IY.user(), c = by("contacts", fd.get("id"));
    if (c.firm !== u.firm) SV.denied();
    SV.post(c, u, fd.get("body")); IY.after = function () { var i = document.getElementById("chat-in"); if (i) i.focus(); };
  };
  R("/firma/elonlar/", function () {
    var u = IY.need(["firm"]); if (!u) return null;
    var f = IY.firmOf(u), ls = S().listings.filter(function (l) { return l.firm === f.id; }), reqs = S().requests.filter(function (r) { return r.firm === f.id; }).slice().reverse();
    IY.title = X("E'lonlarimiz");
    return firmLayout(u, "list", `<div class="page-h"><div><h1>${ex("E'lonlarimiz")}</h1><p class="muted">${ex("E'lonlarni agentlik joylaydi va tahrirlaydi. O'zgartirish kerak bo'lsa — quyida so'rov yuboring.")}</p></div></div>
      ${ls.length ? tbl(["E'lon", "Narx", "Bog'langanlar", "Holat"], ls.map(function (l) { return `<tr><td class="main"><img class="th" src="${IY.img(l.image, l.kind)}" alt=""><span>${IY.flag(l.country)} <b>${esc(IY.cname(l.country))}</b> · ${esc(IY.tr(l.title))}<span class="sub">${esc(l.code)}</span></span></td><td data-l="${ex("Narx")}">${IY.usd(l.fee_usd)}</td><td data-l="${ex("Bog'langanlar")}">${l.contacts_count}</td><td data-l="${ex("Holat")}">${IY.status(l.status)}</td></tr>`; })) : `<div class="empty">${I("list")}<p>${ex("Hali e'lon yo'q")}</p></div>`}
      <form class="box" data-f="firmRequest"><h2>${I("send")}${ex("Agentlikka so'rov")}</h2><div class="fgrid two"><label class="fl"><span>${ex("E'lon (ixtiyoriy)")}</span><select name="listing"><option value="">${ex("Yangi e'lon so'rovi")}</option>${ls.map(function (l) { return `<option value="${l.id}">${esc(l.code)} — ${esc(IY.tr(l.title))}</option>`; }).join("")}</select></label></div>
      <label class="fl"><span>${ex("Nima o'zgartirilsin yoki qo'shilsin?")}</span><textarea name="text" required minlength="10" maxlength="2000"></textarea></label><div class="row"><button class="btn primary">${ex("Yuborish")}</button></div></form>
      ${reqs.length ? `<section class="box"><h2>${ex("Yuborilgan so'rovlar")}</h2><ul class="log">${reqs.map(function (r) { var l = r.listing && by("listings", r.listing); return `<li><span class="li">${I("doc")}</span><div class="grow"><b>${esc(r.text.slice(0, 120))}</b><small>${IY.date(r.created)}${l ? " · " + esc(l.code) : ""}</small></div>${IY.status(r.status)}</li>`; }).join("")}</ul></section>` : ""}`);
  });
  A.firmRequest = function (fd) {
    var u = IY.user(), text = String(fd.get("text") || "").trim();
    if (text.length < 10) { IY.flash("So'rov matnini batafsilroq yozing.", "error"); return; }
    var r = { id: IY.seq(), firm: u.firm, listing: fd.get("listing") || null, text: text.slice(0, 2000), status: "open", created_by: u.id, created: IY.now(), resolved_by: null, resolved_at: null };
    S().requests.push(r); IY.audit("firm.request", "firmrequest", r.id);
    S().users.filter(function (x) { return (x.role === "operator" || x.role === "admin") && x.is_active; }).forEach(function (x) { IY.notify(x, "an_firm_request", "#/agentlik/sorovlar/", { n: IY.firmOf(u).name }); });
    IY.flash("So'rov agentlikka yuborildi.");
  };
  R("/firma/profil/", function () {
    var u = IY.need(["firm"]); if (!u) return null;
    var f = IY.firmOf(u), staff = S().users.filter(function (x) { return x.firm === f.id; }); IY.title = X("Firma ma'lumotlari");
    return firmLayout(u, "prof", `<h1>${ex("Firma ma'lumotlari")}</h1><section class="box"><table class="facts"><tr><th>${ex("Nomi")}</th><td>${esc(f.name)} (${f.legal_form === "ytt" ? "YaTT" : "MChJ"})</td></tr><tr><th>STIR</th><td class="mono">${esc(f.stir)}</td></tr>
      <tr><th>${ex("Litsenziya")}</th><td>${esc(f.licence_no)}</td></tr><tr><th>${ex("Holat")}</th><td>${IY.status(f.status)}</td></tr><tr><th>${ex("Reyting")}</th><td>★ ${f.rating} · ${ex("{n} kishi yetib borgan", { n: f.placed_count })}</td></tr><tr><th>${ex("Oylik tarif")}</th><td>${IY.usd(S().settings.firm_tariff_usd)}</td></tr></table></section>
      <form class="box" data-f="firmLoc"><h2>${I("pin")}${ex("Ofis manzili va xaritadagi joylashuv")}</h2><p class="small muted">${ex("Fuqaro bog'lanish to'lovini qilgach, telefoningiz va shu manzil unga ko'rinadi.")}</p>${IY.locCard(f)}${IY.locInputs(f)}<div class="row"><button class="btn primary">${ex("Saqlash")}</button></div></form>
      <form class="box" data-f="firmPhone"><h2>${I("phone")}${ex("Aloqa telefoni")}</h2><div class="row"><label class="fl grow"><span>${ex("Telefon")}</span><input name="phone" value="${esc(f.phone)}" maxlength="30" required></label><button class="btn primary">${ex("Saqlash")}</button></div></form>
      <section class="box"><h2>${I("users")}${ex("Xodimlar")}</h2><ul class="log">${staff.map(function (x) { return `<li><span class="li">${I("user")}</span><div><b>${esc(x.full_name)}</b><small>${ex("JShShIR")}: ${esc(IY.mask(x.pinfl, 1, 2))} · ${ex(x.totp_enabled ? "2FA yoqilgan" : "2FA sozlanmagan")}</small></div></li>`; }).join("")}</ul><p class="small muted">${ex("Yangi xodim qo'shish uchun agentlikka so'rov yuboring.")}</p></section>`);
  });
  A.firmLoc = function (fd) {
    var f = IY.firmOf(IY.user());
    if (!IY.applyLoc(f, fd)) { IY.flash("Joylashuv noto'g'ri. Xarita havolasini yoki 41.31, 69.28 ko'rinishidagi koordinatani kiriting.", "error"); return; }
    IY.audit("firm.location", "firm", f.id); IY.flash("Saqlandi.");
  };
  A.firmPhone = function (fd) { var f = IY.firmOf(IY.user()), ph = String(fd.get("phone") || "").trim(); if (ph.replace(/\D/g, "").length < 9) { IY.flash("Telefon raqami noto'g'ri.", "error"); return; } f.phone = ph; IY.audit("firm.phone", "firm", f.id); IY.flash("Saqlandi."); };

  /* Firma ro'yxatdan o'tishi */
  R("/firma/royxat/", function () {
    IY.title = X("Firmani ro'yxatdan o'tkazish");
    var ch = IY.sha256(String(Math.random())).slice(0, 48);
    return `<div class="page-h"><div><h1>${ex("Firmani ro'yxatdan o'tkazish")}</h1><p class="lead">${ex("Faqat chet elga ishga joylashtirish litsenziyasiga ega firmalar. Ariza agentlik tomonidan tekshiriladi.")}</p></div></div>
      <form class="box" data-f="firmRegister"><div class="fgrid"><label class="fl full"><span>${ex("Firma nomi")} <em>*</em></span><input name="name" required maxlength="120"></label>
      <label class="fl"><span>${ex("Shakli")}</span><select name="legal_form"><option value="llc">MChJ</option><option value="ytt">YaTT</option></select></label>
      <label class="fl"><span>STIR <em>*</em></span><input name="stir" required inputmode="numeric" pattern="[0-9]{9}" maxlength="9"></label>
      <label class="fl"><span>${ex("Litsenziya raqami")} <em>*</em></span><input name="licence_no" required maxlength="20"></label>
      <label class="fl"><span>${ex("Telefon")} <em>*</em></span><input name="phone" required maxlength="30" inputmode="tel"></label>
      <label class="fl"><span>${ex("Rahbar F.I.Sh.")} <em>*</em></span><input name="director" required maxlength="150"></label></div>
      <h2 class="row">${I("pin")}${ex("Ofis manzili")}</h2>${IY.locInputs({})}
      <div class="fl"><span>${ex("Rahbarning ERI imzosi")}</span><code class="input mono">${ch}</code><input name="pkcs7" placeholder="DEV:31234567890123" required><small class="muted">${ex("SINOV REJIMI: DEV: va 14 xonali JShShIR yozing.")}</small></div>
      <label class="check"><input type="checkbox" required>${ex("Ma'lumotlar to'g'riligini tasdiqlayman. Noto'g'ri ma'lumot uchun javobgarlikni bilaman.")}</label>
      <div class="formbar"><button class="btn primary big">${I("lock")}${ex("Imzolash va yuborish")}</button></div></form>`;
  });
  A.firmRegister = function (fd) {
    var d = {}; ["name", "legal_form", "stir", "licence_no", "phone", "director", "pkcs7"].forEach(function (k) { d[k] = String(fd.get(k) || "").trim(); });
    var pin = d.pkcs7.replace(/^DEV:/, "");
    if (!/^\d{9}$/.test(d.stir) || d.director.split(/\s+/).length < 2 || !/^DEV:\d{14}$/.test(d.pkcs7)) { IY.flash("Formada xatolar bor. Belgilangan maydonlarni tekshiring.", "error"); return; }
    if (S().firms.some(function (f) { return f.stir === d.stir || f.licence_no === d.licence_no; })) { IY.flash("Bu STIR, litsenziya yoki rahbar allaqachon ro'yxatdan o'tgan.", "error"); return; }
    var f = { id: IY.uid(), name: d.name, legal_form: d.legal_form, stir: d.stir, licence_no: d.licence_no, licence_until: null, phone: d.phone, status: "pending", rating: 0, placed_count: 0, strikes: 0, created: IY.now() };
    var u = { id: IY.uid(), role: "firm", full_name: d.director, pinfl: pin, phone: d.phone, email: "", telegram: "", region: "", notify: { sms: true }, passport_until: null, docs_ready: [], avatar: "", firm: f.id, is_active: true, totp_enabled: false, failed_2fa: 0, locked_until: null };
    if (!IY.applyLoc(f, fd)) { IY.flash("Joylashuv noto'g'ri. Xarita havolasini yoki 41.31, 69.28 ko'rinishidagi koordinatani kiriting.", "error"); return; }
    S().firms.push(f); S().users.push(u);
    IY.audit("firm.registered", "firm", f.id, { stir: f.stir }, u);
    S().users.filter(function (x) { return (x.role === "operator" || x.role === "admin") && x.is_active; }).forEach(function (x) { IY.notify(x, "an_firm_new", "#/agentlik/firmalar/", { n: f.name }); });
    IY.flash("Ariza qabul qilindi. Agentlik litsenziyani tekshirib, tasdiqlagach ERI bilan kirishingiz mumkin.");
    IY.go(IY.isAgency(IY.user()) ? "#/agentlik/firmalar/?holat=pending" : "#/");
  };

  /* ================================================================ O'QUV MARKAZ */
  var ENR_NEXT = { "new": [["accepted", "Qabul qilish"], ["rejected", "Rad etish"]], accepted: [["studying", "O'qish boshlandi"]], studying: [["finished", "Kursni tugatdi"]] };
  function centreLayout(u, nav, body) {
    var ce = by("centres", u.centre);
    function a(h, n, ic, t, cnt) { return `<a href="#${h}"${nav === n ? ' aria-current="page"' : ""}>${I(ic)}${ex(t)}${cnt ? "<em>" + cnt + "</em>" : ""}</a>`; }
    var nn = S().enrollments.filter(function (e) { return e.centre === ce.id && e.status === "new"; }).length;
    return `<div class="panel firm"><aside class="pside"><div class="brand"><span class="bi">${I("book")}</span><span><b>${esc(ce.name)}</b><small>${ex("O'quv markaz")}</small></span></div>
      <nav>${a("/markaz/", "home", "users", "O'quvchilar", nn)}${a("/markaz/chat/", "chat", "chat", "Chatlar")}${a("/markaz/manzil/", "loc", "pin", "Markaz ma'lumotlari")}</nav></aside><div class="pmain">${body}</div></div>`;
  }
  R("/markaz/", function () {
    var u = IY.need(["centre"]); if (!u) return null;
    var ce = by("centres", u.centre), es = S().enrollments.filter(function (e) { return e.centre === ce.id; }).slice().reverse();
    IY.title = X("Markaz paneli");
    var cnt = function (st) { return es.filter(function (e) { return e.status === st; }).length; };
    return centreLayout(u, "home", `<div class="page-h"><div><h1>${ex("Platforma orqali kelgan o'quvchilar")}</h1><p class="muted">${ex("Har bir o'quvchining IYK- kodi bor. Markazga kelgan odam kodini aytsa, uni quyida tekshiring.")}</p></div></div>
      <div class="kpis"><div class="kpi warn"><span class="ki">${I("plus")}</span><span><b>${cnt("new")}</b><small>${ex("yangi ariza")}</small></span></div><div class="kpi"><span class="ki">${I("check")}</span><span><b>${cnt("accepted")}</b><small>${ex("qabul qilingan")}</small></span></div>
      <div class="kpi"><span class="ki">${I("book")}</span><span><b>${cnt("studying")}</b><small>${ex("o'qiyapti")}</small></span></div><div class="kpi"><span class="ki">${I("star")}</span><span><b>${cnt("finished")}</b><small>${ex("tugatgan")}</small></span></div></div>
      <form class="box" data-f="codeCheck"><h2>${I("qr")}${ex("Kodni tekshirish")}</h2><p class="small muted">${ex("O'quvchi yo'llanmasidagi QR kodni telefon kamerasi bilan skanerlang yoki IYK- kodini shu yerga yozing.")}</p><div class="row"><input class="input grow" name="code" placeholder="IYK-123456" maxlength="12" required><button class="btn primary">${ex("Tekshirish")}</button></div>${S().lastCode ? S().lastCode : ""}</form>
      ${es.length ? tbl(["Kod", "O'quvchi", "Kurs", "Sana", "Holat", ""], es.map(function (e) {
        var cz = by("users", e.citizen), c = by("courses", e.course), nx = ENR_NEXT[e.status] || [];
        return `<tr><td data-l="${ex("Kod")}" class="mono">${esc(e.code)}<span class="sub"><span class="refbadge sm">${I("shield")}IshonchYo'l</span></span></td><td data-l="${ex("O'quvchi")}">${esc(cz.full_name)}</td><td data-l="${ex("Kurs")}">${ex(C.course_langs[c.lang])} ${esc(c.level_from)}→${esc(c.level_to)}</td><td data-l="${ex("Sana")}">${IY.date(e.created, false)}</td><td data-l="${ex("Holat")}">${IY.status(e.status)}</td>
          <td><form class="acts" data-f="enrStep"><input type="hidden" name="id" value="${e.id}"><a class="ib" href="#/markaz/chat/${e.id}/" title="${ex("Chat")}">${I("chat")}</a>${nx.map(function (n) { return `<button class="btn sm ${n[0] === "rejected" ? "outline danger-t" : "primary"}" name="to" value="${n[0]}">${ex(n[1])}</button>`; }).join("")}</form></td></tr>`;
      })) : `<div class="empty">${I("users")}<p>${ex("Hali platforma orqali yozilganlar yo'q.")}</p></div>`}`);
  });
  A.codeCheck = function (fd) {
    var u = IY.user(), code = String(fd.get("code") || "").trim().toUpperCase(), e = S().enrollments.find(function (x) { return x.code === code; });
    S().lastCode = e && e.centre === u.centre ? `<div class="verdict ok"><span class="vi">${I("check")}</span><div><h2>${esc(by("users", e.citizen).full_name)}</h2><p>${ex("Platforma orqali yozilgan")} · ${ex(C.course_langs[by("courses", e.course).lang])} · ${IY.status(e.status)}</p></div></div>`
      : `<div class="verdict bad"><span class="vi">${I("x")}</span><div><h2>${ex("Topilmadi")}</h2><p>${ex("Bu kod sizning markazingizga yozilganlar orasida yo'q.")}</p></div></div>`;
    setTimeout(function () { if (IY.S) IY.S.lastCode = ""; }, 0);
  };
  A.enrStep = function (fd) {
    var u = IY.user(), e = by("enrollments", fd.get("id")), to = fd.get("to");
    if (e.centre !== u.centre || !(ENR_NEXT[e.status] || []).some(function (n) { return n[0] === to; })) SV.denied();
    e.status = to; if (to === "studying") e.started = IY.now();
    IY.audit("enrollment." + to, "enrollment", e.id, { code: e.code });
    IY.notify(by("users", e.citizen), "n_enroll_status", "#/kurs-chat/" + e.id + "/", { n: by("centres", e.centre).name, s: IY.lbl(to) });
    IY.flash("Holat yangilandi. O'quvchiga xabar yuborildi.");
  };
  function centreChats(u, id) {
    var es = S().enrollments.filter(function (e) { return e.centre === u.centre; }).slice().reverse(), cur = id ? es.find(function (e) { return e.id === id; }) : null;
    if (id && !cur) return IY.notFound();
    IY.title = X("Chatlar");
    var body = `<div class="chatwrap${cur ? " open" : ""}"><nav class="cl">${es.map(function (e) { var cz = by("users", e.citizen); return `<a href="#/markaz/chat/${e.id}/" aria-current="${cur && cur.id === e.id}"><span class="av">${esc(IY.initials(cz.full_name))}</span><span class="tx"><b>${esc(IY.short(cz))}</b><small class="mono">${esc(e.code)}</small></span>${e.status === "new" ? `<em>!</em>` : ""}</a>`; }).join("")}</nav>`;
    if (cur) { var cz = by("users", cur.citizen), c = by("courses", cur.course); body += `<div>${IY.enrollChat(cur, "centre", cz.full_name, X(C.course_langs[c.lang]) + " · " + cur.code, "centreSend", true)}</div>`; }
    else body += `<div class="empty">${I("chat")}<p>${ex("Chapdan suhbatni tanlang")}</p></div>`;
    return centreLayout(u, "chat", `<h1>${ex("Chatlar")}</h1>${es.length ? body + "</div>" : `<div class="empty">${I("chat")}<p>${ex("Hali platforma orqali yozilganlar yo'q.")}</p></div>`}`);
  }
  R("/markaz/chat/", function () { var u = IY.need(["centre"]); return u ? centreChats(u) : null; });
  R("/markaz/chat/:id/", function (p) { var u = IY.need(["centre"]); return u ? centreChats(u, p.id) : null; });
  A.centreSend = function (fd) { var u = IY.user(), e = by("enrollments", fd.get("id")); if (e.centre !== u.centre) SV.denied(); IY.enrollPost(e, u, fd.get("body"), "centre"); };
  R("/markaz/manzil/", function () {
    var u = IY.need(["centre"]); if (!u) return null;
    var ce = by("centres", u.centre); IY.title = X("Markaz ma'lumotlari");
    return centreLayout(u, "loc", `<h1>${esc(ce.name)}</h1><form class="box" data-f="centreLoc"><h2>${I("pin")}${ex("Manzil va xaritadagi joylashuv")}</h2>${IY.locCard(ce, { phone: ce.phone })}${IY.locInputs(ce).replace(/<label class="fl full"><span>[^<]*<\/span><input name="address"[^>]*><\/label>/, "")}<div class="row"><button class="btn primary">${ex("Saqlash")}</button></div></form>`);
  });
  A.centreLoc = function (fd) { var u = IY.user(), ce = by("centres", u.centre); if (!IY.applyLoc(ce, fd)) { IY.flash("Joylashuv noto'g'ri. Xarita havolasini yoki 41.31, 69.28 ko'rinishidagi koordinatani kiriting.", "error"); return; } IY.audit("centre.location", "centre", ce.id); IY.flash("Saqlandi."); };

  /* ================================================================ AGENTLIK */
  function counts() {
    var s = S();
    return { appr: s.approvals.filter(function (a) { return a.status === "pending"; }).length,
      sig: s.signals.filter(function (x) { return x.status === "open"; }).length + s.scams.filter(function (x) { return x.status === "open"; }).length + s.help.filter(function (x) { return x.status === "open"; }).length,
      firms: s.firms.filter(function (f) { return f.status === "pending"; }).length, req: s.requests.filter(function (r) { return r.status === "open"; }).length };
  }
  function agLayout(u, nav, body) {
    var c = counts(), admin = u.role === "admin";
    function a(h, n, ic, t, cnt) { return `<a href="#${h}"${nav === n ? ' aria-current="page"' : ""}>${I(ic)}${ex(t)}${cnt ? "<em>" + cnt + "</em>" : ""}</a>`; }
    return `<div class="panel"><aside class="pside"><div class="brand"><span class="bi">${I("shield")}</span><span><b>${ex("Agentlik paneli")}</b><small>${esc(IY.short(u))} · ${esc(IY.roleLabel(u.role))}</small></span></div><nav>
      ${a("/agentlik/", "home", "activity", "Umumiy")}${a("/agentlik/tasdiqlar/", "appr", "scale", "Tasdiqlar", c.appr)}${a("/agentlik/buyurtmalar/", "orders", "bank", "Shartnomalar")}
      ${a("/agentlik/signallar/", "sig", "alert", "Signallar va SOS", c.sig)}${a("/agentlik/elonlar/", "list", "list", "E'lonlar")}${a("/agentlik/firmalar/", "firms", "brief", "Firmalar", c.firms)}
      ${a("/agentlik/sorovlar/", "req", "send", "Firma so'rovlari", c.req)}${a("/agentlik/kurslar/", "course", "book", "Kurslar")}${a("/agentlik/davlatlar/", "country", "globe", "Davlatlar")}
      ${admin ? a("/agentlik/xodimlar/", "staff", "users", "Xodimlar") + a("/agentlik/sozlamalar/", "set", "cog", "Sozlamalar") : ""}${a("/agentlik/jurnal/", "audit", "lock", "Jurnal")}</nav></aside>
      <div class="pmain">${IY.canWrite(u) ? "" : `<div class="alert info">${I("eye")}<span>${ex("Siz auditor sifatida kirgansiz: faqat ko'rish mumkin.")}</span></div>`}${body}</div></div>`;
  }
  var AG = ["operator", "admin", "auditor"];
  function needWrite() { var u = IY.user(); if (!IY.canWrite(u)) SV.denied(); return u; }

  R("/agentlik/", function () {
    var u = IY.need(AG); if (!u) return null;
    var s = S(), c = counts(); IY.title = X("Agentlik paneli");
    var held = s.orders.filter(function (o) { return ["held", "docs", "visa_pending", "visa_ok", "arrived", "disputed"].indexOf(o.status) >= 0; });
    var sum = held.reduce(function (a, o) { return a + o.amount_usd; }, 0);
    var ready = s.orders.filter(function (o) { return o.status === "arrived" && Date.parse(o.review_until) <= Date.parse(IY.now()); });
    var appr = s.approvals.filter(function (a) { return a.status === "pending"; });
    var sos = s.help.filter(function (h) { return h.status === "open"; });
    return agLayout(u, "home", `<h1>${ex("Umumiy holat")}</h1>
      <div class="kpis"><a class="kpi" href="#/agentlik/buyurtmalar/"><span class="ki">${I("bank")}</span><span><b>${IY.usd(sum)}</b><small>${ex("bankda himoyada")} (${held.length})</small></span></a>
      <a class="kpi warn" href="#/agentlik/tasdiqlar/"><span class="ki">${I("scale")}</span><span><b>${c.appr}</b><small>${ex("tasdiq kutmoqda")}</small></span></a>
      <a class="kpi bad" href="#/agentlik/buyurtmalar/?holat=disputed"><span class="ki">${I("alert")}</span><span><b>${s.orders.filter(function (o) { return o.status === "disputed"; }).length}</b><small>${ex("ochiq nizo")}</small></span></a>
      <a class="kpi bad" href="#/agentlik/signallar/"><span class="ki">${I("life")}</span><span><b>${sos.length}</b><small>${ex("SOS so'rov")}</small></span></a></div>
      <div class="two-col"><div class="stack"><section class="box"><h2>${I("check")}${ex("Firmaga o'tkazishga tayyor")}</h2>${ready.map(function (o) { return `<a class="qitem" href="#/agentlik/buyurtma/${o.id}/"><span class="tx"><b>${esc(o.number)} · ${esc(by("firms", o.firm).name)}</b><small>${ex("Ko'rib chiqish tugadi")}: ${IY.date(o.review_until, false)}</small></span><b>${IY.usd(o.amount_usd)}</b>${I("chev")}</a>`; }).join("") || `<p class="muted">${ex("Hozircha yo'q")}</p>`}</section>
      <section class="box"><h2>${I("scale")}${ex("Tasdiq kutayotganlar")}</h2>${appr.map(function (a) { var o = a.order && by("orders", a.order), f = a.firm && by("firms", a.firm); return `<a class="qitem" href="#/agentlik/tasdiqlar/"><span class="tx"><b>${esc(IY.lbl(a.kind))}${o ? " · " + esc(o.number) : ""}${f ? " · " + esc(f.name) : ""}</b><small>${esc(IY.short(by("users", a.proposed_by)))} · ${IY.date(a.proposed_at)}</small></span>${a.amount ? "<b>" + IY.usd(a.amount) + "</b>" : ""}</a>`; }).join("") || `<p class="muted">${ex("Hozircha yo'q")}</p>`}</section></div>
      <aside class="stack"><section class="box"><h2>${I("life")}SOS</h2>${sos.map(function (h) { return `<a class="qitem" href="#/agentlik/signallar/"><span class="tx"><b>${esc(h.number)}</b><small>${h.country ? esc(IY.cname(h.country)) + " · " : ""}${IY.date(h.created)}</small></span></a>`; }).join("") || `<p class="muted">${ex("Ochiq so'rov yo'q")}</p>`}</section>
      <section class="box"><h2>${I("lock")}${ex("So'nggi amallar")}</h2><ul class="log">${s.audit.slice(-10).reverse().map(function (e) { return `<li><span class="li">${I("activity")}</span><div><b>${esc(e.action)}</b><small>${esc(e.actor_label)} · ${IY.date(e.at)}</small></div></li>`; }).join("")}</ul></section></aside></div>`);
  });

  /* ---------------- e'lonlar */
  R("/agentlik/elonlar/", function (p, q) {
    var u = IY.need(AG); if (!u) return null;
    IY.title = X("E'lonlar");
    var qq = String(q.q || "").toLowerCase(), w = IY.canWrite(u);
    var ls = S().listings.filter(function (l) { return !qq || (l.code + " " + by("firms", l.firm).name + " " + l.title.uz).toLowerCase().indexOf(qq) >= 0; }).sort(function (a, b) { return a.created < b.created ? 1 : -1; });
    return agLayout(u, "list", `<div class="page-h"><h1>${ex("E'lonlar")}</h1>${w ? `<a class="btn primary" href="#/agentlik/elonlar/yangi/">${I("plus")}${ex("Yangi e'lon")}</a>` : ""}</div>
      <form class="row" data-f="agSearch"><input type="hidden" name="to" value="/agentlik/elonlar/"><input class="input grow" name="q" value="${esc(q.q || "")}" placeholder="${ex("Kod, firma yoki sarlavha")}"><button class="btn outline">${I("search")}</button></form>
      ${tbl(["E'lon", "Firma", "Narx", "Holat", ""], ls.map(function (l) {
        return `<tr><td class="main"><img class="th" src="${IY.img(l.image, l.kind)}" alt=""><span>${IY.flag(l.country)} <b>${esc(IY.cname(l.country))}</b> · ${esc(IY.tr(l.title))}<span class="sub">${esc(l.code)} · ${l.contacts_count} ${ex("bog'lanish")}</span></span></td><td data-l="${ex("Firma")}">${esc(by("firms", l.firm).name)}</td><td data-l="${ex("Narx")}">${IY.usd(l.fee_usd)}</td><td data-l="${ex("Holat")}">${IY.status(l.status)}</td>
        <td><div class="acts">${w ? `<a class="ib" href="#/agentlik/elonlar/${l.id}/" title="${ex("Tahrirlash")}">${I("pen")}</a><form data-f="listingToggle"><input type="hidden" name="id" value="${l.id}"><button class="ib" title="${ex("Yashirish / ko'rsatish")}">${I(l.status === "active" ? "eyeoff" : "eye")}</button></form>` : ""}<a class="ib" href="#/elon/${l.id}/" title="${ex("Saytda ko'rish")}">${I("chev")}</a></div></td></tr>`;
      }))}`);
  });
  A.agSearch = function (fd) { IY.go("#" + fd.get("to") + "?" + (fd.get("holat") ? "holat=" + encodeURIComponent(fd.get("holat")) + "&" : "") + "q=" + encodeURIComponent(fd.get("q") || "")); };
  A.listingToggle = function (fd) { needWrite(); var l = by("listings", fd.get("id")); l.status = l.status === "active" ? "hidden" : "active"; IY.audit("listing.status", "listing", l.id, { status: l.status }); IY.flash("Holat o'zgartirildi."); };
  function listingForm(u, l) {
    var v = l || { firm: "", kind: "work", country: "", fee_usd: "", duration: "", lang_cert: "", docs: [], costs: [], docs_extra: [], costs_extra: [], image: "road2", title: {}, city: {} };
    var firms = S().firms.filter(function (f) { return f.status === "active"; });
    IY.title = l ? l.code : X("Yangi e'lon");
    return agLayout(u, "list", `<a class="back" href="#/agentlik/elonlar/">${I("back")}${ex("E'lonlar")}</a><h1>${l ? ex("E'lonni tahrirlash") + " · " + esc(l.code) : ex("Yangi e'lon")}</h1>
      <form class="stack" data-f="listingSave"><input type="hidden" name="id" value="${l ? l.id : ""}">
      <section class="box"><h2>${I("brief")}${ex("Asosiy")}</h2><div class="fgrid">
      <label class="fl"><span>${ex("Firma")} <em>*</em></span><select name="firm" required><option value="">—</option>${firms.map(function (f) { return `<option value="${f.id}"${v.firm === f.id ? " selected" : ""}>${esc(f.name)} · ${esc(f.licence_no)}</option>`; }).join("")}</select></label>
      <label class="fl"><span>${ex("Turi")} <em>*</em></span><select name="kind"><option value="work">${ex("Ish")}</option><option value="study"${v.kind === "study" ? " selected" : ""}>${ex("O'qish")}</option></select></label>
      <label class="fl"><span>${ex("Xizmat narxi, USD")} <em>*</em></span><input name="fee_usd" value="${esc(v.fee_usd)}" inputmode="decimal" required></label>
      <label class="fl"><span>${ex("Muddat")}</span><input name="duration" value="${esc(v.duration)}" maxlength="20" placeholder="${ex("2 yil")}"></label>
      <label class="fl"><span>${ex("Til talabi")}</span><input name="lang_cert" value="${esc(v.lang_cert)}" maxlength="40" placeholder="TOPIK 2 / B1"></label></div></section>
      <section class="box"><h2>${I("globe")}${ex("Davlat")}</h2><div class="cpick">${S().countries.map(function (c) { return `<label><input type="radio" name="country" value="${c.code}"${v.country === c.code ? " checked" : ""}><span>${IY.flag(c)}${esc(IY.cname(c))}</span></label>`; }).join("")}
      <label><input type="radio" name="country" value="_new"><span>${I("plus")}${ex("Yangi davlat")}</span></label></div>
      <details class="qz"><summary>${ex("Ro'yxatda yo'q davlatni qo'shish")}</summary><div class="fgrid"><label class="fl"><span>${ex("Kod (ISO, 2 harf)")}</span><input name="nc_code" maxlength="3" placeholder="IT"></label>
      <label class="fl"><span>${ex("Telefon kodi")}</span><input name="nc_dial" maxlength="6" placeholder="+39"></label><label class="fl"><span>${ex("Bayroq rasmi")}</span><input type="file" name="nc_flag" accept="image/png,image/jpeg,image/webp"></label></div>
      <div class="tri"><label class="fl"><input name="nc_name_uz" placeholder="Italiya"><span class="lg">UZ</span></label><label class="fl"><input name="nc_name_ru" placeholder="Италия"><span class="lg">RU</span></label><label class="fl"><input name="nc_name_en" placeholder="Italy"><span class="lg">EN</span></label></div></details></section>
      <section class="box"><h2>${I("pen")}${ex("Matn (3 tilda)")}</h2><div class="fl"><span>${ex("Sarlavha")} <em>*</em></span>${triInputs("title", v.title, true)}</div><div class="fl"><span>${ex("Shahar")} <em>*</em></span>${triInputs("city", v.city, true)}</div></section>
      <section class="box"><h2>${I("doc")}${ex("Hujjatlar va xarajatlar")}</h2><div class="fl"><span>${ex("Kerakli hujjatlar")}</span><div class="chipset">${Object.keys(C.docs).map(function (k) { return `<label><input type="checkbox" name="docs" value="${k}"${v.docs.indexOf(k) >= 0 ? " checked" : ""}><span>${ex(C.docs[k])}</span></label>`; }).join("")}</div></div>
      <label class="fl"><span>${ex("Qo'shimcha hujjatlar (har biri yangi qatorda)")}</span><textarea name="docs_extra" rows="3">${esc(v.docs_extra.join("\n"))}</textarea></label>
      <div class="fl"><span>${ex("Narxga kirmaydigan xarajatlar")}</span><div class="chipset">${Object.keys(C.costs).map(function (k) { return `<label><input type="checkbox" name="costs" value="${k}"${v.costs.indexOf(k) >= 0 ? " checked" : ""}><span>${ex(C.costs[k])}</span></label>`; }).join("")}</div></div>
      <label class="fl"><span>${ex("Qo'shimcha xarajatlar (har biri yangi qatorda)")}</span><textarea name="costs_extra" rows="3">${esc(v.costs_extra.join("\n"))}</textarea></label></section>
      <section class="box"><h2>${I("image")}${ex("Rasm")}</h2><label class="upz"><img id="img-prev" src="${IY.img(v.image)}" alt=""><span class="stack"><b>${ex("Kompyuterdan yuklash")}</b><small class="muted">JPG, PNG, WEBP · 5 MB</small><input type="file" name="image_file" accept="image/jpeg,image/png,image/webp" data-preview="img-prev"></span></label>
      <div class="fl"><span>${ex("Yoki galereyadan tanlang")}</span><div class="gal">${GALLERY.map(function (g) { return `<label><input type="radio" name="gallery" value="${g}"${v.image === g ? " checked" : ""}><img src="static/img/${g}.jpg" alt="${g}"></label>`; }).join("")}</div></div></section>
      <div class="formbar"><a class="btn outline" href="#/agentlik/elonlar/">${ex("Bekor qilish")}</a><button class="btn primary big">${I("check")}${ex("Saqlash")}</button></div></form>`);
  }
  R("/agentlik/elonlar/yangi/", function () { var u = IY.need(["operator", "admin"]); return u ? listingForm(u, null) : null; });
  R("/agentlik/elonlar/:id/", function (p) { var u = IY.need(["operator", "admin"]); if (!u) return null; var l = by("listings", p.id); return l ? listingForm(u, l) : IY.notFound(); });
  A.listingSave = function (fd) {
    var u = needWrite(), s = S(), id = fd.get("id"), l = id ? by("listings", id) : null;
    var fee = Number(String(fd.get("fee_usd") || "").replace(",", ".")), title = tri(fd, "title"), city = tri(fd, "city"), cc = fd.get("country");
    if (!fd.get("firm") || !(fee >= 1) || !title.uz || !city.uz || !cc) { IY.flash("Formada xatolar bor. Belgilangan maydonlarni tekshiring.", "error"); return; }
    var chain = Promise.resolve(cc);
    if (cc === "_new") {
      var code = String(fd.get("nc_code") || "").trim().toUpperCase(), name = tri(fd, "nc_name");
      if (!/^[A-Z]{2,3}$/.test(code) || !name.uz) { IY.flash("Formada xatolar bor. Belgilangan maydonlarni tekshiring.", "error"); return; }
      chain = IY.readImage(fd.get("nc_flag"), 240).then(function (flag) {
        if (!by("countries", code) && !IY.country(code)) {
          name.uzc = name.uz;
          s.countries.push({ code: code, name: name, flag_static: "", flag_image: flag || "", dial: String(fd.get("nc_dial") || ""), emergency: [], embassy_phone: "", rep_phone: "", is_active: true, sort: 100 });
          IY.audit("country.created", "country", code, { code: code });
        }
        return code;
      });
    }
    return chain.then(function (code) {
      return IY.readImage(fd.get("image_file"), 1000).then(function (img) {
        var isNew = !l;
        l = l || { id: IY.uid(), code: "IY " + IY.rand(1000, 9999), status: "active", contacts_count: 0, created: IY.now(), extra_value: "" };
        title.uzc = title.uz; city.uzc = city.uz;
        Object.assign(l, { firm: fd.get("firm"), kind: fd.get("kind"), country: code, fee_usd: fee, title: title, city: city, duration: String(fd.get("duration") || ""), lang_cert: String(fd.get("lang_cert") || ""),
          docs: fd.getAll("docs"), costs: fd.getAll("costs"), docs_extra: lines(fd.get("docs_extra")), costs_extra: lines(fd.get("costs_extra")) });
        if (img) l.image = img; else if (fd.get("gallery")) l.image = fd.get("gallery");
        if (isNew) { s.listings.push(l); IY.notifyFirm(l.firm, "fn_listing_new", "#/firma/elonlar/", { l: l.code }); }
        IY.audit(isNew ? "listing.created" : "listing.updated", "listing", l.id, { code: l.code, fee: String(fee) });
        IY.flash("E'lon saqlandi: {c}", "ok", { c: l.code }); IY.go("#/agentlik/elonlar/");
      });
    }).catch(function (e) { if (e && e.invalid) IY.flash("Faqat JPG, PNG yoki WEBP rasm (5 MB gacha).", "error"); else throw e; });
  };
  function lines(v) { return String(v || "").split("\n").map(function (x) { return x.trim().slice(0, 80); }).filter(Boolean).slice(0, 15); }

  /* ---------------- firmalar */
  R("/agentlik/firmalar/", function (p, q) {
    var u = IY.need(AG); if (!u) return null;
    IY.title = X("Firmalar"); var sel = q.holat || "", w = IY.canWrite(u);
    var fs = S().firms.filter(function (f) { return !sel || f.status === sel; });
    function cur(b) { return ' aria-current="' + (b ? "true" : "false") + '"'; }
    return agLayout(u, "firms", `<h1>${ex("Firmalar")}</h1><nav class="seg"><a href="#/agentlik/firmalar/"${cur(!sel)}>${ex("Hammasi")}</a><a href="#/agentlik/firmalar/?holat=pending"${cur(sel === "pending")}>${ex("Kutilmoqda")}</a><a href="#/agentlik/firmalar/?holat=active"${cur(sel === "active")}>${ex("Faol")}</a><a href="#/agentlik/firmalar/?holat=suspended"${cur(sel === "suspended")}>${ex("To'xtatilgan")}</a><a href="#/agentlik/firmalar/?holat=revoked"${cur(sel === "revoked")}>${ex("Bekor qilingan")}</a></nav>
      ${fs.map(function (f) {
        var nl = S().listings.filter(function (l) { return l.firm === f.id; }).length, ns = S().signals.filter(function (x) { return x.firm === f.id && x.status === "open"; }).length;
        return `<section class="box tight"><div class="row"><span class="av">${esc(IY.initials(f.name))}</span><div class="grow"><b>${esc(f.name)}</b><div class="small muted">STIR ${esc(f.stir)} · ${ex("Litsenziya")} ${esc(f.licence_no)} · ${esc(f.phone)} · ★ ${f.rating} · ${nl} ${ex("e'lon")}${ns ? ` · <span class="bad">${ns} ${ex("signal")}</span>` : ""}${f.strikes ? " · " + ex("ogohlantirish") + ": " + f.strikes : ""}</div>${f.address ? `<div class="small row">${I("pin")}${esc(f.address)}${f.lat != null ? ` · <a href="https://yandex.uz/maps/?pt=${f.lon},${f.lat}&z=17&l=map" target="_blank" rel="noopener">${ex("Xaritada")}</a>` : ""}</div>` : ""}</div>${IY.status(f.status)}</div>
        ${w && f.status !== "revoked" ? `<form class="row" data-f="firmAct"><input type="hidden" name="firm" value="${f.id}">${f.status === "pending" ? `<button class="btn green sm" name="act" value="approve" data-confirm="${ex("Litsenziya reestr bilan solishtirildimi?")}">${I("check")}${ex("Tasdiqlash")}</button>` : ""}${f.status === "suspended" ? `<button class="btn green sm" name="act" value="activate">${ex("Faollashtirish")}</button>` : ""}
        <input class="input grow" name="reason" placeholder="${ex("Sabab (to'xtatish yoki bekor qilish uchun majburiy)")}" maxlength="300">${f.status === "active" ? `<button class="btn outline sm" name="act" value="suspend">${ex("To'xtatish")}</button>` : ""}
        <button class="btn danger sm" name="act" value="revoke" data-confirm="${ex("Litsenziyani bekor qilish taklifi yuborilsinmi? Boshqa administrator tasdiqlashi kerak.")}">${ex("Bekor qilishni taklif qilish")}</button></form>` : ""}</section>`;
      }).join("") || `<div class="empty">${I("brief")}<p>${ex("Firma yo'q")}</p></div>`}`);
  });
  A.firmAct = function (fd) {
    var u = needWrite(), f = by("firms", fd.get("firm")), act = fd.get("act"), reason = String(fd.get("reason") || "").trim();
    if ((act === "approve" || act === "activate") && ["pending", "suspended"].indexOf(f.status) >= 0) { f.status = "active"; IY.audit("firm.activated", "firm", f.id); IY.notifyFirm(f.id, "fn_firm_active", "#/firma/"); IY.flash("Saqlandi."); }
    else if (act === "suspend" && f.status === "active") { if (reason.length < 5) { IY.flash("Amal bajarilmadi (sabab yozilmagan yoki holat mos emas).", "error"); return; } f.status = "suspended"; f.strikes++; IY.audit("firm.suspended", "firm", f.id, { reason: reason }); IY.notifyFirm(f.id, "fn_firm_suspended", "#/firma/"); IY.flash("Saqlandi."); }
    else if (act === "revoke") { SV.propose("revoke_licence", u, { firm: f, reason: reason }); IY.flash("Taklif yuborildi. Boshqa administrator tasdiqlashi kerak."); }
  };

  /* ---------------- shartnomalar */
  R("/agentlik/buyurtmalar/", function (p, q) {
    var u = IY.need(AG); if (!u) return null;
    IY.title = X("Shartnomalar"); var sel = q.holat || "", qq = String(q.q || "").toUpperCase();
    var os = S().orders.filter(function (o) { return (!sel || o.status === sel) && (!qq || (o.number + o.cert_code + by("firms", o.firm).name.toUpperCase()).indexOf(qq) >= 0); }).sort(function (a, b) { return a.created < b.created ? 1 : -1; });
    return agLayout(u, "orders", `<h1>${ex("Shartnomalar")}</h1><form class="row" data-f="agSearch"><input type="hidden" name="to" value="/agentlik/buyurtmalar/"><select class="input" name="holat"><option value="">${ex("Barcha holatlar")}</option>${Object.keys(C.status_text).slice(0, 13).map(function (k) { return `<option value="${k}"${sel === k ? " selected" : ""}>${esc(IY.lbl(k))}</option>`; }).join("")}</select><input class="input grow" name="q" value="${esc(q.q || "")}" placeholder="${ex("Raqam, sertifikat yoki firma")}"><button class="btn outline">${I("search")}</button></form>
      ${os.length ? tbl(["Raqam", "Fuqaro", "Firma", "Summa", "Holat", ""], os.map(function (o) { var l = by("listings", o.listing); return `<tr><td data-l="${ex("Raqam")}" class="mono">${esc(o.number)}<span class="sub">${IY.date(o.created, false)}</span></td><td data-l="${ex("Fuqaro")}">${esc(IY.short(by("users", o.citizen)))}</td><td data-l="${ex("Firma")}">${esc(by("firms", o.firm).name)}<span class="sub">${IY.flag(l.country)} ${esc(l.code)}</span></td><td data-l="${ex("Summa")}">${IY.usd(o.amount_usd)}</td><td data-l="${ex("Holat")}">${IY.status(o.status)}</td><td><div class="acts"><a class="ib" href="#/agentlik/buyurtma/${o.id}/">${I("chev")}</a></div></td></tr>`; })) : `<div class="empty">${I("doc")}<p>${ex("Topilmadi")}</p></div>`}`);
  });
  R("/agentlik/buyurtma/:id/", function (p) {
    var u = IY.need(AG); if (!u) return null;
    var o = by("orders", p.id); if (!o) return IY.notFound();
    var s = S(), cz = by("users", o.citizen), f = by("firms", o.firm), l = by("listings", o.listing), w = IY.canWrite(u);
    var moves = AG_ACTIONS[o.status] || [], canRel = SV.canRelease(o), canRef = SV.canRefund(o);
    var contact = s.contacts.find(function (c) { return c.citizen === o.citizen && c.listing === o.listing; });
    var dis = s.disputes.filter(function (d) { return d.order === o.id; }), aps = s.approvals.filter(function (a) { return a.order === o.id; }), ins = s.instructions.filter(function (i) { return i.order === o.id; });
    var evs = s.audit.filter(function (e) { return e.obj_type === "order" && e.obj_id === o.id; }).slice().reverse();
    IY.title = o.number;
    return agLayout(u, "orders", `<a class="back" href="#/agentlik/buyurtmalar/">${I("back")}${ex("Shartnomalar")}</a><div class="page-h"><div><h1>${esc(o.number)}</h1><p class="muted">${esc(cz.full_name)} (${ex("JShShIR")} ${esc(IY.mask(cz.pinfl, 1, 2))}) → ${esc(f.name)} · ${esc(IY.cname(l.country))} · ${esc(l.code)}</p></div>${IY.status(o.status)}</div>
      <div class="two-col"><div class="stack"><section class="box"><table class="facts"><tr><th>${ex("Summa")}</th><td>${IY.usd(o.amount_usd)}</td></tr><tr><th>${ex("Sertifikat")}</th><td class="mono">${esc(o.cert_code)}</td></tr>
      <tr><th>${ex("Shartnoma izi (SHA-256)")}</th><td class="mono xs">${esc(o.contract_hash)}</td></tr><tr><th>${ex("Qabul qilingan")}</th><td>${IY.date(o.contract_accepted_at)}</td></tr><tr><th>${ex("Bankka tushgan")}</th><td>${IY.date(o.held_at)}</td></tr>
      <tr><th>${ex("Yetib kelgan")}</th><td>${IY.date(o.arrived_at)}${o.review_until ? " · " + ex("ko'rib chiqish") + " " + IY.date(o.review_until) : ""}</td></tr></table>${contact && contact.status === "paid" ? `<a class="btn outline sm" href="#/agentlik/chat/${contact.id}/">${I("eye")}${ex("Chatni ko'rish (jurnalga yoziladi)")}</a>` : ""}</section>
      ${dis.length ? `<section class="box"><h2>${I("alert")}${ex("Nizolar")}</h2>${dis.map(function (d) { return `<div class="qitem"><span class="tx"><b>${esc(d.text)}</b><small>${IY.date(d.created)}${d.resolution ? " · " + esc(d.resolution) : ""}</small></span>${IY.status(d.status)}</div>`; }).join("")}</section>` : ""}
      ${aps.length ? `<section class="box"><h2>${I("scale")}${ex("Tasdiqlar")}</h2>${aps.map(function (a) { return `<div class="qitem"><span class="tx"><b>${esc(IY.lbl(a.kind))} · ${IY.usd(a.amount)}</b><small>${ex("Taklif")}: ${esc(IY.short(by("users", a.proposed_by)))} — ${esc(a.reason)}${a.decided_by ? " · " + ex("Qaror") + ": " + esc(IY.short(by("users", a.decided_by))) : ""}</small></span>${IY.status(a.status)}</div>`; }).join("")}</section>` : ""}
      ${ins.length ? `<section class="box"><h2>${I("bank")}${ex("Bank ko'rsatmalari")}</h2>${ins.map(function (i) { return `<div class="qitem"><span class="tx"><b>${esc(IY.lbl(i.kind))} · ${IY.usd(i.amount)}</b><small class="mono">${esc(i.idempotency_key)} · ${ex("urinish")} ${i.attempts}</small></span>${IY.status(i.status)}</div>`; }).join("")}</section>` : ""}
      <section class="box"><h2>${I("lock")}${ex("Jurnal")}</h2><ul class="log">${evs.map(function (e) { return `<li><span class="li">${I("activity")}</span><div><b>${esc(e.action)}</b> <code>${esc(JSON.stringify(e.data))}</code><small>${esc(e.actor_label)} (${esc(e.actor_role)}) · ${IY.date(e.at)}</small></div></li>`; }).join("")}</ul></section></div>
      ${w ? `<aside class="stack">${moves.length ? `<form class="box" data-f="agMove"><input type="hidden" name="id" value="${o.id}"><h2>${I("activity")}${ex("Holatni o'zgartirish")}</h2><label class="fl"><span>${ex("Izoh")}</span><input name="reason" maxlength="300"></label><div class="row">${moves.map(function (m) { return `<button class="btn outline sm" name="to" value="${m}" data-confirm="${ex("Holat o'zgartirilsinmi?")}">${esc(IY.lbl(m))}</button>`; }).join("")}</div></form>` : ""}
      ${canRel || canRef ? `<form class="box" data-f="agPropose"><input type="hidden" name="id" value="${o.id}"><h2>${I("scale")}${ex("Pul harakati (to'rt ko'z)")}</h2><p class="small muted">${ex("Siz faqat taklif qilasiz. Boshqa administrator tasdiqlagandan keyin bankka ko'rsatma ketadi.")}</p>
      <label class="fl"><span>${ex("Asos")} <em>*</em></span><textarea name="reason" required minlength="5" maxlength="2000"></textarea></label><div class="row">${canRel ? `<button class="btn green" name="act" value="release" data-confirm="${ex("Firmaga o'tkazishni taklif qilasizmi?")}">${ex("Firmaga o'tkazishni taklif qilish")}</button>` : ""}${canRef ? `<button class="btn outline danger-t" name="act" value="refund" data-confirm="${ex("Fuqaroga qaytarishni taklif qilasizmi?")}">${ex("Qaytarishni taklif qilish")}</button>` : ""}</div></form>` : ""}
      ${o.status === "disputed" ? `<form class="box" data-f="agResolve"><input type="hidden" name="id" value="${o.id}"><h2>${I("check")}${ex("Nizoni yopish")}</h2><label class="fl"><span>${ex("Xulosa")}</span><textarea name="reason" required></textarea></label><button class="btn outline">${ex("Yopish")}</button></form>` : ""}
      ${o.status === "arrived" && !canRel ? `<form class="box" data-f="agSkip"><input type="hidden" name="id" value="${o.id}"><h2>${I("clock")}${ex("Taqdimot uchun")}</h2><p class="small muted">${ex("Ko'rib chiqish muddati tugashini kutmasdan, vaqtni oldinga suradi (faqat taqdimot nusxasida).")}</p><button class="btn outline sm">${ex("Muddatni o'tkazib yuborish")}</button></form>` : ""}</aside>` : ""}</div>`);
  });
  A.agMove = function (fd) { var u = needWrite(), o = by("orders", fd.get("id")), to = fd.get("to"); if ((AG_ACTIONS[o.status] || []).indexOf(to) < 0) SV.denied(); SV.transition(o, to, u, String(fd.get("reason") || "")); IY.flash("Holat yangilandi."); };
  A.agPropose = function (fd) { var u = needWrite(); SV.propose(fd.get("act"), u, { order: by("orders", fd.get("id")), reason: fd.get("reason") }); IY.flash("Taklif yuborildi. Boshqa administrator tasdiqlashi kerak."); };
  A.agResolve = function (fd) { needWrite(); var o = by("orders", fd.get("id")), r = String(fd.get("reason") || ""); S().disputes.forEach(function (d) { if (d.order === o.id && d.status === "open") { d.status = "closed"; d.resolution = r; } }); IY.audit("dispute.resolved", "order", o.id, { note: r.slice(0, 300) }); IY.flash("Nizo yopildi."); };
  A.agSkip = function (fd) { needWrite(); var o = by("orders", fd.get("id")); S().clock += Math.max(0, Date.parse(o.review_until) - Date.parse(IY.now())) + 60000; IY.flash("Ko'rib chiqish muddati tugadi — endi firmaga o'tkazishni taklif qilish mumkin."); };

  /* ---------------- tasdiqlar */
  R("/agentlik/tasdiqlar/", function () {
    var u = IY.need(AG); if (!u) return null;
    IY.title = X("Tasdiqlar"); var s = S();
    var pend = s.approvals.filter(function (a) { return a.status === "pending"; }), done = s.approvals.filter(function (a) { return a.status !== "pending"; }).slice().reverse().slice(0, 30);
    return agLayout(u, "appr", `<div class="page-h"><div><h1>${ex("Tasdiqlar")}</h1><p class="muted">${ex("To'rt ko'z qoidasi: taklif qilgan xodim o'z taklifini tasdiqlay olmaydi. Bu bazada ham cheklangan.")}</p></div></div>
      ${pend.map(function (a) {
        var o = a.order && by("orders", a.order), f = a.firm && by("firms", a.firm), pb = by("users", a.proposed_by);
        var act = u.role === "admin" && a.proposed_by !== u.id ? `<form class="row" data-f="decide"><input type="hidden" name="id" value="${a.id}"><input class="input grow" name="note" placeholder="${ex("Izoh")}" maxlength="1000"><button class="btn green" name="act" value="approve" data-confirm="${ex("Tasdiqlaysizmi? Bankka ko'rsatma yuboriladi.")}">${I("check")}${ex("Tasdiqlash")}</button><button class="btn outline danger-t" name="act" value="reject">${ex("Rad etish")}</button></form>`
          : a.proposed_by === u.id ? `<p class="small muted">${ex("Bu sizning taklifingiz — boshqa administrator qaror qiladi.")}</p><form data-f="decide"><input type="hidden" name="id" value="${a.id}"><button class="btn outline sm" name="act" value="approve">${ex("Baribir tasdiqlashga urinib ko'rish")}</button></form>` : `<p class="small muted">${ex("Qarorni faqat administrator qabul qiladi.")}</p>`;
        return `<section class="box"><div class="row"><h2 class="grow">${esc(IY.lbl(a.kind))}${o ? ` · <a href="#/agentlik/buyurtma/${o.id}/">${esc(o.number)}</a>` : ""}${f ? " · " + esc(f.name) : ""}</h2>${a.amount ? `<span class="price">${IY.usd(a.amount)}</span>` : ""}</div>
          ${o ? `<p class="muted">${esc(by("users", o.citizen).full_name)} → ${esc(by("firms", o.firm).name)}</p>` : ""}<div class="alert info plain">${I("info")}<span><b>${esc(pb.full_name)}</b> (${IY.date(a.proposed_at)}): ${esc(a.reason)}</span></div>${act}</section>`;
      }).join("") || `<div class="empty">${I("scale")}<p>${ex("Kutilayotgan taklif yo'q")}</p></div>`}
      ${done.length ? `<section class="box"><h2>${ex("Oxirgi qarorlar")}</h2><ul class="log">${done.map(function (a) { var o = a.order && by("orders", a.order), f = a.firm && by("firms", a.firm); return `<li><span class="li">${I("scale")}</span><div class="grow"><b>${esc(IY.lbl(a.kind))}${o ? " · " + esc(o.number) : ""}${f ? " · " + esc(f.name) : ""}</b><small>${esc(IY.short(by("users", a.proposed_by)))} → ${esc(IY.short(by("users", a.decided_by)))} · ${IY.date(a.decided_at)}</small></div>${IY.status(a.status)}</li>`; }).join("")}</ul></section>` : ""}`);
  });
  A.decide = function (fd) {
    var u = IY.user(), a = by("approvals", fd.get("id"));
    SV.decide(a, u, fd.get("act") === "approve", fd.get("note"));
    IY.flash(a.status === "approved" && a.kind !== "revoke_licence" ? "Qaror qabul qilindi. Bankka ko'rsatma yuborilmoqda..." : "Qaror qabul qilindi.");
  };

  /* ---------------- signallar, SOS */
  R("/agentlik/signallar/", function () {
    var u = IY.need(AG); if (!u) return null;
    IY.title = X("Signallar va SOS"); var s = S(), w = IY.canWrite(u), reasons = {}; C.help_reasons.forEach(function (r) { reasons[r[0]] = r[1]; });
    function close(kind, id, label, cls) { return w ? `<form data-f="closeSig"><input type="hidden" name="kind" value="${kind}"><input type="hidden" name="id" value="${id}"><button class="btn ${cls} sm">${ex(label)}</button></form>` : ""; }
    return agLayout(u, "sig", `<h1>${ex("Signallar va SOS")}</h1>
      <section class="box"><h2>${I("life")}${ex("Favqulodda so'rovlar")}</h2>${s.help.filter(function (h) { return h.status === "open"; }).map(function (h) { var c = h.citizen && by("users", h.citizen); return `<div class="qitem"><span class="tx"><b>${esc(h.number)} · ${ex(reasons[h.reason] || h.reason)}</b><small>${h.country ? esc(IY.cname(h.country)) + " · " : ""}${c ? esc(c.full_name) + " · " : ""}${esc(h.phone || "")} · ${IY.date(h.created)}</small></span>${close("help", h.id, "Hal qilindi", "green")}</div>`; }).join("") || `<p class="muted">${ex("Ochiq so'rov yo'q")}</p>`}</section>
      <section class="box"><h2>${I("alert")}${ex("Avtomatik signallar")}</h2>${s.signals.filter(function (x) { return x.status === "open"; }).map(function (x) { return `<div class="qitem"><span class="tx"><b>${esc(by("firms", x.firm).name)} · ${esc(x.kind)}</b><small>${esc(x.detail)} · ${IY.date(x.created)}${x.contact ? ` · <a href="#/agentlik/chat/${x.contact}/">${ex("chat")}</a>` : ""}</small></span>${close("signal", x.id, "Yopish", "outline")}</div>`; }).join("") || `<p class="muted">${ex("Signal yo'q")}</p>`}</section>
      <section class="box"><h2>${I("flag")}${ex("Firibgarlik haqida xabarlar")}</h2>${s.scams.filter(function (x) { return x.status === "open"; }).map(function (x) { return `<div class="qitem"><span class="tx"><b>${esc(x.text.slice(0, 240))}</b><small>${IY.date(x.created)}${x.reporter ? "" : " · " + ex("anonim")}</small></span>${close("scam", x.id, "Ko'rib chiqildi", "outline")}</div>`; }).join("") || `<p class="muted">${ex("Xabar yo'q")}</p>`}</section>`);
  });
  A.closeSig = function (fd) { needWrite(); var list = { signal: "signals", scam: "scams", help: "help" }[fd.get("kind")], o = by(list, fd.get("id")); o.status = "closed"; IY.audit(fd.get("kind") + ".closed", fd.get("kind"), o.id); IY.flash("Yopildi."); };
  R("/agentlik/chat/:id/", function (p) {
    var u = IY.need(AG); if (!u) return null;
    var c = by("contacts", p.id); if (!c) return IY.notFound();
    if (IY._lastChatAudit !== c.id) { IY.audit("chat.viewed_by_agency", "contact", c.id); IY._lastChatAudit = c.id; }
    IY.title = X("Chat (ko'rish)");
    return agLayout(u, "sig", `<a class="back" href="#/agentlik/signallar/">${I("back")}${ex("Signallar")}</a><div class="alert warn">${I("eye")}<span>${ex("Bu chatni ko'rganingiz jurnalga yozildi. Faqat nizo yoki signalni tekshirish uchun oching.")}</span></div>${IY.chatBox(c, "firm", by("firms", c.firm).name, by("users", c.citizen).full_name, false)}`);
  });

  /* ---------------- kurslar, markazlar, davlatlar */
  R("/agentlik/kurslar/", function () {
    var u = IY.need(AG); if (!u) return null;
    IY.title = X("Kurslar"); var w = IY.canWrite(u), s = S();
    return agLayout(u, "course", `<div class="page-h"><h1>${ex("Til kurslari")}</h1>${w ? `<a class="btn primary" href="#/agentlik/kurslar/yangi/">${I("plus")}${ex("Yangi kurs")}</a>` : ""}</div>
      ${tbl(["Kurs", "Markaz", "Narx", "Holat", ""], s.courses.map(function (c) { return `<tr><td class="main"><img class="th" src="${IY.img(c.image, "book")}" alt=""><span><b>${ex(C.course_langs[c.lang])}</b> ${esc(c.level_from)} → ${esc(c.level_to)}<span class="sub">${ex("{m} oy", { m: c.months })} · ${esc(IY.tr(c.city))}</span></span></td><td data-l="${ex("Markaz")}">${esc(by("centres", c.centre).name)}<span class="sub">${S().enrollments.filter(function (e) { return e.course === c.id; }).length} ${ex("ta platforma orqali yozilgan")}</span></td><td data-l="${ex("Narx")}">${c.registry_free ? ex("Bepul") : IY.som(c.price_uzs)}</td><td data-l="${ex("Holat")}">${IY.status(c.is_active ? "active" : "hidden")}</td>
        <td><div class="acts">${w ? `<a class="ib" href="#/agentlik/kurslar/${c.id}/">${I("pen")}</a><form data-f="courseToggle"><input type="hidden" name="id" value="${c.id}"><button class="ib">${I(c.is_active ? "eyeoff" : "eye")}</button></form>` : ""}</div></td></tr>`; }))}
      <section class="box"><h2>${I("home")}${ex("O'quv markazlari")}</h2><ul class="log">${s.centres.map(function (c) { return `<li><span class="li">${I("home")}</span><div><b>${esc(c.name)}</b><small>${esc(IY.tr(c.address))} · ${esc(c.phone)}${c.lat != null ? ` · <a href="https://yandex.uz/maps/?pt=${c.lon},${c.lat}&z=17&l=map" target="_blank" rel="noopener">${ex("Xaritada")}</a>` : ` · <span class="warn-t">${ex("joylashuv yo'q")}</span>`}</small></div></li>`; }).join("")}</ul>
      ${w ? `<form class="stack" data-f="centreSave"><div class="fgrid two"><label class="fl"><span>${ex("Markaz nomi")}</span><input name="name" required maxlength="120"></label><label class="fl"><span>${ex("Telefon")}</span><input name="phone" required maxlength="30"></label></div>${triInputs("addr", {}, false)}<div class="fgrid"><label class="fl"><span>${ex("Mo'ljal")}</span><input name="landmark" maxlength="120"></label><label class="fl"><span>${ex("Ish vaqti")}</span><input name="hours" maxlength="80" placeholder="Du–Sh 09:00–20:00"></label><label class="fl"><span>${ex("Xaritadagi joylashuv")}</span><input name="loc" placeholder="41.3111, 69.2797"></label></div><div class="row"><button class="btn outline">${I("plus")}${ex("Markazni saqlash")}</button></div></form>` : ""}</section>`);
  });
  A.courseToggle = function (fd) { needWrite(); var c = by("courses", fd.get("id")); c.is_active = !c.is_active; IY.audit("course.toggle", "course", c.id, { active: c.is_active }); };
  A.centreSave = function (fd) { needWrite(); var n = String(fd.get("name") || "").trim(); if (n.length < 3) { IY.flash("Markaz nomi va telefonini yozing.", "error"); return; } var a = tri(fd, "addr"); a.uzc = a.uz; var c = { id: IY.seq(), name: n, address: a, phone: String(fd.get("phone")) }; if (!IY.applyLoc(c, fd)) { IY.flash("Joylashuv noto'g'ri. Xarita havolasini yoki 41.31, 69.28 ko'rinishidagi koordinatani kiriting.", "error"); return; } c.address = a; S().centres.push(c); IY.audit("centre.saved", "centre", c.id); IY.flash("Saqlandi."); };
  function courseForm(u, c) {
    var v = c || { lang: "de", centre: "", fmt: "offline", level_from: "", level_to: "", goal: "", months: "", price_uzs: 0, registry_free: false, city: {}, go: [], image: "book" };
    IY.title = X("Kurs");
    return agLayout(u, "course", `<a class="back" href="#/agentlik/kurslar/">${I("back")}${ex("Kurslar")}</a><h1>${ex(c ? "Kursni tahrirlash" : "Yangi kurs")}</h1><form class="stack" data-f="courseSave"><input type="hidden" name="id" value="${c ? c.id : ""}"><section class="box"><div class="fgrid">
      <label class="fl"><span>${ex("Til")}</span><select name="lang">${Object.keys(C.course_langs).map(function (k) { return `<option value="${k}"${v.lang === k ? " selected" : ""}>${ex(C.course_langs[k])}</option>`; }).join("")}</select></label>
      <label class="fl"><span>${ex("Markaz")}</span><select name="centre" required><option value="">—</option>${S().centres.map(function (x) { return `<option value="${x.id}"${String(v.centre) === String(x.id) ? " selected" : ""}>${esc(x.name)}</option>`; }).join("")}</select></label>
      <label class="fl"><span>${ex("Format")}</span><select name="fmt"><option value="offline">${ex("Oflayn")}</option><option value="online"${v.fmt === "online" ? " selected" : ""}>${ex("Onlayn")}</option></select></label>
      <label class="fl"><span>${ex("Boshlang'ich daraja")}</span><input name="level_from" value="${esc(v.level_from)}" maxlength="20"></label><label class="fl"><span>${ex("Yakuniy daraja")}</span><input name="level_to" value="${esc(v.level_to)}" maxlength="20"></label>
      <label class="fl"><span>${ex("Maqsad")}</span><input name="goal" value="${esc(v.goal)}" maxlength="40"></label><label class="fl"><span>${ex("Davomiyligi (oy)")}</span><input name="months" value="${esc(v.months)}" inputmode="numeric" required></label>
      <label class="fl"><span>${ex("Narx (so'm)")}</span><input name="price_uzs" value="${esc(v.price_uzs)}" inputmode="numeric"></label><label class="switch"><input type="checkbox" name="registry_free" value="1"${v.registry_free ? " checked" : ""}>${ex("Reestrdagilar uchun bepul")}</label></div>
      <div class="fl"><span>${ex("Shahar")}</span>${triInputs("city", v.city)}</div><div class="fl"><span>${ex("Qaysi davlatlarga ketuvchilar uchun")}</span><div class="cpick">${S().countries.map(function (x) { return `<label><input type="checkbox" name="go" value="${x.code}"${v.go.indexOf(x.code) >= 0 ? " checked" : ""}><span>${IY.flag(x)}${esc(IY.cname(x))}</span></label>`; }).join("")}</div></div></section>
      <section class="box"><h2>${I("image")}${ex("Rasm")}</h2><label class="upz"><img id="img-prev" src="${IY.img(v.image, "book")}" alt=""><span class="stack"><b>${ex("Kompyuterdan yuklash")}</b><input type="file" name="image_file" accept="image/jpeg,image/png,image/webp" data-preview="img-prev"></span></label><div class="gal">${GALLERY.map(function (g) { return `<label><input type="radio" name="gallery" value="${g}"${v.image === g ? " checked" : ""}><img src="static/img/${g}.jpg" alt="${g}"></label>`; }).join("")}</div></section>
      <div class="formbar"><a class="btn outline" href="#/agentlik/kurslar/">${ex("Bekor qilish")}</a><button class="btn primary big">${ex("Saqlash")}</button></div></form>`);
  }
  R("/agentlik/kurslar/yangi/", function () { var u = IY.need(["operator", "admin"]); return u ? courseForm(u, null) : null; });
  R("/agentlik/kurslar/:id/", function (p) { var u = IY.need(["operator", "admin"]); if (!u) return null; var c = by("courses", p.id); return c ? courseForm(u, c) : IY.notFound(); });
  A.courseSave = function (fd) {
    needWrite(); var id = fd.get("id"), c = id ? by("courses", id) : null, m = Number(fd.get("months"));
    if (!fd.get("centre") || !(m >= 1 && m <= 36)) { IY.flash("Formada xatolar bor.", "error"); return; }
    return IY.readImage(fd.get("image_file"), 1000).then(function (img) {
      var isNew = !c; c = c || { id: IY.uid(), is_active: true, created: IY.now() };
      var city = tri(fd, "city"); city.uzc = city.uz;
      Object.assign(c, { lang: fd.get("lang"), centre: Number(fd.get("centre")), fmt: fd.get("fmt"), level_from: String(fd.get("level_from") || ""), level_to: String(fd.get("level_to") || ""), goal: String(fd.get("goal") || ""),
        months: m, price_uzs: Number(fd.get("price_uzs") || 0), registry_free: fd.get("registry_free") === "1", city: city, go: fd.getAll("go") });
      if (img) c.image = img; else if (fd.get("gallery")) c.image = fd.get("gallery");
      if (isNew) S().courses.push(c);
      IY.audit("course.saved", "course", c.id); IY.flash("Saqlandi."); IY.go("#/agentlik/kurslar/");
    }).catch(function () { IY.flash("Faqat JPG, PNG yoki WEBP rasm (5 MB gacha).", "error"); });
  };
  R("/agentlik/davlatlar/", function () {
    var u = IY.need(AG); if (!u) return null;
    IY.title = X("Davlatlar"); var w = IY.canWrite(u);
    return agLayout(u, "country", `<div class="page-h"><div><h1>${ex("Davlatlar")}</h1><p class="muted">${ex("Favqulodda raqamlar va elchixona telefoni \"Chet elda yordam\" sahifasida ko'rinadi. Yangi davlat e'lon yaratishda qo'shiladi.")}</p></div></div>
      ${S().countries.map(function (c) { var em = {}; (c.emergency || []).forEach(function (e) { em[e[0]] = e[1]; });
        return `<details class="box tight"><summary class="row">${IY.flag(c, "lg")}<b class="grow">${esc(IY.cname(c))} <span class="muted small">${esc(c.code)} · ${esc(c.dial)}</span></b>${IY.status(c.is_active ? "active" : "hidden")}</summary>
        <form class="stack" data-f="countrySave"><input type="hidden" name="code" value="${c.code}">${triInputs("name", c.name, true)}<div class="fgrid"><label class="fl"><span>${ex("Telefon kodi")}</span><input name="dial" value="${esc(c.dial)}" maxlength="6"></label>
        <label class="fl"><span>${ex("O'zbekiston elchixonasi")}</span><input name="embassy_phone" value="${esc(c.embassy_phone)}" maxlength="40"></label><label class="fl"><span>${ex("Agentlik vakili")}</span><input name="rep_phone" value="${esc(c.rep_phone)}" maxlength="40"></label>
        ${Object.keys(C.em).map(function (k) { return `<label class="fl"><span>${ex(C.em[k])}</span><input name="em_${k}" value="${esc(em[k] || "")}" maxlength="12"></label>`; }).join("")}<label class="fl"><span>${ex("Bayroq rasmi")}</span><input type="file" name="flag" accept="image/png,image/jpeg,image/webp"></label></div>
        <div class="row"><label class="switch"><input type="checkbox" name="is_active" value="1"${c.is_active ? " checked" : ""}>${ex("Faol")}</label><span class="grow"></span>${w ? `<button class="btn primary sm">${ex("Saqlash")}</button>` : ""}</div></form></details>`; }).join("")}`);
  });
  A.countrySave = function (fd) {
    needWrite(); var c = IY.country(fd.get("code"));
    return IY.readImage(fd.get("flag"), 240).then(function (flag) {
      var n = tri(fd, "name"); if (n.uz) { n.uzc = n.uz; c.name = n; }
      c.dial = String(fd.get("dial") || ""); c.embassy_phone = String(fd.get("embassy_phone") || ""); c.rep_phone = String(fd.get("rep_phone") || ""); c.is_active = fd.get("is_active") === "1";
      c.emergency = Object.keys(C.em).map(function (k) { return [k, String(fd.get("em_" + k) || "").trim()]; }).filter(function (e) { return e[1]; });
      if (flag) { c.flag_image = flag; c.flag_static = ""; }
      IY.audit("country.saved", "country", c.code); IY.flash("Saqlandi.");
    });
  };

  /* ---------------- firma so'rovlari, sozlamalar, xodimlar, jurnal */
  R("/agentlik/sorovlar/", function () {
    var u = IY.need(AG); if (!u) return null;
    IY.title = X("Firma so'rovlari"); var w = IY.canWrite(u);
    return agLayout(u, "req", `<h1>${ex("Firma so'rovlari")}</h1>${S().requests.slice().reverse().map(function (r) { var f = by("firms", r.firm), l = r.listing && by("listings", r.listing);
      return `<div class="qitem"><span class="av">${esc(IY.initials(f.name))}</span><span class="tx"><b>${esc(f.name)}${l ? ` · <a href="#/agentlik/elonlar/${l.id}/">${esc(l.code)}</a>` : ""}</b><span>${esc(r.text)}</span><small>${esc(IY.short(by("users", r.created_by)))} · ${IY.date(r.created)}</small></span>${IY.status(r.status)}${w && r.status === "open" ? `<form data-f="reqDone"><input type="hidden" name="id" value="${r.id}"><button class="btn green sm">${ex("Bajarildi")}</button></form>` : ""}</div>`; }).join("") || `<div class="empty">${I("send")}<p>${ex("So'rov yo'q")}</p></div>`}`);
  });
  A.reqDone = function (fd) { var u = needWrite(), r = by("requests", fd.get("id")); r.status = "closed"; r.resolved_by = u.id; r.resolved_at = IY.now(); IY.audit("firm_request.closed", "firmrequest", r.id); IY.notifyFirm(r.firm, "fn_request_done", "#/firma/elonlar/"); IY.flash("Yopildi."); };
  R("/agentlik/sozlamalar/", function () {
    var u = IY.need(["admin"]); if (!u) return null;
    IY.title = X("Sozlamalar"); var st = S().settings;
    return agLayout(u, "set", `<h1>${ex("Sozlamalar")}</h1><form class="stack" data-f="settingsSave"><section class="box"><h2>${I("coin")}${ex("To'lovlar va muddatlar")}</h2><div class="fgrid">
      <label class="fl"><span>${ex("Bog'lanish to'lovi (so'm)")}</span><input name="contact_fee_uzs" value="${st.contact_fee_uzs}" inputmode="numeric" required></label><label class="fl"><span>${ex("Firma tarifi (USD/oy)")}</span><input name="firm_tariff_usd" value="${st.firm_tariff_usd}" inputmode="numeric" required></label>
      <label class="fl"><span>${ex("Ishonch telefoni")}</span><input name="hotline" value="${esc(st.hotline)}" maxlength="20"></label><label class="fl"><span>${ex("Ko'rib chiqish muddati (ish kuni)")}</span><input name="review_days" value="${st.review_days}" inputmode="numeric" required></label>
      <label class="fl"><span>${ex("Shikoyat muddati (kun)")}</span><input name="complaint_days" value="${st.complaint_days}" inputmode="numeric" required></label></div></section>
      <section class="box"><h2>${I("info")}${ex("Saytdagi e'lon (banner)")}</h2><div class="row"><label class="switch"><input type="checkbox" name="banner_on" value="1"${st.banner_on ? " checked" : ""}>${ex("Ko'rsatish")}</label><select class="input" name="banner_tone"><option value="info">${ex("Ma'lumot")}</option><option value="warn"${st.banner_tone === "warn" ? " selected" : ""}>${ex("Ogohlantirish")}</option><option value="ok"${st.banner_tone === "ok" ? " selected" : ""}>${ex("Ijobiy")}</option></select></div>${triInputs("banner", st.banner_text)}</section>
      <div class="formbar"><button class="btn primary big" data-confirm="${ex("O'zgarishlar jurnalga yoziladi. Saqlaysizmi?")}">${ex("Saqlash")}</button></div></form>`);
  });
  A.settingsSave = function (fd) {
    var u = IY.user(); if (u.role !== "admin") SV.denied();
    var st = S().settings, n = { contact_fee_uzs: Number(fd.get("contact_fee_uzs")), firm_tariff_usd: Number(fd.get("firm_tariff_usd")), review_days: Number(fd.get("review_days")), complaint_days: Number(fd.get("complaint_days")) };
    if (!(n.contact_fee_uzs >= 0 && n.review_days >= 1 && n.review_days <= 30 && n.complaint_days >= 1)) { IY.flash("Qiymatlar noto'g'ri.", "error"); return; }
    var old = {}; Object.keys(n).forEach(function (k) { old[k] = st[k]; st[k] = n[k]; });
    st.hotline = String(fd.get("hotline") || ""); st.banner_on = fd.get("banner_on") === "1"; st.banner_tone = fd.get("banner_tone"); var b = tri(fd, "banner"); b.uzc = b.uz; st.banner_text = b;
    IY.audit("settings.updated", "sitesettings", 1, { old: old, new: n }); IY.flash("Sozlamalar saqlandi.");
  };
  R("/agentlik/xodimlar/", function () {
    var u = IY.need(["admin"]); if (!u) return null;
    IY.title = X("Xodimlar");
    var us = S().users.filter(function (x) { return x.role !== "citizen"; });
    return agLayout(u, "staff", `<h1>${ex("Xodimlar")}</h1><form class="box" data-f="staffAdd"><h2>${I("plus")}${ex("Yangi agentlik xodimi")}</h2><div class="fgrid"><label class="fl"><span>${ex("F.I.Sh.")}</span><input name="full_name" required maxlength="150"></label><label class="fl"><span>${ex("JShShIR")}</span><input name="pinfl" required inputmode="numeric" pattern="[0-9]{14}" maxlength="14"></label>
      <label class="fl"><span>${ex("Rol")}</span><select name="role">${["operator", "admin", "auditor"].map(function (r) { return `<option value="${r}">${esc(IY.roleLabel(r))}</option>`; }).join("")}</select></label></div><p class="small muted">${ex("Xodim ERI bilan kiradi va birinchi kirishda autentifikator ilovasini ulaydi. Parol yo'q.")}</p><div class="row"><button class="btn primary">${ex("Qo'shish")}</button></div></form>
      ${tbl(["Xodim", "Rol", "2FA", "Holat", ""], us.map(function (x) { var f = IY.firmOf(x), lk = x.locked_until && Date.parse(x.locked_until) > Date.now();
        return `<tr><td class="main"><span class="av">${esc(IY.initials(x.full_name))}</span><span><b>${esc(x.full_name)}</b><span class="sub">${esc(IY.mask(x.pinfl, 1, 2))}${f ? " · " + esc(f.name) : ""}</span></span></td><td data-l="${ex("Rol")}">${esc(IY.roleLabel(x.role))}</td><td data-l="2FA">${x.totp_enabled ? `<span class="chip ok">${ex("yoqilgan")}</span>` : `<span class="chip warn">${ex("sozlanmagan")}</span>`}${lk ? ` <span class="chip bad">${ex("bloklangan")}</span>` : ""}</td><td data-l="${ex("Holat")}">${IY.status(x.is_active ? "active" : "suspended")}</td>
        <td>${x.id !== u.id ? `<form class="acts" data-f="staffAct"><input type="hidden" name="id" value="${x.id}"><button class="btn outline sm" name="act" value="reset2fa" data-confirm="${ex("2FA qayta sozlansinmi?")}">${ex("2FA ni tiklash")}</button><button class="btn sm ${x.is_active ? "outline danger-t" : "green"}" name="act" value="toggle">${ex(x.is_active ? "Bloklash" : "Faollashtirish")}</button></form>` : ""}</td></tr>`; }))}`);
  });
  A.staffAdd = function (fd) {
    var u = IY.user(); if (u.role !== "admin") SV.denied();
    var pin = String(fd.get("pinfl") || ""), name = String(fd.get("full_name") || "").trim(), role = fd.get("role");
    if (!/^\d{14}$/.test(pin) || name.split(/\s+/).length < 2) { IY.flash("JShShIR (14 raqam), to'liq ism va rolni to'g'ri kiriting.", "error"); return; }
    if (S().users.some(function (x) { return x.pinfl === pin && x.role === role; })) { IY.flash("Bu shaxs shu rolda allaqachon bor.", "error"); return; }
    var x = { id: IY.uid(), role: role, full_name: name, pinfl: pin, phone: "", email: "", telegram: "", region: "", notify: { sms: true }, passport_until: null, docs_ready: [], avatar: "", firm: null, is_active: true, totp_enabled: false, failed_2fa: 0, locked_until: null };
    S().users.push(x); IY.audit("staff.added", "user", x.id, { role: role }); IY.flash("Xodim qo'shildi. U birinchi kirishda autentifikatorni ulaydi.");
  };
  A.staffAct = function (fd) {
    var u = IY.user(); if (u.role !== "admin") SV.denied();
    var x = by("users", fd.get("id"));
    if (fd.get("act") === "toggle") { x.is_active = !x.is_active; IY.audit("staff.toggled", "user", x.id, { active: x.is_active }); }
    else { x.totp_enabled = false; x.failed_2fa = 0; x.locked_until = null; delete S().totp[x.id]; IY.audit("staff.2fa_reset", "user", x.id); }
    IY.flash("Saqlandi.");
  };
  R("/agentlik/jurnal/", function (p, q) {
    var u = IY.need(AG); if (!u) return null;
    IY.title = X("Jurnal"); var qq = String(q.q || "").toLowerCase(), res = S().lastVerify;
    var evs = S().audit.filter(function (e) { return !qq || (e.action + " " + e.actor_label + " " + e.obj_id).toLowerCase().indexOf(qq) >= 0; }).slice().reverse().slice(0, 150);
    return agLayout(u, "audit", `<div class="page-h"><div><h1>${ex("O'zgarmas jurnal")}</h1><p class="muted">${ex("Har bir yozuv oldingisining xeshiga bog'langan (zanjir). Bazada o'chirish va o'zgartirish trigger bilan taqiqlangan.")}</p></div>
      <div class="row"><form data-f="verifyChain"><button class="btn primary">${I("shield")}${ex("Zanjirni tekshirish")}</button></form><form data-f="tamper"><button class="btn outline sm" data-confirm="${ex("Taqdimot: jurnal yozuvini yashirincha o'zgartirishga urinib ko'ramizmi?")}">${ex("Buzib ko'rish (taqdimot)")}</button></form></div></div>
      ${res ? (res.ok ? `<div class="verdict ok"><span class="vi">${I("check")}</span><div><h2>${ex("Zanjir butun")}</h2><p>${ex("{n} ta yozuv tekshirildi, o'zgartirish topilmadi.", { n: res.n })}</p></div></div>` : `<div class="verdict bad"><span class="vi">${I("x")}</span><div><h2>${ex("DIQQAT: zanjir buzilgan")}</h2><p>${ex("Yozuv #{id} dan boshlab mos kelmaydi. Darhol xavfsizlik xizmatiga xabar bering.", { id: res.bad })}</p></div></div>`) : ""}
      <form class="row" data-f="agSearch"><input type="hidden" name="to" value="/agentlik/jurnal/"><input class="input grow" name="q" value="${esc(q.q || "")}" placeholder="${ex("Amal, xodim yoki obyekt ID")}"><button class="btn outline">${I("search")}</button></form>
      ${tbl(["#", "Vaqt", "Kim", "Amal", "Xesh"], evs.map(function (e) { return `<tr><td class="mono">${e.id}</td><td data-l="${ex("Vaqt")}">${IY.date(e.at)}</td><td data-l="${ex("Kim")}">${esc(e.actor_label)}<span class="sub">${esc(e.actor_role)}</span></td><td data-l="${ex("Amal")}"><b>${esc(e.action)}</b><span class="sub mono">${esc(JSON.stringify(e.data).slice(0, 120))}</span></td><td data-l="Hash" class="mono xs">${esc(e.hash.slice(0, 16))}…</td></tr>`; }))}`);
  });
  A.verifyChain = function () { var r = IY.verifyChain(); S().lastVerify = r; IY.audit("audit.verified", "system", "audit", { ok: r.ok, n: r.n }); };
  A.tamper = function () {
    /* Taqdimot: kimdir bazaga kirib eski yozuvni o'zgartirdi deb faraz qilamiz. Haqiqiy tizimda PostgreSQL trigger buni umuman o'tkazmaydi. */
    var a = S().audit, e = a[Math.max(0, a.length - 5)];
    e.data = Object.assign({}, e.data, { amount: "1" });
    S().lastVerify = IY.verifyChain();
    S().tampered = true;
    IY.flash("Yozuv yashirincha o'zgartirildi — tekshiruv buni darhol aniqladi. Asl holatga qaytarish uchun \"Boshlang'ich holat\" tugmasini bosing.", "error");
  };
})();
