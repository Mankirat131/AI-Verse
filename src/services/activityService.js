import { isUsefulLogEntry } from "../components/util/recommendationEngine";
import {
  clearPendingVisit,
  createEntryId,
  emptyUserStore,
  getUserRecommendations,
  getUserSearchHistory,
  readPendingVisit,
  readUserStore,
  saveRecommendationActivity,
  saveUserActivity,
  scrubLegacyStorage,
  writePendingVisit,
  writeUserStore,
} from "./storageService";

const MAX_LOG = 15;
const MAX_EVENTS = 500;
const MIN_VISIT_SECONDS = 5;
const MAX_VISIT_SECONDS = 30 * 60;

export function clearLegacyGlobalStorage() {
  scrubLegacyStorage();
}

export function emptyActivityBundle() {
  return {
    toolClicks: {},
    categoryVisits: {},
    searchCount: 0,
    recentLog: [],
    events: [],
    searchHistory: [],
    usageHistory: [],
    recentlySearchedTools: [],
    recentlyUsedTools: [],
    mostFrequentlyUsedTools: [],
    savedTools: [],
    savedToolNames: [],
    recommendationHistory: [],
    totalDurationSeconds: 0,
  };
}

function normalizeStoreToBundle(store) {
  const toolClicks = {};
  const categoryVisits = {};
  const toolStats = {};
  const rawEvents = [];
  const rawLogEntries = [];

  const searchHistory = (store.searchHistory || []).map((row) => ({
    id: row.id,
    query: row.query,
    matchedToolNames: Array.isArray(row.matchedToolNames) ? row.matchedToolNames : [],
    matchedCategories: Array.isArray(row.matchedCategories) ? row.matchedCategories : [],
    createdAt: row.createdAt,
  }));

  searchHistory.forEach((item) => {
    rawEvents.push({
      id: item.id,
      type: "search",
      query: item.query,
      date: item.createdAt,
    });
    const matchedToolLabel =
      item.matchedToolNames.length > 0
        ? ` (${item.matchedToolNames.slice(0, 2).join(", ")})`
        : "";
    rawLogEntries.push({
      id: item.id,
      type: "search",
      message: `Searched "${item.query}"${matchedToolLabel}`,
      date: item.createdAt,
    });
  });

  const usageHistory = (store.toolUsage || []).map((row) => ({
    id: row.id,
    toolId: row.toolId,
    toolName: row.toolName,
    category: row.category || "",
    actionType: row.actionType,
    durationSeconds: Number(row.durationSeconds) || 0,
    createdAt: row.createdAt,
  }));

  let totalDurationSeconds = 0;

  usageHistory.forEach((item) => {
    if (item.actionType === "view") {
      toolClicks[item.toolName] = (toolClicks[item.toolName] || 0) + 1;
      if (item.category) {
        categoryVisits[item.category] = (categoryVisits[item.category] || 0) + 1;
      }

      if (!toolStats[item.toolName]) {
        toolStats[item.toolName] = {
          toolName: item.toolName,
          category: item.category,
          count: 0,
          totalSeconds: 0,
          lastUsedAt: item.createdAt,
        };
      }
      toolStats[item.toolName].count += 1;
      if (new Date(item.createdAt).getTime() > new Date(toolStats[item.toolName].lastUsedAt).getTime()) {
        toolStats[item.toolName].lastUsedAt = item.createdAt;
      }

      rawEvents.push({
        id: item.id,
        type: "view",
        name: item.toolName,
        category: item.category,
        date: item.createdAt,
      });
      rawLogEntries.push({
        id: item.id,
        type: "view",
        message: `Viewed ${item.toolName}`,
        date: item.createdAt,
      });
    } else if (item.actionType === "visit") {
      totalDurationSeconds += item.durationSeconds;

      if (!toolStats[item.toolName]) {
        toolStats[item.toolName] = {
          toolName: item.toolName,
          category: item.category,
          count: 0,
          totalSeconds: 0,
          lastUsedAt: item.createdAt,
        };
      }
      toolStats[item.toolName].totalSeconds += item.durationSeconds;
      if (new Date(item.createdAt).getTime() > new Date(toolStats[item.toolName].lastUsedAt).getTime()) {
        toolStats[item.toolName].lastUsedAt = item.createdAt;
      }

      rawEvents.push({
        id: item.id,
        type: "visit",
        name: item.toolName,
        category: item.category,
        seconds: item.durationSeconds,
        date: item.createdAt,
      });
    } else if (item.actionType === "category") {
      const catName = item.category || item.toolName;
      if (catName) {
        categoryVisits[catName] = (categoryVisits[catName] || 0) + 1;
      }
      rawEvents.push({
        id: item.id,
        type: "category",
        category: catName,
        date: item.createdAt,
      });
      rawLogEntries.push({
        id: item.id,
        type: "category",
        message: `Explored ${catName}`,
        date: item.createdAt,
      });
    }
  });

  rawEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const events = rawEvents.slice(-MAX_EVENTS);

  const hiddenBefore = Number(store.hiddenLogBefore) || 0;
  const recentLog = rawLogEntries
    .filter((entry) => new Date(entry.date).getTime() > hiddenBefore)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, MAX_LOG);

  const recentlyUsedTools = Object.values(toolStats).sort(
    (a, b) => new Date(b.lastUsedAt).getTime() - new Date(a.lastUsedAt).getTime()
  );

  const mostFrequentlyUsedTools = Object.values(toolStats)
    .filter((item) => item.count > 0)
    .sort((a, b) => b.count - a.count || b.totalSeconds - a.totalSeconds);

  const seenQueries = new Set();
  const recentlySearchedTools = [];
  for (const item of searchHistory) {
    const key = item.query.toLowerCase();
    if (!seenQueries.has(key)) {
      seenQueries.add(key);
      recentlySearchedTools.push(item);
    }
  }

  const savedTools = (store.savedTools || []).map((row) => ({
    id: row.id,
    toolId: row.toolId,
    toolName: row.toolName,
    category: row.category || "",
    createdAt: row.createdAt,
  }));

  const savedToolNames = savedTools.map((t) => t.toolName);

  const recommendationHistory = (store.recommendationHistory || []).map((row) => ({
    id: row.id,
    eventType: row.eventType,
    topCategory: row.topCategory,
    confidence: Number(row.confidence) || 0,
    recommendedTools: Array.isArray(row.recommendedTools) ? row.recommendedTools : [],
    rangeDays: Number(row.rangeDays) || 7,
    createdAt: row.createdAt,
  }));

  return {
    toolClicks,
    categoryVisits,
    searchCount: searchHistory.length,
    recentLog,
    events,
    searchHistory,
    usageHistory,
    recentlySearchedTools,
    recentlyUsedTools,
    mostFrequentlyUsedTools,
    savedTools,
    savedToolNames,
    recommendationHistory,
    totalDurationSeconds,
  };
}

