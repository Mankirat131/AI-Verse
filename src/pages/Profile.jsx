import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import tools, { getToolLink } from "../data/tools";
import { useAuth } from "../hooks/useAuth";
import { useActivity } from "../hooks/useActivity";
import { formatDuration, getRecommendations } from "../components/util/recommendationEngine";
import "./AuthPages.css";

function formatDateTime(isoString) {
  if (!isoString) return "—";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function Profile() {
  const { user, logout } = useAuth();
  const {
    activity,
    savedTools,
    savedToolEntries,
    loading,
    error,
    refreshActivity,
    toggleSaveTool,
    trackToolOpen,
  } = useActivity();
  const navigate = useNavigate();

  const recommendationSummary = useMemo(
    () =>
      getRecommendations({
        activity,
        tools,
        savedTools,
        rangeDays: 30,
      }),
    [activity, savedTools]
  );

  const toolLookup = useMemo(() => {
    const map = new Map();
    tools.forEach((t) => map.set(t.name.toLowerCase(), t));
    return map;
  }, []);

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  const totalToolViews = Object.values(activity.toolClicks || {}).reduce(
    (sum, count) => sum + count,
    0
  );

  const recentSearches = activity.recentlySearchedTools?.slice(0, 8) || [];
  const recentUsed = activity.recentlyUsedTools?.slice(0, 8) || [];
  const recentUsageEvents = (activity.usageHistory || []).slice(0, 10);

  return (
    <main className="profile-page">
      <header className="profile-header">
        <div className="profile-identity">
          <div className="profile-avatar" aria-hidden="true">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="auth-eyebrow">PERSONAL ACCOUNT</p>
            <h1 className="profile-title">{user.username}</h1>
            <p className="profile-meta-text">{user.email}</p>
          </div>
        </div>

        <div className="profile-actions">
          <button
            type="button"
            className="profile-btn"
            onClick={refreshActivity}
            disabled={loading}
          >
            {loading ? "Syncing..." : "↻ Refresh"}
          </button>
          <Link to="/recommendations" className="profile-btn profile-btn--primary">
            View Recommendations
          </Link>
          <button
            type="button"
            className="profile-btn profile-btn--danger"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      {error && (
        <div className="auth-alert auth-alert--error" role="alert" style={{ marginBottom: 24 }}>
          {error}{" "}
          <button type="button" className="profile-mini-btn" onClick={refreshActivity}>
            Retry
          </button>
        </div>
      )}

      <section className="profile-stats-grid" aria-label="Activity summary">
        <div className="profile-stat-card">
          <span className="profile-stat-label">Total Searches</span>
          <strong className="profile-stat-value">{activity.searchCount}</strong>
        </div>
        <div className="profile-stat-card">
          <span className="profile-stat-label">Tools Opened</span>
          <strong className="profile-stat-value">{totalToolViews}</strong>
        </div>
        <div className="profile-stat-card">
          <span className="profile-stat-label">Saved Tools</span>
          <strong className="profile-stat-value">{savedToolEntries.length}</strong>
        </div>
        <div className="profile-stat-card">
          <span className="profile-stat-label">Time Tracked</span>
          <strong className="profile-stat-value">
            {formatDuration(activity.totalDurationSeconds || 0)}
          </strong>
        </div>
      </section>

      <div className="profile-grid">
        {/* Account Information */}
        <section className="profile-panel">
          <div className="profile-panel-head">
            <h2>Account Information</h2>
            <span className="profile-pill">Authenticated</span>
          </div>
          <dl className="profile-account-dl">
            <div>
              <dt>Username</dt>
              <dd>{user.username}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>User ID</dt>
              <dd>{user.id}</dd>
            </div>
            <div>
              <dt>Member Since</dt>
              <dd>{user.createdAt ? formatDateTime(user.createdAt) : "Active session"}</dd>
            </div>
          </dl>
        </section>

        {/* Personalized Recommendation Summary */}
        <section className="profile-panel">
          <div className="profile-panel-head">
            <h2>Personalized Recommendation Summary</h2>
            <Link to="/recommendations" className="profile-panel-link">
              Full dashboard →
            </Link>
          </div>
          <p className="profile-meta-text" style={{ marginBottom: 14 }}>
            Top focus: <strong>{recommendationSummary.topCategory}</strong> · Match confidence:{" "}
            <strong>{recommendationSummary.confidence}%</strong>
          </p>
          {recommendationSummary.isFallback && (
            <p className="profile-empty" style={{ marginBottom: 12 }}>
              Explore more tools or run searches to sharpen your personalized picks.
            </p>
          )}
          <ul className="profile-list">
            {recommendationSummary.recommendations.map((tool) => (
              <li className="profile-list-item" key={tool.id || tool.name}>
                <div className="profile-list-main">
                  <span className="profile-list-title">{tool.name}</span>
                  <span className="profile-list-sub">{tool.reason}</span>
                </div>
                <div className="profile-list-right">
                  {tool.matchScore !== null && (
                    <span className="profile-pill">{tool.matchScore}%</span>
                  )}
                  <a
                    href={getToolLink(tool)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="profile-mini-btn"
                    onClick={() => trackToolOpen(tool)}
                  >
                    Open →
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Recently Searched */}
        <section className="profile-panel">
          <div className="profile-panel-head">
            <h2>Recently Searched</h2>
            <Link to="/search" className="profile-panel-link">
              Search tools →
            </Link>
          </div>
          {recentSearches.length === 0 ? (
            <p className="profile-empty">
              No searches recorded yet. Use the AI Tool Finder to search for tasks or tools.
            </p>
          ) : (
            <ul className="profile-list">
              {recentSearches.map((item) => (
                <li className="profile-list-item" key={item.id || `${item.query}-${item.createdAt}`}>
                  <div className="profile-list-main">
                    <span className="profile-list-title">&ldquo;{item.query}&rdquo;</span>
                    <span className="profile-list-sub">
                      {formatDateTime(item.createdAt)}
                      {item.matchedToolNames?.length > 0
                        ? ` · Tools: ${item.matchedToolNames.join(", ")}`
                        : ""}
                      {item.matchedCategories?.length > 0
                        ? ` · ${item.matchedCategories.join(", ")}`
                        : ""}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recently Used Tools */}
        <section className="profile-panel">
          <div className="profile-panel-head">
            <h2>Recently Used Tools</h2>
          </div>
          {recentUsed.length === 0 ? (
            <p className="profile-empty">
              No tools opened yet. Click &ldquo;View Tool&rdquo; on any AI tool to track usage.
            </p>
          ) : (
            <ul className="profile-list">
              {recentUsed.map((item) => {
                const catalogTool = toolLookup.get(item.toolName.toLowerCase());
                return (
                  <li className="profile-list-item" key={item.toolName}>
                    <div className="profile-list-main">
                      <span className="profile-list-title">{item.toolName}</span>
                      <span className="profile-list-sub">
                        {item.category || "AI Tool"} · Last used {formatDateTime(item.lastUsedAt)}
                        {item.totalSeconds > 0
                          ? ` · ${formatDuration(item.totalSeconds)} spent`
                          : ""}
                      </span>
                    </div>
                    <div className="profile-list-right">
                      <span className="profile-pill">{item.count}×</span>
                      {catalogTool ? (
                        <a
                          href={getToolLink(catalogTool)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="profile-mini-btn"
                          onClick={() => trackToolOpen(catalogTool)}
                        >
                          Open
                        </a>
                      ) : (
                        <span className="profile-list-sub">Unavailable</span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Saved Tools */}
        <section className="profile-panel">
          <div className="profile-panel-head">
            <h2>Saved Tools ({savedToolEntries.length})</h2>
            <Link to="/categories" className="profile-panel-link">
              Browse directory →
            </Link>
          </div>
          {savedToolEntries.length === 0 ? (
            <p className="profile-empty">
              You haven&apos;t saved any tools yet. Save tools from Search, Categories, or Recommendations.
            </p>
          ) : (
            <ul className="profile-list">
              {savedToolEntries.map((entry) => {
                const catalogTool = toolLookup.get(entry.toolName.toLowerCase());
                return (
                  <li className="profile-list-item" key={entry.id || entry.toolName}>
                    <div className="profile-list-main">
                      <span className="profile-list-title">{entry.toolName}</span>
                      <span className="profile-list-sub">
                        {entry.category || catalogTool?.category || "AI Tool"} · Saved{" "}
                        {formatDateTime(entry.createdAt)}
                      </span>
                    </div>
                    <div className="profile-list-right">
                      {catalogTool && (
                        <a
                          href={getToolLink(catalogTool)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="profile-mini-btn"
                          onClick={() => trackToolOpen(catalogTool)}
                        >
                          Visit
                        </a>
                      )}
                      <button
                        type="button"
                        className="profile-mini-btn"
                        onClick={() =>
                          toggleSaveTool({
                            id: entry.toolId,
                            name: entry.toolName,
                            category: entry.category,
                          })
                        }
                      >
                        Unsave
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Usage History */}
        <section className="profile-panel">
          <div className="profile-panel-head">
            <h2>Usage History</h2>
          </div>
          {recentUsageEvents.length === 0 ? (
            <p className="profile-empty">No tool or category usage history recorded yet.</p>
          ) : (
            <ul className="profile-list">
              {recentUsageEvents.map((event) => (
                <li className="profile-list-item" key={event.id}>
                  <div className="profile-list-main">
                    <span className="profile-list-title">
                      {event.actionType === "visit"
                        ? `Spent ${formatDuration(event.durationSeconds)} on ${event.toolName}`
                        : event.actionType === "category"
                        ? `Explored ${event.category || event.toolName}`
                        : `Opened ${event.toolName}`}
                    </span>
                    <span className="profile-list-sub">
                      {event.category ? `${event.category} · ` : ""}
                      {formatDateTime(event.createdAt)}
                    </span>
                  </div>
                  <span className="profile-pill">{event.actionType}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recommendation Activity History */}
        <section className="profile-panel profile-panel--full">
          <div className="profile-panel-head">
            <h2>Recommendation Activity</h2>
            <Link to="/recommendations" className="profile-panel-link">
              Open dashboard →
            </Link>
          </div>
          {(activity.recommendationHistory || []).length === 0 ? (
            <p className="profile-empty">
              No recommendation views recorded yet. Visit the Recommendations dashboard to generate and record personalized suggestions.
            </p>
          ) : (
            <ul className="profile-list">
              {activity.recommendationHistory.slice(0, 8).map((entry) => (
                <li className="profile-list-item" key={entry.id}>
                  <div className="profile-list-main">
                    <span className="profile-list-title">
                      {entry.eventType === "tool_open"
                        ? `Opened recommended tool: ${entry.recommendedTools.join(", ")}`
                        : `Viewed recommendations (${entry.recommendedTools.join(", ") || "Popular picks"})`}
                    </span>
                    <span className="profile-list-sub">
                      Top focus: {entry.topCategory || "None yet"} · {entry.confidence}% match ·{" "}
                      {formatDateTime(entry.createdAt)}
                    </span>
                  </div>
                  <span className="profile-pill">{entry.rangeDays}d</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

export default Profile;
