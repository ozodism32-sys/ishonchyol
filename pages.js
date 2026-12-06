/* Ochiq sahifalar, kirish oqimlari va fuqaro kabineti (web/views_public.py, accounts/views.py, web/views_citizen.py). */
(function () {
  "use strict";
  var IY = window.IY, C = IY.C, X = IY.x, esc = IY.esc, I = IY.icon, SV = IY.sv, R = IY.route, A = IY.actions;
  var ex = function (s, p) { return esc(X(s, p)); };
  var by = IY.by;
  function S() { return IY.S; }

  function card(l) {
    var f = by("firms", l.firm);
    return `<a class="card rise" href="#/elon/${l.id}/"><div class="media"><img src="${IY.img(l.image, l.kind)}" alt="" loading="lazy"><span class="tag ${l.kind}">${ex(l.kind === "work" ? "Ish" : "O'qish")}</span><span class="fr">${IY.flag(l.country, "lg")}</span></div>
      <div class="body"><div class="dest">${esc(IY.cname(l.country))}<span class="muted small">· ${esc(IY.tr(l.city))}</span></div><div class="field">${esc(IY.tr(l.title))}</div>
      <div class="meta">${I("shield")}${esc(f.name)}${f.rating ? " · ★ " + f.rating : ""}</div>
      <div class="foot"><span class="price">${IY.usd(l.fee_usd)}</span><span class="more">${ex("Batafsil")}${I("chev")}</span></div></div></a>`;
  }
  IY.card = card;
  function countriesWithCounts() {
    var pl = IY.publicListings();
    return S().countries.filter(function (c) { return c.is_active; }).map(function (c) { return { c: c, n: pl.filter(function (l) { return l.country === c.code; }).length }; })
      .filter(function (x) { return x.n; }).sort(function (a, b) { return a.c.sort - b.c.sort; });
  }
  function stepsHtml(steps) {
    var fee = IY.som(S().settings.contact_fee_uzs);
    return steps.map(function (s) { return `<div class="box rise"><h3 class="row">${I(s[0])}${ex(s[1])}</h3><p class="muted">${ex(s[2], { fee: fee })}</p></div>`; }).join("");
  }

  /* ------------------------------------------------------------ bosh sahifa */
  R("/", function () {
    var pl = IY.publicListings(), cs = countriesWithCounts(), s = S();
    var freeC = s.courses.filter(function (c) { return c.is_active && c.registry_free; }).slice(0, 4);
    var placed = s.firms.reduce(function (a, f) { return a + f.placed_count; }, 0);
    return `<section class="hero rise"><img class="bg" src="static/img/earth.jpg" alt="">
      <div class="hero-in"><span class="eyebrow">${I("shield")}${ex("Davlat nazoratidagi platforma")}</span>
      <h1>${ex("Chet elga ishga va o'qishga — firibgarlarsiz")}</h1>
      <p class="sub">${ex("Pulingiz firmaga emas, bankdagi himoyalangan hisobga tushadi. Firma uni faqat siz manzilga yetib borganingizdan keyin oladi.")}</p>
      <div class="paths"><a class="path" href="#/elonlar/?tur=work"><span class="pi">${I("brief")}</span><span><b>${ex("Ishga ketmoqchiman")}</b><small>${ex("Litsenziyali firmalar e'lonlari")}</small></span>${I("chev")}</a>
      <a class="path learn" href="#/elonlar/?tur=study"><span class="pi">${I("cap")}</span><span><b>${ex("O'qishga ketmoqchiman")}</b><small>${ex("Universitet va kollejlar")}</small></span>${I("chev")}</a>
      <a class="path lang" href="#/kurslar/"><span class="pi">${I("book")}</span><span><b>${ex("Til o'rganmoqchiman")}</b><small>${ex("6 ta tilga davlat yordami bor")}</small></span>${I("chev")}</a></div>
      <form class="hsearch" data-f="homeSearch"><label class="sr" for="hs-c">${ex("Davlat")}</label><select id="hs-c" name="davlat"><option value="">${ex("Qaysi davlatga?")}</option>
      ${cs.map(function (x) { return `<option value="${x.c.code}">${esc(IY.cname(x.c))} (${x.n})</option>`; }).join("")}</select><button class="btn primary">${I("search")}${ex("Qidirish")}</button></form>
      <ul class="trust"><li>${I("check")}${ex("Faqat litsenziyali firmalar")}</li><li>${I("check")}${ex("Viza rad etilsa — pul qaytadi")}</li><li>${I("check")}${ex("OneID bilan xavfsiz kirish")}</li></ul></div></section>
      <ul class="stats"><li class="stat rise"><b>${pl.length}</b><span>${ex("faol e'lon")}</span></li><li class="stat rise"><b>${s.firms.filter(function (f) { return f.status === "active"; }).length}</b><span>${ex("tekshirilgan firma")}</span></li>
      <li class="stat rise"><b>${placed}</b><span>${ex("kishi manziliga yetdi")}</span></li><li class="stat rise"><b>${s.courses.filter(function (c) { return c.is_active; }).length}</b><span>${ex("til kursi")}</span></li></ul>
      ${cs.length ? `<section class="sec"><div class="sec-h"><h2>${ex("Davlatlar")}</h2><a href="#/elonlar/">${ex("Barcha e'lonlar")}${I("chev")}</a></div>
      <div class="flagrow">${cs.map(function (x) { return `<a class="fbub" href="#/elonlar/?davlat=${x.c.code}">${IY.flag(x.c, "xl")}<b>${esc(IY.cname(x.c))}</b><small>${ex("{n} ta e'lon", { n: x.n })}</small></a>`; }).join("")}</div></section>` : ""}
      <section class="sec"><div class="sec-h"><h2>${ex("Yangi e'lonlar")}</h2><a href="#/elonlar/">${ex("Hammasi")}${I("chev")}</a></div><div class="grid">${pl.slice(0, 6).map(card).join("")}</div></section>
      ${freeC.length ? `<section class="sec"><div class="sec-h"><h2 class="row">${ex("Davlat yordami bilan til kurslari")}</h2><a href="#/kurslar/?bepul=1">${ex("Hammasi")}${I("chev")}</a></div><div class="grid">${freeC.map(courseCard).join("")}</div></section>` : ""}
      <section class="sec"><div class="sec-h"><h2>${ex("Qanday ishlaydi")}</h2><a href="#/qanday/">${ex("Batafsil")}${I("chev")}</a></div><div class="tiles">${stepsHtml(C.how.slice(0, 3))}</div></section>
      <section class="tiles"><a class="tile" href="#/kurslar/"><img src="static/img/book.jpg" alt=""><span class="ti">${I("book")}</span><span><b>${ex("Til kurslari")}</b><small>${ex("Ketishdan oldin tilni o'rganing")}</small></span></a>
      <a class="tile green" href="#/yordam/"><img src="static/img/night.jpg" alt=""><span class="ti">${I("life")}</span><span><b>${ex("Chet elda yordam")}</b><small>${ex("SOS, elchixona, favqulodda raqamlar")}</small></span></a>
      <a class="tile red" href="#/xavfsizlik/"><img src="static/img/city.jpg" alt=""><span class="ti">${I("alert")}</span><span><b>${ex("Firibgarlardan saqlaning")}</b><small>${ex("6 ta belgi va test")}</small></span></a></section>`;
  });
  A.homeSearch = function (fd) { IY.go("#/elonlar/" + (fd.get("davlat") ? "?davlat=" + fd.get("davlat") : "")); };

  /* ------------------------------------------------------------ e'lonlar */
  R("/elonlar/", function (p, q) {
    IY.title = X("E'lonlar");
    var kind = q.tur || "", cc = q.davlat || "", sort = q.tartib || "";
    var ls = IY.publicListings().filter(function (l) { return (!kind || l.kind === kind) && (!cc || l.country === cc); });
    if (sort === "arzon") ls.sort(function (a, b) { return a.fee_usd - b.fee_usd; });
    if (sort === "qimmat") ls.sort(function (a, b) { return b.fee_usd - a.fee_usd; });
    function lk(k, c, s) { return "#/elonlar/?tur=" + k + "&davlat=" + c + "&tartib=" + s; }
    function cur(b) { return ' aria-current="' + (b ? "true" : "false") + '"'; }
    return `<div class="page-h"><div><h1>${ex("E'lonlar")}</h1><p class="lead">${ex("Har bir e'lonni agentlik tekshirgan. Firma litsenziyasi davlat reestrida.")}</p></div></div>
      <div class="filters"><div class="row"><nav class="seg"><a href="${lk("", cc, sort)}"${cur(!kind)}>${ex("Hammasi")}</a><a href="${lk("work", cc, sort)}"${cur(kind === "work")}>${ex("Ish")}</a><a href="${lk("study", cc, sort)}"${cur(kind === "study")}>${ex("O'qish")}</a></nav>
      <nav class="seg"><a href="${lk(kind, cc, "")}"${cur(!sort)}>${ex("Yangilari")}</a><a href="${lk(kind, cc, "arzon")}"${cur(sort === "arzon")}>${ex("Arzonroq")}</a><a href="${lk(kind, cc, "qimmat")}"${cur(sort === "qimmat")}>${ex("Qimmatroq")}</a></nav></div>
      <nav class="fchips"><a href="${lk(kind, "", sort)}"${cur(!cc)}>${I("globe")}${ex("Barcha davlatlar")}</a>${countriesWithCounts().map(function (x) { return `<a href="${lk(kind, x.c.code, sort)}"${cur(cc === x.c.code)}>${IY.flag(x.c)}${esc(IY.cname(x.c))}<em>${x.n}</em></a>`; }).join("")}</nav></div>
      ${ls.length ? `<div class="grid">${ls.map(card).join("")}</div>` : `<div class="empty">${I("search")}<p>${ex("Bu filtr bo'yicha e'lon topilmadi")}</p><a class="btn outline" href="#/elonlar/">${ex("Filtrni tozalash")}</a></div>`}`;
  });

  R("/elon/:id/", function (p) {
    var o = by("listings", p.id);
    if (!o || IY.publicListings().indexOf(o) < 0) return IY.notFound();
    var f = by("firms", o.firm), u = IY.user(), s = S();
    IY.title = IY.cname(o.country) + " — " + IY.tr(o.title);
    var contact = null, order = null;
    if (u && u.role === "citizen") {
      contact = s.contacts.find(function (c) { return c.citizen === u.id && c.listing === o.id; });
      order = s.orders.find(function (x) { return x.citizen === u.id && x.listing === o.id && x.status !== "cancelled"; });
    }
    var docs = o.docs.map(function (d) { return C.docs[d] || d; }).concat(o.docs_extra), costs = o.costs.map(function (c) { return C.costs[c] || c; }).concat(o.costs_extra);
    var cta;
    if (!u) cta = `<a class="btn oneid big wide" href="#/kirish/?next=${encodeURIComponent("#/elon/" + o.id + "/")}">${I("id")}${ex("OneID bilan kirib bog'lanish")}</a>`;
    else if (u.role !== "citizen") cta = `<div class="alert info">${I("info")}<span>${ex("Bog'lanish faqat fuqarolar uchun.")}</span></div>`;
    else if (order) cta = `<a class="btn primary big wide" href="#/arizalarim/${order.id}/">${I("doc")}${ex("Arizamni ko'rish")}</a>`;
    else if (contact && contact.status === "paid") cta = `<a class="btn primary big wide" href="#/chat/${contact.id}/">${I("chat")}${ex("Firma bilan chat")}</a><a class="btn green wide" href="#/shartnoma/${o.id}/">${I("doc")}${ex("Shartnoma va to'lov")}</a>`;
    else cta = `<form data-f="contactStart" data-id="${o.id}"><input type="hidden" name="id" value="${o.id}"><button class="btn primary big wide">${I("chat")}${ex("Firma bilan bog'lanish")}</button></form><p class="small muted">${ex("Bog'lanish xizmati: {fee}. To'lovdan so'ng chat ochiladi.", { fee: IY.som(s.settings.contact_fee_uzs) })}</p>`;
    var similar = IY.publicListings().filter(function (l) { return l.country === o.country && l.id !== o.id; }).slice(0, 3);
    return `<a class="back" href="#/elonlar/">${I("back")}${ex("E'lonlar")}</a>
      <section class="lhead rise"><img src="${IY.img(o.image, o.kind)}" alt=""><div class="in"><span class="tag">${ex(o.kind === "work" ? "Ish" : "O'qish")} · ${esc(o.code)}</span><h1 class="row">${IY.flag(o.country, "lg")}${esc(IY.cname(o.country))}, ${esc(IY.tr(o.city))}</h1><p>${esc(IY.tr(o.title))}</p></div></section>
      <div class="detail"><div class="stack"><section class="box"><h2>${I("info")}${ex("Asosiy ma'lumotlar")}</h2><table class="facts">
      <tr><th>${ex("Firma")}</th><td>${esc(f.name)} <span class="chip ok">${ex("Litsenziya")} ${esc(f.licence_no)}</span></td></tr>
      <tr><th>${ex("Muddat")}</th><td>${esc(o.duration || "—")}</td></tr>${o.lang_cert ? `<tr><th>${ex("Til talabi")}</th><td>${esc(o.lang_cert)}</td></tr>` : ""}
      <tr><th>${ex("Firma reytingi")}</th><td>${f.rating ? "★ " + f.rating : ex("Hali baho yo'q")} · ${ex("{n} kishi yetib borgan", { n: f.placed_count })}</td></tr></table></section>
      ${contact && contact.status === "paid" ? `<section class="box"><h2>${I("phone")}${ex("Firma bilan aloqa")}</h2>${IY.locCard(f, { phone: f.phone })}<p class="small muted">${ex("Firma sizga ham qo'ng'iroq qiladi. Uchrashuvga borganda pasportingizni bermang va naqd pul to'lamang.")}</p></section>`
        : `<section class="box locked-box"><h2>${I("lock")}${ex("Firma telefoni va manzili")}</h2><p class="muted">${ex("Bog'lanish to'lovidan keyin firma telefoni, ofis manzili va xaritadagi joylashuvi shu yerda ochiladi.")}</p><div class="blurline"><span>+998 •• ••• •• ••</span><span>${ex("Toshkent sh., •••••••• ko'chasi")}</span></div></section>`}
      ${docs.length ? `<section class="box"><h2>${I("doc")}${ex("Kerakli hujjatlar")}</h2><ul class="ticks">${docs.map(function (d) { return `<li>${I("check")}<span>${ex(d)}</span></li>`; }).join("")}</ul></section>` : ""}
      ${costs.length ? `<section class="box"><h2>${I("coin")}${ex("Xizmat haqiga kirmaydigan xarajatlar")}</h2><ul class="ticks amber">${costs.map(function (d) { return `<li>${I("info")}<span>${ex(d)}</span></li>`; }).join("")}</ul></section>` : ""}
      <section class="box"><h2>${I("shield")}${ex("Pulingiz qanday himoyalanadi")}</h2><ol class="steps"><li class="done"><span>1</span>${ex("Bankka to'laysiz")}</li><li><span>2</span>${ex("Yetib borasiz")}</li><li><span>3</span>${ex("Shundan keyin firma oladi")}</li></ol>
      <p class="muted">${ex("Viza rad etilsa yoki firma va'dasini bajarmasa — pul sizga qaytariladi.")}</p></section></div>
      <aside class="side stack"><div class="box"><span class="muted small">${ex("Firma xizmati narxi")}</span><div class="price">${IY.usd(o.fee_usd)}</div><p class="small muted">${ex("Bu summa bankda himoyalangan holda turadi.")}</p>${cta}</div>
      <div class="alert warn">${I("alert")}<span>${ex("Hech qachon firmaga to'g'ridan-to'g'ri yoki kartaga pul o'tkazmang.")}</span></div></aside></div>
      ${similar.length ? `<section class="sec"><h2>${ex("Shu davlatdagi boshqa e'lonlar")}</h2><div class="grid">${similar.map(card).join("")}</div></section>` : ""}`;
  });

  /* ------------------------------------------------------------ kurslar */
  function courseCard(c) {
    var ce = by("centres", c.centre);
    return `<a class="card rise${c.registry_free ? " is-free" : ""}" href="#/kurs/${c.id}/"><div class="media"><img src="${IY.img(c.image, "book")}" alt=""><span class="tag">${ex(c.fmt === "online" ? "Onlayn" : "Oflayn")}</span>${c.registry_free ? `<span class="freebadge">${I("shield")}${ex("6 oyi davlat hisobidan")}</span>` : ""}<span class="fr">${c.go.slice(0, 3).map(function (g) { return IY.flag(g, "lg"); }).join("")}</span></div>
      <div class="body"><div class="dest">${ex(C.course_langs[c.lang])}</div><div class="field">${esc(c.level_from)} → ${esc(c.level_to)} · ${ex("{m} oy", { m: c.months })}</div><div class="meta">${I("book")}${esc(ce ? ce.name : "")} · ${esc(IY.tr(c.city))}</div>
      <div class="foot"><span><span class="price">${IY.som(c.price_uzs)}</span>${c.registry_free ? `<small class="pnote good">${ex("14–30 yosh: 3–8-oylar davlat hisobidan")}</small>` : ""}</span><span class="more">${ex("Batafsil")}${I("chev")}</span></div></div></a>`;
  }
  IY.courseCard = courseCard;
  R("/kurslar/", function (p, q) {
    IY.title = X("Til kurslari");
    var sel = q.til || "", free = q.bepul === "1";
    var items = S().courses.filter(function (c) { return c.is_active && (!sel || c.lang === sel) && (!free || c.registry_free); });
    items.sort(function (a, b) { return (b.registry_free ? 1 : 0) - (a.registry_free ? 1 : 0); });
    var nfree = S().courses.filter(function (c) { return c.is_active && c.registry_free; }).length;
    function cur(b) { return ' aria-current="' + (b ? "true" : "false") + '"'; }
    return `<div class="page-h"><div><h1>${ex("Til kurslari")}</h1><p class="lead">${ex("Agentlik tavsiya etgan o'quv markazlari. Ba'zi tillarni o'rganishga davlat yordami bor.")}</p></div></div>
      <nav class="fchips"><a href="#/kurslar/"${cur(!sel && !free)}>${ex("Hammasi")}</a><a class="freechip" href="#/kurslar/?bepul=1"${cur(free)}>${I("shield")}${ex("6 oyi davlat hisobidan")}<em>${nfree}</em></a>${Object.keys(C.course_langs).map(function (k) { return `<a href="#/kurslar/?til=${k}"${cur(sel === k)}>${ex(C.course_langs[k])}</a>`; }).join("")}</nav>
      <div class="regnote">${I("shield")}<span><b>${ex("6 oyi davlat hisobidan")}</b> — ${ex("«2+6» dasturi (Vazirlar Mahkamasining 2025-yil 8-oktabrdagi 632-son qarori): 14–30 yoshdagi yoshlar ingliz, nemis, fransuz, xitoy, yapon yoki koreys tilini nodavlat o'quv markazida o'qisa, dastlabki 2 oyni o'zi to'laydi, keyingi 6 oygacha bo'lgan o'qish xarajatini davlat qoplaydi. Belgili kurslar shu tillardan.")}</span></div>
      ${items.length ? `<div class="grid">${items.map(courseCard).join("")}</div>` : `<div class="empty">${I("book")}<p>${ex("Kurslar hali qo'shilmagan")}</p></div>`}`;
  });
  function myEnrollment(c) {
    var u = IY.user();
    return u && u.role === "citizen" ? S().enrollments.find(function (x) { return x.citizen === u.id && x.course === c.id && x.status !== "rejected"; }) : null;
  }
  function canSeeCentre(c) {
    var u = IY.user();
    return !!(myEnrollment(c) || (u && (IY.isAgency(u) || (u.role === "centre" && u.centre === c.centre))));
  }
  function enrollBox(c, ce) {
    var u = IY.user();
    if (!u) return `<a class="btn oneid big wide" href="#/kirish/?next=${encodeURIComponent("#/kurs/" + c.id + "/")}">${I("id")}${ex("Kirib, platforma orqali yozilish")}</a>`;
    if (u.role !== "citizen") return "";
    var e = myEnrollment(c);
    if (e) return `<div class="enr"><span class="muted small">${ex("Siz yozilgansiz")}</span><b class="mono enr-code">${esc(e.code)}</b>${IY.status(e.status)}</div><a class="btn primary wide" href="#/kurs-chat/${e.id}/">${I("chat")}${ex("Markaz bilan chat")}</a>`;
    return `<form data-f="enroll"><input type="hidden" name="id" value="${c.id}"><button class="btn primary big wide">${I("check")}${ex("Platforma orqali yozilish")}</button></form><p class="small muted">${ex("Yozilish bepul. Yozilgandan keyin markaz telefoni, manzili va chat ochiladi.")}</p>`;
  }
  A.enroll = function (fd) {
    var u = IY.need(["citizen"]); if (!u) return;
    var c = by("courses", fd.get("id")), s = S();
    var e = s.enrollments.find(function (x) { return x.citizen === u.id && x.course === c.id && x.status !== "rejected"; });
    if (!e) {
      e = { id: IY.uid(), code: "IYK-" + IY.rand(100000, 999999), citizen: u.id, course: c.id, centre: c.centre, status: "new", created: IY.now(), started: null };
      s.enrollments.push(e);
      s.emsgs.push({ id: IY.seq(), enroll: e.id, sender_role: "system", sender: null, body: "enroll_welcome", created: IY.now() });
      IY.audit("course.enrolled", "enrollment", e.id, { code: e.code, course: c.lang });
      s.users.filter(function (x) { return x.role === "centre" && x.centre === c.centre && x.is_active; }).forEach(function (x) { IY.notify(x, "cn_enroll", "#/markaz/chat/" + e.id + "/", { n: IY.short(u), code: e.code }); });
      IY.flash("Siz kursga yozildingiz. Kodingiz: {c}", "ok", { c: e.code });
    }
    IY.go("#/kurs-chat/" + e.id + "/");
  };
  IY.enrollChat = function (e, me, peer, sub, act, canSend) {
    var ms = S().emsgs.filter(function (m) { return m.enroll === e.id; }).map(function (m) {
      var body = m.sender_role === "system" && m.body === "enroll_welcome" ? IY.t(me === "centre" ? "enroll_welcome_centre" : "enroll_welcome", { code: e.code, n: by("users", e.citizen).full_name }) : m.body;
      return `<div class="msg${m.sender_role === me ? " me" : ""}${m.sender_role === "system" ? " sys" : ""}"><p>${esc(body)}</p><time>${IY.date(m.created)}</time></div>`;
    }).join("");
    return `<div class="chat"><div class="chat-h"><span class="av">${esc(IY.initials(peer))}</span><div><b>${esc(peer)}</b><small>${esc(sub)}</small></div><span class="refbadge">${I("shield")}${ex("IshonchYo'l orqali yo'llangan")}</span></div><div class="msgs" id="msgs">${ms}</div>
      ${canSend ? `<form class="chat-f" data-f="${act}"><input type="hidden" name="id" value="${e.id}"><label class="sr" for="chat-in">${ex("Xabar")}</label><input id="chat-in" name="body" maxlength="2000" autocomplete="off" required placeholder="${ex("Xabar yozing...")}"><button class="btn primary" aria-label="${ex("Yuborish")}">${I("send")}</button></form>` : ""}</div>`;
  };
  IY.enrollPost = function (e, u, body, role) {
    body = String(body || "").trim(); if (!body || body.length > 2000) SV.invalid("chat_len");
    S().emsgs.push({ id: IY.seq(), enroll: e.id, sender_role: role, sender: u.id, body: body, created: IY.now() });
    if (role === "citizen") S().users.filter(function (x) { return x.role === "centre" && x.centre === e.centre && x.is_active; }).forEach(function (x) { IY.notify(x, "cn_msg", "#/markaz/chat/" + e.id + "/", { n: IY.short(u) }); });
    else IY.notify(by("users", e.citizen), "n_cmsg", "#/kurs-chat/" + e.id + "/", { n: by("centres", e.centre).name });
    IY.after = function () { var i = document.getElementById("chat-in"); if (i) i.focus(); };
  };
  IY.refToken = function (e) { return e.code + "." + IY.sha256("iy.ref.v1|" + e.code + "|" + e.citizen).slice(0, 20); };
  function referral(e, viaQr) {
    var c = by("courses", e.course), ce = by("centres", e.centre), cz = by("users", e.citizen), qr = "";
    var link = location.href.split("#")[0] + "#/yv/" + IY.refToken(e) + "/";
    if (window.qrcode && !viaQr) { var g = window.qrcode(0, "M"); g.addData(link); g.make(); qr = g.createSvgTag({ cellSize: 4, margin: 1, scalable: true }); }
    return `<article class="cert ref"><div class="top"><span class="logo"><span class="mark">${I("shield")}</span><span><b>IshonchYo'l</b><small>${ex("Migratsiya agentligi bilan hamkorlikda")}</small></span></span><span class="no">${esc(e.code)}</span></div>
      <h2>${ex("O'quv markazga yo'llanma")}</h2><div class="cb"><div>
      <div class="cr"><span>${ex("Fuqaro")}</span><b>${esc(cz.full_name)}</b></div><div class="cr"><span>${ex("O'quv markaz")}</span><b>${esc(ce.name)}</b></div>
      <div class="cr"><span>${ex("Kurs")}</span><b>${ex(C.course_langs[c.lang])} · ${esc(c.level_from)} → ${esc(c.level_to)}</b></div>
      <div class="cr"><span>${ex("Yo'llangan sana")}</span><b>${IY.date(e.created)}</b></div><div class="cr"><span>${ex("Holat")}</span><b>${IY.status(e.status)}</b></div></div>
      ${viaQr ? "" : `<div class="qr">${qr}<small>${ex("Markaz shu QR kodni skanerlab tekshiradi")}</small></div>`}</div>
      <p class="small">${ex("Ushbu fuqaro IshonchYo'l platformasi orqali yo'llandi. Markaz o'quvchini shu kod bo'yicha qabul qiladi va holatini platformada belgilaydi.")}</p>
      <div class="stamp">${I("check")}<span>${ex("YO'LLANDI")}</span></div></article>`;
  }
  R("/yollanma/:id/", function (p) {
    var u = IY.need(["citizen"]); if (!u) return null;
    var e = by("enrollments", p.id); if (!e || e.citizen !== u.id) return IY.notFound();
    IY.title = X("O'quv markazga yo'llanma");
    return `<a class="back" href="#/kurs-chat/${e.id}/">${I("back")}${ex("Markaz bilan chat")}</a><p class="lead">${ex("Markazga borganingizda shu yo'llanmani telefoningizda ko'rsating. Markaz QR kodni skanerlab, sizni IshonchYo'l orqali kelganingizni ko'radi.")}</p>${referral(e)}`;
  });
  R("/yv/:token/", function (p) {
    IY.title = X("Yo'llanmani tekshirish");
    var code = p.token.split(".")[0], e = S().enrollments.find(function (x) { return x.code === code; });
    var ok = e && IY.refToken(e) === p.token;
    if (!ok) return `<div class="verdict bad"><span class="vi">${I("x")}</span><div><h2>${ex("Yo'llanma yaroqsiz")}</h2><p>${ex("Bu QR kod IshonchYo'l tomonidan berilmagan yoki o'zgartirilgan.")}</p></div></div>`;
    return `<div class="verdict ok"><span class="vi">${I("check")}</span><div><h2>${ex("Yo'llanma haqiqiy")}</h2><p>${ex("Bu o'quvchi IshonchYo'l platformasi orqali yo'llangan.")}</p></div></div>${referral(e, true)}`;
  });
  R("/kurslarim/", function () {
    var u = IY.need(["citizen"]); if (!u) return null;
    IY.title = X("Kurslarim");
    var es = S().enrollments.filter(function (e) { return e.citizen === u.id; });
    return `<div class="page-h"><h1>${ex("Kurslarim")}</h1><a class="btn outline" href="#/kurslar/">${I("plus")}${ex("Kurs tanlash")}</a></div>
      ${es.length ? `<div class="stack">${es.map(function (e) { var c = by("courses", e.course), ce = by("centres", e.centre); return `<a class="qitem" href="#/kurs-chat/${e.id}/"><span class="av">${I("book")}</span><span class="tx"><b>${ex(C.course_langs[c.lang])} · ${esc(ce.name)}</b><small class="mono">${esc(e.code)} · ${IY.date(e.created, false)}</small></span>${IY.status(e.status)}${I("chev")}</a>`; }).join("")}</div>` : `<div class="empty">${I("book")}<p>${ex("Hali kursga yozilmagansiz.")}</p><a class="btn primary" href="#/kurslar/">${ex("Til kurslari")}</a></div>`}`;
  });
  R("/kurs-chat/:id/", function (p) {
    var u = IY.need(["citizen"]); if (!u) return null;
    var e = by("enrollments", p.id); if (!e || e.citizen !== u.id) return IY.notFound();
    var c = by("courses", e.course), ce = by("centres", e.centre);
    IY.title = X("Markaz bilan chat");
    IY.after = function () { var i = document.getElementById("chat-in"); if (i) i.focus(); };
    return `<a class="back" href="#/kurslarim/">${I("back")}${ex("Kurslarim")}</a><div class="detail"><div>${IY.enrollChat(e, "citizen", ce.name, X(C.course_langs[c.lang]) + " · " + e.code, "enrollSend", e.status !== "rejected")}</div>
      <aside class="side stack"><div class="box"><span class="muted small">${ex("Platforma kodi")}</span><b class="mono enr-code">${esc(e.code)}</b>${IY.status(e.status)}<p class="small muted">${ex("Markazga borganingizda shu kodni ayting — markaz sizni platforma orqali kelganingizni ko'radi.")}</p><a class="btn primary wide" href="#/yollanma/${e.id}/">${I("qr")}${ex("Yo'llanmani ko'rsatish")}</a></div>
      <div class="box"><h2>${I("pin")}${ex("O'quv markaz manzili")}</h2>${IY.locCard(ce, { phone: ce.phone })}</div></aside></div>`;
  });
  A.enrollSend = function (fd) { var u = IY.user(), e = by("enrollments", fd.get("id")); if (e.citizen !== u.id) SV.denied(); IY.enrollPost(e, u, fd.get("body"), "citizen"); };
  R("/kurs/:id/", function (p) {
    var c = by("courses", p.id); if (!c || !c.is_active) return IY.notFound();
    var ce = by("centres", c.centre), open = canSeeCentre(c); IY.title = X(C.course_langs[c.lang]);
    var ls = IY.publicListings().filter(function (l) { return c.go.indexOf(l.country) >= 0; }).slice(0, 3);
    var place;
    if (c.fmt === "online") place = `<section class="box"><h2>${I("globe")}${ex("Onlayn kurs")}</h2><p class="muted">${ex("Darslar internet orqali o'tadi.")}</p>${open ? `<div class="loc-ph">${I("phone")}<b class="mono">${esc(ce.phone)}</b></div>` : ""}</section>`;
    else if (open) place = `<section class="box"><h2>${I("pin")}${ex("O'quv markaz manzili")}</h2>${IY.locCard(ce, { title: ce.name, phone: ce.phone })}</section>`;
    else place = `<section class="box locked-box"><h2>${I("lock")}${ex("Markaz telefoni va manzili")}</h2><p class="muted">${ex("Platforma orqali yozilgandan keyin markaz telefoni, aniq manzili, xaritadagi joylashuvi va chat shu yerda ochiladi.")}</p><div class="blurline" aria-hidden="true"><span>+998 •• ••• •• ••</span><span>${esc(IY.tr(c.city))}, •••••••• ${ex("ko'chasi")}</span></div></section>`;
    return `<a class="back" href="#/kurslar/">${I("back")}${ex("Til kurslari")}</a>
      <section class="lhead rise"><img src="${IY.img(c.image, "book")}" alt=""><div class="in"><span class="tag">${esc(c.level_from)} → ${esc(c.level_to)}</span>${c.registry_free ? `<span class="freebadge inline">${I("shield")}${ex("6 oyi davlat hisobidan")}</span>` : ""}<h1>${ex(C.course_langs[c.lang])}</h1><p>${esc(ce.name)} · ${esc(IY.tr(c.city))}</p></div></section>
      <div class="detail"><div class="stack"><section class="box"><h2>${I("info")}${ex("Kurs haqida")}</h2><table class="facts">
      <tr><th>${ex("Davomiyligi")}</th><td>${ex("{m} oy", { m: c.months })}</td></tr><tr><th>${ex("Maqsad")}</th><td>${esc(c.goal || "—")}</td></tr>
      <tr><th>${ex("Format")}</th><td>${ex(c.fmt === "online" ? "Onlayn" : "Oflayn")}</td></tr><tr><th>${ex("Shahar")}</th><td>${esc(IY.tr(c.city))}</td></tr>
      <tr><th>${ex("Qaysi davlatlar uchun")}</th><td><div class="flags-list">${c.go.map(function (g) { return `<span>${IY.flag(g)} ${esc(IY.cname(g))}</span>`; }).join("")}</div></td></tr></table></section>
      ${place}</div>
      <aside class="side box">${c.registry_free ? `<span class="freebadge inline">${I("shield")}${ex("6 oyi davlat hisobidan")}</span>` : ""}<span class="muted small">${ex("Narxi")}</span><div class="price">${IY.som(c.price_uzs)}</div>${c.registry_free ? `<p class="small muted">${ex("«2+6» dasturi: 14–30 yoshdagilar dastlabki 2 oyni o'zi to'laydi, keyingi 6 oygacha o'qish xarajatini davlat qoplaydi (VM 632-son qarori, 08.10.2025).")}</p>` : ""}
      ${enrollBox(c, ce)}</aside></div>
      <section class="box why"><h2>${I("shield")}${ex("Nega platforma orqali yozilish kerak?")}</h2><ul class="ticks">
        <li>${I("check")}<span>${ex("Markaz sizni IshonchYo'l orqali kelganingizni biladi: har bir yozilishga alohida kod (IYK-…) beriladi va markaz panelida ko'rinadi.")}</span></li>
        <li>${I("check")}<span>${ex("Markaz bilan yozishmalar shu yerda saqlanadi — kelishilgan narx, jadval va va'dalar yo'qolmaydi.")}</span></li>
        <li>${I("check")}<span>${ex("Kurs holati (qabul qilindi, o'qiyapti, tugatdi) profilingizda ko'rinadi va ishga ariza berishda firmaga ham ko'rinadi.")}</span></li>
        <li>${I("check")}<span>${ex("Muammo bo'lsa, agentlik yozishmani ko'rib, markaz bilan gaplasha oladi.")}</span></li></ul></section>
      ${ls.length ? `<section class="sec"><h2>${ex("Kursdan keyin — shu davlatlardagi e'lonlar")}</h2><div class="grid">${ls.map(card).join("")}</div></section>` : ""}`;
  });

  /* ------------------------------------------------------------ yordam, xavfsizlik, qanday, savollar */
  R("/yordam/", function (p, q) {
    IY.title = X("Chet elda yordam");
    if (q.sos) IY.after = function () { var f = document.getElementById("sos"); if (f) f.scrollIntoView({ block: "center" }); };
    var cs = S().countries.filter(function (c) { return c.is_active; }), sel = cs.find(function (c) { return c.code === q.c; }) || cs[0], u = IY.user(), st = S().settings;
    function cur(b) { return ' aria-current="' + (b ? "true" : "false") + '"'; }
    return `<section class="phero rise"><img src="static/img/night.jpg" alt=""><div class="in"><span class="pi">${I("life")}</span><h1>${ex("Chet elda yordam")}</h1><p>${ex("Qiyin vaziyatga tushsangiz — yolg'iz emassiz. Agentlik operatori va elchixona yordam beradi.")}</p></div></section>
      <nav class="fchips">${cs.map(function (c) { return `<a href="#/yordam/?c=${c.code}"${cur(sel === c)}>${IY.flag(c)}${esc(IY.cname(c))}</a>`; }).join("")}</nav>
      <div class="em"><div><h2 class="row">${IY.flag(sel, "lg")}${esc(IY.cname(sel))}</h2><p class="muted">${ex("Favqulodda raqamlar — bepul, istalgan telefondan")}</p></div>
      <div class="em-nums">${(sel.emergency || []).map(function (e) { return `<div><b>${esc(e[1])}</b><small>${ex(C.em[e[0]] || e[0])}</small></div>`; }).join("") || `<p class="muted">${ex("Raqamlar hali kiritilmagan")}</p>`}</div></div>
      <div class="two-col"><div class="stack"><form class="box${q.sos ? " sos-focus" : ""}" id="sos" data-f="sos"><input type="hidden" name="country" value="${sel.code}">
      <button class="sos" data-confirm="${ex("Agentlik operatoriga favqulodda so'rov yuborilsinmi?")}"><span class="si">${I("life")}</span><span><b>SOS — ${ex("Yordam so'rash")}</b><small>${ex("Operator siz bilan bog'lanadi")}</small></span></button>
      <div class="fgrid two"><label class="fl"><span>${ex("Nima bo'ldi?")}</span><select name="reason">${C.help_reasons.map(function (r) { return `<option value="${r[0]}">${ex(r[1])}</option>`; }).join("")}</select></label>
      <label class="fl"><span>${ex("Telefon (WhatsApp/Telegram)")}</span><input name="phone" inputmode="tel" maxlength="40" placeholder="+49 ..."${u ? "" : " required"}></label></div></form>
      <div class="nums">${sel.embassy_phone ? `<div class="num"><span class="ni">${I("flag")}</span><span class="tx"><small>${ex("O'zbekiston elchixonasi")}</small><span class="n">${esc(sel.embassy_phone)}</span></span></div>` : ""}
      ${sel.rep_phone ? `<div class="num"><span class="ni">${I("users")}</span><span class="tx"><small>${ex("Agentlik vakili")}</small><span class="n">${esc(sel.rep_phone)}</span></span></div>` : ""}
      <div class="num"><span class="ni">${I("shield")}</span><span class="tx"><small>${ex("Ishonch telefoni (O'zbekiston)")}</small><span class="n">${esc(st.hotline)}</span></span></div></div></div>
      <aside class="box"><h2>${I("info")}${ex("Eslab qoling")}</h2><ul class="ticks"><li>${I("check")}<span>${ex("Pasportingizni hech kimga bermang")}</span></li><li>${I("check")}<span>${ex("Hujjatlaringiz nusxasi telefoningizda bo'lsin")}</span></li>
      <li>${I("check")}<span>${ex("Ish haqi to'lanmasa — yozma dalil to'plang")}</span></li><li>${I("check")}<span>${ex("Hayotingizga xavf bo'lsa — avval mahalliy favqulodda raqamga qo'ng'iroq qiling")}</span></li></ul></aside></div>`;
  });
  A.sos = function (fd) {
    var u = IY.user(), phone = String(fd.get("phone") || "").trim();
    if (!(u && u.role === "citizen") && phone.length < 7) { IY.flash("Siz bilan bog'lanish uchun telefon raqamini yozing.", "error"); return; }
    var h = { id: IY.seq(), number: "SOS-" + IY.rand(100000, 999999), citizen: u && u.role === "citizen" ? u.id : null, country: fd.get("country"), reason: fd.get("reason"), phone: phone, status: "open", created: IY.now() };
    S().help.unshift(h);
    IY.audit("help.sos", "helprequest", h.id, { reason: h.reason, country: h.country });
    IY.flash("So'rovingiz qabul qilindi: {n}. Operator tez orada bog'lanadi.", "ok", { n: h.number });
  };
  R("/xavfsizlik/", function () {
    IY.title = X("Firibgarlardan saqlaning");
    return `<section class="phero red rise"><img src="static/img/city.jpg" alt=""><div class="in"><span class="pi">${I("alert")}</span><h1>${ex("Firibgarlardan saqlaning")}</h1><p>${ex("Har yili yuzlab odamlar \"chet elga ishga joylash\" va'dasi bilan aldanadi. Mana eng ko'p uchraydigan belgilar.")}</p></div></section>
      <div class="signs">${C.signs.map(function (s) { return `<div class="sign rise"><div class="bad-h">${I("x")}<span>${ex(s[0])}</span></div><div class="good-b">${I("check")}<span>${ex(s[1])}</span></div></div>`; }).join("")}</div>
      <section class="box"><h2>${I("help")}${ex("O'zingizni sinab ko'ring")}</h2>${C.quiz.map(function (q, i) { return `<details class="qz"><summary>${i + 1}. ${ex(q[0])}</summary><p class="good">${ex(q[1])}</p></details>`; }).join("")}</section>
      <section class="two-col"><form class="box" data-f="scam"><h2>${I("flag")}${ex("Firibgarlik haqida xabar bering")}</h2><p class="muted">${ex("Kim, qachon, qancha pul so'radi? Telefon raqami yoki sayt manzili bo'lsa — yozing. Xabar anonim yuborilishi mumkin.")}</p>
      <label class="fl"><span>${ex("Nima bo'ldi?")}</span><textarea name="text" required minlength="10" maxlength="3000"></textarea></label><button class="btn danger">${I("send")}${ex("Yuborish")}</button></form>
      <aside class="box"><h2>${I("qr")}${ex("Firmani tekshiring")}</h2><p class="muted">${ex("Pul berishdan oldin firma STIR yoki litsenziya raqamini tekshiring.")}</p><a class="btn outline" href="#/tekshirish/">${ex("Tekshirish")}</a></aside></section>`;
  });
  A.scam = function (fd) {
    var text = String(fd.get("text") || "").trim();
    if (text.length < 10) { IY.flash("Iltimos, nima bo'lganini batafsilroq yozing.", "error"); return; }
    var u = IY.user(), r = { id: IY.seq(), reporter: u ? u.id : null, text: text.slice(0, 3000), status: "open", created: IY.now() };
    S().scams.unshift(r); IY.audit("scam.report", "scamreport", r.id); IY.flash("Rahmat! Xabaringiz agentlikka yuborildi.");
  };
  R("/qanday/", function () {
    IY.title = X("Qanday ishlaydi");
    var fee = IY.som(S().settings.contact_fee_uzs);
    return `<div class="page-h"><div><h1>${ex("Qanday ishlaydi")}</h1><p class="lead">${ex("Olti qadam. Har birida pulingiz va ma'lumotlaringiz himoyada.")}</p></div></div>
      <ol class="stack" role="list">${C.how.map(function (s, i) { return `<li class="qitem rise"><span class="av">${i + 1}</span><span class="tx"><b class="row">${I(s[0])}${ex(s[1])}</b><small>${ex(s[2], { fee: fee })}</small></span></li>`; }).join("")}</ol>
      <div class="row"><a class="btn primary big" href="#/elonlar/">${ex("E'lonlarni ko'rish")}</a><a class="btn outline big" href="#/savollar/">${ex("Savollar")}</a></div>`;
  });
  R("/savollar/", function () {
    IY.title = X("Ko'p so'raladigan savollar");
    return `<div class="page-h"><h1>${ex("Ko'p so'raladigan savollar")}</h1></div><section class="stack">${C.faq.map(function (f, i) { return `<details class="qz"${i ? "" : " open"}><summary>${ex(f[0])}</summary><p>${ex(f[1])}</p></details>`; }).join("")}</section>
      <div class="alert info">${I("phone")}<span>${ex("Javob topmadingizmi? Ishonch telefoni")}: <b>${esc(S().settings.hotline)}</b></span></div>`;
  });

  /* ------------------------------------------------------------ tekshirish (firma / sertifikat, QR) */
  function verdict(kind, icon, title, body) { return `<div class="verdict ${kind}"><span class="vi">${I(icon)}</span><div><h2>${title}</h2>${body}</div></div>`; }
  function checkResult(qv, viaQr, badToken) {
    if (badToken) return verdict("bad", "x", ex("QR kod yaroqsiz"), `<p>${ex("Bu QR kod IshonchYo'l tomonidan berilmagan yoki o'zgartirilgan. Ehtiyot bo'ling.")}</p>`);
    if (!qv) return "";
    var s = S();
    if (qv.indexOf("IYC-") === 0) {
      var o = s.orders.find(function (x) { return x.cert_code === qv; });
      if (o) {
        if (o.status === "refunded" || o.status === "cancelled") return verdict("warn", "alert", ex("Sertifikat yopilgan"), `<p>${ex("Bu shartnoma bo'yicha pul fuqaroga qaytarilgan.")}</p>`);
        return verdict("ok", "check", ex("Sertifikat haqiqiy"), `<p>${esc(o.cert_code)} · ${esc(by("firms", o.firm).name)} · ${esc(IY.cname(by("listings", o.listing).country))} · ${IY.status(o.status)}</p>${viaQr ? `<p class="small">${ex("QR kod raqamli imzo bilan tasdiqlandi.")}</p>` : ""}`);
      }
    } else {
      var f = s.firms.find(function (x) { return x.stir === qv || x.licence_no.toUpperCase() === qv; });
      if (f) {
        if (f.status === "active") return verdict("ok", "check", esc(f.name), `<p>${ex("Litsenziya")} ${esc(f.licence_no)} · STIR ${esc(f.stir)}</p><p class="small">${ex("Firma platformada faol. To'lovni faqat shu sayt orqali qiling.")}</p>`);
        return verdict("bad", "x", esc(f.name) + " — " + IY.status(f.status), `<p>${ex("Bu firma bilan hozir shartnoma tuzmang.")}</p>`);
      }
    }
    return verdict("bad", "x", ex("Topilmadi"), `<p>${ex("Bunday raqamli firma yoki sertifikat reestrda yo'q. Bu firibgarlik belgisi bo'lishi mumkin.")}</p><a href="#/xavfsizlik/">${ex("Xabar berish")}</a>`);
  }
  R("/tekshirish/", function (p, q) {
    IY.title = X("Tekshirish");
    var qv = String(q.q || "").trim().toUpperCase();
    return `<div class="page-h"><div><h1>${ex("Firma yoki sertifikatni tekshirish")}</h1><p class="lead">${ex("Firma STIR / litsenziya raqamini yoki IYC- bilan boshlanadigan sertifikat raqamini kiriting.")}</p></div></div>
      <form class="hsearch box" data-f="check"><label class="sr" for="cq">${ex("Raqam")}</label><input id="cq" class="input grow" name="q" value="${esc(qv)}" maxlength="40" placeholder="301112233 / IYC-2026-123456"><button class="btn primary">${I("search")}${ex("Tekshirish")}</button></form>
      ${checkResult(qv)}`;
  });
  A.check = function (fd) { IY.go("#/tekshirish/?q=" + encodeURIComponent(String(fd.get("q") || "").trim())); };
  IY.certToken = function (o) { var sig = IY.sha256("iy.cert.v1|" + o.cert_code).slice(0, 20); return o.cert_code + "." + sig; };
  R("/v/:token/", function (p) {
    IY.title = X("Tekshirish");
    var parts = p.token.split("."), ok = parts.length === 2 && IY.sha256("iy.cert.v1|" + parts[0]).slice(0, 20) === parts[1];
    return `<div class="page-h"><h1>${ex("Firma yoki sertifikatni tekshirish")}</h1></div>${ok ? checkResult(parts[0], true) : checkResult("", false, true)}`;
  });

  /* ------------------------------------------------------------ kirish */
  R("/kirish/", function (p, q) {
    var u = IY.user();
    if (u) { IY.go(u.role === "citizen" ? "#/" : u.role === "firm" ? "#/firma/" : u.role === "centre" ? "#/markaz/" : "#/agentlik/"); return null; }
    IY.title = X("Kirish"); S().loginNext = q.next || "";
    return `<section class="two-col rise"><div class="box"><h1>${ex("Tizimga kirish")}</h1><p class="lead">${ex("Parol kerak emas. Shaxsingiz davlat OneID tizimi orqali tasdiqlanadi — ism va JShShIR avtomatik olinadi.")}</p>
      <a class="btn oneid big wide" href="#/kirish/sinov-oneid/">${I("id")}${ex("OneID orqali kirish")}</a>
      <ul class="ticks"><li>${I("check")}<span>${ex("Hech kim sizning nomingizdan ariza bera olmaydi")}</span></li><li>${I("check")}<span>${ex("Shaxsiy ma'lumotlaringiz shifrlangan holda saqlanadi")}</span></li><li>${I("check")}<span>${ex("Har bir kirish jurnalga yoziladi")}</span></li></ul></div>
      <aside class="box"><h2>${I("brief")}${ex("Firma yoki agentlik xodimimisiz?")}</h2><p class="muted">${ex("Xodimlar elektron raqamli imzo (ERI) va telefondagi bir martalik kod bilan kiradi.")}</p>
      <a class="btn outline wide" href="#/kirish/eri/">${I("lock")}${ex("ERI bilan kirish")}</a><a class="btn ghost wide" href="#/firma/royxat/">${ex("Firmani ro'yxatdan o'tkazish")}</a></aside></section>`;
  });
  R("/kirish/sinov-oneid/", function () {
    IY.title = X("Sinov OneID");
    var cs = S().users.filter(function (u) { return u.role === "citizen"; });
    return `<section class="box rise"><div class="alert warn">${I("alert")}<span>${ex("Bu SINOV sahifasi. Haqiqiy tizimda bu yerda OneID sahifasi ochiladi va fuqaro o'z login-paroli yoki ERI bilan kiradi.")}</span></div>
      <h1>${ex("Sinov fuqarosini tanlang")}</h1><form class="stack" data-f="oneid">${cs.map(function (u) {
        return `<button class="qitem" name="id" value="${u.id}"><span class="av">${esc(IY.initials(u.full_name))}</span><span class="tx"><b>${esc(u.full_name)}</b><small>${ex("JShShIR")}: ${esc(IY.mask(u.pinfl, 1, 2))}</small></span>${I("chev")}</button>`;
      }).join("")}</form></section>`;
  });
  A.oneid = function (fd) {
    var u = by("users", fd.get("id"));
    S().session = { user: u.id, mfa: false };
    IY.audit("auth.login", "user", u.id, { method: "oneid" }, u);
    IY.flash("Xush kelibsiz, {n}!", "ok", { n: IY.short(u) });
    var n = S().loginNext; S().loginNext = "";
    IY.go(n && n.charAt(0) === "#" ? n : "#/");
  };
  R("/kirish/eri/", function () {
    IY.title = X("ERI bilan kirish");
    var ch = IY.sha256(String(Math.random())).slice(0, 48); S().eriChallenge = ch;
    var staff = S().users.filter(function (u) { return u.role !== "citizen" && u.is_active; }).sort(function (a, b) { return a.role < b.role ? -1 : 1; });
    return `<section class="two-col rise"><div class="box"><h1>${ex("Xodimlar uchun kirish")}</h1><p class="lead">${ex("Kompyuteringizdagi E-IMZO dasturi quyidagi bir martalik matnni ERI kalitingiz bilan imzolaydi. Matn 5 daqiqa amal qiladi.")}</p>
      <div class="fl"><span>${ex("Imzolanadigan matn")}</span><code class="input mono">${ch}</code></div>
      <form class="stack" data-f="eri"><div class="alert warn">${I("alert")}<span>${ex("SINOV REJIMI: haqiqiy E-IMZO o'rniga xodimni tanlang.")}</span></div>
      ${staff.map(function (u) { var f = IY.firmOf(u); return `<button class="qitem" name="id" value="${u.id}"><span class="av">${esc(IY.initials(u.full_name))}</span><span class="tx"><b>${esc(u.full_name)}</b><small>${esc(IY.roleLabel(u.role))}${f ? " · " + esc(f.name) : ""}</small></span>${I("chev")}</button>`; }).join("")}</form></div>
      <aside class="box"><h2>${I("shield")}${ex("Nega ikki bosqich?")}</h2><p class="muted">${ex("Pul va litsenziyalar bilan ishlaydigan hisoblar faqat ERI + telefondagi kod bilan ochiladi. Kimdir ERI faylingizni o'g'irlasa ham, telefoningizsiz kira olmaydi.")}</p></aside></section>`;
  });
  A.eri = function (fd) {
    var u = by("users", fd.get("id"));
    if (u.locked_until && Date.parse(u.locked_until) > Date.now()) { IY.flash("Ko'p marta xato kod kiritildi. 15 daqiqadan keyin urinib ko'ring.", "error"); return; }
    S().session = { user: u.id, mfa: false };
    IY.audit("auth.eri_ok", "user", u.id, {}, u);
    IY.go("#/kirish/2fa/");
  };
  R("/kirish/2fa/", function () {
    var u = IY.user(); if (!u || u.role === "citizen") { IY.go("#/kirish/"); return null; }
    if (S().session.mfa) { IY.go(u.role === "firm" ? "#/firma/" : u.role === "centre" ? "#/markaz/" : "#/agentlik/"); return null; }
    IY.title = X("Ikkinchi bosqich");
    var setup = !u.totp_enabled, sec = S().totp[u.id] || (S().totp[u.id] = IY.newSecret()), qr = "";
    if (setup && window.qrcode) { var g = window.qrcode(0, "M"); g.addData("otpauth://totp/IshonchYo'l:" + encodeURIComponent(u.full_name) + "?secret=" + sec + "&issuer=IshonchYo'l"); g.make(); qr = g.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }
    return `<section class="two-col rise"><div class="box"><h1>${ex(setup ? "Autentifikator ilovasini ulang" : "Bir martalik kodni kiriting")}</h1>
      <p class="lead">${ex(setup ? "Telefoningizdagi Google Authenticator, Microsoft Authenticator yoki shunga o'xshash ilovada QR kodni skanerlang, so'ng ko'rsatilgan 6 xonali kodni kiriting." : "Autentifikator ilovasidagi 6 xonali kodni kiriting.")}</p>
      ${setup ? `<div class="row"><div class="qrbox">${qr}</div><div class="stack"><span class="muted small">${ex("Skaner ishlamasa, kalitni qo'lda kiriting")}:</span><code class="mono">${sec}</code></div></div>` : ""}
      <div class="alert warn">${I("info")}<span>${ex("SINOV REJIMI: joriy kod")} <b class="mono">${IY.totpCode(sec)}</b></span></div>
      <form class="row" data-f="totp"><label class="fl grow"><span>${ex("Kod")}</span><input name="code" inputmode="numeric" maxlength="7" required autocomplete="one-time-code"></label><button class="btn primary big">${ex("Tasdiqlash")}</button></form></div>
      <aside class="box"><h2>${I("lock")}${ex("Xavfsizlik")}</h2><p class="muted">${ex("5 marta xato kiritilsa, hisob 15 daqiqaga bloklanadi. Har bir kod faqat bir marta ishlaydi.")}</p><form data-f="logout"><button class="btn ghost">${I("logout")}${ex("Bekor qilish")}</button></form></aside></section>`;
  });
  A.totp = function (fd) {
    var u = IY.user(), sec = S().totp[u.id], code = String(fd.get("code") || "").replace(/\s/g, "");
    var step = Math.floor((Date.now() + S().clock) / 30000);
    var ok = [-1, 0, 1].some(function (o) { return IY.totpCode(sec, o) === code; }) && (u.totp_last_step || 0) < step + 1;
    if (!ok) {
      u.failed_2fa = (u.failed_2fa || 0) + 1;
      IY.audit("auth.totp_failed", "user", u.id);
      if (u.failed_2fa >= 5) { u.failed_2fa = 0; u.locked_until = new Date(Date.now() + 15 * 60000).toISOString(); S().session = { user: null, mfa: false }; IY.flash("Ko'p marta xato kiritildi — hisob 15 daqiqaga bloklandi.", "error"); IY.go("#/kirish/eri/"); return; }
      IY.flash("Kod noto'g'ri yoki eskirgan.", "error"); return;
    }
    if (!u.totp_enabled) { u.totp_enabled = true; IY.audit("auth.totp_enrolled", "user", u.id); }
    u.totp_last_step = step + 1; u.failed_2fa = 0;
    S().session.mfa = true;
    IY.audit("auth.login", "user", u.id, { method: "eri+totp" });
    IY.flash("Xush kelibsiz, {n}!", "ok", { n: IY.short(u) });
    IY.go(u.role === "firm" ? "#/firma/" : u.role === "centre" ? "#/markaz/" : "#/agentlik/");
  };
  A.logout = function () {
    var u = IY.user(); if (u) IY.audit("auth.logout", "user", u.id);
    S().session = { user: null, mfa: false }; IY.go("#/");
  };

  /* ------------------------------------------------------------ sinov banki */
  R("/sinov-bank/:id/", function (p) {
    var u = IY.need(["citizen"]); if (!u) return null;
    var it = by("intents", p.id); if (!it || it.payer !== u.id) return IY.notFound();
    IY.title = X("Sinov banki");
    var l = it.contact ? by("listings", by("contacts", it.contact).listing) : by("listings", by("orders", it.order).listing);
    return `<section class="box rise"><div class="alert warn">${I("alert")}<span>${ex("Bu SINOV bank sahifasi. Haqiqiy tizimda bu yerda hamkor bankning to'lov sahifasi ochiladi. Hech qanday pul yechilmaydi.")}</span></div>
      <h1 class="row">${I("bank")}${ex("To'lovni tasdiqlash")}</h1><table class="facts"><tr><th>${ex("Maqsad")}</th><td>${ex(it.kind === "contact_fee" ? "Bog'lanish xizmati" : "Himoyalangan xizmat haqi")} · ${esc(l.code)}</td></tr>
      <tr><th>${ex("Summa")}</th><td>${it.currency === "UZS" ? IY.som(it.amount) : IY.usd(it.amount)}</td></tr><tr><th>${ex("Holat")}</th><td>${IY.status(it.status)}</td></tr></table>
      <form class="row" data-f="bank"><input type="hidden" name="id" value="${it.id}">${it.status === "created" ? `<button class="btn green big" name="act" value="pay">${I("check")}${ex("To'lash")}</button><button class="btn outline big" name="act" value="cancel">${ex("Bekor qilish")}</button>` : `<button class="btn primary" name="act" value="back">${ex("Davom etish")}</button>`}</form></section>`;
  });
  A.bank = function (fd) {
    var it = by("intents", fd.get("id")), act = fd.get("act");
    if (it.status === "created" && act !== "back") {
      SV.bankEvent({ type: act === "pay" ? "payment.succeeded" : "payment.failed", payment_id: it.id, amount: it.amount });
      IY.flash(act === "pay" ? "To'lov muvaffaqiyatli." : "To'lov bekor qilindi.", act === "pay" ? "ok" : "error");
    }
    if (it.kind === "contact_fee") { var c = by("contacts", it.contact); IY.go(it.status === "succeeded" ? "#/chat/" + c.id + "/" : "#/elon/" + c.listing + "/"); }
    else IY.go("#/arizalarim/" + it.order + "/");
  };

  /* ------------------------------------------------------------ bog'lanish va chat */
  A.contactStart = function (fd) {
    var u = IY.need(["citizen"]); if (!u) return;
    var r = SV.startContact(u, by("listings", fd.get("id")));
    IY.go(r.url || "#/chat/" + r.contact.id + "/");
  };
  function msgs(c, me) {
    return S().messages.filter(function (m) { return m.contact === c.id; }).map(function (m) {
      var body = m.sender_role === "system" && m.body === "welcome" ? IY.t("chat_welcome") : m.body;
      return `<div class="msg${m.sender_role === me ? " me" : ""}${m.sender_role === "system" ? " sys" : ""}${m.flagged ? " flagged" : ""}"><p>${esc(body)}</p><time>${IY.date(m.created)}</time></div>`;
    }).join("");
  }
  IY.chatBox = function (c, me, peer, sub, canSend, act) {
    return `<div class="chat"><div class="chat-h"><span class="av">${esc(IY.initials(peer))}</span><div><b>${esc(peer)}</b><small>${esc(sub)}</small></div></div>
      <div class="msgs" id="msgs">${msgs(c, me)}</div>${canSend ? `<form class="chat-f" data-f="${act}"><input type="hidden" name="id" value="${c.id}"><label class="sr" for="chat-in">${ex("Xabar")}</label><input id="chat-in" name="body" maxlength="2000" autocomplete="off" required placeholder="${ex("Xabar yozing...")}"><button class="btn primary" aria-label="${ex("Yuborish")}">${I("send")}</button></form>` : ""}</div>
      <p class="small muted row">${I("shield")}${ex("Chat saqlanadi va nizo bo'lsa agentlik ko'radi. Telefon yoki karta raqami yozilsa, avtomatik belgilanadi.")}</p>`;
  };
  R("/chat/:id/", function (p) {
    var u = IY.need(["citizen"]); if (!u) return null;
    var c = by("contacts", p.id); if (!c || c.citizen !== u.id) return IY.notFound();
    c.citizen_read_at = IY.now();
    var l = by("listings", c.listing), f = by("firms", c.firm);
    var order = S().orders.find(function (o) { return o.citizen === u.id && o.listing === l.id && o.status !== "cancelled"; });
    IY.title = X("Chat") + " — " + f.name;
    IY.after = function () { var i = document.getElementById("chat-in"); if (i) i.focus(); };
    return `<a class="back" href="#/elon/${l.id}/">${I("back")}${esc(IY.cname(l.country))} — ${esc(IY.tr(l.title))}</a><div class="detail"><div>${c.status === "paid" ? IY.chatBox(c, "citizen", f.name, l.code, true, "chatSend") : `<div class="empty">${I("lock")}<p>${ex("Chat bog'lanish to'lovidan keyin ochiladi.")}</p></div>`}</div>
      <aside class="side stack"><div class="box"><h2>${I("doc")}${ex("Keyingi qadam")}</h2>${order ? `<a class="btn primary wide" href="#/arizalarim/${order.id}/">${ex("Arizamni ko'rish")}</a>` : `<p class="muted small">${ex("Firma bilan kelishgach, shartnomani qabul qiling va xizmat haqini bankka to'lang.")}</p><a class="btn green wide" href="#/shartnoma/${l.id}/">${I("doc")}${ex("Shartnoma va to'lov")}</a>`}</div>
      ${c.status === "paid" ? `<div class="box"><h2>${I("brief")}${ex("Firma bilan aloqa")}</h2>${IY.locCard(f, { phone: f.phone })}</div>` : ""}
      ${c.status === "paid" ? `<div class="box"><h2>${I("phone")}${ex("Qo'ng'iroq so'rash")}</h2>${c.callback_at ? `<p class="good">${ex("So'rov yuborilgan")} · ${IY.date(c.callback_at)}</p>` : `<form data-f="callback"><input type="hidden" name="id" value="${c.id}"><button class="btn outline wide">${ex("Firma menga qo'ng'iroq qilsin")}</button></form>`}</div>` : ""}
      <div class="alert warn">${I("alert")}<span>${ex("Firma kartaga yoki naqd pul so'rasa — to'lamang va xabar bering.")}</span></div></aside></div>`;
  });
  A.chatSend = function (fd) { SV.post(by("contacts", fd.get("id")), IY.user(), fd.get("body")); IY.after = function () { var i = document.getElementById("chat-in"); if (i) i.focus(); }; };
  A.callback = function (fd) { SV.callback(by("contacts", fd.get("id")), IY.user()); IY.flash("So'rov yuborildi. Firma siz bilan chatda bog'lanadi."); };

  /* ------------------------------------------------------------ shartnoma */
  R("/shartnoma/:id/", function (p) {
    var u = IY.need(["citizen"]); if (!u) return null;
    var l = by("listings", p.id); if (!l) return IY.notFound();
    if (!S().contacts.some(function (c) { return c.citizen === u.id && c.listing === l.id && c.status === "paid"; })) { IY.flash("Shartnomadan oldin firma bilan bog'lanish kerak.", "error"); IY.go("#/elon/" + l.id + "/"); return null; }
    IY.title = X("Shartnoma"); var st = S().settings;
    return `<a class="back" href="#/elon/${l.id}/">${I("back")}${ex("E'longa qaytish")}</a><div class="page-h"><div><h1>${ex("Xizmat shartnomasi")}</h1><p class="lead">${ex("O'qib chiqing. Qabul qilganingizdan keyin matnning raqamli izi saqlanadi — uni hech kim keyin o'zgartira olmaydi.")}</p></div></div>
      <div class="detail"><section class="box"><pre class="contract">${esc(SV.contractText(l, u))}</pre></section><aside class="side box"><span class="muted small">${ex("Bankka to'lanadigan summa")}</span><div class="price">${IY.usd(l.fee_usd)}</div>
      <ul class="ticks"><li>${I("check")}<span>${ex("Pul bankda himoyalangan hisobda turadi")}</span></li><li>${I("check")}<span>${ex("Viza rad etilsa — to'liq qaytadi")}</span></li><li>${I("check")}<span>${ex("Yetib borgach {d} ish kuni ichida e'tiroz bildirishingiz mumkin", { d: st.review_days })}</span></li></ul>
      <form class="stack" data-f="contract"><input type="hidden" name="id" value="${l.id}"><label class="check"><input type="checkbox" name="agree" value="1" required>${ex("Shartnomani o'qidim va qabul qilaman")}</label><button class="btn primary big wide">${I("bank")}${ex("Bankka to'lashga o'tish")}</button></form></aside></div>`;
  });
  A.contract = function (fd) {
    var u = IY.user(), l = by("listings", fd.get("id"));
    if (fd.get("agree") !== "1") { IY.flash("Shartnoma shartlariga rozilik belgilanmadi yoki matn o'zgargan.", "error"); return; }
    var r = SV.createOrder(u, l, SV.contractText(l, u));
    if (!r.url) {
      var it = S().intents.find(function (i) { return i.order === r.order.id && i.status === "created"; });
      IY.go(it ? "#/sinov-bank/" + it.id + "/" : "#/arizalarim/" + r.order.id + "/"); return;
    }
    IY.go(r.url);
  };

  /* ------------------------------------------------------------ arizalar */
  R("/arizalarim/", function () {
    var u = IY.need(["citizen"]); if (!u) return null;
    IY.title = X("Arizalarim");
    var os = S().orders.filter(function (o) { return o.citizen === u.id; }).sort(function (a, b) { return a.created < b.created ? 1 : -1; });
    var cs = S().contacts.filter(function (c) { return c.citizen === u.id && c.status === "paid"; });
    return `<div class="page-h"><h1>${ex("Arizalarim")}</h1><div class="row"><a class="btn outline" href="#/kurslarim/">${I("book")}${ex("Kurslarim")}</a><a class="btn outline" href="#/elonlar/">${I("plus")}${ex("Yangi e'lon tanlash")}</a></div></div>
      ${os.length ? `<section class="stack">${os.map(function (o) { var l = by("listings", o.listing); return `<a class="qitem rise" href="#/arizalarim/${o.id}/">${IY.flag(l.country, "lg")}<span class="tx"><b>${esc(IY.cname(l.country))} — ${esc(IY.tr(l.title))}</b><small>${esc(o.number)} · ${esc(by("firms", o.firm).name)} · ${IY.usd(o.amount_usd)}</small></span>${IY.status(o.status)}${I("chev")}</a>`; }).join("")}</section>` : ""}
      ${cs.length ? `<section class="sec"><h2>${ex("Firmalar bilan chatlar")}</h2><div class="stack">${cs.map(function (c) { var l = by("listings", c.listing); return `<a class="qitem" href="#/chat/${c.id}/">${IY.flag(l.country)}<span class="tx"><b>${esc(by("firms", c.firm).name)}</b><small>${esc(IY.cname(l.country))} · ${esc(l.code)}</small></span>${I("chat")}</a>`; }).join("")}</div></section>` : ""}
      ${!os.length && !cs.length ? `<div class="empty">${I("doc")}<p>${ex("Hali ariza yo'q. E'lon tanlang va firma bilan bog'laning.")}</p><a class="btn primary" href="#/elonlar/">${ex("E'lonlar")}</a></div>` : ""}`;
  });
  var BAR = ["held", "docs", "visa_pending", "visa_ok", "arrived"], BARL = { held: "Pul bankda", docs: "Hujjatlar", visa_pending: "Elchixona", visa_ok: "Viza", arrived: "Yetib keldi" };
  function bar(o) {
    var cur = BAR.indexOf(o.status);
    if (cur < 0) cur = ["release_pending", "released"].indexOf(o.status) >= 0 ? BAR.length : o.status === "visa_refused" ? 3 : 0;
    return BAR.map(function (s, i) { var st = i < cur || (i === cur && s === "arrived") ? "done" : i === cur ? "cur" : ""; return `<li class="${st}"><i></i>${ex(BARL[s])}</li>`; }).join("");
  }
  function evtext(e) {
    if (e.action === "order.transition") return X(C.status_text[(e.data || {}).to] || "Holat o'zgardi");
    if (e.action.indexOf("approval.") === 0) return X("Agentlik ko'rib chiqmoqda");
    return X(C.event_text[e.action] || "Holat yangilandi");
  }
  R("/arizalarim/:id/", function (p) {
    var u = IY.need(["citizen"]); if (!u) return null;
    var o = by("orders", p.id); if (!o || o.citizen !== u.id) return IY.notFound();
    var l = by("listings", o.listing), f = by("firms", o.firm), st = S().settings;
    IY.title = o.number;
    var money;
    if (o.status === "payment_pending") money = `<div class="money wait"><span>${ex("To'lov")}</span><b>${IY.usd(o.amount_usd)}</b></div>`;
    else if (o.status === "released" || o.status === "release_pending") money = `<div class="money firm"><span>${ex("Firmaga o'tkazildi")}</span><b>${IY.usd(o.amount_usd)}</b></div>`;
    else if (o.status === "refunded" || o.status === "refund_pending") money = `<div class="money back"><span>${ex("Sizga qaytarildi")}</span><b>${IY.usd(o.amount_usd)}</b></div>`;
    else money = `<div class="money bank"><span>${ex("Bankda himoyalangan")}</span><b>${IY.usd(o.amount_usd)}</b></div>`;
    var canDispute = ["held", "docs", "visa_pending", "visa_ok"].indexOf(o.status) >= 0 || (o.status === "arrived" && Date.parse(IY.now()) <= Date.parse(o.arrived_at) + st.complaint_days * 864e5);
    var contact = S().contacts.find(function (c) { return c.citizen === u.id && c.listing === l.id; });
    var log = S().audit.filter(function (e) { return e.obj_type === "order" && e.obj_id === o.id && !/_denied$/.test(e.action); }).slice().reverse().slice(0, 20);
    return `<a class="back" href="#/arizalarim/">${I("back")}${ex("Arizalarim")}</a>
      <div class="app-h"><img src="${IY.img(l.image, l.kind)}" alt=""><div class="grow"><h1>${esc(IY.cname(l.country))} — ${esc(IY.tr(l.title))}</h1><p class="muted">${esc(o.number)} · ${esc(f.name)}</p></div>${IY.status(o.status)}</div>
      <section class="box"><ol class="obar${o.status === "disputed" || o.status === "visa_refused" ? " bad" : ""}">${bar(o)}</ol><div class="row">${money}
      ${o.review_until && o.status === "arrived" ? `<p class="muted">${ex("Ko'rib chiqish muddati")}: <b>${IY.date(o.review_until)}</b>. ${ex("Shu vaqtgacha muammo bo'lsa, shikoyat qiling.")}</p>` : ""}</div></section>
      <div class="detail"><div class="stack">
      ${o.status === "payment_pending" ? `<form class="box" data-f="orderPay"><input type="hidden" name="id" value="${o.id}"><h2>${I("bank")}${ex("To'lov yakunlanmagan")}</h2><button class="btn primary">${ex("Bankka to'lashni davom ettirish")}</button></form>` : ""}
      ${o.status === "visa_ok" ? `<form class="box" data-f="orderAct"><input type="hidden" name="id" value="${o.id}"><h2>${I("plane")}${ex("Manzilga yetib keldingizmi?")}</h2><p class="muted">${ex("Tugmani faqat haqiqatan yetib borganingizda bosing. Undan keyin ko'rib chiqish muddati boshlanadi.")}</p><button class="btn green big" name="act" value="arrived" data-confirm="${ex("Yetib kelganingizni tasdiqlaysizmi?")}">${I("check")}${ex("Yetib keldim")}</button></form>` : ""}
      ${o.status === "visa_refused" ? `<div class="alert info">${I("info")}<span>${ex("Viza rad etildi. Pul qaytarish jarayoni agentlik tomonidan boshlanadi — sizdan hech narsa talab qilinmaydi.")}</span></div>` : ""}
      ${o.status === "released" && !o.rating ? `<form class="box" data-f="orderAct"><input type="hidden" name="id" value="${o.id}"><h2>${I("star")}${ex("Firmani baholang")}</h2><div class="chipset">${[1, 2, 3, 4, 5].map(function (i) { return `<label><input type="radio" name="rating" value="${i}" required><span>★ ${i}</span></label>`; }).join("")}</div><label class="fl"><span>${ex("Izoh (ixtiyoriy)")}</span><textarea name="text" maxlength="1000"></textarea></label><button class="btn primary" name="act" value="rate">${ex("Yuborish")}</button></form>` : ""}
      ${o.rating ? `<div class="alert ok">${I("star")}<span>${ex("Sizning bahoingiz")}: ★ ${o.rating}</span></div>` : ""}
      <section class="box"><h2>${I("activity")}${ex("Tarix")}</h2><ul class="log">${log.map(function (e) { return `<li><span class="li">${I("clock")}</span><div><b>${esc(evtext(e))}</b><small>${IY.date(e.at)}</small></div></li>`; }).join("")}</ul></section></div>
      <aside class="side stack">${["payment_pending", "cancelled"].indexOf(o.status) < 0 ? `<a class="btn outline wide" href="#/sertifikat/${o.id}/">${I("qr")}${ex("Himoya sertifikati")}</a>` : ""}
      ${contact ? `<a class="btn outline wide" href="#/chat/${contact.id}/">${I("chat")}${ex("Firma bilan chat")}</a>` : ""}<a class="btn outline wide" href="#/tayyorgarlik/">${I("cap")}${ex("Ketishdan oldin tayyorgarlik")}</a>
      ${canDispute ? `<form class="box" data-f="orderAct"><input type="hidden" name="id" value="${o.id}"><h2>${I("alert")}${ex("Muammo bormi?")}</h2><p class="small muted">${ex("Shikoyat qilsangiz, pul firmaga o'tkazilmaydi va agentlik ko'rib chiqadi.")}</p><label class="fl"><span>${ex("Nima bo'ldi?")}</span><textarea name="text" required minlength="10" maxlength="3000"></textarea></label><button class="btn danger wide" name="act" value="dispute" data-confirm="${ex("Shikoyat yuborilsinmi?")}">${ex("Shikoyat qilish")}</button></form>` : ""}</aside></div>`;
  });
  A.orderPay = function (fd) { var it = S().intents.find(function (i) { return i.order === fd.get("id") && i.status === "created"; }); if (it) IY.go("#/sinov-bank/" + it.id + "/"); };
  A.orderAct = function (fd) {
    var u = IY.user(), o = by("orders", fd.get("id")), act = fd.get("act");
    if (act === "arrived") { SV.transition(o, "arrived", u); IY.flash("Tabriklaymiz! Yetib kelganingiz qayd etildi."); }
    else if (act === "dispute") {
      var note = String(fd.get("text") || "").trim(); if (note.length < 10) { IY.flash("Iltimos, nima bo'lganini batafsilroq yozing.", "error"); return; }
      SV.transition(o, "disputed", u, note); IY.flash("Shikoyatingiz qabul qilindi. Pul bankda to'xtatildi.");
    } else if (act === "rate" && o.status === "released" && !o.rating) {
      o.rating = Number(fd.get("rating")); o.review_text = String(fd.get("text") || "").slice(0, 1000);
      var f = by("firms", o.firm), rs = S().orders.filter(function (x) { return x.firm === f.id && x.rating; });
      f.rating = Math.round(rs.reduce(function (a, x) { return a + x.rating; }, 0) / rs.length * 10) / 10;
      IY.audit("order.review", "order", o.id, { rating: o.rating }); IY.flash("Rahmat! Fikringiz boshqalarga yordam beradi.");
    }
  };

  /* ------------------------------------------------------------ sertifikat */
  R("/sertifikat/:id/", function (p) {
    var u = IY.need(["citizen"]); if (!u) return null;
    var o = by("orders", p.id); if (!o || o.citizen !== u.id || ["payment_pending", "cancelled"].indexOf(o.status) >= 0) return IY.notFound();
    var l = by("listings", o.listing), f = by("firms", o.firm), qr = "";
    var link = location.href.split("#")[0] + "#/v/" + IY.certToken(o) + "/";
    if (window.qrcode) { var g = window.qrcode(0, "M"); g.addData(link); g.make(); qr = g.createSvgTag({ cellSize: 4, margin: 1, scalable: true }); }
    var prep = S().prep[u.id] && S().prep[u.id].completed_at;
    IY.title = X("Himoya sertifikati") + " " + o.cert_code;
    return `<div class="row noprint"><a class="back" href="#/arizalarim/${o.id}/">${I("back")}${esc(o.number)}</a><span class="grow"></span><a class="btn outline" href="#/v/${IY.certToken(o)}/">${I("qr")}${ex("Tekshirish")}</a></div>
      <article class="cert"><div class="top"><span class="logo"><span class="mark">${I("shield")}</span><span><b>IshonchYo'l</b><small>${ex("Migratsiya agentligi bilan hamkorlikda")}</small></span></span><span class="no">${esc(o.cert_code)}</span></div>
      <h2>${ex("To'lov himoyasi sertifikati")}</h2><div class="cb"><div>
      <div class="cr"><span>${ex("Fuqaro")}</span><b>${esc(u.full_name)}</b></div><div class="cr"><span>${ex("Firma")}</span><b>${esc(f.name)} (${esc(f.licence_no)})</b></div>
      <div class="cr"><span>${ex("Yo'nalish")}</span><b>${esc(IY.cname(l.country))}, ${esc(IY.tr(l.city))} — ${esc(IY.tr(l.title))}</b></div>
      <div class="cr"><span>${ex("Himoyalangan summa")}</span><b class="good">${IY.usd(o.amount_usd)}</b></div><div class="cr"><span>${ex("Bankka tushgan")}</span><b>${IY.date(o.held_at)}</b></div>
      <div class="cr"><span>${ex("Shartnoma izi")}</span><b class="mono xs">${esc(o.contract_hash.slice(0, 32))}…</b></div>${prep ? `<div class="cr"><span>${ex("Tayyorgarlik kursi")}</span><b class="good">${ex("Yakunlangan")} ✓</b></div>` : ""}</div>
      <div class="qr">${qr}<small>${ex("Haqiqiyligini tekshirish uchun skanerlang")}</small></div></div><div class="stamp">${I("check")}<span>${ex("HIMOYADA")}</span></div></article>`;
  });

  /* ------------------------------------------------------------ tayyorgarlik */
  function unlocked(u) { return S().orders.some(function (o) { return o.citizen === u.id && ["held", "docs", "visa_pending", "visa_ok", "arrived", "disputed", "release_pending", "released"].indexOf(o.status) >= 0; }); }
  R("/tayyorgarlik/", function () {
    var u = IY.need(["citizen"]); if (!u) return null;
    IY.title = X("Ketishdan oldin tayyorgarlik");
    var pp = S().prep[u.id] || { done: [] }, ok = unlocked(u);
    return `<div class="page-h"><div><h1>${ex("Ketishdan oldin tayyorgarlik")}</h1><p class="lead">${ex("6 ta qisqa dars: hujjatlar, pul, huquqlar, sog'liq, madaniyat, favqulodda holat. Yakunlaganlar sertifikatiga belgi qo'shiladi.")}</p></div>${ok ? `<span class="chip ${pp.completed_at ? "ok" : "info"}">${pp.done.length} / ${C.lessons.length}</span>` : ""}</div>
      ${ok ? "" : `<div class="alert warn">${I("lock")}<span>${ex("Siz hali firma bilan shartnoma tuzmagansiz. Darslar shartnoma tuzilib, to'lov bankka tushgandan keyin ochiladi.")} <a href="#/elonlar/">${ex("E'lon tanlash")}</a></span></div>`}
      <div class="lessons${ok ? "" : " locked"}">${C.lessons.map(function (l, i) { var d = pp.done.indexOf(l.key) >= 0; return `<a class="lesson rise${d ? " done" : ""}" href="#/tayyorgarlik/${l.key}/"${ok ? "" : ' tabindex="-1" aria-disabled="true"'}><img src="${IY.img(l.img)}" alt=""><span class="n">${d ? "✓" : i + 1}</span><b>${ex(l.title)}</b></a>`; }).join("")}</div>`;
  });
  R("/tayyorgarlik/:key/", function (p) {
    var u = IY.need(["citizen"]); if (!u) return null;
    if (!unlocked(u)) { IY.go("#/tayyorgarlik/"); return null; }
    var idx = C.lessons.findIndex(function (l) { return l.key === p.key; }); if (idx < 0) return IY.notFound();
    var l = C.lessons[idx], ans = S().lastAnswer && S().lastAnswer.key === l.key ? S().lastAnswer.a : null, nxt = C.lessons[idx + 1];
    IY.title = X(l.title);
    return `<a class="back" href="#/tayyorgarlik/">${I("back")}${ex("Tayyorgarlik")}</a><article class="story rise"><img src="${IY.img(l.img)}" alt=""><div class="segbar">${C.lessons.map(function (x, i) { return `<i class="${i <= idx ? "on" : ""}"></i>`; }).join("")}</div>
      <h1>${ex(l.title)}</h1><ul class="pts">${l.points.map(function (pt, i) { return `<li><b>${i + 1}</b><span>${ex(pt)}</span></li>`; }).join("")}</ul>
      <form data-f="lesson"><input type="hidden" name="key" value="${l.key}"><p><b>${ex(l.q)}</b></p>${l.opts.map(function (o, i) { return `<button class="opt${ans !== null ? (i === l.right ? " right" : i === ans ? " wrong" : "") : ""}" name="a" value="${i}">${ex(o)}</button>`; }).join("")}</form>
      ${ans !== null ? `<div class="row">${ans === l.right ? `<span class="chip ok">${ex("To'g'ri!")}</span>` : `<span class="chip bad">${ex("Qayta urinib ko'ring")}</span>`}${nxt ? `<a class="btn primary" href="#/tayyorgarlik/${nxt.key}/">${ex("Keyingi dars")}${I("chev")}</a>` : `<a class="btn primary" href="#/tayyorgarlik/">${ex("Yakunlash")}</a>`}</div>` : ""}</article>`;
  });
  A.lesson = function (fd) {
    var u = IY.user(), key = fd.get("key"), a = Number(fd.get("a")), l = C.lessons.find(function (x) { return x.key === key; });
    S().lastAnswer = { key: key, a: a };
    if (a === l.right) {
      var pp = S().prep[u.id] || (S().prep[u.id] = { done: [], completed_at: null });
      if (pp.done.indexOf(key) < 0) { pp.done.push(key); if (pp.done.length === C.lessons.length) { pp.completed_at = IY.now(); IY.flash("Tabriklaymiz! Tayyorgarlik yakunlandi — sertifikatingizga belgi qo'shildi."); } }
    }
  };
  window.addEventListener("hashchange", function () { if (IY.S) IY.S.lastAnswer = null; });

  /* ------------------------------------------------------------ profil va xabarnomalar */
  R("/profil/", function () {
    var u = IY.need(null); if (!u) return null;
    IY.title = X("Profilim");
    var st = null;
    if (u.role === "citizen") {
      var os = S().orders.filter(function (o) { return o.citizen === u.id; });
      st = { orders: os.length, active: os.filter(function (o) { return ["held", "docs", "visa_pending", "visa_ok", "arrived", "disputed", "release_pending"].indexOf(o.status) >= 0; }).length,
        contacts: S().contacts.filter(function (c) { return c.citizen === u.id && c.status === "paid"; }).length, unread: S().notifications.filter(function (n) { return n.user === u.id && !n.read; }).length };
    }
    var warn = u.passport_until && (Date.parse(u.passport_until) - Date.now()) / 864e5 < 180, n = u.notify || { sms: true }, f = IY.firmOf(u);
    return `<section class="pr-head rise"><div class="pr-av">${u.avatar ? `<img src="${esc(u.avatar)}" alt="">` : esc(IY.initials(u.full_name))}</div>
      <div class="pr-id"><h1>${esc(u.full_name)}</h1><span class="pr-ver">${I("check")}${ex(u.role === "citizen" ? "OneID orqali tasdiqlangan" : "ERI orqali tasdiqlangan")}</span><small>${ex("JShShIR")}: ${esc(IY.mask(u.pinfl, 1, 2))}${f ? " · " + esc(f.name) : ""}</small></div>
      ${st ? `<ul class="pr-stats"><li><a href="#/arizalarim/"><b>${st.orders}</b><span>${ex("ariza")}</span></a></li><li><a href="#/arizalarim/"><b>${st.active}</b><span>${ex("faol")}</span></a></li><li><a href="#/arizalarim/"><b>${st.contacts}</b><span>${ex("chat")}</span></a></li><li><a href="#/xabarnomalar/"><b>${st.unread}</b><span>${ex("yangi xabar")}</span></a></li></ul>` : ""}</section>
      ${warn ? `<div class="alert warn">${I("alert")}<span>${ex("Pasportingiz muddati 6 oydan kam qoldi. Ko'p davlatlar vizani bermaydi — yangilashni rejalashtiring.")}</span></div>` : ""}
      <div class="two-col"><form class="box" data-f="profile"><h2>${I("user")}${ex("Aloqa ma'lumotlari")}</h2><div class="fgrid two">
      <label class="fl"><span>${ex("Telefon")}</span><input name="phone" value="${esc(u.phone)}" inputmode="tel" placeholder="+998 90 123 45 67" maxlength="20"></label>
      <label class="fl"><span>${ex("Elektron pochta")}</span><input name="email" type="email" value="${esc(u.email)}" maxlength="254"></label>
      <label class="fl"><span>Telegram</span><input name="telegram" value="${esc(u.telegram)}" maxlength="64" placeholder="@username"></label>
      <label class="fl"><span>${ex("Viloyat")}</span><select name="region"><option value="">—</option>${C.regions.map(function (r) { return `<option value="${r[0]}"${u.region === r[0] ? " selected" : ""}>${ex(r[1])}</option>`; }).join("")}</select></label></div>
      <h2>${I("bell")}${ex("Xabarnoma kanallari")}</h2><div class="row"><label class="switch"><input type="checkbox" name="n_sms" value="1"${n.sms ? " checked" : ""}>SMS</label><label class="switch"><input type="checkbox" name="n_tg" value="1"${n.tg ? " checked" : ""}>Telegram</label><label class="switch"><input type="checkbox" name="n_email" value="1"${n.email ? " checked" : ""}>${ex("Pochta")}</label></div>
      ${u.role === "citizen" ? `<h2>${I("doc")}${ex("Hujjatlarim")}</h2><label class="fl"><span>${ex("Xorijga chiqish pasporti amal qilish muddati")}</span><input type="date" name="passport_until" value="${esc((u.passport_until || "").slice(0, 10))}"></label>
      <div class="docs">${Object.keys(C.docs).map(function (k) { return `<label><input type="checkbox" name="docs" value="${k}"${(u.docs_ready || []).indexOf(k) >= 0 ? " checked" : ""}>${ex(C.docs[k])}</label>`; }).join("")}</div>` : ""}
      <div class="formbar"><button class="btn primary">${ex("Saqlash")}</button></div></form>
      <aside class="stack"><form class="box" data-f="avatar"><h2>${I("image")}${ex("Profil rasmi")}</h2><label class="upz"><img id="av-prev" src="${u.avatar ? esc(u.avatar) : "static/img/balloon.jpg"}" alt=""><span class="stack"><b>${ex("Rasm tanlang")}</b><small class="muted">JPG, PNG, WEBP · 5 MB</small><input type="file" name="avatar" accept="image/jpeg,image/png,image/webp" data-preview="av-prev"></span></label>
      <div class="row"><button class="btn primary sm" name="act" value="up">${ex("Yuklash")}</button>${u.avatar ? `<button class="btn ghost sm danger-t" name="act" value="rm">${ex("Olib tashlash")}</button>` : ""}</div></form>
      <div class="box"><h2>${I("lock")}${ex("Xavfsizlik")}</h2><p class="small muted">${ex("Shaxsiy ma'lumotlaringiz shifrlangan. Firma ularni faqat siz bog'langandan keyin ko'radi. Barcha kirishlar jurnalda.")}</p><form data-f="logout"><button class="btn outline wide">${I("logout")}${ex("Chiqish")}</button></form></div></aside></div>`;
  });
  A.profile = function (fd) {
    var u = IY.user(), phone = String(fd.get("phone") || "").trim();
    if (phone && phone.replace(/\D/g, "").length !== 12) { IY.flash("Telefon raqami +998 XX XXX XX XX ko'rinishida bo'lsin.", "error"); return; }
    u.phone = phone; u.email = String(fd.get("email") || ""); u.telegram = String(fd.get("telegram") || "").replace(/^@/, "");
    u.region = fd.get("region") || ""; u.notify = { sms: fd.get("n_sms") === "1", tg: fd.get("n_tg") === "1", email: fd.get("n_email") === "1" };
    if (u.role === "citizen") { u.passport_until = fd.get("passport_until") || null; u.docs_ready = fd.getAll("docs"); }
    IY.audit("profile.update", "user", u.id); IY.flash("Saqlandi.");
  };
  A.avatar = function (fd) {
    var u = IY.user();
    if (fd.get("act") === "rm") { u.avatar = ""; IY.flash("Rasm olib tashlandi."); return; }
    return IY.readImage(fd.get("avatar"), 300).then(function (d) { if (!d) return; u.avatar = d; IY.audit("profile.avatar", "user", u.id); IY.flash("Rasm yangilandi."); })
      .catch(function () { IY.flash("Faqat JPG, PNG yoki WEBP rasm (5 MB gacha).", "error"); });
  };
  R("/xabarnomalar/", function () {
    var u = IY.need(null); if (!u) return null;
    IY.title = X("Xabarnomalar");
    var items = S().notifications.filter(function (n) { return n.user === u.id; }).slice().reverse().slice(0, 100);
    return `<div class="page-h"><h1>${ex("Xabarnomalar")}</h1>${items.length ? `<form data-f="readAll"><button class="btn outline sm">${I("check")}${ex("Hammasini o'qilgan qilish")}</button></form>` : ""}</div>
      ${items.length ? `<ul class="stack" role="list">${items.map(function (n) { return `<li><a class="qitem${n.read ? "" : " unread"}" href="#/xabarnomalar/${n.id}/"><span class="av">${I("bell")}</span><span class="tx"><b>${esc(IY.t(n.key, n.params))}</b><small>${IY.date(n.created)}</small></span>${n.read ? "" : `<span class="chip info">${ex("Yangi")}</span>`}</a></li>`; }).join("")}</ul>` : `<div class="empty">${I("bell")}<p>${ex("Hozircha xabarnoma yo'q")}</p></div>`}`;
  });
  R("/xabarnomalar/:id/", function (p) {
    var u = IY.need(null); if (!u) return null;
    var n = S().notifications.find(function (x) { return String(x.id) === p.id && x.user === u.id; }); if (!n) return IY.notFound();
    n.read = true; IY.go(n.url && n.url.charAt(0) === "#" ? n.url : "#/xabarnomalar/"); return null;
  });
  A.readAll = function () { var u = IY.user(); S().notifications.forEach(function (n) { if (n.user === u.id) n.read = true; }); };
})();
