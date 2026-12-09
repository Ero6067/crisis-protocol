import { useState, useEffect, useMemo } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { Container } from "react-bootstrap";
import axios from "axios";
import CharacterArt from "../components/CharacterArt";
import { show, speedName, isYes, isStub, compareExpansion } from "../utils";

const typeClass = (type = "") => {
  const t = type.toLowerCase();
  return ["physical", "energy", "mystic"].includes(t) ? t : "";
};

const CharacterScreen = () => {
  const { id } = useParams();
  const location = useLocation();
  const [characters, setCharacters] = useState(null);
  const [error, setError] = useState("");
  // Which side of the stat card to show; only characters with an `injured` block can switch.
  const [side, setSide] = useState("healthy");

  useEffect(() => {
    const fetchCharacters = async () => {
      try {
        const { data } = await axios.get("/api/characters");
        setCharacters(data);
      } catch (e) {
        setError(
          "Could not load characters. Is the backend running on port 5000?",
        );
      }
    };
    fetchCharacters();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    setSide("healthy");
  }, [id]);

  // Prev / next follow release order, like flipping through the binder.
  const { character, prev, next } = useMemo(() => {
    if (!characters) return {};
    const ordered = [...characters].sort((a, b) =>
      compareExpansion(a.expansion, b.expansion),
    );
    const i = ordered.findIndex((c) => c.index === id);
    return {
      character: ordered[i],
      prev: i > 0 ? ordered[i - 1] : null,
      next: i >= 0 && i < ordered.length - 1 ? ordered[i + 1] : null,
    };
  }, [characters, id]);

  const backTo = location.state?.from || "/";

  if (error) {
    return (
      <Container>
        <div className="empty-state panel" style={{ marginTop: "2rem" }}>
          <h2>Signal lost</h2>
          <p>{error}</p>
        </div>
      </Container>
    );
  }

  if (!characters) return <div className="loading">Loading dossier…</div>;

  if (!character) {
    return (
      <Container>
        <Link to="/" className="back-link">
          ← Back to roster
        </Link>
        <div className="empty-state panel">
          <h2>Character not found</h2>
          <p>No character has the ID “{id}”.</p>
        </div>
      </Container>
    );
  }

  const stub = isStub(character);
  // The injured block only lists what differs from the healthy side.
  const inj = !stub && character.injured;
  const injured = Boolean(inj) && side === "injured";
  const s = { ...character.statistics, ...(injured && inj.statistics) };
  const d = { ...character.defence, ...(injured && inj.defence) };
  const changedStat = (key) => injured && inj.statistics?.[key] !== undefined;
  const changedDef = (key) => injured && inj.defence?.[key] !== undefined;
  const affiliations = (character.affiliation || []).filter(
    (a) => a && a !== "TBD",
  );
  const attacks = (injured && inj.attacks) || character.attacks || [];
  const powers = (injured && inj.superpowers) || character.superpowers || [];

  return (
    <Container>
      <Link to={backTo} className="back-link">
        ← Back to roster
      </Link>

      <div className="detail">
        {/* Left: art */}
        <div>
          <div className="detail__art">
            <CharacterArt
              character={character}
              alt={`${character.name} miniature`}
              placeholderSize="8rem"
            />
          </div>
        </div>

        {/* Right: stat card */}
        <div>
          <div className="detail__head">
            <span className="code">{character.expansion}</span>
            <h1>{character.name}</h1>
            {character.alias && <p className="alias">{character.alias}</p>}
          </div>

          <section className="section panel" aria-labelledby="h-collection">
            <h2 id="h-collection">Collection</h2>
            <div className="collection-row">
              <span
                className={`collection-pill owned ${isYes(character.owned) ? "is-yes" : ""}`}
              >
                {isYes(character.owned) ? "✓ Owned" : "Not owned"}
              </span>
              <span
                className={`collection-pill painted ${isYes(character.painted) ? "is-yes" : ""}`}
              >
                {isYes(character.painted) ? "✓ Painted" : "Unpainted"}
              </span>
              {character.baseType && character.baseType !== "TBD" && (
                <span className="collection-pill">
                  {character.baseType} base
                </span>
              )}
            </div>
          </section>

          <section className="section panel" aria-labelledby="h-stats">
            <div className="section__head">
              <h2 id="h-stats">Statistics</h2>
              {inj && (
                <div
                  className="view-toggle"
                  role="group"
                  aria-label="Stat card side"
                >
                  {["healthy", "injured"].map((key) => (
                    <button
                      key={key}
                      type="button"
                      className={`view-toggle__btn view-toggle__btn--${key}`}
                      aria-pressed={side === key}
                      onClick={() => setSide(key)}
                    >
                      {key === "healthy" ? "Healthy" : "Injured"}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {injured && (
              <p className="side-note">
                Injured side. Values that change from the healthy side are
                highlighted
                {inj.attacks || inj.superpowers
                  ? ", and the attacks and superpowers below are the injured versions"
                  : ""}
                .
              </p>
            )}
            {stub ? (
              <p className="pending-note">
                Stats pending. This character's stat card hasn't been entered
                yet.
              </p>
            ) : (
              <>
                <div className="stat-row">
                  <div className="stat stat--threat">
                    <b>{show(s.points)}</b>
                    <span>Threat</span>
                  </div>
                  <div
                    className={`stat ${changedStat("health") ? "is-changed" : ""}`}
                  >
                    <b>{show(s.health)}</b>
                    <span>Stamina</span>
                  </div>
                  <div
                    className={`stat ${changedStat("speed") ? "is-changed" : ""}`}
                  >
                    <b>{show(s.speed)}</b>
                    <span>Speed · {speedName(s.speed)}</span>
                  </div>
                  <div
                    className={`stat ${changedStat("height") ? "is-changed" : ""}`}
                  >
                    <b>{show(s.height)}</b>
                    <span>Size</span>
                  </div>
                </div>

                <h2 style={{ marginTop: "1rem" }}>Defence</h2>
                <div className="def-row">
                  <div
                    className={`stat stat--physical ${changedDef("physical") ? "is-changed" : ""}`}
                  >
                    <b>{show(d.physical)}</b>
                    <span>Physical</span>
                  </div>
                  <div
                    className={`stat stat--energy ${changedDef("energy") ? "is-changed" : ""}`}
                  >
                    <b>{show(d.energy)}</b>
                    <span>Energy</span>
                  </div>
                  <div
                    className={`stat stat--mystic ${changedDef("mystic") ? "is-changed" : ""}`}
                  >
                    <b>{show(d.mystic)}</b>
                    <span>Mystic</span>
                  </div>
                </div>
              </>
            )}
          </section>

          <section className="section panel" aria-labelledby="h-aff">
            <h2 id="h-aff">Affiliations</h2>
            {affiliations.length ? (
              <div className="chips">
                {affiliations.map((a) => (
                  <Link
                    key={a}
                    className="chip"
                    to={`/?affiliation=${encodeURIComponent(a)}`}
                  >
                    {a}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="pending-note">No affiliation listed yet.</p>
            )}
          </section>

          {attacks.length > 0 && (
            <section className="section panel" aria-labelledby="h-attacks">
              <h2 id="h-attacks">
                Attacks
                {injured && inj.attacks && (
                  <span className="side-tag">Injured</span>
                )}
              </h2>
              {attacks.map((att) => (
                <div
                  key={att.name}
                  className={`attack attack--${typeClass(att.type)}`}
                >
                  <div className="attack__top">
                    <div>
                      <span className="attack__name">{att.name}</span>
                      {att.type && (
                        <span
                          className={`attack__type type-${typeClass(att.type)}`}
                        >
                          {att.type}
                        </span>
                      )}
                    </div>
                    <dl className="attack__nums">
                      <div className="attack__num">
                        <dt>Range</dt>
                        <dd>{show(att.range)}</dd>
                      </div>
                      <div className="attack__num">
                        <dt>Strength</dt>
                        <dd>{show(att.damage)}</dd>
                      </div>
                      <div className="attack__num attack__num--power">
                        <dt>Power</dt>
                        <dd>{show(att.cost)}</dd>
                      </div>
                    </dl>
                  </div>
                  {(att.desc || []).length > 0 && (
                    <ul>
                      {att.desc.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </section>
          )}

          {powers.length > 0 && (
            <section className="section panel" aria-labelledby="h-powers">
              <h2 id="h-powers">
                Superpowers
                {injured && inj.superpowers && (
                  <span className="side-tag">Injured</span>
                )}
              </h2>
              {powers.every((p) => typeof p === "string") ? (
                <div className="chips">
                  {powers.map((p) => (
                    <span key={p} className="chip">
                      {p}
                    </span>
                  ))}
                </div>
              ) : (
                powers.map((p) =>
                  typeof p === "string" ? (
                    <div key={p} className="power">
                      <span className="power__name">{p}</span>
                    </div>
                  ) : (
                    <div key={p.name} className="power">
                      <span className="power__name">{p.name}</span>
                      {p.type && <span className="power__tag">{p.type}</span>}
                      {p.cost !== undefined && p.cost !== "" && (
                        <span className="power__tag">Cost {p.cost}</span>
                      )}
                      {p.text && <p>{p.text}</p>}
                    </div>
                  ),
                )
              )}
            </section>
          )}
        </div>
      </div>

      <nav className="prev-next" aria-label="Browse characters">
        {prev ? (
          <Link
            to={`/character/${prev.index}`}
            state={location.state}
            className="panel prev"
          >
            <small>← Previous · {prev.expansion}</small>
            <span>{prev.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            to={`/character/${next.index}`}
            state={location.state}
            className="panel next"
          >
            <small>Next · {next.expansion} →</small>
            <span>{next.name}</span>
          </Link>
        )}
      </nav>
    </Container>
  );
};

export default CharacterScreen;
