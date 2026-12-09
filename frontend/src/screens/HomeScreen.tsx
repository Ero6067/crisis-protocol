import { useState, useMemo } from "react";
import { useSearchParams, useLocation } from "react-router";
import { Container } from "react-bootstrap";
import Character from "../components/Character";
import RosterList from "../components/RosterList";
import { useCharacters } from "../data";
import { shownAffiliations } from "../utils";
import {
  COLLECTION_FILTERS,
  SORTS,
  oneOf,
  filterRoster,
  type CollectionKey,
} from "../roster";

type View = "tiles" | "list";

const TITLES: Record<CollectionKey, [title: string, subtitle: string]> = {
  all: ["Roster", "Every released character"],
  owned: ["My Collection", "Miniatures on your shelf"],
  painted: ["Painted", "Table-ready and looking good"],
  unpainted: ["Paint Queue", "Owned but still grey plastic"],
  wanted: ["Wishlist", "Characters you don't own yet"],
};

// Tiles or list. The choice is remembered in the browser between visits.
const VIEWS: { key: View; label: string }[] = [
  { key: "tiles", label: "Tiles" },
  { key: "list", label: "List" },
];
const VIEW_KEY = "roster-view";
const savedView = (): View => {
  try {
    return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "tiles";
  } catch {
    return "tiles";
  }
};

const HomeScreen = () => {
  const [view, setView] = useState<View>(savedView);
  const characters = useCharacters();
  const [params, setParams] = useSearchParams();
  const location = useLocation();

  const q = params.get("q") || "";
  const affiliation = params.get("affiliation") || "";
  const collection = oneOf(params.get("collection"), COLLECTION_FILTERS, "all");
  const sort = oneOf(params.get("sort"), SORTS, "expansion");

  const chooseView = (next: View) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // storage blocked (e.g. private mode): the choice just isn't remembered
    }
  };

  const setParam = (key: string, value: string, fallback = "") => {
    const next = new URLSearchParams(params);
    if (!value || value === fallback) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const affiliations = useMemo(
    () => [...new Set(characters.flatMap(shownAffiliations))].sort(),
    [characters],
  );

  const results = useMemo(
    () => filterRoster(characters, { q, affiliation, collection, sort }),
    [characters, q, affiliation, collection, sort],
  );

  const filtered =
    q || affiliation || collection !== "all" || sort !== "expansion";
  const [title, subtitle] = TITLES[collection];
  const from = location.pathname + location.search;

  return (
    <Container>
      <div className="page-title">
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>

      <form
        className="toolbar panel"
        role="search"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="field field--search">
          <label htmlFor="q">Search</label>
          <input
            id="q"
            type="search"
            placeholder="Name, alias, pack (CP23) or superpower…"
            value={q}
            onChange={(e) => setParam("q", e.target.value)}
          />
        </div>

        <div className="toolbar__filters">
          <div className="field">
            <label htmlFor="affiliation">Affiliation</label>
            <select
              id="affiliation"
              value={affiliation}
              onChange={(e) => setParam("affiliation", e.target.value)}
            >
              <option value="">All affiliations</option>
              {affiliations.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="collection">Collection</label>
            <select
              id="collection"
              value={collection}
              onChange={(e) => setParam("collection", e.target.value, "all")}
            >
              {Object.entries(COLLECTION_FILTERS).map(([key, f]) => (
                <option key={key} value={key}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="sort">Sort by</label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setParam("sort", e.target.value, "expansion")}
            >
              {Object.entries(SORTS).map(([key, s]) => (
                <option key={key} value={key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>

      <>
        <div className="result-bar" aria-live="polite">
          <span>
            Showing <strong>{results.length}</strong> of{" "}
            <strong>{characters.length}</strong> characters
          </span>
          <div className="result-bar__actions">
            {filtered && (
              <button
                type="button"
                className="btn-clear"
                onClick={() => setParams({}, { replace: true })}
              >
                Clear filters
              </button>
            )}
            <div
              className="view-toggle"
              role="group"
              aria-label="Roster layout"
            >
              {VIEWS.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  className="view-toggle__btn"
                  aria-pressed={view === v.key}
                  onClick={() => chooseView(v.key)}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!results.length ? (
          <div className="empty-state panel">
            <h2>No heroes (or villains) found</h2>
            <p>Try a different search or clear the filters.</p>
          </div>
        ) : view === "list" ? (
          <div className="panel roster-list-wrap">
            <RosterList
              characters={results}
              from={from}
              onAffiliation={(a) => setParam("affiliation", a)}
            />
          </div>
        ) : (
          <div className="roster-grid">
            {results.map((character) => (
              <Character
                key={character.index}
                character={character}
                from={from}
              />
            ))}
          </div>
        )}
      </>
    </Container>
  );
};

export default HomeScreen;
