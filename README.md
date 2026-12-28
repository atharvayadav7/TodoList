# Daily Desk

Tasks, sticky notes, a focus timer and a drawing layer, all on one page. No account: everything stays in your browser.

**[Try it online](https://todo-list-two-chi-39.vercel.app)**

[![CI](https://github.com/atharvayadav7/TodoList/actions/workflows/ci.yml/badge.svg)](https://github.com/atharvayadav7/TodoList/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![The desk with a timer, a task list and a sticky note](docs/desk.png)

## What it does

- **Tasks** that you can tick off and drag into order, with the mouse or the keyboard.
- **Sticky notes** that you can place anywhere on the page.
- **Focus timer** with 25 minutes of work and 5 minutes of break. It follows the clock, so it stays right when the tab is in the background.
- **Drawing layer** for quick sketches over the whole page.
- **Light and dark mode**. It follows your system until you choose one.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/atharvayadav7/TodoList.git
cd TodoList
npm install
npm run dev
```

Then open <http://localhost:3000>. The first build downloads the Geist fonts, so it needs an internet connection.

## Good to know

- Tasks, notes and the theme are kept in the browser's local storage. Clearing the site data deletes them.
- Drawings are not saved: they disappear when you reload the page.
- The timer starts again at 25:00 after a reload.

## Development

```bash
npm run lint
npm test
npm run build
```

Built with Next.js, React, TypeScript and dnd-kit. Bug reports and pull requests are welcome.

## License

[MIT](LICENSE)
