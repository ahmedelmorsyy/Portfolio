// Static demo: explains the sample signed contract and shows the visitor's own fingerprint.
(function () {
  var s = null;
  try { s = JSON.parse(sessionStorage.getItem("demo_sign")); } catch (e) { /* none */ }
  var box = document.createElement("div");
  box.style.cssText = "background:#fff7e6;border-bottom:1px solid #f0d9a8;color:#6b4a00;padding:10px 16px;text-align:center;font-size:14px;line-height:1.8";
  box.textContent = "نسخة عرض: ده شكل العقد بعد التوقيع، ببيانات عميل تجريبي. · Demo: this is how a signed contract looks, with a sample client.";
  if (s) {
    var p = document.createElement("div");
    p.dir = "ltr";
    p.style.cssText = "font-family:monospace;font-size:12px;word-break:break-all";
    p.textContent = "Your demo signature at " + s.at + " → SHA-256 " + s.hash;
    box.appendChild(p);
  }
  document.body.prepend(box);
})();
