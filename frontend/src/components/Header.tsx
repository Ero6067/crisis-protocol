import { useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router";
import ThemeToggle from "./ThemeToggle";

const Header = () => {
  const { pathname, search } = useLocation();
  const ref = useRef<HTMLElement>(null);

  // Share the header's real height (it grows when the nav wraps) as --header-h,
  // so the pinned roster toolbar always sits just below it.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const update = () =>
      document.documentElement.style.setProperty(
        "--header-h",
        `${el.offsetHeight}px`,
      );
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const params = new URLSearchParams(search);
  const collection =
    pathname === "/" ? params.get("collection") || "all" : null;

  // Roster views are the same page with a different collection filter.
  const tab = (key: string) => (collection === key ? "active" : "");

  return (
    <header className="site-header" ref={ref}>
      <div className="container site-header__inner">
        <Link
          to="/"
          className="brand"
          aria-label="Crisis Protocol roster, home"
        >
          <span className="brand__badge">MCP</span>
          <span className="brand__title">
            Crisis <span>Protocol</span> Roster
          </span>
        </Link>

        <div className="site-header__actions">
          <nav className="main-nav" aria-label="Main">
            <NavLink to="/" className={() => tab("all")}>
              <span>Roster</span>
            </NavLink>
            <NavLink to="/?collection=owned" className={() => tab("owned")}>
              <span>My Collection</span>
            </NavLink>
            <NavLink to="/?collection=wanted" className={() => tab("wanted")}>
              <span>Wishlist</span>
            </NavLink>
            <NavLink to="/tactics">
              <span>Team Tactics</span>
            </NavLink>
            <NavLink to="/crisis">
              <span>Crisis Cards</span>
            </NavLink>
            <NavLink to="/builder">
              <span>List Builder</span>
            </NavLink>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};

export default Header;
