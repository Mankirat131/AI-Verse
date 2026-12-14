import { useMemo, useState } from "react";
import { ToolContext } from "./contextObjects";
import { useActivity } from "../hooks/useActivity";

// Maps canonical tool names to Categories.jsx IDs where they differ from lowercase slug
const NAME_TO_CATEGORY_TOOL_ID = {
  "DALL·E 3": "dalle",
  "Leonardo AI": "leonardo",
  "GitHub Copilot": "githubcopilot",
  "Claude Code": "claudecode",
  "Duolingo Max": "duolingomax",
  "Notion AI": "notionai",
  "AdCreative.ai": "adcreative",
  "Copy.ai": "copyai",
  "HubSpot AI": "hubspotai",
  "Adobe Podcast": "adobepodcast",
  "Murf AI": "murf",
  "Figma AI": "figmaai",
  "Canva AI": "canvaai",
  "Galileo AI": "galileo",
};

function toCategoryToolId(tool) {
  if (typeof tool === "object" && tool?.id != null && typeof tool.id === "string") {
    return tool.id;
  }
  const name = typeof tool === "string" ? tool : tool?.name || "";
  if (NAME_TO_CATEGORY_TOOL_ID[name]) return NAME_TO_CATEGORY_TOOL_ID[name];
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function ToolProvider({ children }) {
  const { savedToolEntries, toggleSaveTool } = useActivity();
  const [compareIds, setCompareIds] = useState([]);

  const MAX_COMPARE = 3;

  const savedIds = useMemo(
    () =>
      savedToolEntries.map((entry) =>
        entry.toolId && isNaN(Number(entry.toolId))
          ? entry.toolId
          : toCategoryToolId(entry.toolName)
      ),
    [savedToolEntries]
  );

  function toggleSave(idOrTool) {
    if (typeof idOrTool === "object" && idOrTool?.name) {
      return toggleSaveTool(idOrTool);
    }
    return toggleSaveTool({ id: idOrTool, name: String(idOrTool) });
  }

  function toggleCompare(id) {
    setCompareIds((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id);
      }

      if (previous.length < MAX_COMPARE) {
        return [...previous, id];
      }

      return previous;
    });
  }

  function removeFromCompare(id) {
    setCompareIds((previous) => previous.filter((item) => item !== id));
  }

  return (
    <ToolContext.Provider
      value={{
        savedIds,
        compareIds,
        toggleSave,
        toggleCompare,
        removeFromCompare,
        MAX_COMPARE,
      }}
    >
      {children}
    </ToolContext.Provider>
  );
}
