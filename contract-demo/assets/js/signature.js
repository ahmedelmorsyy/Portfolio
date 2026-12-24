/* Signature pad: draw with mouse/touch, or type a name. Used by the signing page and admin settings. */
(function () {
  "use strict";

  function SigPad(box, opts) {
    opts = opts || {};
    this.box = box;
    this.canvas = box.querySelector("canvas");
    this.typed = box.querySelector(".sig__typed");
    this.cap = box.querySelector(".sig__cap");
    this.ctx = this.canvas.getContext("2d");
    this.mode = "draw";
    this.data = opts.initial || "";
    this.onChange = opts.onChange || function () {};
    this.drawing = false;
    var self = this;

    var pos = function (e) {
      var r = self.canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    this.canvas.addEventListener("pointerdown", function (e) {
      self.drawing = true;
      self.dirty = false;
      self.canvas.setPointerCapture(e.pointerId);
      self.ctx.beginPath();
      var p = pos(e);
      self.ctx.moveTo(p[0], p[1]);
    });
    this.canvas.addEventListener("pointermove", function (e) {
      if (!self.drawing) return;
      var p = pos(e);
      self.ctx.lineTo(p[0], p[1]);
      self.ctx.stroke();
      self.dirty = true;
    });
    var end = function () {
      if (!self.drawing) return;
      self.drawing = false;
      if (self.dirty) {
        self.data = self.canvas.toDataURL("image/png");
        self.onChange();
      }
    };
    this.canvas.addEventListener("pointerup", end);
    this.canvas.addEventListener("pointercancel", end);
    if (this.typed) this.typed.addEventListener("input", function () { self.onChange(); });
    var clear = box.querySelector(".sig__clear");
    if (clear) clear.addEventListener("click", function () { self.clear(); });
    window.addEventListener("resize", function () { self.resize(); });
    this.resize();
  }

  SigPad.prototype.resize = function () {
    var r = this.canvas.getBoundingClientRect();
    if (!r.width) return;
    var dpr = window.devicePixelRatio || 1;
    this.canvas.width = r.width * dpr;
    this.canvas.height = r.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.lineWidth = 2.4;
    this.ctx.lineCap = "round";
    this.ctx.lineJoin = "round";
    this.ctx.strokeStyle = "#10213D";
    if (this.data && this.mode === "draw") {
      var img = new Image(), ctx = this.ctx;
      img.onload = function () { ctx.drawImage(img, 0, 0, r.width, r.height); };
      img.src = this.data;
    }
  };

  SigPad.prototype.clear = function () {
    this.data = "";
    if (this.typed) this.typed.value = "";
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.onChange();
  };

  SigPad.prototype.setMode = function (mode) {
    this.mode = mode;
    var typed = mode === "type";
    this.canvas.hidden = typed;
    if (this.typed) this.typed.hidden = !typed;
    if (this.cap) this.cap.textContent = typed ? "اكتب اسمك الكامل" : "وقّع داخل المربع باستخدام الماوس أو اللمس";
    if (typed && this.typed) this.typed.focus();
    else this.resize();
    this.onChange();
  };

  SigPad.prototype.isEmpty = function () {
    return this.mode === "type" ? !this.typed || this.typed.value.trim().length < 3 : !this.data;
  };

  /** PNG data URL of the signature (typed names are rendered onto a canvas). */
  SigPad.prototype.toDataURL = function () {
    if (this.mode !== "type") return this.data;
    var name = this.typed.value.trim();
    if (!name) return "";
    var c = document.createElement("canvas");
    c.width = 600; c.height = 160;
    var x = c.getContext("2d");
    x.fillStyle = "#10213D";
    x.font = "italic 600 46px 'Segoe Script','Brush Script MT','IBM Plex Sans Arabic',sans-serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.direction = "rtl";
    x.fillText(name, 300, 80);
    return c.toDataURL("image/png");
  };

  window.SigPad = SigPad;
})();
