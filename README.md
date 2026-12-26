# Calculator

A small, dependency-free calculator: plain HTML, CSS and JavaScript.

- Add, subtract, multiply, divide, percent and ± (plus/minus)
- Works like a basic pocket calculator: operations chain left to right (`9 − 4 × 3 = 15`)
- `250 + 10 %` gives 275 (10% of the first number), like phone calculators
- No floating-point noise (`0.1 + 0.2 = 0.3`), digits grouped with commas, very large results shown as `1e+24`
- Friendly "Can't divide by 0" message instead of `Infinity`
- Keyboard support: digits, `+ - * /`, `.`, `Enter` or `=`, `Backspace`, `Esc`
- Screen-reader labels on the symbol keys, responsive down to phone width, respects reduced motion

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

No build step. It deploys as-is to any static host (GitHub Pages, Vercel, Netlify).
