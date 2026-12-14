import { useState } from "react";
import { Link } from "react-router-dom";
import tools, { getToolLink } from "../data/tools";
import { matchCategories } from "../components/util/categoryKeywords";
import { useAuth } from "../hooks/useAuth";
import { useActivity } from "../hooks/useActivity";
import "./Search.css";

const suggestions = [
  "Create an image",
  "Write content",
  "Write or debug code",
  "Research a topic",
  "Create a video",
  "Improve my productivity",
];

function getMatches(query) {
  const text = query.toLowerCase().trim();

  if (!text) return [];

  const matchedCategories = matchCategories(text);

  return tools.filter((tool) => {
    const searchableText = `${tool.name} ${tool.description} ${tool.category}`.toLowerCase();

    return (
      searchableText.includes(text) ||
      matchedCategories.includes(tool.category)
    );
  });
}

function Search() {
  const { user } = useAuth();
  const { trackSearch, trackToolOpen, toggleSaveTool, isToolSaved } = useActivity();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [focused, setFocused] = useState(false);
  const [authNotice, setAuthNotice] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();

    const cleanQuery = query.trim();
    if (!cleanQuery) return;

    const matches = getMatches(cleanQuery);
    setResults(matches);
    setSearched(true);
    setFocused(false);
    setAuthNotice(false);

    if (user) {
      const matchedToolNames = matches.slice(0, 5).map((tool) => tool.name);
      trackSearch(cleanQuery, matchCategories(cleanQuery), matchedToolNames);
    }
  }

  function handleSuggestion(suggestion) {
    setQuery(suggestion);
    setFocused(false);
  }

  function handleToolClick(tool) {
    if (user) {
      trackToolOpen(tool);
    }
  }

  async function handleSaveClick(tool) {
    if (!user) {
      setAuthNotice(true);
      return;
    }
    setAuthNotice(false);
    await toggleSaveTool(tool);
  }

  return (
    <main className={`finder-page ${searched ? "has-results" : ""}`}>
      <section className="finder-hero">
        <div className="finder-copy">
          <p className="finder-eyebrow">AI TOOL FINDER</p>
          <h1>
            Find the right <span>AI tool</span>
            <br />for your work.
          </h1>
          <p className="finder-description">
            Tell us what you want to accomplish and discover tools that fit the task.
          </p>
        </div>

        <form className="finder-search" onSubmit={handleSubmit}>
          <svg
            className="finder-search-icon"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35" />
          </svg>

          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onFocus={() => setFocused(true)}
            placeholder="What do you want to accomplish?"
            aria-label="Find an AI tool"
          />

          <button type="submit" aria-label="Search">
            <span>Search</span>
            <span aria-hidden="true">→</span>
          </button>

          {focused && !searched && (
            <div className="finder-suggestions">
              <p>Try a task</p>
              {suggestions.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => handleSuggestion(suggestion)}
                >
                  <span>✦</span>
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </form>

        {!searched && (
          <p className="finder-hint">Press Enter to search</p>
        )}
      </section>

      {searched && (
        <section className="finder-results">
          <div className="results-heading">
            <div>
              <p className="results-eyebrow">SEARCH RESULTS</p>
              <h2>
                {results.length > 0
                  ? `${results.length} ${results.length === 1 ? "tool" : "tools"} found`
                  : "No tools found"}
              </h2>
            </div>
            <p className="results-query">“{query.trim()}”</p>
          </div>

          {authNotice && !user && (
            <p className="finder-auth-notice" role="status">
              <Link to="/login">Log in</Link> or <Link to="/signup">sign up</Link> to save tools and track personalized recommendations.
            </p>
          )}

          {results.length > 0 ? (
            <div className="tool-results">
              {results.map((tool) => {
                const saved = user ? isToolSaved(tool) : false;
                return (
                  <article className="finder-tool-card" key={tool.id}>
                    <div className="tool-monogram">{tool.monogram}</div>

                    <div className="tool-info">
                      <div className="tool-title-row">
                        <h3>{tool.name}</h3>
                        <span className="tool-rating">★ {tool.rating}</span>
                      </div>
                      <p>{tool.description}</p>
                      <span className="tool-category">{tool.category}</span>
                    </div>

                    <div className="tool-card-actions">
                      <button
                        type="button"
                        className={`tool-save-btn ${saved ? "is-saved" : ""}`}
                        onClick={() => handleSaveClick(tool)}
                        aria-label={saved ? `Unsave ${tool.name}` : `Save ${tool.name}`}
                        aria-pressed={saved}
                      >
                        {saved ? "♥ Saved" : "♡ Save"}
                      </button>
                      <a
                        className="tool-action"
                        href={getToolLink(tool)}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => handleToolClick(tool)}
                      >
                        View Tool <span>→</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="no-results">
              <span>⌕</span>
              <h3>We couldn&apos;t find a matching tool.</h3>
              <p>Try a task like coding, writing, image creation, research, or video.</p>
              <button type="button" onClick={() => setQuery("")}>Try another search</button>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default Search;
