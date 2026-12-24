/* DATAGRIS Contracts — client signing page */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var form = $("#form");
  var steps = $$(".step");
  var STEPS = steps.length;
  var KEY = "dgc-draft-" + window.DGC.token;
  var step = 1, maxStep = 1, readDone = false;

  /* ---------- Validation ---------- */
  var RULES = {
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || "صيغة البريد الإلكتروني غير صحيحة"; },
    phone: function (v) { var d = digits(v).replace(/[\s\-()]/g, ""); return /^01[0125]\d{8}$/.test(d) || /^\+?\d{9,15}$/.test(d) || "رقم هاتف غير صحيح — مثال: 01012345678"; },
    idnum: function (v) {
      v = digits(v).replace(/\s/g, "");
      return form.id_type.value === "passport"
        ? (/^[A-Za-z0-9]{6,12}$/.test(v) || "رقم جواز سفر غير صحيح")
        : (/^[23]\d{13}$/.test(v) || "الرقم القومي 14 رقمًا ويبدأ بـ 2 أو 3");
    },
  };
  function digits(s) { return String(s).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }); }
  function setErr(el, msg) {
    var f = el.closest(".field"); if (!f) return;
    f.classList.toggle("invalid", !!msg);
    f.classList.toggle("valid", !msg && !!el.value && !el.readOnly);
    var e = f.querySelector(".err");
    if (msg) { if (!e) { e = document.createElement("small"); e.className = "err"; f.appendChild(e); } e.textContent = msg; el.setAttribute("aria-invalid", "true"); }
    else { if (e) e.remove(); el.removeAttribute("aria-invalid"); }
  }
  function check(el) {
    if (el.type === "radio" || el.type === "file" || el.type === "hidden" || el.closest(".sig")) return true;
    if (el.type === "checkbox") {
      var bad = el.required && !el.checked;
      el.closest(".check").classList.toggle("invalid", bad);
      return !bad;
    }
    var v = el.value.trim(), msg = "";
    if (el.required && !v) msg = "هذا الحقل مطلوب";
    else if (v && el.minLength > 0 && v.length < el.minLength) msg = "أدخل " + el.minLength + " أحرف على الأقل";
    else if (v && el.dataset.rule) { var r = RULES[el.dataset.rule](v); if (r !== true) msg = r; }
    setErr(el, msg);
    return !msg;
  }
  function validate(n) {
    var sec = steps[n - 1], bad = [], msg = "";
    $$("input,select,textarea", sec).forEach(function (el) { if (!check(el)) bad.push(el); });
    if (n === 3) {
      if (!readDone) { msg = "مرّر نص العقد حتى النهاية أولًا، ثم أكّد الموافقة."; bad.unshift($("#docbox")); }
      if (pad.isEmpty()) { $("#sigBox").classList.add("invalid"); bad.push($("#sigBox")); msg = msg || "يرجى التوقيع في المربع المخصص."; }
    }
    var box = $("#formErr");
    if (bad.length) {
      box.hidden = false;
      box.textContent = msg || "يرجى مراجعة الحقول المميزة باللون الأحمر.";
      var first = bad[0];
      (first.closest(".field,.check,.sig") || first).scrollIntoView({ behavior: "smooth", block: "center" });
      if (first.focus && /INPUT|SELECT|TEXTAREA/.test(first.tagName)) setTimeout(function () { first.focus({ preventScroll: true }); }, 300);
      return false;
    }
    box.hidden = true;
    return true;
  }

  /* ---------- Steps ---------- */
  $("#stepper").innerHTML = steps.map(function (s, i) {
    return (i ? '<li class="line" aria-hidden="true"></li>' : "") +
      '<li data-i="' + (i + 1) + '"><button type="button" disabled><span class="dot">' + (i + 1) + '</span><span class="lbl"><small>الخطوة ' + (i + 1) + "</small><span>" + s.dataset.title + "</span></span></button></li>";
  }).join("");

  function go(n, scroll) {
    step = Math.min(Math.max(1, n), STEPS);
    maxStep = Math.max(maxStep, step);
    steps.forEach(function (s, i) { s.hidden = i + 1 !== step; });
    $("#prevBtn").hidden = step === 1;
    $("#nextBtn").hidden = step === STEPS;
    $("#submitBtn").hidden = step !== STEPS;
    if (step < STEPS) $("#nextBtn").textContent = "التالي: " + steps[step].dataset.title + " ←";
    $$("#stepper li[data-i]").forEach(function (li) {
      var i = +li.dataset.i;
      li.className = i === step ? "current" : i < maxStep ? "done" : "";
      li.querySelector(".dot").textContent = li.className === "done" ? "✓" : i;
      li.querySelector("button").disabled = i > maxStep || i === step;
    });
    $$("#stepper li.line").forEach(function (ln, k) { ln.classList.toggle("done", k + 1 < maxStep); });
    $("#formErr").hidden = true;
    if (step === 3) { pad.resize(); checkRead(); }
    if (scroll !== false) $("#stepper").scrollIntoView({ behavior: "smooth", block: "start" });
    save();
  }
  $("#nextBtn").addEventListener("click", function () { if (validate(step)) go(step + 1); });
  $("#prevBtn").addEventListener("click", function () { go(step - 1); });
  $("#stepper").addEventListener("click", function (e) {
    var li = e.target.closest("li[data-i]");
    if (li && +li.dataset.i <= maxStep) go(+li.dataset.i);
  });
  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT" && step < STEPS) { e.preventDefault(); $("#nextBtn").click(); }
  });

  /* ---------- Live contract preview ---------- */
  function fillDoc() {
    ["client_name", "trade_name", "id_number", "address", "phone", "email"].forEach(function (k) {
      var v = form[k].value.trim();
      $$('[data-f="' + k + '"]').forEach(function (el) { el.textContent = v || (el.tagName === "B" ? "—" : ""); });
    });
    var passport = form.id_type.value === "passport";
    $$('[data-f-label="id"]').forEach(function (el) { el.textContent = passport ? "رقم جواز السفر" : "رقم البطاقة القومية"; });
    $("#id_label").firstChild.textContent = passport ? "رقم جواز السفر " : "رقم البطاقة القومية ";
    form.id_number.placeholder = passport ? "رقم جواز السفر" : "14 رقمًا";
    form.id_number.inputMode = passport ? "text" : "numeric";
  }
  function fillSig() {
    var img = $("[data-f-sig]"), data = pad.toDataURL();
    if (!img) return;
    img.hidden = !data;
    if (data) img.src = data;
  }

  /* ---------- Read-to-the-end gate ---------- */
  var docbox = $("#docbox");
  function checkRead() {
    if (readDone) return;
    if (docbox.scrollTop + docbox.clientHeight >= docbox.scrollHeight - 40) {
      readDone = true;
      var cb = form.ack_read;
      cb.disabled = false;
      $("#ackReadWrap").classList.remove("disabled");
      var h = $("#readHint"); h.textContent = "✓ تمت قراءة العقد"; h.classList.add("ok");
    }
  }
  docbox.addEventListener("scroll", checkRead, { passive: true });

  /* ---------- Signature ---------- */
  var pad = new window.SigPad($("#sigBox"), {
    onChange: function () {
      fillSig();
      if (!pad.isEmpty()) { $("#sigBox").classList.remove("invalid"); $("#formErr").hidden = true; }
    },
  });
  form.addEventListener("change", function (e) {
    if (e.target.name === "sig_mode") pad.setMode(e.target.value);
  });

  /* ---------- Upload ---------- */
  form.id_doc.addEventListener("change", function () {
    var f = form.id_doc.files[0], box = $("#idDocBox"), lbl = $("#idDocName");
    box.classList.remove("invalid", "has");
    if (!f) { lbl.textContent = "JPG أو PNG أو PDF"; return; }
    if (f.size > window.DGC.maxMb * 1024 * 1024) { form.id_doc.value = ""; box.classList.add("invalid"); lbl.textContent = "الملف أكبر من " + window.DGC.maxMb + " ميجابايت"; return; }
    box.classList.add("has"); lbl.textContent = "✓ " + f.name;
  });

  /* ---------- Draft (this device only) ---------- */
  var FIELDS = ["client_name", "trade_name", "id_number", "address", "phone", "email"];
  function save() {
    var d = { step: step, maxStep: maxStep, id_type: form.id_type.value };
    FIELDS.forEach(function (k) { d[k] = form[k].value; });
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ }
  }
  function restore() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { d = null; }
    if (!d) return;
    FIELDS.forEach(function (k) { if (d[k] && !form[k].readOnly) form[k].value = d[k]; });
    if (d.id_type) $$('input[name="id_type"]').forEach(function (r) { r.checked = r.value === d.id_type; });
    maxStep = Math.min(d.maxStep || 1, 2); // always re-read the contract before signing
    step = Math.min(d.step || 1, maxStep);
  }
  var t;
  form.addEventListener("input", function (e) {
    if (e.target.closest(".field.invalid")) check(e.target);
    fillDoc();
    clearTimeout(t); t = setTimeout(save, 300);
  });
  form.addEventListener("change", function (e) {
    if (e.target.name === "id_type") { fillDoc(); if (form.id_number.value) check(form.id_number); }
    if (e.target.type === "checkbox") check(e.target);
    save();
  });
  form.addEventListener("focusout", function (e) {
    var el = e.target;
    if (el.matches("input:not([type=radio]):not([type=checkbox]):not([type=file])") && el.value) check(el);
  });

  /* ---------- Submit ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    for (var i = 1; i <= STEPS; i++) { if (!validate(i)) { if (i !== step) { go(i); validate(i); } return; } }
    var btn = $("#submitBtn");
    btn.disabled = true; btn.textContent = "جارٍ التوقيع…";
    var fd = new FormData(form);
    fd.set("signature", pad.toDataURL());
    fd.set("typed_name", pad.mode === "type" ? $(".sig__typed").value.trim() : "");
    fetch("api/sign.php", { method: "POST", body: fd, credentials: "same-origin" })
      .then(function (r) { return r.json().catch(function () { return { ok: false, message: "استجابة غير متوقعة من الخادم (" + r.status + ")" }; }); })
      .then(function (res) {
        if (res.ok) {
          try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
          location.href = res.redirect;
          return;
        }
        var box = $("#formErr"); box.hidden = false; box.textContent = res.message || "تعذّر التوقيع.";
        if (res.errors) {
          var firstStep = STEPS;
          Object.keys(res.errors).forEach(function (k) {
            var el = form[k];
            if (el && el.closest) { setErr(el, res.errors[k]); firstStep = Math.min(firstStep, +el.closest(".step").dataset.step); }
          });
          if (firstStep !== step) { go(firstStep); box.hidden = false; box.textContent = res.message; }
        }
      })
      .catch(function () {
        var box = $("#formErr"); box.hidden = false;
        box.textContent = "تعذّر الاتصال بالخادم. تأكد من الإنترنت وحاول مرة أخرى — بياناتك محفوظة.";
      })
      .finally(function () { btn.disabled = false; btn.textContent = "✓ توقيع العقد"; });
  });

  /* ---------- Init ---------- */
  restore();
  fillDoc();
  go(step, false);
})();
