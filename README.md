# Log Pattern Analyzer POC — VS Code Setup

A self-contained React demo of the log-pattern-triage method used to cut observability
costs by 60% (grouping raw logs into patterns, classifying waste vs. valuable, and
projecting cost savings live).

No backend, no API keys, no environment variables. One dependency: `recharts`.

---

## Prerequisites

- [VS Code](https://code.visualstudio.com/) installed
- [Node.js](https://nodejs.org/) (v18 or later recommended) — check with:
  ```bash
  node -v
  ```
- The `code` command available in your terminal (VS Code → Command Palette →
  "Shell Command: Install 'code' command in PATH", if `code .` doesn't work below)

---

## 1. Create the project

Open a terminal (outside or inside VS Code) and run:

```bash
npm create vite@latest log-analyzer-demo -- --template react
cd log-analyzer-demo
npm install
npm install recharts
```

## 2. Open it in VS Code

```bash
code .
```

If that doesn't launch VS Code, open it manually: **File → Open Folder** → select
the `log-analyzer-demo` folder.

## 3. Add the component

In the VS Code file explorer:

1. Open `src/App.jsx`
2. Select all (`Ctrl+A` / `Cmd+A`) and delete
3. Paste in the full contents of `log-pattern-analyzer-poc.jsx`
4. Save (`Ctrl+S` / `Cmd+S`)

## 4. Confirm the entry point

Open `src/main.jsx` and confirm it imports `App` — this is the default Vite
scaffold, so it usually needs no changes:

```jsx
import App from './App.jsx'
```

## 5. Run the dev server

In the VS Code integrated terminal (`` Ctrl+` `` / `` Cmd+` ``):

```bash
npm run dev
```

VS Code will print a local URL, typically:

```
http://localhost:5173
```

## 6. View the app

- `Ctrl` (or `Cmd`) + click the printed link to open it in your default browser, **or**
- Install the **Live Preview** extension (by Microsoft) from the Extensions panel
  and use it to preview inside VS Code without switching windows

Hot reload is automatic — every saved change to `App.jsx` updates the browser instantly.

---

## Recommended VS Code extensions (optional)

| Extension | Why |
|---|---|
| ES7+ React/Redux/React-Native Snippets | Faster JSX authoring if you extend the component |
| Live Preview (Microsoft) | Preview the app inside VS Code |
| Prettier | Consistent formatting if you modify the file |

None of these are required to run the POC — they're conveniences.

---

## Troubleshooting

- **Blank page / red error overlay** — check the terminal running `npm run dev` for
  the error; most often it's a missing `recharts` install (`npm install recharts`)
  or a stray character from the paste in step 3.
- **Port already in use** — Vite will automatically offer the next available port
  (e.g. `5174`); just use the URL it prints.
- **Styling looks off** — this component uses inline styles for all custom colors
  and fonts, so it does not depend on Tailwind config. No action needed.

---

## Next step: sharing it

Open it in StackBlitz.
https://stackblitz.com/github/YOUR_USERNAME/log-analyzer-demo