export function fetchUserActivityBundle(userId) {
  if (!userId) {
    return { data: emptyActivityBundle(), error: new Error("Authentication required.") };
  }
  const store = readUserStore(userId);
  return { data: normalizeStoreToBundle(store), error: null };
}

export function recordSearch(userId, query, matchedCategories = [], matchedToolNames = []) {
  if (!userId) return { error: new Error("Authentication required.") };
  return saveUserActivity(userId, {
    kind: "search",
    query,
    matchedCategories,
    matchedToolNames,
  });
}

export function getSearchHistory(userId) {
  return getUserSearchHistory(userId);
}

export function recordToolClick(userId, tool) {
  if (!userId || !tool?.name) {
    return { error: new Error("Authentication required.") };
  }
  return saveUserActivity(userId, {
    kind: "usage",
    toolId: tool.id,
    toolName: tool.name,
    category: tool.category || "",
    actionType: "view",
    durationSeconds: 0,
  });
}

export function startPendingToolVisit(userId, tool) {
  if (!userId || !tool?.name) return;
  writePendingVisit(userId, {
    userId,
    toolId: tool.id != null ? String(tool.id) : null,
    name: tool.name,
    category: tool.category || null,
    startedAt: Date.now(),
  });
}

export function finishPendingToolVisit(userId) {
  if (!userId) return { recorded: false, error: null };

  const pending = readPendingVisit(userId);
  if (!pending) return { recorded: false, error: null };

  clearPendingVisit(userId);

  if (pending.userId !== userId || !pending.name) {
    return { recorded: false, error: null };
  }

  const seconds = Math.min(
    Math.round((Date.now() - Number(pending.startedAt || 0)) / 1000),
    MAX_VISIT_SECONDS
  );

  if (!Number.isFinite(seconds) || seconds < MIN_VISIT_SECONDS) {
    return { recorded: false, error: null };
  }

  saveUserActivity(userId, {
    kind: "usage",
    toolId: pending.toolId,
    toolName: pending.name,
    category: pending.category || "",
    actionType: "visit",
    durationSeconds: seconds,
  });

  return { recorded: true, error: null };
}

