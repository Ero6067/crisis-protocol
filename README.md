# Crisis Protocol

A collection tracker and character reference for **Marvel: Crisis Protocol** (MCP), the miniatures game by Atomic Mass Games.

It lists every released character with its stats, affiliations and superpowers, along with which miniatures I own and have painted.

## Features

- Browse every released MCP character, with the pack (expansion) it came from
- Character detail pages: Stamina, speed, size, defences, affiliations and attacks
- Collection tracking: `owned` and `painted` for each character
- A small JSON API serving the character data

## Tech stack

| Part | Built with |
|---|---|
| Frontend | React 17, React Router 6, React Bootstrap, axios |
| Backend | Node.js, Express (ES modules) |
| Data | A JavaScript array in `backend/data/characters.js` |
| Dev tools | nodemon, concurrently |

## Project structure

```
crisis-protocol/
├── backend/
│   ├── server.js              # Express API (port 5000)
│   └── data/
│       ├── characters.js      # All character data
│       └── attacks.js         # Attack index (work in progress)
├── frontend/
│   ├── public/images/home/    # Character images
│   └── src/
│       ├── App.js             # Routes
│       ├── components/        # Header, Footer, Character card
│       └── screens/           # HomeScreen (list), CharacterScreen (detail)
└── package.json               # Backend deps + dev scripts
```

## Getting started

You need [Node.js](https://nodejs.org/) (LTS) installed.

```bash
git clone https://github.com/Ero6067/crisis-protocol.git
cd crisis-protocol
npm install
npm install --prefix frontend
npm run dev
```

`npm run dev` starts both halves at once:

- API: http://localhost:5000
- Website: http://localhost:3000. The frontend forwards `/api` requests to the backend.

To run them separately, use `npm run server` for the backend and `npm run client` for the frontend.

## API

| Method | Route | Returns |
|---|---|---|
| GET | `/api/characters` | Every character |
| GET | `/api/characters/:id` | One character, looked up by its `index` (e.g. `/api/characters/baron-zemo`) |

## Character data format

Each entry in `backend/data/characters.js` looks like this:

```js
{
  index: 'baron-zemo',          // unique ID, used in URLs
  name: 'Baron Zemo',
  alias: 'Helmut Zemo',
  statistics: { health: 5, speed: 'L', height: 2, points: 3 },   // speed: S / M / L
  defence: { physical: 3, energy: 3, mystic: 2 },
  affiliation: ['Cabal'],
  attacks: [ /* name, range, damage, cost, type, desc, special */ ],
  superpowers: [ /* names, or objects with name/type/cost/text */ ],
  baseType: '35mm',             // 35mm / 50mm / 65mm
  image: 'images/home/CP01_BaronZemo.jpg',
  painted: 'no',                // 'yes' / 'no'
  owned: 'yes',                 // 'yes' / 'no'
  expansion: 'CP01',            // pack code
}
```

**Stub entries.** Characters marked `dataStatus: 'stub'` have their name and expansion filled in, but their stats are still `null` until they're copied from the stat card. Search the file for `dataStatus: 'stub'` to find them. Remove the marker once an entry is complete.

**Affiliation names** use the official spellings: `Asgard`, `Criminal Syndicate`, `Brotherhood of Mutants`, `X-Force`, `Uncanny X-Men`, and so on.

## Data sources

- [Atomic Mass Games product gallery](https://www.atomicmassgames.com/mcp-gallery/): official pack contents
- [Marvel: Crisis Protocol Wiki, Releases](https://marvelcrisisprotocol.fandom.com/wiki/Releases): numbering of older, out-of-print packs
- Stat cards from packs I own

The list covers unique characters only. Affiliation packs, starter sets and other bundles that re-release existing characters aren't listed separately.

## Known issues / to do

- [ ] Fill in stats for the stub characters
- [ ] Character cards link with `character._id`, but the data uses `index`, so the links don't reach the detail page
- [ ] On the detail page, the Threat (DNA icon) column shows `height` instead of `points`
- [ ] Split attacks out of `superpowers` for the characters that still list them together
- [ ] Some newer packs and out-of-print releases may still be missing

## Disclaimer

This is an unofficial fan project and isn't affiliated with or endorsed by Marvel or Atomic Mass Games. Marvel: Crisis Protocol, its characters and its artwork belong to their respective owners.

## License

MIT
