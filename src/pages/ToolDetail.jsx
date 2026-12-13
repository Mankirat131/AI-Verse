import { Link, useParams } from "react-router-dom";
import tools, { getToolLink } from "../data/tools";
import { logToolOpen } from "../components/util/activityTracker";
import { useTools } from "../context/useTools";
import "./ToolDetail.css";

function ToolDetail() {
  const { toolId } = useParams();
  const { savedNames, compareIds, toggleSave, toggleCompare, MAX_COMPARE } = useTools();
  const tool = tools.find((item) => item.id === toolId);

  if (!tool) {
    return (
      <main className="td-page">
        <h1>Tool not found</h1>
        <Link to="/categories">Browse all tools</Link>
      </main>
    );
  }

  const isSaved = savedNames.includes(tool.name);
  const isComparing = compareIds.includes(tool.id);
  const cartFull = !isComparing && compareIds.length >= MAX_COMPARE;

  return (
    <main className="td-page">
      <Link to="/categories">← All tools</Link>
      <p className="td-category">{tool.category}</p>
      <h1>{tool.name}</h1>
      <p>{tool.description}</p>
      <p>Pricing: {tool.pricing || "Check website"}</p>

      <div className="td-actions">
        <a href={getToolLink(tool)} target="_blank" rel="noopener noreferrer" onClick={() => logToolOpen(tool)}>
          Visit website ↗
        </a>
        <button type="button" onClick={() => toggleSave(tool.name)}>
          {isSaved ? "Saved" : "Save"}
        </button>
        <button type="button" onClick={() => toggleCompare(tool)} disabled={cartFull}>
          {isComparing ? "Remove from compare" : "Add to compare"}
        </button>
      </div>
    </main>
  );
}

export default ToolDetail;
