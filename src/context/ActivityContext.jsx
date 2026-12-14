import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { ActivityContext } from "./contextObjects";
import { useAuth } from "../hooks/useAuth";
import {
  clearComparisons,
  setComparisons,
} from "../features/compare/compareSlice";
import {
  emptyActivityBundle,
  fetchUserActivityBundle,
  fetchUserComparisons,
  finishPendingToolVisit,
  recordCategoryVisit,
  recordRecommendationActivity,
  recordSearch,
  recordToolClick,
  resetAllUserActivity,
  setHiddenLogCutoff,
  startPendingToolVisit,
  toggleUserSavedTool,
} from "../services/activityService";

export function ActivityProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const dispatch = useDispatch();

  const [activityState, setActivityState] = useState({
    userId: null,
    data: emptyActivityBundle(),
    loading: false,
    error: null,
  });

  const activeUserIdRef = useRef(null);
  const lastRecSignatureRef = useRef("");

  const userId = user?.id || null;

  const activity = useMemo(() => {
    if (!userId || activityState.userId !== userId) {
      return emptyActivityBundle();
    }
    return activityState.data;
  }, [userId, activityState]);

  const loading = Boolean(userId && activityState.userId === userId && activityState.loading);
  const error = userId && activityState.userId === userId ? activityState.error : null;

  const loadForUser = useCallback(
    (targetUserId) => {
      if (!targetUserId) {
        dispatch(clearComparisons());
        return;
      }

      finishPendingToolVisit(targetUserId);

      const activityRes = fetchUserActivityBundle(targetUserId);
      const comparisonsRes = fetchUserComparisons(targetUserId);

      if (activeUserIdRef.current !== targetUserId) {
        return;
      }

      setActivityState({
        userId: targetUserId,
        data: activityRes.data || emptyActivityBundle(),
        loading: false,
        error: activityRes.error
          ? activityRes.error.message || "Failed to load activity."
          : null,
      });

      if (!comparisonsRes.error) {
        dispatch(setComparisons(comparisonsRes.data || []));
      }
    },
    [dispatch]
  );

  useEffect(() => {
    activeUserIdRef.current = userId;
    lastRecSignatureRef.current = "";

    if (authLoading) {
      return;
    }

    if (!userId) {
      dispatch(clearComparisons());
      return;
    }

    const timer = setTimeout(() => {
      loadForUser(userId);
    }, 0);

    return () => clearTimeout(timer);
  }, [userId, authLoading, loadForUser, dispatch]);

  const refreshActivity = useCallback(() => {
    if (!activeUserIdRef.current) return;
    loadForUser(activeUserIdRef.current);
  }, [loadForUser]);

  const trackSearch = useCallback(
    (query, matchedCategories = [], matchedToolNames = []) => {
      const targetUserId = activeUserIdRef.current;
      if (!targetUserId) return { recorded: false };

      const { error: insertError } = recordSearch(
        targetUserId,
        query,
        matchedCategories,
        matchedToolNames
      );
      if (insertError) {
        setActivityState((prev) => ({
          ...prev,
          userId: targetUserId,
          error: insertError.message || "Failed to save search.",
        }));
        return { recorded: false, error: insertError };
      }

      if (activeUserIdRef.current === targetUserId) {
        const res = fetchUserActivityBundle(targetUserId);
        if (!res.error) {
          setActivityState({
            userId: targetUserId,
            data: res.data,
            loading: false,
            error: null,
          });
        }
      }
      return { recorded: true };
    },
    []
  );

  const trackToolOpen = useCallback((tool, { startTimer = true } = {}) => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId || !tool?.name) return { recorded: false };

    if (startTimer) {
      startPendingToolVisit(targetUserId, tool);
    }

    const { error: insertError } = recordToolClick(targetUserId, tool);
    if (insertError) {
      setActivityState((prev) => ({
        ...prev,
        userId: targetUserId,
        error: insertError.message || "Failed to record tool usage.",
      }));
      return { recorded: false, error: insertError };
    }

    if (activeUserIdRef.current === targetUserId) {
      const res = fetchUserActivityBundle(targetUserId);
      if (!res.error) {
        setActivityState({
          userId: targetUserId,
          data: res.data,
          loading: false,
          error: null,
        });
      }
    }
    return { recorded: true };
  }, []);

  const trackCategoryVisit = useCallback((categoryName) => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId || !categoryName) return { recorded: false };

    const { error: insertError } = recordCategoryVisit(targetUserId, categoryName);
    if (insertError) {
      setActivityState((prev) => ({
        ...prev,
        userId: targetUserId,
        error: insertError.message || "Failed to record category visit.",
      }));
      return { recorded: false, error: insertError };
    }

    if (activeUserIdRef.current === targetUserId) {
      const res = fetchUserActivityBundle(targetUserId);
      if (!res.error) {
        setActivityState({
          userId: targetUserId,
          data: res.data,
          loading: false,
          error: null,
        });
      }
    }
    return { recorded: true };
  }, []);

  const finishVisitIfPending = useCallback(() => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId) return;

    const { recorded, error: visitError } = finishPendingToolVisit(targetUserId);
    if (visitError) {
      setActivityState((prev) => ({
        ...prev,
        userId: targetUserId,
        error: visitError.message || "Failed to record visit duration.",
      }));
      return;
    }

    if (recorded && activeUserIdRef.current === targetUserId) {
      const res = fetchUserActivityBundle(targetUserId);
      if (!res.error) {
        setActivityState({
          userId: targetUserId,
          data: res.data,
          loading: false,
          error: null,
        });
      }
    }
  }, []);

  const toggleSaveTool = useCallback(
    (tool) => {
      const targetUserId = activeUserIdRef.current;
      if (!targetUserId || !tool?.name) {
        return { requiresAuth: !targetUserId, saved: false };
      }

      const currentlySaved = activity.savedToolNames.some(
        (name) => name.toLowerCase() === tool.name.toLowerCase()
      );

      const { saved, error: saveError } = toggleUserSavedTool(
        targetUserId,
        tool,
        currentlySaved
      );

      if (saveError) {
        setActivityState((prev) => ({
          ...prev,
          userId: targetUserId,
          error: saveError.message || "Failed to update saved tool.",
        }));
        return { requiresAuth: false, saved: currentlySaved, error: saveError };
      }

      if (activeUserIdRef.current === targetUserId) {
        const res = fetchUserActivityBundle(targetUserId);
        if (!res.error) {
          setActivityState({
            userId: targetUserId,
            data: res.data,
            loading: false,
            error: null,
          });
        }
      }

      return { requiresAuth: false, saved };
    },
    [activity.savedToolNames]
  );

  const trackRecommendationSnapshot = useCallback((summary) => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId || !summary) return;

    const signature = JSON.stringify({
      userId: targetUserId,
      eventType: summary.eventType || "snapshot",
      topCategory: summary.topCategory || "",
      confidence: summary.confidence || 0,
      recommendedTools: summary.recommendedTools || [],
      rangeDays: summary.rangeDays || 7,
    });

    if (lastRecSignatureRef.current === signature) return;
    lastRecSignatureRef.current = signature;

    const { error: recError } = recordRecommendationActivity(targetUserId, summary);
    if (!recError && activeUserIdRef.current === targetUserId) {
      const res = fetchUserActivityBundle(targetUserId);
      if (!res.error) {
        setActivityState({
          userId: targetUserId,
          data: res.data,
          loading: false,
          error: null,
        });
      }
    }
  }, []);

  const clearRecentHistory = useCallback(() => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId) return;
    setHiddenLogCutoff(targetUserId, Date.now());
    setActivityState((prev) => ({
      ...prev,
      userId: targetUserId,
      data: { ...prev.data, recentLog: [] },
    }));
  }, []);

  const resetActivity = useCallback(() => {
    const targetUserId = activeUserIdRef.current;
    if (!targetUserId) return { error: new Error("Not authenticated.") };

    const { error: resetError } = resetAllUserActivity(targetUserId);
    if (resetError) {
      setActivityState((prev) => ({
        ...prev,
        userId: targetUserId,
        error: resetError.message || "Failed to reset activity.",
      }));
      return { error: resetError };
    }

    if (activeUserIdRef.current === targetUserId) {
      setActivityState({
        userId: targetUserId,
        data: emptyActivityBundle(),
        loading: false,
        error: null,
      });
      lastRecSignatureRef.current = "";
    }
    return { error: null };
  }, []);

  const isToolSaved = useCallback(
    (toolOrName) => {
      const name =
        typeof toolOrName === "string" ? toolOrName : toolOrName?.name;
      if (!name) return false;
      return activity.savedToolNames.some(
        (savedName) => savedName.toLowerCase() === name.toLowerCase()
      );
    },
    [activity.savedToolNames]
  );

  return (
    <ActivityContext.Provider
      value={{
        activity,
        savedTools: activity.savedToolNames,
        savedToolEntries: activity.savedTools,
        loading,
        error,
        refreshActivity,
        trackSearch,
        trackToolOpen,
        trackCategoryVisit,
        finishVisitIfPending,
        toggleSaveTool,
        trackRecommendationSnapshot,
        clearRecentHistory,
        resetActivity,
        isToolSaved,
      }}
    >
      {children}
    </ActivityContext.Provider>
  );
}
