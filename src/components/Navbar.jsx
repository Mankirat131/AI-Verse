import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function Navbar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">
          <span>◇</span> AI-VERSE
        </Link>

        <div className="nav-links">
          <Link to="/">Discover</Link>
          <Link to="/search">🔍 Search</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/compare">Compare</Link>
          <Link to="/recommendations">Recommendations</Link>
        </div>

        <div className="nav-actions">
          <button
            type="button"
            className="search"
            aria-label="Search AI tools"
            onClick={() => navigate("/search")}
          >
            ⌕
          </button>

          {loading ? (
            <span className="nav-auth-loading" aria-label="Checking session">
              ...
            </span>
          ) : user ? (
            <>
              <Link to="/profile" className="nav-user-pill" title="Open profile">
                <span className="nav-user-avatar" aria-hidden="true">
                  {user.username.charAt(0).toUpperCase()}
                </span>
                <span className="nav-username">{user.username}</span>
              </Link>
              <Link to="/profile" className="login nav-profile-link">
                Profile
              </Link>
              <button
                type="button"
                className="logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="login">
                Log in
              </Link>
              <Link to="/signup" className="signup-btn">
                Sign up
              </Link>
              <Link to="/search" className="cta">
                Explore AI
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
