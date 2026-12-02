const displayEl = document.getElementById("display");
const historyEl = document.getElementById("history");
const symbols = { "/": "÷", "*": "×", "-": "−", "+": "+" };

let current = "0";   // number being typed
let previous = null; // stored first number
let operator = null; // + - * /
let justEvaluated = false;

function update() {
  displayEl.textContent = current;
  historyEl.textContent =
    previous !== null && operator ? previous + " " + symbols[operator] : "";
}

function compute(a, b, op) {
  a = parseFloat(a);
  b = parseFloat(b);
  let r;
  if (op === "+") r = a + b;
  else if (op === "-") r = a - b;
  else if (op === "*") r = a * b;
  else if (op === "/") {
    if (b === 0) return "Error";
    r = a / b;
  }
  // floating point fix: 0.1 + 0.2 => 0.3
  return String(parseFloat(r.toPrecision(12)));
}

function inputNumber(n) {
  if (current === "Error" || justEvaluated) {
    current = "0";
    justEvaluated = false;
  }
  if (n === "." && current.includes(".")) return;
  if (current.length >= 14) return;
  current = current === "0" && n !== "." ? n : current + n;
  update();
}

function chooseOperator(op) {
  if (current === "Error") return;
  if (previous !== null && operator && !justEvaluated) {
    current = compute(previous, current, operator);
  }
  previous = current;
  operator = op;
  justEvaluated = false;
  update();
  current = "0";
  historyEl.textContent = previous + " " + symbols[op];
  displayEl.textContent = previous;
}

function equals() {
  if (previous === null || !operator) return;
  const result = compute(previous, current, operator);
  historyEl.textContent = previous + " " + symbols[operator] + " " + current + " =";
  current = result;
  previous = null;
  operator = null;
  justEvaluated = true;
  displayEl.textContent = current;
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  justEvaluated = false;
  update();
}

function backspace() {
  if (current === "Error" || justEvaluated) return clearAll();
  current = current.length > 1 ? current.slice(0, -1) : "0";
  update();
}

function percent() {
  if (current === "Error") return;
  current = String(parseFloat(current) / 100);
  update();
}

// Button clicks
document.querySelector(".keys").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.num !== undefined) inputNumber(b.dataset.num);
  else if (b.dataset.op) chooseOperator(b.dataset.op);
  else if (b.dataset.action === "equals") equals();
  else if (b.dataset.action === "clear") clearAll();
  else if (b.dataset.action === "back") backspace();
  else if (b.dataset.action === "percent") percent();
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (/^[0-9.]$/.test(e.key)) inputNumber(e.key);
  else if (["+", "-", "*", "/"].includes(e.key)) chooseOperator(e.key);
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); equals(); }
  else if (e.key === "Backspace") backspace();
  else if (e.key === "Escape") clearAll();
  else if (e.key === "%") percent();
});