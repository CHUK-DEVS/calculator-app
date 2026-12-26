(() => {
  "use strict";

  const MAX_DIGITS = 12;
  const SYMBOL = { "+": "+", "-": "−", "*": "×", "/": "÷" };
  const display = document.getElementById("display");
  const history = document.getElementById("history");

  // s.entry: text being typed (or result shown); s.acc: stored left operand; s.op: pending operator
  let s;
  const reset = () => { s = { entry: "0", acc: null, op: null, fresh: true, error: false, last: null }; };
  reset();

  const compute = (a, op, b) => {
    switch (op) {
      case "+": return a + b;
      case "-": return a - b;
      case "*": return a * b;
      case "/": return b === 0 ? NaN : a / b;
    }
    return b;
  };

  /** Round away floating-point noise (0.1 + 0.2) and keep results readable. */
  function fmt(n) {
    if (!Number.isFinite(n)) return null;
    let t = String(Number(n.toPrecision(12)));
    if (t.includes("e")) t = Number(t).toExponential(6).replace(/\.?0+e/, "e");
    return t;
  }

  function show() {
    let text = s.error ? "Can't divide by 0" : s.entry;
    if (!s.error) {
      const [int, frac] = text.replace("-", "").split(".");
      const grouped = int.includes("e") ? int : int.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      text = (text.startsWith("-") ? "-" : "") + grouped + (frac !== undefined ? "." + frac : text.endsWith(".") ? "." : "");
    }
    display.textContent = text;
    display.classList.toggle("small", text.length > 9);
    display.classList.toggle("tiny", text.length > 13);
    history.textContent = s.error ? "" : s.op ? `${fmt(s.acc)} ${SYMBOL[s.op]}` : s.last || "";
    document.querySelectorAll(".op[data-k]").forEach((b) => b.classList.toggle("active", !s.error && s.fresh && b.dataset.k === s.op));
    document.querySelector('[data-k="clear"]').textContent = s.entry !== "0" || s.error ? "C" : "AC";
  }

  function digit(d) {
    if (s.error) reset();
    if (s.fresh) { s.entry = d; s.fresh = false; }
    else if (s.entry.replace(/[-.]/g, "").length < MAX_DIGITS) s.entry = s.entry === "0" ? d : s.entry + d;
    if (s.op === null && s.last) s.last = null;
  }

  function dot() {
    if (s.error) reset();
    if (s.fresh) { s.entry = "0."; s.fresh = false; }
    else if (!s.entry.includes(".")) s.entry += ".";
  }

  function operate(op) {
    if (s.error) return;
    if (s.op && !s.fresh) equals(true);
    if (s.error) return;
    s.acc = parseFloat(s.entry);
    s.op = op; s.fresh = true; s.last = null;
  }

  function equals(chain) {
    if (s.error || !s.op) return;
    const b = parseFloat(s.entry), a = s.acc;
    const r = compute(a, s.op, b);
    const text = fmt(r);
    if (text === null) { s.error = true; s.op = null; s.acc = null; return; }
    s.last = chain ? null : `${fmt(a)} ${SYMBOL[s.op]} ${fmt(b)} =`;
    s.entry = text; s.acc = r;
    if (!chain) s.op = null;
    s.fresh = true;
  }

  function percent() {
    if (s.error) return;
    const v = parseFloat(s.entry);
    // 200 + 10 %  →  10% of 200; otherwise just divide by 100
    const r = s.op && s.acc !== null && (s.op === "+" || s.op === "-") ? s.acc * v / 100 : v / 100;
    s.entry = fmt(r) ?? "0"; s.fresh = false;
  }

  function sign() {
    if (s.error || s.entry === "0") return;
    s.entry = s.entry.startsWith("-") ? s.entry.slice(1) : "-" + s.entry;
    if (s.fresh && !s.op) s.fresh = true;
  }

  function backspace() {
    if (s.error) return reset();
    if (s.fresh) return;
    s.entry = s.entry.length > 1 && !(s.entry.length === 2 && s.entry.startsWith("-")) ? s.entry.slice(0, -1) : "0";
  }

  function press(k) {
    if (/^\d$/.test(k)) digit(k);
    else if (k === ".") dot();
    else if (k.length === 1 && "+-*/".includes(k)) operate(k);
    else if (k === "=") equals(false);
    else if (k === "clear") { if (s.entry !== "0" && !s.error && s.op) { s.entry = "0"; s.fresh = false; } else reset(); }
    else if (k === "sign") sign();
    else if (k === "percent") percent();
    else if (k === "back") backspace();
    show();
  }

  document.getElementById("keys").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-k]");
    if (b) press(b.dataset.k);
  });

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const map = { Enter: "=", "=": "=", Backspace: "back", Escape: "clear", Delete: "clear", ",": ".", "%": "percent" };
    const k = map[e.key] || (/^[\d.+\-*/]$/.test(e.key) ? e.key : null);
    if (!k) return;
    e.preventDefault(); // also stops Enter from "clicking" whichever key has focus
    press(k);
  });

  show();
})();
