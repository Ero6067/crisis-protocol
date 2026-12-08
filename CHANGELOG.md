# Changelog

All notable changes to this project are recorded here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/):

- **Major** (X.0.0): redesigns or changes to how the app is built or run
- **Minor** (0.X.0): new features, pages or batches of characters
- **Patch** (0.0.X): fixes, data corrections and small tweaks

## [2.2.0] - 2026-12-08

### Added
- The 11 characters from the Earth's Mightiest Core Set (CP143, 2023): The Black Widow, Invincible Iron Man, Captain America, First Avenger, Spectacular Spider-Man, Winter Soldier, Operative, Captain Marvel, Cosmic Avenger, Doc Ock, Sinister Scientist, Red Skull, Master of the World, Crossbones, Merciless Merc, Baron Helmut Zemo and Ultron, Metal Tyrant. Each has its own name and stat card, so they are new versions, not re-releases. They're added as stubs (name, alias and pack code) until their stat cards are entered.

### Fixed
- The image placeholder skips a leading "The", so The Black Widow shows "BW" instead of "TB"

### Notes
- These were left out in 1.1.0 because core sets were treated as bundles. The starter sets and affiliation packs were checked again, and every character in them is already listed.

## [2.1.1] - 2026-12-08

### Fixed
- The roster's search and filter bar no longer overflows its panel on tablet-sized screens. The search box sits on its own row, the three dropdowns stay together as a group, and on phones everything stacks into one column.
- The pinned filter bar now sits just below the header even when the header's tabs wrap onto a second line. It is only pinned on wide screens (1100px and up).

## [2.1.0] - 2026-12-08

### Added
- Full stats, attacks and superpowers (from the official stat cards) and photos for 5 characters: Blue Marvel, Spectrum, Mephisto, Shang-Chi and Silver Sable
- Characters can use a linked image address (`https://…`) as well as a local file. New photos are loaded from Atomic Mass Games' image server, not copied into the repo.
- An optional `imageFocus: { x, y, zoom }` setting that frames one figure in a shared pack photo
- A shared `CharacterArt` component for the card and detail-page images

### Changed
- Images load with `referrerPolicy="no-referrer"`
- "Mephisto" is renamed to "Mephisto, Lord of Temptation" to match his stat card

### Fixed
- A missing or broken image now shows the character's initials instead of a broken-image icon

## [2.0.0] - 2026-12-08

The site was redesigned with a comic-panel / tabletop stat-card look, and navigation was added.

### Added
- Search on the roster by name, alias, pack code or superpower
- Affiliation and collection filters, and sorting by release order, name or Threat
- Filters are saved in the URL, so "Back to roster" returns to the same filtered list and views can be bookmarked
- Header tabs for Roster, My Collection, Paint Queue (owned but unpainted) and Wishlist (not owned)
- Previous / Next buttons on character pages, in release order
- Affiliation tags on character pages link to the roster filtered by that affiliation
- A "Stats pending" tag and an initials placeholder for characters without stats or art yet
- Loading, error and "not found" messages
- A shared helper module (`frontend/src/utils.js`)

### Changed
- New visual theme: a dark halftone background, Bebas Neue / Barlow fonts, cut-corner panels, and colour-coded Threat and defences (Physical red, Energy cyan, Mystic violet)
- Character cards show art, a Threat badge, Owned / Painted tags and a stamina and defence strip
- The character page is laid out like a stat card, with statistics, defence, affiliations, attacks and full superpower text
- Layout works on phones; on small screens the header scrolls away instead of staying pinned
- Removed the duplicate page container in `App.js`

### Fixed
- Character cards linked to `/character/undefined` (they used `_id`; the data uses `index`)
- The character page crashed while its data was loading
- The Threat column on the character page showed Size instead of Threat
- Header links pointed to pages that don't exist (`/home`, `/characters`, `/login`)

## [1.1.0] - 2026-12-07

### Added
- 111 released characters missing from the list (CP51 – CP245, the Rival Panels characters, CA23 Prime Sentinels and MCP09). They have names, aliases and pack codes; their stats are `null` and they're marked `dataStatus: 'stub'` until the stat cards are entered.
- A full README

### Notes
- Only unique characters are listed. Affiliation packs, starter sets and other bundles that re-release existing characters are left out.

## [1.0.1] - 2026-12-07

### Fixed
- Standardised affiliation names: `Asgard`, `Criminal Syndicate`, `Brotherhood of Mutants`, `X-Force`, `Uncanny X-Men`
- Spelling in superpowers, aliases and rules text (e.g. "Speedster", "Freedom Force", "Felicia Hardy", "followed", "within")
- Character IDs: `drax-the-destroyer`, `sabretooth`, `honey-badger`
- Ronan's `painted` value (`'nyes'` changed to `'yes'`)
- Renamed `CP32_Taskmaser.png` to `CP32_Taskmaster.png` and updated its reference

### Removed
- The unused copy of `characters.js` in the frontend; the site reads data from the backend API

## [1.0.0] - 2022-01-31

The first working version (built December 2021 to January 2022).

### Added
- Character data for packs CP01 – CP71: stats, defences, affiliations, superpowers and collection status
- React frontend with a character list page and a character detail page, plus a header and footer built with React Bootstrap and Font Awesome
- Character images for every pack
- Express backend serving `/api/characters` and `/api/characters/:id`, using ES modules
