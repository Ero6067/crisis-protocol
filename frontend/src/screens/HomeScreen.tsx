import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useLocation } from "react-router-dom";
import { Container } from "react-bootstrap";
import Character from "../components/Character";
import RosterList from "../components/RosterList";
import axios from "axios";
import { isYes, compareExpansion, shownAffiliations } from "../utils";
import type { Character as CharacterData } from "../../../shared/types";

type CollectionKey = "all" | "owned" | "painted" | "unpainted" | "wanted";
type SortKey = "expansion" | "name" | "threat-desc" | "threat-asc";
type View = "tiles" | "list";

const COLLECTION_FILTERS: Record<
  CollectionKey,
  { label: string; test: (c: CharacterData) => boolean }
> = {
  all: { label: "Everything", test: () => true },
  owned: { label: "Owned", test: (c) => isYes(c.owned) },
  painted: {
    label: "Owned & painted",
    test: (c) => isYes(c.owned) && isYes(c.painted),
  },
  unpainted: {
    label: "Owned, not painted",
    test: (c) => isYes(c.owned) && !isYes(c.painted),
  },
  wanted: { label: "Don't own yet", test: (c) => !isYes(c.owned) },
};

const SORTS: Record<
  SortKey,
  { label: string; fn: (a: CharacterData, b: CharacterData) => number }
> = {
  expansion: {
    label: "Release order",
    fn: (a, b) => compareExpansion(a.expansion, b.expansion),
  },
  name: { label: "Name (A–Z)", fn: (a, b) => a.name.localeCompare(b.name) },
  "threat-desc": {
    label: "Threat (high → low)",
    fn: (a, b) => (b.statistics.points ?? -1) - (a.statistics.points ?? -1),
  },
  "threat-asc": {
    label: "Threat (low → high)",
    fn: (a, b) => (a.statistics.points ?? 99) - (b.statistics.points ?? 99),
  },
};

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

// Reads a URL parameter as one of a fixed set of keys, falling back when it's missing or unknown.
const oneOf = <K extends string>(
  value: string | null,
  options: Record<K, unknown>,
  fallback: K,
): K =>
  value !== null && Object.hasOwn(options, value) ? (value as K) : fallback;

const HomeScreen = () => {
  const [view, setView] = useState<View>(savedView);
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [params, setParams] = useSearchParams();
  const location = useLocation();

  const q = params.get("q") || "";
  const affiliation = params.get("affiliation") || "";
  const collection = oneOf(params.get("collection"), COLLECTION_FILTERS, "all");
  const sort = oneOf(params.get("sort"), SORTS, "expansion");

  useEffect(() => {
    const fetchCharacters = async () => {
      try {
        const { data } = await axios.get<CharacterData[]>("/api/characters");
        setCharacters(data);
      } catch {
        setError(
          "Could not load characters. Is the backend running on port 5000?",
        );
      } finally {
        setLoading(false);
      }
    };
    fetchCharacters();
  }, []);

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

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return characters
      .filter(COLLECTION_FILTERS[collection].test)
      .filter((c) => !affiliation || c.affiliation.includes(affiliation))
      .filter((c) => {
        if (!needle) return true;
        const hay = [
          c.name,
          c.alias,
          c.expansion,
          ...c.superpowers.map((p) => p.name),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(needle);
      })
      .sort(SORTS[sort].fn);
  }, [characters, q, affiliation, collection, sort]);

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

      {loading ? (
        <div className="loading">Assembling the roster…</div>
      ) : error ? (
        <div className="empty-state panel">
          <h2>Signal lost</h2>
          <p>{error}</p>
        </div>
      ) : (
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
      )}
    </Container>
  );
};

export default HomeScreen;
