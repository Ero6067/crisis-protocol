# Crisis Protocol Roster

[![Check](https://github.com/Ero6067/crisis-protocol/actions/workflows/check.yml/badge.svg)](https://github.com/Ero6067/crisis-protocol/actions/workflows/check.yml)

A collection tracker and character reference for **Marvel: Crisis Protocol**, the tabletop miniatures game by Atomic Mass Games.

It lists every released character (248 so far) with its pack, stats, affiliations, attacks and superpowers, and tracks which miniatures I own and have painted. You can search the whole roster, filter it by affiliation or collection status, and open any character for a full stat-card view, with a switch between the card's healthy and injured sides. Quick views show My Collection, the Paint Queue (owned but unpainted) and a Wishlist.

**Built with:** TypeScript throughout. React, React Router and React Bootstrap on the frontend, built with [Vite](https://vite.dev/), and a Node.js / Express API serving the character data.

## Run it locally

You need [Node.js](https://nodejs.org/) 22.18 or newer, which runs the TypeScript backend directly.

```bash
npm install
npm install --prefix frontend
npm run dev
```

The site opens at http://localhost:3000, and the API runs at http://localhost:5000.

## About the data

The character data lives in `backend/data/characters.ts`, and its shape is defined in `shared/types.ts`. It was gathered from the [Atomic Mass Games product gallery](https://www.atomicmassgames.com/mcp-gallery/), the [Marvel: Crisis Protocol Wiki](https://marvelcrisisprotocol.fandom.com/wiki/Releases), stat cards from packs I own, and AMG's published stat card PDFs (August 2026 updates). Only unique characters are listed, not re-release bundles. Characters marked `dataStatus: 'stub'` still need their stats entered.

Before committing, run `npm run check`. It type-checks the whole project, which catches wrong or missing fields such as an unknown speed or a misspelt attack type, checks data values TypeScript can't, such as stats out of range or a character id used twice, and runs the tests.

## Tests

Automated tests cover the roster filters and the healthy / injured stat card merge. Run them with `npm test`. GitHub also runs `npm run check` and a production build on every push; the badge at the top shows whether the latest run passed. See [docs/TESTING.md](docs/TESTING.md) for how they work and how to add your own.

## Changes

See [CHANGELOG.md](CHANGELOG.md) for the version history.

## Disclaimer

This is an unofficial fan project and isn't affiliated with or endorsed by Marvel or Atomic Mass Games. Marvel: Crisis Protocol, its characters and its artwork belong to their respective owners.

## License

MIT
