import { Link } from "react-router-dom";
import { isYes } from "../utils";

// Compact table view of the roster: name, threat, owned status and affiliations.
// Clicking an affiliation filters the roster by it (onAffiliation).
const RosterList = ({ characters, from, onAffiliation }) => (
  <table className="roster-list">
    <thead>
      <tr>
        <th scope="col">Name</th>
        <th scope="col" className="roster-list__threat">
          Threat
        </th>
        <th scope="col">Owned</th>
        <th scope="col">Affiliations</th>
      </tr>
    </thead>
    <tbody>
      {characters.map((c) => {
        const owned = isYes(c.owned);
        const threat = c.statistics?.points;
        const affiliations = (c.affiliation || []).filter(
          (a) => a && a !== "TBD",
        );
        return (
          <tr key={c.index}>
            <th scope="row" className="roster-list__name">
              <Link to={`/character/${c.index}`} state={{ from }}>
                {c.name}
              </Link>
            </th>
            <td className="roster-list__threat">
              {threat ? (
                <span className="roster-list__threat-value">
                  <small>Threat </small>
                  {threat}
                </span>
              ) : (
                <span
                  className="roster-list__none"
                  title="Threat not published yet"
                >
                  –
                </span>
              )}
            </td>
            <td className="roster-list__owned">
              {owned ? (
                <span className="flag flag--owned">Owned</span>
              ) : (
                <span className="roster-list__not-owned">Not owned</span>
              )}
            </td>
            <td className="roster-list__affiliations">
              {affiliations.length ? (
                <span className="chips">
                  {affiliations.map((a) => (
                    <button
                      key={a}
                      type="button"
                      className="chip chip--small"
                      onClick={() => onAffiliation(a)}
                      title={`Show only ${a}`}
                    >
                      {a}
                    </button>
                  ))}
                </span>
              ) : (
                <span className="roster-list__none">No affiliation listed</span>
              )}
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
);

export default RosterList;
