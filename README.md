# Tetris App

A classic Tetris game built with **Angular 17** (standalone components).

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm (comes with Node.js)

## Getting Started

### 1. Install dependencies

```bash
cd tetris-app
npm install
```

### 2. Run the app

```bash
npm start
```

This will automatically open your browser at `http://localhost:4200`.

---

## Controls

| Key         | Action               |
|-------------|----------------------|
| `← →`       | Move piece left/right|
| `↑`         | Rotate piece         |
| `↓`         | Soft drop (slow)     |
| `Space`     | Hard drop (instant)  |
| `P`         | Pause / Resume       |

---

## Scoring

| Lines Cleared | Points            |
|---------------|-------------------|
| 1 line        | 100 × level       |
| 2 lines       | 300 × level       |
| 3 lines       | 500 × level       |
| 4 lines (Tetris!) | 800 × level   |
| Soft drop     | 1 pt per row      |
| Hard drop     | 2 pts per row     |

Level increases every 10 lines, and the pieces fall faster with each level.

---

## Build for Production

```bash
npm run build
```

The output will be in the `dist/tetris-app/` folder — serve any of those files with a static web server.
