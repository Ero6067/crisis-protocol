import { useMemo } from "react";
import { useLoaderData, useLocation, useSearchParams } from "react-router";
import { Container } from "react-bootstrap";
import type { crisisLoader } from "../data";
import { isYes } from "../utils";
import { oneOf } from "../roster";
import ViewToggle, { useSavedView } from "../components/ViewToggle";
import { CrisisGrid, CrisisList } from "../components/CrisisCards";
import { CRISIS_COLLECTIONS, CRISIS_TYPES, filterCrisis } from "../crisis";

// Every Crisis Card (Standard, plus two Extended only), with owned status, type and Threat.
// Search and filters are kept in the URL, like the Team Tactics page.
const CrisisCardsScreen = () => {
  const cards = useLoaderData<typeof crisisLoader>();
  const [view, chooseView] = useSavedView("crisis-view");
  const [params, setParams] = useSearchParams();
  // Card pages link back here with the same search and filters.
  const location = useLocation();
  const from = location.pathname + location.search;

  const q = params.get("q") || "";
  const collection = oneOf(params.get("collection"), CRISIS_COLLECTIONS, "all");
  const type = oneOf(params.get("type"), CRISIS_TYPES, "all");

  const setParam = (key: string, value: string, fallback = "") => {
    const next = new URLSearchParams(params);
    if (!value || value === fallback) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const results = useMemo(
    () => filterCrisis(cards, { q, collection, type }),
    [cards, q, collection, type],
  );
  const owned = cards.filter((c) => isYes(c.owned)).length;
  const filtered = q || collection !== "all" || type !== "all";

  return (
    <Container>
      <div className="page-title">
        <h1>Crisis Cards</h1>
        <p>
          {owned} of {cards.length} cards owned
        </p>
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
            placeholder="Card name, token, rule or pack…"
            value={q}
            onChange={(e) => setParam("q", e.target.value)}
          />
        </div>

        <div className="toolbar__filters">
          <div className="field">
            <label htmlFor="type">Type</label>
            <select
              id="type"
              value={type}
              onChange={(e) => setParam("type", e.target.value, "all")}
            >
              {Object.entries(CRISIS_TYPES).map(([key, f]) => (
                <option key={key} value={key}>
                  {f.label}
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
              {Object.entries(CRISIS_COLLECTIONS).map(([key, f]) => (
                <option key={key} value={key}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </form>

      <div className="result-bar" aria-live="polite">
        <span>
          Showing <strong>{results.length}</strong> of{" "}
          <strong>{cards.length}</strong> cards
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
          <ViewToggle view={view} onChange={chooseView} label="Card layout" />
        </div>
      </div>

      {!results.length ? (
        <div className="empty-state panel">
          <h2>No cards found</h2>
          <p>Try a different search or clear the filters.</p>
        </div>
      ) : view === "list" ? (
        <CrisisList cards={results} from={from} />
      ) : (
        <CrisisGrid cards={results} from={from} />
      )}
    </Container>
  );
};

export default CrisisCardsScreen;
