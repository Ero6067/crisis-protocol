# Crisis Protocol Roster

[![Check](https://github.com/Ero6067/crisis-protocol/actions/workflows/check.yml/badge.svg)](https://github.com/Ero6067/crisis-protocol/actions/workflows/check.yml)

A collection tracker and character reference for **Marvel: Crisis Protocol**, the tabletop miniatures game by Atomic Mass Games.

It lists every released character (248 so far) with its pack, photo, stats, affiliations, attacks and superpowers, and tracks which miniatures I own and have painted.

## Features

**Roster**

- Search by name, alias, pack code or superpower.
- Filter by affiliation or collection status, and sort by release order, name or Threat.
- Switch between photo tiles and a compact list. The app remembers your choice.
- Filters are kept in the address bar, so a filtered view can be bookmarked, and "Back to roster" returns to the same list.
- Header tabs jump straight to **My Collection**, the **Paint Queue** (owned but not painted) and the **Wishlist** (not owned yet).

**Character page**

- Laid out like a stat card: Threat, stamina, speed, size and the three defences.
- A **Healthy / Injured** switch for the 111 characters whose card changes when injured. Stats that change are outlined in orange.
- Attacks are colour-coded by type (Physical, Energy, Mystic), with range, strength and power cost in one strip.
- Superpowers are colour-coded by type, so they're easy to scan: **Active** red ▶, **Reactive** teal ↺, **Leadership** gold ★ and **Passive** grey ●. Each power's cost sits in a box on the right.
- Affiliation tags link to the roster filtered by that affiliation, and Previous / Next buttons step through the roster in release order.

## Built with

TypeScript throughout.

- **Frontend:** React 19, React Router 7 and React Bootstrap, built with [Vite](https://vite.dev/).
- **Backend:** a small Node.js / Express API that serves the character data.
- **Checks:** [Vitest](https://vitest.dev/) for tests, and a GitHub Actions workflow that runs every check on each push.

## Run it locally

You need [Node.js](https://nodejs.org/) 22.18 or newer, which runs the TypeScript backend directly.

```bash
npm install
npm install --prefix frontend
npm run dev
```

The site opens at http://localhost:3000, and the API runs at http://localhost:5000.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the API and the site together |
| `npm run server` | Starts only the API, restarting it when the data or backend changes |
| `npm run client` | Starts only the site |
| `npm run check` | Type-check, data check and tests: run this before committing |
| `npm test` | Runs only the tests |
| `npm run build --prefix frontend` | Builds the site for production into `frontend/dist` |

The API has two routes: `/api/characters` returns every character, and `/api/characters/:id` returns one (or a 404 if the id is unknown).

## Project layout

```
backend/
  server.ts            the Express API
  data/characters.ts   every character's data
shared/types.ts        the shape of a character, used by both backend and frontend
frontend/src/
  screens/             the roster and character pages
  components/          header, footer, tiles, list and character art
  roster.ts            search, filter and sort logic
  cardSide.ts          merges a card's injured side over its healthy side
scripts/check-data.ts  data checks TypeScript can't do
docs/TESTING.md        a beginner's guide to the tests
```

## About the data

The data was gathered from the [Atomic Mass Games product gallery](https://www.atomicmassgames.com/mcp-gallery/), AMG's Affiliation List (effective 1 December 2026), the [Marvel: Crisis Protocol Wiki](https://marvelcrisisprotocol.fandom.com/wiki/Releases), stat cards from packs I own, and AMG's published stat card PDFs (August 2026 updates). Only unique characters are listed, not re-release bundles.

- 230 characters have full stats, attacks and superpowers. The other 18, marked `dataStatus: 'stub'`, are waiting for AMG to publish their stat cards and show a "Stats pending" tag.
- Photos are linked from AMG's image server (and, for a few characters, the Asmodee US web store), not copied into the repo. An optional `imageFocus` setting frames one figure in a shared pack photo.
- Only what changes on a card's injured side is stored, in each character's `injured` block.

`npm run check` type-checks the whole project, which catches wrong or missing fields such as an unknown speed or a misspelt attack type. It also checks values TypeScript can't, such as stats out of range or a character id used twice, and runs the tests.

## Tests

Automated tests cover the roster search, filters and sorting, and the healthy / injured stat card merge. Run them with `npm test`. GitHub also runs `npm run check` and a production build on every push; the badge at the top shows whether the latest run passed. See [docs/TESTING.md](docs/TESTING.md) for how they work and how to add your own.

## Changes

See [CHANGELOG.md](CHANGELOG.md) for the version history.

## Disclaimer

This is an unofficial fan project and isn't affiliated with or endorsed by Marvel or Atomic Mass Games. Marvel: Crisis Protocol, its characters and its artwork belong to their respective owners.

## License

The code is released under the [MIT License](LICENSE). It covers this project's own code only: Marvel: Crisis Protocol's characters, names, stat card text and artwork belong to their respective owners and aren't covered.
