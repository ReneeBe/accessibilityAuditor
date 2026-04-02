# Accessibility Auditor

Paste a React component and get a list of WCAG 2.2 issues detected via static AST analysis. No backend, no AI — pure client-side. Day 6 of my [50 projects challenge](https://reneebe.github.io).

**[Live demo →](https://reneebe.github.io/accessibility-auditor/)**

## What it checks

- `<img>` missing `alt` attribute
- `<button>` with no accessible name
- `<a>` with no text content
- `<input>` missing an associated `<label>`
- Click handlers on non-interactive elements without keyboard equivalents
- Interactive elements that aren't focusable
- `aria-hidden` on focusable elements
- Positive `tabIndex` values (breaks natural focus order)

## How it works

The component is parsed into an AST using Babel, then a set of rule functions walk the tree and flag violations. Everything runs in the browser — no server, no API calls, no dependencies beyond Babel's parser.

## Stack

- [Vite](https://vite.dev/) + React
- [@babel/parser](https://babeljs.io/docs/babel-parser) for AST parsing
- Deployed to GitHub Pages via Actions

## Running locally

```bash
npm install
npm run dev
```
