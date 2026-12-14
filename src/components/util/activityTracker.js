// src/components/util/activityTracker.js
//
// User-namespaced localStorage activity helper wrappers.
// Delegates persistence to src/services/activityService.js and src/services/storageService.js.

import {
  clearLegacyGlobalStorage,
  emptyActivityBundle,
  fetchUserActivityBundle,
  finishPendingToolVisit,
  recordCategoryVisit,
  recordSearch,
  recordToolClick,
  resetAllUserActivity,
  setHiddenLogCutoff,
  startPendingToolVisit,
  toggleUserSavedTool,
} from "../../services/activityService";

clearLegacyGlobalStorage();

export function logToolClick(tool, userId) {
  if (!userId || !tool?.name) return;
  recordToolClick(userId, tool);
}

export function finishToolVisit(userId) {
  return finishPendingToolVisit(userId);
}

export function logToolOpen(tool, userId) {
  if (!userId || !tool?.name) return;
  recordToolClick(userId, tool);
  startPendingToolVisit(userId, tool);
}

export function logSearch(query, userId, matchedCategories = [], matchedToolNames = []) {
  if (!userId || !query) return;
  recordSearch(userId, query, matchedCategories, matchedToolNames);
}

export function logCategoryVisit(category, userId) {
  if (!userId || !category) return;
  recordCategoryVisit(userId, category);
}

export function getActivityData(userId) {
  if (!userId) return emptyActivityBundle();
  return fetchUserActivityBundle(userId).data;
}

export function clearRecentLog(userId) {
  if (!userId) return;
  setHiddenLogCutoff(userId, Date.now());
}

export function clearActivity(userId) {
  if (!userId) return;
  resetAllUserActivity(userId);
}

export function getSavedTools(userId) {
  if (!userId) return [];
  return fetchUserActivityBundle(userId).data.savedToolNames || [];
}

export function toggleSavedTool(toolOrName, userId) {
  if (!userId || !toolOrName) return [];
  const tool =
    typeof toolOrName === "string" ? { name: toolOrName } : toolOrName;
  const current = getSavedTools(userId);
  const currentlySaved = current.some(
    (name) => name.toLowerCase() === tool.name.toLowerCase()
  );
  toggleUserSavedTool(userId, tool, currentlySaved);
  return getSavedTools(userId);
}
