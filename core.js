/* IshonchYo'l — taqdimot nusxasi (brauzerda ishlaydi).
   Haqiqiy tizimdagi (Django) biznes qoidalari shu yerda JavaScript'ga ko'chirilgan: holat mashinasi,
   to'rt ko'z, bank voqealari, xesh-zanjirli jurnal. Ma'lumotlar faqat shu brauzerda saqlanadi. */
(function () {
  "use strict";
  var IY = (window.IY = {});
  var C = window.IY_CONTENT, TXT = window.IY_TEXT, KEYS = window.IY_KEYS, ICONS = window.IY_ICONS;
  var STORE = "iy_demo_v7";

  /* ------------------------------------------------------------ SHA-256 */
  IY.sha256 = function (ascii) {
    function rr(v, a) { return (v >>> a) | (v << (32 - a)); }
    var utf8 = unescape(encodeURIComponent(ascii));
    var K = [], H = [], i, j, isC = {}, p = 2;
    for (var c = 0; K.length < 64; p++) {
      if (!isC[p]) { for (i = 0; i < 313; i += p) isC[i] = p; H.push((Math.pow(p, .5) * 4294967296) | 0); K.push((Math.pow(p, 1 / 3) * 4294967296) | 0); }
    }
    H = H.slice(0, 8);
    var words = [], L = utf8.length * 8;
    utf8 += "\x80";
    while (utf8.length % 64 - 56) utf8 += "\x00";
    for (i = 0; i < utf8.length; i++) { j = utf8.charCodeAt(i); words[i >> 2] |= j << ((3 - i) % 4) * 8; }
    words[words.length] = (L / 4294967296) | 0; words[words.length] = L;
    for (j = 0; j < words.length;) {
      var w = words.slice(j, j += 16), old = H.slice(0);
      for (i = 0; i < 64; i++) {
        var w15 = w[i - 15], w2 = w[i - 2], a = H[0], e = H[4];
        var t1 = H[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & H[5]) ^ (~e & H[6])) + K[i] +
          (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & H[1]) ^ (a & H[2]) ^ (H[1] & H[2]));
        H = [(t1 + t2) | 0].concat(H); H[4] = (H[4] + t1) | 0; H.length = 8;
      }
      for (i = 0; i < 8; i++) H[i] = (H[i] + old[i]) | 0;
    }
    var out = "";
    for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (H[i] >> (j * 8)) & 255; out += (b < 16 ? "0" : "") + b.toString(16); }
    return out;
  };

  /* ------------------------------------------------------------ holat */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fresh() {
    var s = clone(window.IY_SEED);
    s.session = { user: null, mfa: false, pending: null };
    s.prefs = { lang: "uz", theme: "", fs: "0" };
    s.intents = []; s.flash = []; s.seq = 1000; s.clock = 0; s.totp = {};
    s.audit_chain = [];
    var prev = "0".repeat(64);
    s.audit.forEach(function (e, i) { e.id = i + 1; e.prev_hash = prev; e.hash = hashEvent(e, prev); prev = e.hash; });
    return s;
  }
  function hashEvent(e, prev) {
    return IY.sha256(JSON.stringify([e.at, e.actor_label, e.actor_role, e.action, e.obj_type, e.obj_id, e.data, e.ip, prev]));
  }
  IY.load = function () {
    try { var raw = localStorage.getItem(STORE); if (raw) { IY.S = JSON.parse(raw); return; } } catch (e) { /* bo'sh */ }
    IY.S = fresh();
  };
  IY.save = function () { try { localStorage.setItem(STORE, JSON.stringify(IY.S)); } catch (e) { /* xotira to'lgan */ } };
  IY.reset = function () { IY.S = fresh(); IY.save(); };

  /* ------------------------------------------------------------ yordamchilar */
  var esc = (IY.esc = function (v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  });
  IY.uid = function () {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = (Math.random() * 16) | 0; return (c === "x" ? r : (r & 3) | 8).toString(16); });
  };
  IY.now = function () { return new Date(Date.now() + (IY.S ? IY.S.clock : 0)).toISOString(); };
  IY.seq = function () { return ++IY.S.seq; };
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  IY.date = function (iso, withTime) {
    if (!iso) return "—";
    var d = new Date(iso);
    var s = pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear();
    return withTime === false ? s : s + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  };
  IY.rand = function (a, b) { return a + Math.floor(Math.random() * (b - a)); };

  /* ------------------------------------------------------------ tillar */
  IY.LANGS = [["uz", "O'zbekcha"], ["uzc", "Ўзбекча"], ["ru", "Русский"], ["en", "English"]];
  var LIDX = { uzc: 0, ru: 1, en: 2 };
  function lang() { return (IY.S && IY.S.prefs.lang) || "uz"; }
  IY.lang = lang;
  function fill(s, p) { if (p) Object.keys(p).forEach(function (k) { s = s.split("{" + k + "}").join(p[k]); }); return s; }
  IY.x = function (text, p) {
    var l = lang(), s = text;
    if (l !== "uz") { var e = TXT[text]; s = (e && e[LIDX[l]]) || text; }
    return fill(s, p);
  };
  IY.t = function (key, p) {
    var e = KEYS[key], l = lang();
    var s = e ? e[{ uz: 0, uzc: 1, ru: 2, en: 3 }[l]] || e[0] : key;
    return fill(s, p);
  };
  IY.tr = function (v) {
    if (!v) return "";
    if (typeof v === "string") return v;
    var l = lang();
    return v[l] || v.uz || "";
  };
  var X = IY.x;
  function num(n) { var s = Math.round(Number(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, lang() === "en" ? "," : " "); return s; }
  IY.som = function (n) { var l = lang(); if (l === "en") return "UZS " + num(n); return num(n) + (l === "ru" ? " сум" : l === "uzc" ? " сўм" : " so'm"); };
  IY.usd = function (n) { return lang() === "en" ? "$" + num(n) : num(n) + " $"; };

  /* ------------------------------------------------------------ belgilar, bayroq, rasm */
  IY.icon = function (name, cls) {
    return '<svg class="ic ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || "") + "</svg>";
  };
  IY.country = function (code) { return IY.S.countries.find(function (c) { return c.code === code; }); };
  IY.flag = function (c, size) {
    if (typeof c === "string") c = IY.country(c);
    if (!c) return "";
    var cls = ("flag " + (size || "")).trim();
    if (c.flag_image) return '<img class="' + cls + '" src="' + esc(c.flag_image) + '" alt="">';
    if (c.flag_static) return '<img class="' + cls + '" src="static/flags/' + esc(c.flag_static) + '.svg" alt="">';
    return '<span class="' + cls + ' gen" aria-hidden="true">' + IY.icon("globe") + "</span>";
  };
  IY.cname = function (c) { if (typeof c === "string") c = IY.country(c); return c ? IY.tr(c.name) : ""; };
  IY.img = function (v, fb) {
    if (v && v.indexOf("data:") === 0) return v;
    return "static/img/" + esc(v || fb || "road2") + ".jpg";
  };
  IY.initials = function (n) { return String(n || "").split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0); }).join("").toUpperCase(); };
  IY.short = function (u) { var p = u.full_name.split(" "); return p[0] + (p[1] ? " " + p[1].charAt(0) + "." : ""); };
  IY.mask = function (v, a, b) { v = String(v || ""); if (v.length <= a + b) return v; return v.slice(0, a) + "•".repeat(v.length - a - b) + v.slice(v.length - b); };
  IY.status = function (v) {
    return '<span class="chip ' + (C.status_tone[v] || "") + '">' + esc(X(C.status_text[v] || v)) + "</span>";
  };
  IY.lbl = function (v) { return X(C.status_text[v] || v); };
  IY.roleLabel = function (r) { return X(C.role_labels[r] || r); };

  /* ------------------------------------------------------------ qidiruv */
  function by(list, id) { return IY.S[list].find(function (o) { return String(o.id) === String(id); }); }
  IY.by = by;
  IY.user = function () { var s = IY.S.session; return s.user ? by("users", s.user) : null; };
  IY.firmOf = function (u) { return u && u.firm ? by("firms", u.firm) : null; };
  IY.isStaff = function (u) { return u && u.role !== "citizen"; };
  IY.isAgency = function (u) { return u && ["operator", "admin", "auditor"].indexOf(u.role) >= 0; };
  IY.publicListings = function () {
    return IY.S.listings.filter(function (l) { var f = by("firms", l.firm); return l.status === "active" && f && f.status === "active"; })
      .sort(function (a, b) { return a.created < b.created ? 1 : -1; });
  };

  /* ------------------------------------------------------------ jurnal (xesh zanjiri) */
  IY.audit = function (action, objType, objId, data, actor) {
    var S = IY.S, u = actor === undefined ? IY.user() : actor;
    var last = S.audit[S.audit.length - 1];
    var e = { id: (last ? last.id : 0) + 1, at: IY.now(), actor: u ? u.id : null, actor_label: u ? u.full_name : "tizim", actor_role: u ? u.role : "system",
      action: action, obj_type: objType || "", obj_id: String(objId || ""), data: data || {}, ip: "demo" };
    e.prev_hash = last ? last.hash : "0".repeat(64);
    e.hash = hashEvent(e, e.prev_hash);
    S.audit.push(e);
  };
  IY.verifyChain = function () {
    var prev = "0".repeat(64), n = 0;
    for (var i = 0; i < IY.S.audit.length; i++) {
      var e = IY.S.audit[i]; n++;
      if (e.prev_hash !== prev || hashEvent(e, prev) !== e.hash) return { ok: false, n: n, bad: e.id };
      prev = e.hash;
    }
    return { ok: true, n: n };
  };

  /* ------------------------------------------------------------ xabarnoma va flesh */
  IY.flash = function (text, kind, p) { IY.S.flash.push({ t: X(text, p), k: kind || "ok" }); };
  IY.notify = function (user, key, url, params) {
    IY.S.notifications.push({ id: IY.seq(), user: user.id || user, key: key, params: params || {}, url: url || "", read: false, created: IY.now() });
  };
  IY.notifyFirm = function (firmId, key, url, params) {
    IY.S.users.filter(function (u) { return u.firm === firmId && u.is_active; }).forEach(function (u) { IY.notify(u, key, url, params); });
  };
  IY.notifyAdmins = function (key, url, params, except) {
    IY.S.users.filter(function (u) { return (u.role === "admin" || (params && params._ops && u.role === "operator")) && u.is_active && u.id !== except; })
      .forEach(function (u) { var p = Object.assign({}, params); delete p._ops; IY.notify(u, key, url, p); });
  };

  /* ------------------------------------------------------------ biznes qoidalari (market/services.py) */
  var SV = (IY.sv = {});
  function denied(msg) { var e = new Error(msg || "denied"); e.denied = true; throw e; }
  function invalid(msg) { var e = new Error(msg || "invalid"); e.invalid = true; throw e; }
  SV.denied = denied; SV.invalid = invalid;

  SV.addWorkingDays = function (iso, days) {
    var d = new Date(iso), added = 0;
    while (added < days) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) added++; }
    return d.toISOString();
  };
  SV.startContact = function (u, l) {
    if (u.role !== "citizen") denied();
    var f = by("firms", l.firm);
    if (l.status !== "active" || f.status !== "active") invalid("listing_inactive");
    var c = IY.S.contacts.find(function (c) { return c.citizen === u.id && c.listing === l.id; });
    if (!c) {
      c = { id: IY.uid(), citizen: u.id, listing: l.id, firm: l.firm, status: "pending", fee_uzs: IY.S.settings.contact_fee_uzs, paid_at: null,
        callback_at: null, citizen_read_at: null, firm_read_at: null, created: IY.now() };
      IY.S.contacts.push(c);
    }
    if (c.status === "paid") return { contact: c, url: null };
    var it = { id: IY.uid(), kind: "contact_fee", contact: c.id, order: null, payer: u.id, amount: c.fee_uzs, currency: "UZS", status: "created" };
    IY.S.intents.push(it);
    IY.audit("contact.payment_created", "contact", c.id, { amount: c.fee_uzs });
    return { contact: c, url: "#/sinov-bank/" + it.id + "/" };
  };
  SV.callback = function (c, u) {
    if (c.citizen !== u.id || c.status !== "paid") denied();
    if (c.callback_at) return;
    c.callback_at = IY.now();
    IY.notifyFirm(c.firm, "fn_cb_plain", "#/firma/chat/" + c.id + "/", { n: IY.short(u) });
    IY.audit("contact.callback", "contact", c.id);
  };
  var PHONE_RE = /(\+?998[\s\-()]*\d{2}[\s\-()]*\d{3}[\s\-]*\d{2}[\s\-]*\d{2})|(\b\d{2}[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}\b)/;
  var CARD_RE = /\b(?:\d[ \-]?){16}\b/;
  SV.post = function (c, u, body) {
    body = String(body || "").trim();
    if (!body || body.length > 2000) invalid("chat_len");
    if (c.status !== "paid") denied("chat closed");
    var role;
    if (u.role === "citizen" && c.citizen === u.id) role = "citizen";
    else if (u.role === "firm" && u.firm === c.firm && by("firms", u.firm).status === "active") role = "firm";
    else denied();
    var flagged = PHONE_RE.test(body) || CARD_RE.test(body);
    IY.S.messages.push({ id: IY.seq(), contact: c.id, sender_role: role, sender: u.id, body: body, flagged: flagged, created: IY.now() });
    if (flagged) IY.S.signals.push({ id: IY.seq(), firm: c.firm, citizen: c.citizen, contact: c.id, kind: "chat_contact_data", detail: role + ": raqam yoki karta yozildi", status: "open", created: IY.now() });
    if (role === "citizen") { c.citizen_read_at = IY.now(); IY.notifyFirm(c.firm, "fn_msg_plain", "#/firma/chat/" + c.id + "/", { n: IY.short(u) }); }
    else { c.firm_read_at = IY.now(); IY.notify(by("users", c.citizen), "n_reply", "#/chat/" + c.id + "/"); }
  };
  SV.contractText = function (l, u) {
    var f = by("firms", l.firm), st = IY.S.settings;
    return [IY.t("ct_doc_head"), IY.t("c_holder") + ": " + u.full_name, IY.t("c_firm") + ": " + f.name + " (" + f.licence_no + ")",
      IY.t("c_dest") + ": " + IY.cname(l.country) + ", " + IY.tr(l.city) + " — " + IY.tr(l.title), IY.t("fee") + ": " + l.fee_usd + " USD",
      IY.t("ct_doc_terms", { days: st.complaint_days, review: st.review_days })].join("\n");
  };
  var OPEN_EXCL = ["refunded", "cancelled", "released"];
  SV.createOrder = function (u, l, text) {
    if (u.role !== "citizen") denied();
    if (!IY.S.contacts.some(function (c) { return c.citizen === u.id && c.listing === l.id && c.status === "paid"; })) invalid("contact_required");
    var ex = IY.S.orders.find(function (o) { return o.citizen === u.id && o.listing === l.id && OPEN_EXCL.indexOf(o.status) < 0; });
    if (ex) return { order: ex, url: null };
    var o = { id: IY.uid(), number: "IY-" + IY.rand(100000, 999999), citizen: u.id, listing: l.id, firm: l.firm, amount_usd: l.fee_usd, status: "payment_pending",
      contract_hash: IY.sha256(text), contract_accepted_at: IY.now(), contract_ip: "demo", cert_code: "IYC-" + new Date().getFullYear() + "-" + IY.rand(100000, 999999),
      created: IY.now(), held_at: null, arrived_at: null, review_until: null, closed_at: null, rating: null, review_text: "" };
    IY.S.orders.push(o);
    var it = { id: IY.uid(), kind: "escrow", contact: null, order: o.id, payer: u.id, amount: o.amount_usd, currency: "USD", status: "created" };
    IY.S.intents.push(it);
    IY.audit("order.created", "order", o.id, { amount: String(o.amount_usd), contract: o.contract_hash.slice(0, 16) });
    return { order: o, url: "#/sinov-bank/" + it.id + "/" };
  };
  /* Bank voqealari: to'lov va ko'rsatma tasdiqlari. Haqiqiy tizimda bular faqat imzolangan webhook orqali keladi. */
  SV.bankEvent = function (ev) {
    var S = IY.S;
    if (ev.type === "payment.succeeded" || ev.type === "payment.failed") {
      var it = by("intents", ev.payment_id);
      if (!it || it.status !== "created") return "duplicate";
      if (ev.type === "payment.failed") { it.status = "failed"; IY.audit("payment.failed", "paymentintent", it.id, {}, null); return "ok"; }
      it.status = "succeeded";
      if (it.kind === "contact_fee") {
        var c = by("contacts", it.contact);
        if (c.status !== "paid") {
          c.status = "paid"; c.paid_at = IY.now();
          var l = by("listings", c.listing); l.contacts_count++;
          S.messages.push({ id: IY.seq(), contact: c.id, sender_role: "system", sender: null, body: "welcome", flagged: false, created: IY.now() });
          IY.notify(by("users", c.citizen), "n_pay_plain", "#/chat/" + c.id + "/", { d: l.code });
          IY.notifyFirm(c.firm, "fn_pay_plain", "#/firma/chat/" + c.id + "/", { n: IY.short(by("users", c.citizen)), l: l.code });
        }
        IY.audit("contact.paid", "contact", c.id, { amount: String(it.amount) }, null);
      } else {
        var o = by("orders", it.order);
        if (o.status === "payment_pending") {
          o.status = "held"; o.held_at = IY.now();
          IY.notify(by("users", o.citizen), "n_bank_plain", "#/arizalarim/" + o.id + "/", { fee: o.amount_usd + " $" });
          IY.notifyFirm(o.firm, "fn_order_plain", "#/firma/", { n: IY.short(by("users", o.citizen)), fee: o.amount_usd + " $" });
        }
        IY.audit("order.held", "order", o.id, { amount: String(it.amount) }, null);
      }
      return "ok";
    }
    if (ev.type === "instruction.confirmed") {
      var ins = S.instructions.find(function (i) { return i.idempotency_key === ev.idempotency_key; });
      if (!ins || ins.status === "confirmed" || ins.status === "failed") return "duplicate";
      ins.status = "confirmed"; ins.confirmed_at = IY.now();
      var od = by("orders", ins.order);
      od.status = ins.kind === "release" ? "released" : "refunded"; od.closed_at = IY.now();
      if (ins.kind === "release") {
        by("firms", od.firm).placed_count++;
        IY.notify(by("users", od.citizen), "n_done_plain", "#/arizalarim/" + od.id + "/");
        IY.notifyFirm(od.firm, "fn_released", "#/firma/", { n: od.number, fee: ins.amount + " $" });
      } else {
        IY.notify(by("users", od.citizen), "n_refund_plain", "#/arizalarim/" + od.id + "/", { fee: ins.amount + " $" });
      }
      IY.audit("order." + od.status, "order", od.id, { amount: String(ins.amount), instruction: ins.id }, null);
      return "ok";
    }
    invalid("unknown event");
  };
  /* Fon ishchisi (run_outbox): navbatdagi ko'rsatmani bankka yuboradi, sinov banki darhol tasdiqlaydi. */
  SV.runOutbox = function () {
    var changed = false;
    IY.S.instructions.forEach(function (ins) {
      if (ins.status === "queued") {
        ins.status = "sent"; ins.attempts = (ins.attempts || 0) + 1; ins.sent_at = IY.now();
        IY.audit("instruction.sent", "bankinstruction", ins.id, { attempts: ins.attempts }, null);
        SV.bankEvent({ type: "instruction.confirmed", idempotency_key: ins.idempotency_key });
        changed = true;
      }
    });
    return changed;
  };

  var S_ = { HELD: "held", DOCS: "docs", VP: "visa_pending", VOK: "visa_ok", VR: "visa_refused", ARR: "arrived", DIS: "disputed" };
  IY.ST = S_;
  var TRANSITIONS = {
    held: { docs: ["firm", "operator", "admin"], disputed: ["citizen", "operator", "admin"] },
    docs: { visa_pending: ["firm", "operator", "admin"], disputed: ["citizen", "operator", "admin"] },
    visa_pending: { visa_ok: ["firm", "operator", "admin"], visa_refused: ["firm", "operator", "admin"], disputed: ["citizen", "operator", "admin"] },
    visa_ok: { arrived: ["citizen"], disputed: ["citizen", "operator", "admin"] },
    arrived: { disputed: ["citizen", "operator", "admin"] }
  };
  SV.TRANSITIONS = TRANSITIONS;
  SV.roleFor = function (u, o) {
    if (u.role === "citizen") return o.citizen === u.id ? "citizen" : null;
    if (u.role === "firm") return u.firm === o.firm ? "firm" : null;
    if (u.role === "operator" || u.role === "admin") return u.role;
    return null;
  };
  SV.transition = function (o, to, u, note) {
    var role = SV.roleFor(u, o), allowed = (TRANSITIONS[o.status] || {})[to];
    if (!role || !allowed || allowed.indexOf(role) < 0) { IY.audit("order.transition_denied", "order", o.id, { frm: o.status, to: to }); denied("transition"); }
    var st = IY.S.settings;
    if (to === "disputed" && role === "citizen" && o.arrived_at && Date.parse(IY.now()) > Date.parse(o.arrived_at) + st.complaint_days * 864e5) invalid("complaint_window_closed");
    var prev = o.status;
    o.status = to;
    if (to === "arrived") { o.arrived_at = IY.now(); o.review_until = SV.addWorkingDays(o.arrived_at, st.review_days); }
    if (to === "disputed") {
      IY.S.disputes.push({ id: IY.seq(), order: o.id, opened_by: u.id, text: (note || "-").slice(0, 3000), status: "open", created: IY.now(), resolution: "" });
      IY.S.signals.push({ id: IY.seq(), firm: o.firm, citizen: o.citizen, contact: null, kind: "dispute", detail: o.number, status: "open", created: IY.now() });
    }
    IY.audit("order.transition", "order", o.id, { frm: prev, to: to, note: (note || "").slice(0, 300) });
    var key = { docs: "n_docs", visa_pending: "n_docs", visa_ok: "n_visa", visa_refused: "n_visa_refused", disputed: "n_problem", arrived: "n_arrived" }[to];
    if (key) IY.notify(by("users", o.citizen), key, "#/arizalarim/" + o.id + "/");
    if (to === "arrived" || to === "disputed") IY.notifyFirm(o.firm, "fn_status", "#/firma/", { n: o.number });
  };
  SV.canRelease = function (o) { return o.status === "disputed" || (o.status === "arrived" && o.review_until && Date.parse(IY.now()) >= Date.parse(o.review_until)); };
  SV.canRefund = function (o) { return ["held", "docs", "visa_pending", "visa_refused", "disputed"].indexOf(o.status) >= 0; };
  SV.propose = function (kind, u, opts) {
    if (u.role !== "operator" && u.role !== "admin") denied();
    var reason = String(opts.reason || "").trim();
    if (reason.length < 5) invalid("reason_required");
    var o = opts.order || null, f = opts.firm || null, amount = null;
    if (kind === "release" || kind === "refund") {
      if (kind === "release" && !SV.canRelease(o)) invalid("release_not_ready");
      if (kind === "refund" && !SV.canRefund(o)) invalid("refund_not_allowed");
      if (IY.S.approvals.some(function (a) { return a.order === o.id && a.kind === kind && a.status === "pending"; })) invalid("pending_exists");
      amount = o.amount_usd;
    } else if (kind === "revoke_licence") {
      if (!f || f.status === "revoked") invalid("bad_firm");
    } else invalid("bad_kind");
    var ap = { id: IY.uid(), kind: kind, order: o ? o.id : null, firm: f ? f.id : null, amount: amount, reason: reason.slice(0, 2000), status: "pending",
      proposed_by: u.id, proposed_at: IY.now(), decided_by: null, decided_at: null, decision_note: "" };
    IY.S.approvals.push(ap);
    IY.audit("approval.proposed", "approval", ap.id, { kind: kind, order: ap.order || "", firm: ap.firm || "", amount: String(amount || "") });
    IY.notifyAdmins("an_approval", "#/agentlik/tasdiqlar/", {}, u.id);
    return ap;
  };
  SV.decide = function (ap, u, approve, note) {
    if (u.role !== "admin") denied("only admin decides");
    if (ap.proposed_by === u.id) { IY.audit("approval.self_decide_denied", "approval", ap.id); denied("four eyes"); }
    if (ap.status !== "pending") invalid("already_decided");
    ap.status = approve ? "approved" : "rejected"; ap.decided_by = u.id; ap.decided_at = IY.now(); ap.decision_note = String(note || "").slice(0, 1000);
    IY.audit("approval." + ap.status, "approval", ap.id, { kind: ap.kind, note: ap.decision_note.slice(0, 200) });
    if (!approve) return;
    if (ap.kind === "release" || ap.kind === "refund") {
      var o = by("orders", ap.order);
      o.status = ap.kind === "release" ? "release_pending" : "refund_pending";
      IY.S.instructions.push({ id: IY.uid(), order: o.id, approval: ap.id, kind: ap.kind, amount: ap.amount, currency: "USD", idempotency_key: ap.kind + "-" + ap.id,
        status: "queued", attempts: 0, last_error: "", created: IY.now(), sent_at: null, confirmed_at: null });
      IY.audit("instruction.queued", "order", o.id, { kind: ap.kind, amount: String(ap.amount) });
    } else {
      var f = by("firms", ap.firm);
      f.status = "revoked";
      IY.S.listings.forEach(function (l) { if (l.firm === f.id) l.status = "hidden"; });
      IY.S.users.forEach(function (x) { if (x.firm === f.id) x.is_active = false; });
      IY.audit("firm.revoked", "firm", f.id, { licence: f.licence_no });
    }
  };

  /* ------------------------------------------------------------ TOTP (sinov) */
  IY.totpCode = function (secret, off) {
    var step = Math.floor((Date.now() + IY.S.clock) / 30000) + (off || 0);
    return String(parseInt(IY.sha256(secret + ":" + step).slice(0, 8), 16) % 1000000).padStart(6, "0");
  };
  IY.newSecret = function () { var a = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", s = ""; for (var i = 0; i < 32; i++) s += a[IY.rand(0, 32)]; return s; };

  /* ------------------------------------------------------------ joylashuv (xarita) */
  IY.parseLoc = function (v) {
    v = String(v || "").trim(); if (!v) return null;
    var m, lat, lon;
    if ((m = /[?&](?:ll|pt)=(-?\d+(?:\.\d+)?)(?:%2C|,)(-?\d+(?:\.\d+)?)/i.exec(v))) { lon = +m[1]; lat = +m[2]; }          // Yandex: lon,lat
    else if ((m = /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(v)) || (m = /[?&]q(?:uery)?=(-?\d+(?:\.\d+)?)(?:%2C|,)\s*(-?\d+(?:\.\d+)?)/i.exec(v)) ||
             (m = /^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/.exec(v))) { lat = +m[1]; lon = +m[2]; }               // Google / oddiy
    if (lat == null || isNaN(lat) || isNaN(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return false;
    return { lat: Math.round(lat * 1e5) / 1e5, lon: Math.round(lon * 1e5) / 1e5 };
  };
  IY.locCard = function (o, opts) {
    opts = opts || {};
    var has = o && o.lat != null && o.lon != null, x = IY.x, esc2 = esc;
    var yx = has ? "https://yandex.uz/maps/?pt=" + o.lon + "," + o.lat + "&z=17&l=map" : "";
    var gg = has ? "https://www.google.com/maps/search/?api=1&query=" + o.lat + "," + o.lon : "";
    return '<div class="loc">' + (has ? '<a class="mapbox" href="' + yx + '" target="_blank" rel="noopener" aria-label="' + esc2(x("Xaritada ochish")) + '"><span class="pin">' + IY.icon("pin") + '</span><span class="coord mono">' + o.lat.toFixed(4) + ", " + o.lon.toFixed(4) + "</span></a>" : "") +
      '<div class="loc-tx">' + (opts.title ? "<h3>" + esc2(opts.title) + "</h3>" : "") +
      (opts.phone ? '<div class="loc-ph">' + IY.icon("phone") + '<b class="mono">' + esc2(opts.phone) + "</b></div>" : "") +
      (o && o.address ? '<div class="loc-ad">' + IY.icon("pin") + "<span>" + esc2(IY.tr(o.address)) + "</span></div>" : "") +
      (o && o.landmark ? '<small class="muted">' + esc2(x("Mo'ljal")) + ": " + esc2(o.landmark) + "</small>" : "") +
      (o && o.hours ? '<small class="muted">' + esc2(x("Ish vaqti")) + ": " + esc2(o.hours) + "</small>" : "") +
      (has ? '<div class="row"><a class="btn outline sm" href="' + yx + '" target="_blank" rel="noopener">' + IY.icon("map") + esc2(x("Yandex xarita")) + '</a><a class="btn outline sm" href="' + gg + '" target="_blank" rel="noopener">' + IY.icon("map") + esc2(x("Google xarita")) + "</a></div>" : "") +
      "</div></div>";
  };
  IY.locInputs = function (o) {
    o = o || {};
    var x = IY.x;
    return '<div class="fgrid two"><label class="fl full"><span>' + esc(x("Manzil")) + '</span><input name="address" value="' + esc(IY.tr(o.address) || "") + '" maxlength="200" placeholder="' + esc(x("Viloyat, tuman, ko'cha, uy")) + '"></label>' +
      '<label class="fl"><span>' + esc(x("Mo'ljal")) + '</span><input name="landmark" value="' + esc(o.landmark || "") + '" maxlength="120"></label>' +
      '<label class="fl"><span>' + esc(x("Ish vaqti")) + '</span><input name="hours" value="' + esc(o.hours || "") + '" maxlength="80" placeholder="Du–Ju 09:00–18:00"></label>' +
      '<label class="fl full"><span>' + esc(x("Xaritadagi joylashuv")) + '</span><input name="loc" value="' + (o.lat != null ? o.lat + ", " + o.lon : "") + '" placeholder="41.3111, 69.2797"><small class="muted">' +
      esc(x("Google yoki Yandex xaritadan joy havolasini yoki koordinatani qo'ying.")) + "</small></label></div>";
  };
  IY.applyLoc = function (obj, fd) {
    var l = IY.parseLoc(fd.get("loc"));
    if (l === false) return false;
    obj.landmark = String(fd.get("landmark") || "").trim(); obj.hours = String(fd.get("hours") || "").trim();
    if (fd.has("address")) obj.address = String(fd.get("address") || "").trim();
    obj.lat = l ? l.lat : null; obj.lon = l ? l.lon : null;
    return true;
  };

  IY.C = C;
})();