export function recordCategoryVisit(userId, categoryName) {
  if (!userId || !categoryName) {
    return { error: new Error("Authentication required.") };
  }
  return saveUserActivity(userId, {
    kind: "usage",
    toolId: null,
    toolName: categoryName,
    category: categoryName,
    actionType: "category",
    durationSeconds: 0,
  });
}

export function toggleUserSavedTool(userId, tool, currentlySaved) {
  if (!userId || !tool?.name) {
    return { saved: currentlySaved, error: new Error("Authentication required.") };
  }

  const store = readUserStore(userId);

  if (currentlySaved) {
    store.savedTools = store.savedTools.filter(
      (item) => item.toolName.toLowerCase() !== tool.name.toLowerCase()
    );
    writeUserStore(userId, store);
    return { saved: false, error: null };
  }

  const already = store.savedTools.some(
    (item) => item.toolName.toLowerCase() === tool.name.toLowerCase()
  );
  if (!already) {
    store.savedTools.unshift({
      id: createEntryId(),
      toolId: tool.id != null ? String(tool.id) : null,
      toolName: tool.name,
      category: tool.category || "",
      createdAt: new Date().toISOString(),
    });
  }

  writeUserStore(userId, store);
  return { saved: true, error: null };
}

export function recordRecommendationActivity(userId, summary) {
  if (!userId) return { error: new Error("Authentication required.") };
  return saveRecommendationActivity(userId, summary);
}

export function fetchRecommendationHistory(userId) {
  return getUserRecommendations(userId);
}

export function setHiddenLogCutoff(userId, timestampMs = Date.now()) {
  if (!userId) return;
  const store = readUserStore(userId);
  store.hiddenLogBefore = timestampMs;
  writeUserStore(userId, store);
}

export function resetAllUserActivity(userId) {
  if (!userId) return { error: new Error("Authentication required.") };
  writeUserStore(userId, emptyUserStore());
  clearPendingVisit(userId);
  return { error: null };
}

export function fetchUserComparisons(userId) {
  if (!userId) return { data: [], error: new Error("Authentication required.") };
  const store = readUserStore(userId);
  return { data: store.comparisons || [], error: null };
}

export function saveUserComparison(userId, comparison) {
  if (!userId) return { data: null, error: new Error("Authentication required.") };
  const store = readUserStore(userId);
  const newItem = {
    id: createEntryId(),
    tool1Id: comparison.tool1Id,
    tool2Id: comparison.tool2Id,
    tool1Name: comparison.tool1Name,
    tool2Name: comparison.tool2Name,
    createdAt: new Date().toISOString(),
  };
  store.comparisons.unshift(newItem);
  writeUserStore(userId, store);
  return { data: newItem, error: null };
}

export function deleteUserComparison(userId, comparisonId) {
  if (!userId) return { error: new Error("Authentication required.") };
  const store = readUserStore(userId);
  store.comparisons = store.comparisons.filter((item) => item.id !== comparisonId);
  writeUserStore(userId, store);
  return { error: null };
}

export function getUsefulRecentLog(recentLog = [], limit = 8) {
  return recentLog.filter((entry) => isUsefulLogEntry(entry.message)).slice(0, limit);
}
