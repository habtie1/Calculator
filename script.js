(function () {
    "use strict";

    const historyEl = document.getElementById("history");
    const currentEl = document.getElementById("current");
    const keys = document.querySelector(".keys");
    const themeToggle = document.getElementById("themeToggle");
    let rafId = null;
    const pointerState = { x: 50, y: 50 };

    /** Calculator state */
    let previousOperand = "";
    let currentOperand = "0";
    let operation = ""; // '+', '-', '*', '/'
    let isError = false;

    function updateDisplay() {
        currentEl.textContent = currentOperand;
        const opSymbol = operationToSymbol(operation);
        historyEl.textContent = previousOperand && operation ? `${previousOperand} ${opSymbol}` : "";
    }

    function operationToSymbol(op) {
        switch (op) {
            case "/": return "÷";
            case "*": return "×";
            case "+": return "+";
            case "-": return "−";
            default: return "";
        }
    }

    function clearAll() {
        previousOperand = "";
        currentOperand = "0";
        operation = "";
        isError = false;
        updateDisplay();
    }

    function deleteLast() {
        if (isError) return; // ignore while in error state
        if (currentOperand.length <= 1 || (currentOperand.length === 2 && currentOperand.startsWith("-"))) {
            currentOperand = "0";
        } else {
            currentOperand = currentOperand.slice(0, -1);
        }
        updateDisplay();
    }

    function appendNumber(num) {
        if (isError) return; // block input until cleared
        if (currentOperand === "0") {
            currentOperand = String(num);
        } else {
            currentOperand += String(num);
        }
        updateDisplay();
    }

    function appendDot() {
        if (isError) return;
        if (!currentOperand.includes(".")) {
            currentOperand += ".";
            updateDisplay();
        }
    }

    function chooseOperation(op) {
        if (isError) return;
        if (operation && previousOperand !== "" && currentOperand !== "") {
            compute();
        }
        operation = op;
        previousOperand = currentOperand;
        currentOperand = "0";
        updateDisplay();
    }

    function compute() {
        if (isError) return;
        const prev = parseFloat(previousOperand);
        const curr = parseFloat(currentOperand);
        if (Number.isNaN(prev) || Number.isNaN(curr) || !operation) return;

        if (operation === "/" && curr === 0) {
            showError();
            return;
        }

        let result;
        switch (operation) {
            case "+": result = prev + curr; break;
            case "-": result = prev - curr; break;
            case "*": result = prev * curr; break;
            case "/": result = prev / curr; break;
            default: return;
        }

        // Avoid floating point artifacts
        currentOperand = formatResult(result);
        previousOperand = "";
        operation = "";
        updateDisplay();
    }

    function formatResult(value) {
        // Limit to 12 significant digits, strip trailing zeros
        const str = Number(value.toPrecision(12)).toString();
        return str.includes("e") ? value.toString() : stripTrailingZeros(str);
    }

    function stripTrailingZeros(str) {
        if (!str.includes(".")) return str;
        return str.replace(/\.0+$/, "").replace(/(\.\d*?)0+$/, "$1");
    }

    function showError() {
        isError = true;
        previousOperand = "";
        operation = "";
        currentOperand = "Error";
        updateDisplay();
    }

    // Click handling
    keys.addEventListener("click", (e) => {
        const btn = e.target.closest("button.key");
        if (!btn) return;

        if (btn.dataset.num !== undefined) {
            appendNumber(btn.dataset.num);
            return;
        }
        if (btn.dataset.dot !== undefined) {
            appendDot();
            return;
        }
        if (btn.dataset.op) {
            chooseOperation(btn.dataset.op);
            return;
        }
        const action = btn.dataset.action;
        if (action === "clear") { clearAll(); return; }
        if (action === "delete") { deleteLast(); return; }
        if (action === "equals") { compute(); return; }
    });

    // Theme handling
    const preferredDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedTheme = localStorage.getItem('calc-theme');
    const initialTheme = savedTheme || (preferredDark ? 'dark' : 'light');
    setTheme(initialTheme);

    themeToggle.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        const next = current === 'light' ? 'dark' : 'light';
        setTheme(next);
        localStorage.setItem('calc-theme', next);
    });

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
        const isLight = theme === 'light';
        themeToggle.setAttribute('aria-pressed', String(isLight));
        themeToggle.textContent = isLight ? '☀️ Light' : '🌙 Dark';
        themeToggle.title = 'Toggle theme (L)';
        if (isLight) {
            applyPointerToGradient();
        }
    }

    // Keyboard support
    window.addEventListener("keydown", (e) => {
        const key = e.key;
        if (/^[0-9]$/.test(key)) { appendNumber(key); return; }
        if (key === ".") { appendDot(); return; }
        if (key === "+" || key === "-" || key === "*" || key === "/") { chooseOperation(key); return; }
        if (key === "Enter" || key === "=") { e.preventDefault(); compute(); return; }
        if (key === "Backspace") { deleteLast(); return; }
        if (key === "Escape" || key.toLowerCase() === "c") { clearAll(); return; }
        if (key.toLowerCase() === 'l') { // quick theme toggle
            e.preventDefault();
            themeToggle.click();
            return;
        }
    });

    // Interactive light background: track pointer and update gradient anchors
    window.addEventListener('pointermove', (e) => {
        pointerState.x = Math.max(0, Math.min(100, (e.clientX / window.innerWidth) * 100));
        pointerState.y = Math.max(0, Math.min(100, (e.clientY / window.innerHeight) * 100));
        scheduleBGUpdate();
    }, { passive: true });

    window.addEventListener('resize', () => scheduleBGUpdate());

    function scheduleBGUpdate() {
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
            rafId = null;
            applyPointerToGradient();
        });
    }

    function applyPointerToGradient() {
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        if (!isLight) return;
        const x = pointerState.x;
        const y = pointerState.y;
        // Primary blob follows the pointer slightly
        document.documentElement.style.setProperty('--gx1', `${x - 10}%`);
        document.documentElement.style.setProperty('--gy1', `${y - 20}%`);
        // Secondary blob moves inversely for parallax-like feel
        document.documentElement.style.setProperty('--gx2', `${110 - x * 0.6}%`);
        document.documentElement.style.setProperty('--gy2', `${-10 + (100 - y) * 0.4}%`);
    }

    // Initialize
    updateDisplay();
})();


