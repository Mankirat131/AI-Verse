import { useCallback, useEffect, useReducer, useState } from "react";
import { fetchModels } from "../services/modelsApi";

const initialState = { status: "loading", models: [], error: "" };

function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, status: "loading", error: "" };
    case "success":
      return {
        status: action.models.length > 0 ? "success" : "empty",
        models: action.models,
        error: "",
      };
    case "error":
      return { status: "error", models: [], error: action.message };
    default:
      return state;
  }
}

export default function useModels({ search, task, sort }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      dispatch({ type: "loading" });
      try {
        const models = await fetchModels({
          search,
          task,
          sort,
          signal: controller.signal,
        });
        dispatch({ type: "success", models });
      } catch (error) {
        if (error.name === "AbortError") return;
        dispatch({ type: "error", message: error.message });
      }
    }

    load();
    return () => controller.abort();
  }, [search, task, sort, reloadKey]);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  return { ...state, retry };
}