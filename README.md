## Web Calculator (HTML/CSS/JS)

### Overview

A professional, responsive, accessible calculator built with semantic HTML, modern CSS, and vanilla JavaScript. Supports light/dark themes, keyboard input, error handling, and subtle interactive animations.

### Features

- **Basic operations**: addition, subtraction, multiplication, division
- **Decimal support** and floating-point cleanup
- **Error handling**: division by zero shows "Error"
- **Keyboard support**: numbers, operators, Enter/=/Backspace/Esc
- **Theming**: dark and light modes with a toggle (persists in localStorage)
- **Interactive light background** that subtly follows the pointer
- **Responsive layout** up to 400px width, grid-based keys
- **Accessibility**: ARIA labels, `aria-live` display, focus states

### File Structure

```
Calculater Py/
├─ index.html      # Markup only; links style.css and script.js
├─ style.css       # Themes, layout, animations, responsive rules
└─ script.js       # Calculator logic, keyboard input, theme toggle, interactive bg
```

### How to Run

1. Open `index.html` in any modern browser (no build step needed).
2. Use mouse or keyboard to operate the calculator.

### Keyboard Shortcuts

- Digits: `0`–`9`
- Decimal: `.`
- Operators: `+`, `-`, `*`, `/`
- Compute: `Enter` or `=`
- Delete last: `Backspace`
- Clear: `Esc` (or `C` key)
- Toggle theme: `L`

### Theming

- Toggle using the button in the top bar or press `L`.
- Preference is saved to `localStorage` under `calc-theme`.
- If no preference is saved, the app respects the system color scheme.

### Customization

- Colors and effects are defined as CSS variables in `style.css`:
  - Core palette (e.g., `--bg`, `--text`, `--accent`)
  - Shadows/rounding (e.g., `--shadow`, `--radius`)
  - Glow intensity: `--glow`
- Button and border animations can be tuned by editing transitions and the `spin`/`floatIn` keyframes.
- Interactive light background sensitivity is driven by CSS variables `--gx1`, `--gy1`, `--gx2`, `--gy2` updated by `script.js`.

### Accessibility Notes

- The display section uses `aria-live="polite"` to announce updates.
- Buttons include descriptive `aria-label`s.
- Visible focus states are provided for keyboard navigation.

### Browser Support

- Works in modern evergreen browsers. No external libraries.

### License

MIT
