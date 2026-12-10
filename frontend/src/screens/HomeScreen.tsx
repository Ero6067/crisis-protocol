import { useMemo } from "react";
import { useSearchParams, useLocation } from "react-router";
import { Container } from "react-bootstrap";
import Character from "../components/Character";
import RosterList from "../components/RosterList";
import ViewToggle, { useSavedView } from "../components/ViewToggle";
import { useCharacters } from "../data";
import { shownAffiliations } from "../utils";
import {
  COLLECTION_FILTERS,
  SORTS,
  oneOf,
  filterRoster,
  type CollectionKey,
} from "../roster";

const TITLES: Record<CollectionKey, [title: string, subtitle: string]> = {
  all: ["Roster", "Every released character"],
  owned: ["My Collection", "Miniatures on your shelf"],
  painted: ["Painted", "Table-ready and looking good"],
  unpainted: ["Unpainted", "Owned but still grey plastic"],
  wanted: ["Wishlist", "Characters you don't own yet"],
};

const HomeScreen = () => {
  const [view, chooseView] = useSavedView("roster-view");
  const characters = useCharacters();
  const [params, setParams] = useSearchParams();
  const location = useLocation();

  const q = params.get("q") || "";
  const affiliation = params.get("affiliation") || "";
  const collection = oneOf(params.get("collection"), COLLECTION_FILTERS, "all");
  const leadership = params.get("leadership") === "yes";
  const sort = oneOf(params.get("sort"), SORTS, "expansion");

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
    () =>
      filterRoster(characters, { q, affiliation, collection, leadership, sort }),
    [characters, q, affiliation, collection, leadership, sort],
  );

  const filtered =
    q ||
    affiliation ||
    collection !== "all" ||
    leadership ||
    sort !== "expansion";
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
            <label htmlFor="leadership">Leadership</label>
            <select
              id="leadership"
              value={leadership ? "yes" : ""}
              onChange={(e) => setParam("leadership", e.target.value)}
            >
              <option value="">Any character</option>
              <option value="yes">Has a Leadership</option>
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
            <ViewToggle
              view={view}
              onChange={chooseView}
              label="Roster layout"
            />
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
