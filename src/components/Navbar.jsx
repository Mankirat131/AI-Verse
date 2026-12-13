import { Link, NavLink } from "react-router-dom";

// NavLink gives us isActive, so the current page can be highlighted
const linkClass = ({ isActive }) => (isActive ? "active" : undefined);

function Navbar() {
  return (
    <nav className="navbar" aria-label="Main navigation">
      <div className="navbar-inner">
        <Link to="/" className="logo">
          <span>◇</span> AI-VERSE
        </Link>

        <div className="nav-links">
          {/* "end" stops Discover from staying active on every page */}
          <NavLink to="/" end className={linkClass}>Discover</NavLink>
          <NavLink to="/search" className={linkClass}>🔍 Search</NavLink>
          <NavLink to="/categories" className={linkClass}>Categories</NavLink>
          <NavLink to="/compare" className={linkClass}>Compare</NavLink>
          <NavLink to="/models" className={linkClass}>Models</NavLink>
          <NavLink to="/recommendations" className={linkClass}>Recommendations</NavLink>
        </div>

        <div className="nav-actions">
          <Link to="/search" className="search" aria-label="Search tools">⌕</Link>
          <Link to="/login" className="login">Log in</Link>
          <Link to="/search" className="cta">Explore AI</Link>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;