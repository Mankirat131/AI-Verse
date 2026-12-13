import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useTools } from "../context/useTools";

import {
  saveComparison,
  removeComparison,
  isSameComparison,
} from "../features/compare/compareSlice";

// Reusable Tool Card
function ToolCard({ tool, onRemove }) {
  return (
    <article className="compare-tool-card">

      <div className="compare-tool-top">
        <span className="compare-tool-category">
          {tool.category}
        </span>

        <span className="compare-tool-badge">
          AI TOOL
        </span>
      </div>

      <h2>{tool.name}</h2>

      <div className="compare-tool-divider"></div>

      <div className="compare-tool-info">
        <span>Pricing</span>
        <p>{tool.pricing || "Check website"}</p>
      </div>

      <div className="compare-tool-info">
        <span>Description</span>
        <p>{tool.description}</p>
      </div>

      <div className="compare-tool-actions">

        <a
          href={tool.url}
          target="_blank"
          rel="noreferrer"
        >
          Visit Website ↗
        </a>

        <button
          type="button"
          onClick={() => onRemove(tool.id)}
        >
          Remove
        </button>

      </div>

    </article>
  );
}

// Main Compare Component
function Compare() {

  const {
    compareTools,
    removeFromCompare,
    MAX_COMPARE,
  } = useTools();

  const dispatch = useDispatch();

  const savedComparisons = useSelector(
    (state) => state.compare.savedComparisons
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [suggestion, setSuggestion] = useState("");

  // Restore comparison visibility
  const [showComparison, setShowComparison] = useState(() => {
    const savedState = localStorage.getItem("showComparison");

    return savedState === "true";
  });

  // Smart Overall Recommendation
  function getBestTool() {

    if (compareTools.length < 2) {
      return null;
    }

    const scoredTools = compareTools.map((tool) => {

      let score = 0;

      // Pricing Score
      const pricing = (tool.pricing || "").toLowerCase();

      if (pricing.includes("freemium")) {
        score += 35;
      } else if (pricing.includes("free")) {
        score += 40;
      } else if (
        pricing.includes("paid") ||
        pricing.includes("subscription")
      ) {
        score += 25;
      } else {
        score += 15;
      }

      // Category Score
      if (tool.category && tool.category.trim()) {
        score += 30;
      }

      // Description Score
      if (tool.description && tool.description.length > 50) {
        score += 30;
      } else if (tool.description && tool.description.length > 0) {
        score += 20;
      } else {
        score += 10;
      }

      return {
        ...tool,
        score,
      };

    });

    scoredTools.sort((a, b) => b.score - a.score);

    return scoredTools[0];
  }

  const bestTool = getBestTool();

  // Persist comparison visibility
  useEffect(() => {

    localStorage.setItem(
      "showComparison",
      JSON.stringify(showComparison)
    );

  }, [showComparison]);

  // Hide comparison if fewer than 2 tools remain
  if (showComparison && compareTools.length < 2) {
    setShowComparison(false);
  }

  // Compare Tools
  function handleCompare() {

    setError("");
    setMessage("");

    if (compareTools.length < 2) {
      setError("Please add at least two AI tools from Categories.");
      return;
    }

    setLoading(true);

    setTimeout(() => {

      setLoading(false);
      setShowComparison(true);

      const names = compareTools
        .map((tool) => tool.name)
        .join(", ");

      setMessage(`${names} are ready to compare!`);

    }, 500);
  }

  // Save Comparison
  function handleSaveComparison() {

    if (compareTools.length < 2) {
      setError("Please add at least two tools before saving.");
      setMessage("");
      return;
    }

    const newComparison = {
      id: Date.now(),
      tool1Id: compareTools[0].id,
      tool2Id: compareTools[1].id,
      tool1Name: compareTools[0].name,
      tool2Name: compareTools[1].name,
      toolIds: compareTools.map((tool) => tool.id),
      toolNames: compareTools.map((tool) => tool.name),
    };

    if (savedComparisons.some((item) => isSameComparison(item, newComparison))) {
      setMessage("This comparison is already saved.");
      setError("");
      return;
    }

    dispatch(saveComparison(newComparison));

    setMessage("Comparison saved successfully!");
    setError("");
  }

  // Remove Tool
  function handleRemoveTool(id) {

    removeFromCompare(id);

    setShowComparison(false);
    setMessage("Tool removed from comparison cart.");
    setError("");
  }

  // Remove Saved Comparison
  function handleRemoveComparison(id) {

    dispatch(removeComparison(id));

    setMessage("Saved comparison removed.");
    setError("");
  }

  // Suggest AI Tool
  function handleSuggestionSubmit(event) {

    event.preventDefault();

    const trimmedSuggestion = suggestion.trim();

    if (!trimmedSuggestion) {
      setError("Please enter an AI tool name.");
      return;
    }

    setError("");

    setMessage(
      `Thank you! Your suggestion "${trimmedSuggestion}" has been received.`
    );

    setSuggestion("");
  }

  return (

    <main className="compare-container">

      {/* Page Header */}
      <header className="compare-header">

        <span className="compare-eyebrow">
          MAKE THE RIGHT CHOICE
        </span>

        <h1>
          Compare AI <span>Tools</span>
        </h1>

        <p className="subtitle">
          Explore, evaluate and compare your favourite AI tools.
          Find the perfect solution for your needs.
        </p>

      </header>

      {/* Comparison Cart */}
      <section className="selectors-section">

        <div className="compare-section-heading">

          <div>

            <span className="compare-eyebrow">
              YOUR SELECTION
            </span>

            <h2>Your Comparison Cart</h2>

            <p>
              Select up to {MAX_COMPARE} tools to compare.
            </p>

          </div>

          <div className="compare-count">
            {compareTools.length}
            <span> / {MAX_COMPARE}</span>
          </div>

        </div>

        {compareTools.length === 0 ? (

          <div className="compare-empty">

            <div className="compare-empty-icon">
              ⚖
            </div>

            <h3>Your comparison cart is empty</h3>

            <p>
              Head over to Categories and add AI tools
              that you want to compare.
            </p>

          </div>

        ) : (

          <div className="cards-wrapper">

            {compareTools.map((tool) => (

              <ToolCard
                key={tool.id}
                tool={tool}
                onRemove={handleRemoveTool}
              />

            ))}

          </div>

        )}

      </section>

      {/* Action Buttons */}
      {compareTools.length >= 2 && (

        <div className="action-buttons">

          <button
            type="button"
            className="compare-primary-btn"
            onClick={handleCompare}
          >
            Compare Tools →
          </button>

          <button
            type="button"
            className="compare-secondary-btn"
            onClick={handleSaveComparison}
          >
            ♡ Save Comparison
          </button>

        </div>

      )}

      {/* Side-by-Side Comparison Table */}
      {showComparison && compareTools.length >= 2 && (

        <section className="comparison-table-section">

          <span className="compare-eyebrow">
            DETAILED ANALYSIS
          </span>

          <h2>Side-by-Side Comparison</h2>

          <p className="compare-section-description">
            Compare the features of your selected AI tools.
          </p>

          <div className="comparison-table-wrapper">

            <table className="comparison-table">

              <thead>

                <tr>

                  <th>Features</th>

                  {compareTools.map((tool) => (
                    <th key={tool.id}>
                      {tool.name}
                    </th>
                  ))}

                </tr>

              </thead>

              <tbody>

                <tr>

                  <th>Category</th>

                  {compareTools.map((tool) => (
                    <td key={tool.id}>
                      {tool.category || "Not available"}
                    </td>
                  ))}

                </tr>

                <tr>

                  <th>Pricing</th>

                  {compareTools.map((tool) => (
                    <td key={tool.id}>
                      {tool.pricing || "Check website"}
                    </td>
                  ))}

                </tr>

                <tr>

                  <th>Description</th>

                  {compareTools.map((tool) => (
                    <td key={tool.id}>
                      {tool.description || "Not available"}
                    </td>
                  ))}

                </tr>

                <tr>

                  <th>Website</th>

                  {compareTools.map((tool) => (
                    <td key={tool.id}>

                      <a
                        href={tool.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Visit Website ↗
                      </a>

                    </td>
                  ))}

                </tr>

              </tbody>

            </table>

          </div>

        </section>

      )}

      {/* Smart Recommendation */}
      {showComparison && bestTool && (

        <section className="smart-recommendation">

          <span className="compare-eyebrow">
            SMART ANALYSIS
          </span>

          <h2>🏆 Our Top Recommendation</h2>

          <div className="recommendation-card">

            <div className="recommendation-icon">
              ✨
            </div>

            <div className="recommendation-content">

              <span className="recommendation-label">
                BEST OVERALL MATCH
              </span>

              <h3>{bestTool.name}</h3>

              <p>
                Based on the available pricing,
                category and description information,
                this tool received the highest overall score.
              </p>

              <div className="recommendation-score">
                Score: {bestTool.score}/100
              </div>

              <a
                href={bestTool.url}
                target="_blank"
                rel="noreferrer"
              >
                Explore Tool ↗
              </a>

            </div>

          </div>

          <p className="recommendation-note">
            Recommendation is generated using a rule-based
            scoring system.
          </p>

        </section>

      )}

      {/* Messages */}
      {loading && (
        <p className="compare-message">
          Preparing your comparison...
        </p>
      )}

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {message && (
        <p className="success-message" role="status">
          {message}
        </p>
      )}

      {/* Saved Comparisons */}
      <section className="saved-section">

        <span className="compare-eyebrow">
          YOUR COLLECTION
        </span>

        <h2>Saved Comparisons</h2>

        <p className="compare-section-description">
          Quickly access your previously saved comparisons.
        </p>

        {savedComparisons.length === 0 ? (

          <div className="saved-empty">
            No saved comparisons yet.
          </div>

        ) : (

          <div className="saved-list">

            {savedComparisons.map((item) => (

              <article className="saved-item" key={item.id}>

                <div>

                  <span className="saved-item-label">
                    SAVED COMPARISON
                  </span>

                  <p>
                    {(item.toolNames || [
                      item.tool1Name,
                      item.tool2Name,
                    ]).join(" VS ")}
                  </p>

                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveComparison(item.id)}
                >
                  Remove
                </button>

              </article>

            ))}

          </div>

        )}

      </section>

      {/* Suggest AI Tool */}
      <section className="suggestion-section">

        <span className="compare-eyebrow">
          HELP US GROW
        </span>

        <h2>Missing an AI Tool?</h2>

        <p className="compare-section-description">
          Know an AI tool that deserves to be here?
          Share your suggestion with us.
        </p>

        <form onSubmit={handleSuggestionSubmit}>

          <label htmlFor="suggestion">
            AI Tool Name
          </label>

          <div className="suggestion-input-wrapper">

            <input
              id="suggestion"
              type="text"
              value={suggestion}
              onChange={(event) => setSuggestion(event.target.value)}
              placeholder="Enter AI tool name..."
              required
            />

            <button type="submit">
              Submit Suggestion →
            </button>

          </div>

        </form>

      </section>

    </main>

  );
}

export default Compare;