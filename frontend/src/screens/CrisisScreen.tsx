import { useMemo, type ReactNode } from "react";
import { Link, useLoaderData, useLocation, useParams } from "react-router";
import { Container } from "react-bootstrap";
import type { crisisLoader } from "../data";
import { isYes } from "../utils";
import { crisisNeighbours } from "../crisis";
import { CrisisTypeBadge } from "../components/CrisisCards";
import { FormatTag } from "../components/TacticCards";
import type { CrisisCard } from "../../../shared/types";

interface LocationState {
  from?: string;
}

/** Where a card's details were copied from, in words. */
const sourceNote = (c: CrisisCard) =>
  c.source === "Crisis Cards 2022"
    ? "Details from AMG's Crisis Cards 2022 print-and-play document."
    : c.source === "CA23 product page"
      ? "Text read from the card images on AMG's Operation: Zero Tolerance product page."
      : c.source === "War of Kings preview"
        ? "Text read from the card images in AMG's War of Kings preview article."
        : c.source === "Cerebro card image"
          ? "Text read from the card image in the Cerebro fan builder (cerebromcp.com)."
          : c.source
            ? `Details from ${c.source}.`
            : null;

/** Setup, Scoring or Rules: the card's text, or a note when it hasn't been entered yet. */
const TextSection = ({
  id,
  title,
  text,
  children,
}: {
  id: string;
  title: string;
  text?: string;
  children?: ReactNode;
}) => (
  <section className="section panel" aria-labelledby={id}>
    <h2 id={id}>{title}</h2>
    {text ? (
      <div className="tactic-detail__text crisis-detail__text">
        {/* Each rule on the card is its own paragraph; the data joins them with " • ". */}
        {text.split(" • ").map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    ) : (
      <p className="pending-note">Not entered yet.</p>
    )}
    {children}
  </section>
);

// One Crisis Card: owned status, type, Threat, setup, scoring and rules.
// Previous / Next step through the cards in name order, like the Crisis Cards page.
const CrisisScreen = () => {
  const { id } = useParams<"id">();
  const location = useLocation();
  const cards = useLoaderData<typeof crisisLoader>();

  const { card, prev, next } = useMemo(
    () => crisisNeighbours(cards, id),
    [cards, id],
  );

  const backTo = (location.state as LocationState | null)?.from || "/crisis";

  if (!card) {
    return (
      <Container>
        <Link to="/crisis" className="back-link">
          ← Back to Crisis Cards
        </Link>
        <div className="empty-state panel">
          <h2>Card not found</h2>
          <p>No Crisis Card has the ID “{id}”.</p>
        </div>
      </Container>
    );
  }

  const owned = isYes(card.owned);
  const source = sourceNote(card);
  const hasDetails = Boolean(card.setup);

  return (
    <Container>
      <Link to={backTo} className="back-link">
        ← Back to Crisis Cards
      </Link>

      <div className="tactic-detail">
        <div className="detail__head">
          {card.pack && <span className="code">{card.pack}</span>}
          <h1>{card.name}</h1>
          <p className="alias">Crisis Card</p>
        </div>

        <section className="section panel" aria-labelledby="h-collection">
          <h2 id="h-collection">Collection</h2>
          <div className="collection-row">
            <span className={`collection-pill owned ${owned ? "is-yes" : ""}`}>
              {owned ? "✓ Owned" : "Not owned"}
            </span>
            <FormatTag standard={card.standard} />
          </div>
        </section>

        <section className="section panel" aria-labelledby="h-card">
          <h2 id="h-card">Card</h2>
          <dl className="tactic-facts">
            <div>
              <dt>Type</dt>
              <dd>
                {card.type ? (
                  <CrisisTypeBadge type={card.type} />
                ) : (
                  <span className="pending-note">Not entered yet</span>
                )}
              </dd>
            </div>
            <div>
              <dt>Threat</dt>
              <dd>
                {card.threat ?? (
                  <span className="pending-note">Not entered yet</span>
                )}
              </dd>
            </div>
            {hasDetails && (
              <div>
                <dt>Map</dt>
                <dd>{card.map ? `Map ${card.map}` : "Printed on the card"}</dd>
              </div>
            )}
            {card.pack && (
              <div>
                <dt>Pack</dt>
                <dd>{card.pack}</dd>
              </div>
            )}
          </dl>
        </section>

        {hasDetails ? (
          <>
            <TextSection id="h-setup" title="Setup" text={card.setup} />
            <TextSection id="h-scoring" title="Scoring" text={card.scoring} />
            <TextSection id="h-rules" title="Rules" text={card.rules}>
              {source && <p className="tactic-detail__source">{source}</p>}
            </TextSection>
          </>
        ) : (
          <section className="section panel" aria-labelledby="h-effect">
            <h2 id="h-effect">Setup and scoring</h2>
            <p className="pending-note">
              This card's details aren't on AMG's website yet.
            </p>
          </section>
        )}
      </div>

      <nav className="prev-next" aria-label="Browse Crisis Cards">
        {prev ? (
          <Link
            to={`/crisis/${prev.index}`}
            state={location.state}
            className="panel prev"
          >
            <small>← Previous</small>
            <span>{prev.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to={`/crisis/${next.index}`}
            state={location.state}
            className="panel next"
          >
            <small>Next →</small>
            <span>{next.name}</span>
          </Link>
        )}
      </nav>
    </Container>
  );
};

export default CrisisScreen;
