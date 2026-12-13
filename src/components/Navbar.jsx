import { Link } from 'react-router-dom';

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">
          <span>◇</span> AI-VERSE
        </Link>

        <div className="nav-links">
          <Link to="/">Discover</Link>
          <Link to="/search">🔍 Search </Link>
          <Link to="/categories">Categories</Link>
          <Link to="/compare">Compare</Link>
           <Link to="/models">Models</Link>
          <Link to="/recommendations">Recommendations</Link>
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
