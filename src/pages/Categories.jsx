import { memo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTools } from "../context/useTools";
import tools, { getToolLink } from "../data/tools";
import "../App.css";

const CATEGORIES = [...new Set(tools.map((tool) => tool.category))];
const POPULAR = ["Writing", "Design", "Video", "Coding", "Research"];

function CategoryPill({ category, active, onClick }) {
  return (
    <button className={active ? "pill active" : "pill"} onClick={onClick}>
      {category}
    </button>
  );
}

const ToolCard = memo(function ToolCard({
  tool,
  isSaved,
  isComparing,
  onToggleSave,
  onToggleCompare,
}) {
  return (
    <div className="tool-card">
      <div className="tool-card-top">
        <div className="tool-avatar">{tool.name[0]}</div>
        <span className="tool-category-label">{tool.category}</span>
      </div>

      <h3 className="tool-name">
        <Link to={`/tools/${tool.id}`} style={{ color: "inherit" }}>{tool.name}</Link>
      </h3>

      <p className="tool-blurb">{tool.description}</p>

      <div className="tool-card-bottom">
        <a
          className="tool-link"
          href={getToolLink(tool)}
          target="_blank"
          rel="noopener noreferrer"
        >
          View tool →
        </a>

        <div className="tool-actions">
          <button
            className={isComparing ? "icon-button active" : "icon-button"}
            onClick={() => onToggleCompare(tool)}
          >
            {isComparing ? "Comparing" : "Compare"}
          </button>

          <button
            className={isSaved ? "icon-button active" : "icon-button"}
            onClick={() => onToggleSave(tool.name)}
          >
            {isSaved ? "Saved" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
});

function Categories() {
  const [view, setView] = useState("home");
  // The selected category lives in the URL, e.g. /categories?category=Coding
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category");

  function setSelectedCategory(category) {
    setSearchParams(category ? { category } : {});
  }

  const navigate = useNavigate();

  // Context API se shared state
  const {
    savedNames,
    compareIds,
    toggleSave,
    toggleCompare,
    MAX_COMPARE,
  } = useTools();

  const filteredTools = tools.filter(
    (tool) => !selectedCategory || tool.category === selectedCategory
  );

  const savedTools = tools.filter((tool) => savedNames.includes(tool.name));

  const gridTools = view === "saved" ? savedTools : filteredTools;

  function togglePill(category) {
    setSelectedCategory(selectedCategory === category ? null : category);
  }

  function goHome() {
    setView("home");
    setSelectedCategory(null);
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <button className="logo-button" onClick={goHome}>
            <span className="logo-icon">★</span>
            <span className="logo-text">AI Tool Directory</span>
          </button>

          <button
            className={view === "saved" ? "saved-button active" : "saved-button"}
            onClick={() => setView("saved")}
          >
            Saved ({savedTools.length})
          </button>
        </div>
      </header>

      <main className="main">
        <div key={view} className="view-transition">
          {/* Hero */}
          {view === "home" && (
            <div className="hero">
              <p className="hero-eyebrow">AI Tool Discovery</p>

              <h1 className="hero-title">
                Browse by <span>category</span>
              </h1>

              <p className="hero-subtitle">
                Pick a category to see the tools inside it.
              </p>

              <div className="pill-row">
                <span className="pill-label">Popular:</span>

                {POPULAR.map((category) => (
                  <CategoryPill
                    key={category}
                    category={category}
                    active={selectedCategory === category}
                    onClick={() => togglePill(category)}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Section heading and category dropdown */}
          <div className="section-header">
            <div>
              <p className="section-eyebrow">
                {view === "saved" ? "Your list" : "Discover"}
              </p>

              <h2 className="section-title">
                {view === "saved" ? "Saved tools" : "Explore AI tools"}
              </h2>
            </div>

            {view === "home" && (
              <select
                className="category-select"
                value={selectedCategory || ""}
                onChange={(event) =>
                  setSelectedCategory(event.target.value || null)
                }
              >
                <option value="">All categories</option>

                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Tool cards */}
          {gridTools.length === 0 ? (
            <p className="empty-message">
              {view === "saved"
                ? "You haven't saved any tools yet."
                : "No tools in this category yet."}
            </p>
          ) : (
            <div className="tool-grid">
              {gridTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  isSaved={savedNames.includes(tool.name)}
                  isComparing={compareIds.includes(tool.id)}
                  onToggleSave={toggleSave}
                  onToggleCompare={toggleCompare}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Floating comparison button */}
      {compareIds.length > 0 && (
        <div className="compare-tray">
            <button
    className="compare-tray-button"
    onClick={() => navigate("/compare")}
  >
    Compare {compareIds.length}/{MAX_COMPARE}
  </button>
        </div>
      )}
    </div>
  );
}

export default Categories;
