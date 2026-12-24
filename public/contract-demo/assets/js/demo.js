// Static demo: no server. Signing is simulated in the browser and nothing is sent.
(function () {
  var banner = document.createElement("div");
  banner.style.cssText = "background:#fff7e6;border-bottom:1px solid #f0d9a8;color:#6b4a00;padding:10px 16px;text-align:center;font-size:14px";
  banner.textContent = "نسخة عرض: العقد والبيانات تجريبية، ومفيش أي بيانات بتتبعت لأي مكان. · Demo: sample contract, nothing you type is sent anywhere.";
  document.body.prepend(banner);

  var realFetch = window.fetch;
  window.fetch = function (url, init) {
    if (String(url).indexOf("api/sign.php") === -1) return realFetch.apply(this, arguments);
    var fd = init.body, parts = [];
    fd.forEach(function (v, k) { if (typeof v === "string") parts.push(k + "=" + v); });
    var signedAt = new Date().toISOString();
    parts.push("signed_at=" + signedAt);
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(parts.join("\n"))).then(function (buf) {
      var hex = Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
      try { sessionStorage.setItem("demo_sign", JSON.stringify({ hash: hex, at: signedAt })); } catch (e) { /* storage off */ }
      return new Response(JSON.stringify({ ok: true, redirect: "signed.html" }), { headers: { "Content-Type": "application/json" } });
    });
  };
})();
