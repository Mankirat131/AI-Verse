import { useCallback, useMemo, useRef, useState } from "react";
import useDebounce from "../hooks/useDebounce";
import useModels from "../hooks/useModels";
import "./Models.css";
import { logModelOpen } from "../components/util/activityTracker";

const TASKS = [
  { value: "", label: "All" },
  { value: "text-generation", label: "Text generation" },
  { value: "text-to-image", label: "Image generation" },
  { value: "automatic-speech-recognition", label: "Speech to text" },
  { value: "translation", label: "Translation" },
  { value: "image-classification", label: "Image recognition" },
  { value: "summarization", label: "Summarization" },
];

const SORTS = [
  { value: "trendingScore", label: "Trending" },
  { value: "downloads", label: "Most downloaded" },
  { value: "likes", label: "Most liked" },
  { value: "createdAt", label: "Newest" },
];

const compact = new Intl.NumberFormat("en", { notation: "compact" });

function formatTask(task) {
  return task.replace(/-/g, " ");
}

function formatDate(iso) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en", { month: "short", year: "numeric" });
}

function ModelCard({ model }) {
  const added = formatDate(model.createdAt);

  return (
    <article className="mdl-card">
      <div className="mdl-card-top">
        <span className="mdl-mono" aria-hidden="true">
          {(model.author || model.name).slice(0, 2).toUpperCase()}
        </span>
        <span className="mdl-task">{formatTask(model.task)}</span>
      </div>

      <h3 className="mdl-name">{model.name}</h3>
      {model.author && <p className="mdl-author">by {model.author}</p>}

      <ul className="mdl-stats">
        <li title="Downloads in the last 30 days">↓ {compact.format(model.downloads)}</li>
        <li title="Likes">♥ {compact.format(model.likes)}</li>
        {added && <li title="Date added">{added}</li>}
      </ul>

      <a
        className="mdl-link"
        href={model.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => logModelOpen(model)}
      >
        View model →
      </a>
    </article>
  );
}

function Models() {
  const [query, setQuery] = useState("");
  const [task, setTask] = useState("");
  const [sort, setSort] = useState("trendingScore");
  const inputRef = useRef(null);

  const search = useDebounce(query, 450);

  const filters = useMemo(() => ({ search, task, sort }), [search, task, sort]);
  const { status, models, error, retry } = useModels(filters);

  const hasFilters = query !== "" || task !== "" || sort !== "trendingScore";

  const clearFilters = useCallback(() => {
    setQuery("");
    setTask("");
    setSort("trendingScore");
    inputRef.current?.focus();
  }, []);

  return (
    <main className="mdl-page">
      <header className="mdl-header">
        <p className="mdl-eyebrow">Live from Hugging Face</p>
        <h1>Explore AI models</h1>
        <p className="mdl-subtitle">
          Search thousands of real, open AI models and see what's trending right now.
        </p>
      </header>

      <section className="mdl-controls" aria-label="Search and filters">
        <div className="mdl-search">
          <label className="mdl-sr-only" htmlFor="model-search">Search models</label>
          <input
            id="model-search"
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search models, like llama or whisper"
            autoComplete="off"
          />
        </div>

        <div className="mdl-sort">
          <label htmlFor="model-sort">Sort by</label>
          <select
            id="model-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            {SORTS.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </div>
      </section>

      <div className="mdl-chips" role="group" aria-label="Filter by task">
        {TASKS.map((item) => (
          <button
            key={item.value || "all"}
            type="button"
            className={task === item.value ? "mdl-chip is-active" : "mdl-chip"}
            aria-pressed={task === item.value}
            onClick={() => setTask(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="mdl-count" aria-live="polite">
        {status === "loading" && "Loading models…"}
        {status === "success" && `Showing ${models.length} models`}
        {status === "empty" && "No models found"}
        {status === "error" && "Something went wrong"}
      </p>

      {status === "loading" && (
        <div className="mdl-grid" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <div className="mdl-card mdl-skeleton" key={index}>
              <span /><span /><span />
            </div>
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="mdl-state mdl-state-error" role="alert">
          <h2>Couldn't load models</h2>
          <p>{error}</p>
          <button type="button" className="mdl-btn mdl-btn-primary" onClick={retry}>
            Try again
          </button>
        </div>
      )}

      {status === "empty" && (
        <div className="mdl-state">
          <h2>No models match that search</h2>
          <p>Try a different word or remove a filter.</p>
          {hasFilters && (
            <button type="button" className="mdl-btn" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      )}

      {status === "success" && (
        <div className="mdl-grid">
          {models.map((model) => (
            <ModelCard key={model.id} model={model} />
          ))}
        </div>
      )}

      <p className="mdl-credit">Data from the public Hugging Face Hub API.</p>
    </main>
  );
}

export default Models;