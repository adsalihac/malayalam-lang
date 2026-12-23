# MalayalamLang Playground

A modern, browser-based playground for the [MalayalamLang](https://github.com/adsalihac/malayalam-lang) programming language — write Malayalam code and run it directly in the browser.

## What's inside

- **Home** (`/`): the landing page, led by a Kerala line bus
- **Learn** (`/learn`): ten short lessons, each with a task that is checked when you run it
- **Games** (`/games`): drive a bus with code, put shuffled lines in order, guess a program's
  output, and match keywords to their meanings
- **Playground** (`/play`): a full editor with
  - suggestions for keywords typed in Malayalam, Manglish or English
  - errors explained in Malayalam and English, with one-click fixes for misspelt words
  - a switch that rewrites a whole program's keywords in the other script
  - the generated JavaScript, a view of how the code is read, and a word list
  - share links, `.ml` files, and an autosaved draft
- Day, night and black themes

Programs run in a Web Worker and are stopped after 5 seconds or 1,000 lines, so an
endless loop never freezes the page. Shared programs live in the link itself, and
progress and drafts stay in the browser's `localStorage`.

## Getting Started

```bash
# From repo root
pnpm install

# Run playground dev server
cd apps/playground
pnpm dev
# → http://localhost:3001

# Check that every lesson, game level and example works
pnpm test:run

# Production build
pnpm build
```

## Project Structure

```
apps/playground/src/
├── app/          # Pages: home, learn, games, play; colours and type in globals.css
├── components/   # Bus, editor, output, menus, game boards
├── hooks/
│   └── useProgram.ts      # A program's code, compiled form and latest run
└── lib/
    ├── program.ts         # Compiling, and running in a worker
    ├── errorHelp.ts       # Error explanations
    ├── lessons.ts         # Lesson content
    ├── games/             # Levels, puzzles and questions, with tests
    ├── examples.ts        # Playground examples
    ├── monacoLanguage.ts  # Highlighting, suggestions, editor themes
    ├── share.ts           # Share links
    └── storage.ts         # localStorage
```
