# Testing guide

This project has automated tests for two pieces of logic that are easy to break without noticing: the roster filters and the healthy / injured stat card merge. This guide explains what the tests are, how to run them, and how to add your own.

## What a test is

A test is a small program that runs a piece of your code with known input and checks the result. For example:

```ts
it("'wanted' (Don't own yet) keeps characters you don't own", () => {
  expect(names(roster, { collection: "wanted" })).toEqual(["Magneto"]);
});
```

This says: given a roster of Storm (owned), Cyclops (owned) and Magneto (not owned), the "Don't own yet" filter should return only Magneto. If someone later changes the filter and it starts returning Storm too, this test fails and tells you exactly which behaviour broke.

The value of tests is that they check everything, every time, in under a second. Clicking through every filter combination in the browser after each change isn't realistic; running `npm test` is.

## Running the tests

From the project root:

```bash
npm test
```

You'll see something like:

```
 Test Files  3 passed (3)
      Tests  59 passed (59)
```

While you're changing code, watch mode reruns the tests every time you save a file:

```bash
cd frontend
npm run test:watch
```

Press `q` to stop it.

`npm run check` runs everything: the type-check, the data check, then the tests. Run it before committing.

## When a test fails

Vitest shows which test failed, what it expected and what it got. For example, if the unpainted filter forgot to check that a character is owned:

```
FAIL  src/roster.test.ts > collection filters > 'unpainted' keeps owned characters that aren't painted

- Expected
+ Received

  [
    "Cyclops",
+   "Magneto",
  ]
```

Lines starting with `-` are what the test expected, and lines starting with `+` are what the code actually returned. Here Magneto appeared as unpainted even though you don't own him.

A failing test means one of two things:

- **The code has a bug.** Fix the code.
- **You changed the behaviour on purpose.** Then the test is out of date: update it to describe the new behaviour.

Never "fix" a failing test by deleting it unless the behaviour it checks no longer exists.

## Where the tests are

| File | What it does |
|---|---|
| `frontend/src/roster.ts` | The roster filters, search, sorting, and reading filter values from the URL. |
| `frontend/src/roster.test.ts` | Tests for `roster.ts`. |
| `frontend/src/cardSide.ts` | Works out what a stat card shows on its healthy or injured side. |
| `frontend/src/cardSide.test.ts` | Tests for `cardSide.ts`. |
| `frontend/src/tactics.ts` | The Team Tactics search and filters, and each card page's Previous / Next. |
| `frontend/src/tactics.test.ts` | Tests for `tactics.ts`. |
| `frontend/src/test/makeCharacter.ts` | A helper that builds a fake character for tests. |

Test files sit next to the code they test and end in `.test.ts`. Vitest finds them automatically.

The logic lives in its own files, separate from the React screens, on purpose. A plain function that takes data in and returns data out is easy to test: no browser, no server, no clicking. The screens (such as `HomeScreen.tsx`, `CharacterScreen.tsx` and `TacticScreen.tsx`) just call these functions and display the result.

## How a test file is built

```ts
import { describe, it, expect } from "vitest";
import { cardSide } from "./cardSide";
import { makeCharacter } from "./test/makeCharacter";

describe("a character without an injured side", () => {
  const plain = makeCharacter();

  it("has no injured side to switch to", () => {
    expect(cardSide(plain, "healthy").hasInjuredSide).toBe(false);
  });
});
```

- **`import ... from "vitest"`** brings in the testing tools.
- **`describe("...", () => { ... })`** groups related tests under a heading. It's optional, but it makes the output easier to read.
- **`it("...", () => { ... })`** is one test. Write its name as a plain sentence describing what *should* happen. When it fails, that sentence is what you'll read.
- **`expect(actual)`** starts a check, followed by a *matcher* that says what you expect:
  - `.toBe(x)` for simple values: numbers, text, `true` / `false`.
  - `.toEqual(x)` for lists and objects. It compares their contents, not whether they're the same object.

### Fake characters

`makeCharacter()` builds a complete, valid character with default values, so a test only has to spell out what matters to it:

```ts
const magneto = makeCharacter({ name: "Magneto", owned: "no" });
```

Everything else (stats, attacks, pack code and so on) gets a sensible default. This keeps each test short and makes it obvious which fields the test is about.

Most tests use small, made-up rosters rather than the real data, because the real data changes as you add characters and update your collection. A test that said "100 characters are unpainted" would break every time you painted a model. A few tests at the end of `roster.test.ts` do use the real roster, but only check things that should always be true, such as "painted plus unpainted equals owned".

## Adding a test

Say you add a new collection filter, "painted but not owned" for models you painted for a friend. You'd add it to `COLLECTION_FILTERS` in `roster.ts`, then add a test in `roster.test.ts`, inside the `describe("collection filters", ...)` block:

```ts
it("'gifted' keeps painted characters you don't own", () => {
  const gift = makeCharacter({ name: "Gift", owned: "no", painted: "yes" });
  expect(names([...roster, gift], { collection: "gifted" })).toEqual(["Gift"]);
});
```

Then run `npm test`.

A good habit: after writing a new test, break the code on purpose for a moment (for example, change `"yes"` to `"no"` in the new filter) and check the test fails. A test that passes no matter what isn't testing anything.

### What's worth testing

Test logic where a mistake would be easy to make and hard to spot: filters, sorting, calculations and rules like "stubs never show an injured side". Don't bother testing things that are obvious at a glance, like a heading's text.

## What these tests don't cover

These are *unit tests*: they check functions on their own. They don't open a browser, so they won't catch a button that's wired to the wrong function, or a layout problem. The type-check (`npm run typecheck`) catches many wiring mistakes, and looking at the app is still the way to check how it looks.

If you later want tests that click through the real pages, the usual tools are [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/), which renders components inside Vitest, and [Playwright](https://playwright.dev/), which drives a real browser.

## Learn more

- [Vitest guide](https://vitest.dev/guide/)
- [List of `expect` matchers](https://vitest.dev/api/expect.html)
