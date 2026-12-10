import { useMemo } from "react";
import { useLoaderData, useLocation, useSearchParams } from "react-router";
import { Container } from "react-bootstrap";
import type { tacticsLoader } from "../data";
import { isYes } from "../utils";
import { oneOf } from "../roster";
import ViewToggle, { useSavedView } from "../components/ViewToggle";
import { TacticGrid, TacticList } from "../components/TacticCards";
import { FORMATS, TACTIC_COLLECTIONS, filterTactics } from "../tactics";

// Every Team Tactic card, with owned status and whether it's legal in Standard.
// Search and filters are kept in the URL, like the roster.
const TacticsScreen = () => {
  const cards = useLoaderData<typeof tacticsLoader>();
  const [view, chooseView] = useSavedView("tactics-view");
  const [params, setParams] = useSearchParams();
  // Card pages link back here with the same search and filters.
  const location = useLocation();
  const from = location.pathname + location.search;

  const q = params.get("q") || "";
  const collection = oneOf(params.get("collection"), TACTIC_COLLECTIONS, "all");
  const format = oneOf(params.get("format"), FORMATS, "all");

  const setParam = (key: string, value: string, fallback = "") => {
    const next = new URLSearchParams(params);
    if (!value || value === fallback) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const results = useMemo(
    () => filterTactics(cards, { q, collection, format }),
    [cards, q, collection, format],
  );
  const owned = cards.filter((t) => isYes(t.owned)).length;
  const filtered = q || collection !== "all" || format !== "all";

  return (
    <Container>
      <div className="page-title">
        <h1>Team Tactics</h1>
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
            placeholder="Card name, affiliation, character or effect…"
            value={q}
            onChange={(e) => setParam("q", e.target.value)}
          />
        </div>

        <div className="toolbar__filters">
          <div className="field">
            <label htmlFor="collection">Collection</label>
            <select
              id="collection"
              value={collection}
              onChange={(e) => setParam("collection", e.target.value, "all")}
            >
              {Object.entries(TACTIC_COLLECTIONS).map(([key, f]) => (
                <option key={key} value={key}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="format">Format</label>
            <select
              id="format"
              value={format}
              onChange={(e) => setParam("format", e.target.value, "all")}
            >
              {Object.entries(FORMATS).map(([key, f]) => (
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
        <TacticList cards={results} from={from} />
      ) : (
        <TacticGrid cards={results} from={from} />
      )}
    </Container>
  );
};

export default TacticsScreen;
