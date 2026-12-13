const BASE_URL = "https://huggingface.co/api/models";

function messageForStatus(status) {
  if (status === 429) return "Too many requests. Wait a moment, then try again.";
  if (status >= 500) return "Hugging Face is having trouble right now. Try again soon.";
  if (status === 404) return "That endpoint wasn't found.";
  return `The request failed (error ${status}).`;
}

function normalizeModel(item) {
  const id = item.id || item.modelId || "";
  const [author, ...rest] = id.split("/");
  const name = rest.length ? rest.join("/") : id;

  return {
    id,
    name,
    author: rest.length ? author : "",
    task: item.pipeline_tag || "other",
    downloads: Number(item.downloads) || 0,
    likes: Number(item.likes) || 0,
    createdAt: item.createdAt || "",
    tags: Array.isArray(item.tags) ? item.tags : [],
    url: `https://huggingface.co/${id}`,
  };
}

export async function fetchModels({
  search = "",
  task = "",
  sort = "trendingScore",
  limit = 12,
  signal,
} = {}) {
  const params = new URLSearchParams({
    sort,
    direction: "-1",
    limit: String(limit),
  });

  if (search.trim()) params.set("search", search.trim());
  if (task) params.set("filter", task);

  let response;
  try {
    response = await fetch(`${BASE_URL}?${params.toString()}`, {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Can't reach the server. Check your internet connection.", { cause: error });
  }

  if (!response.ok) {
    throw new Error(messageForStatus(response.status));
  }

  const data = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("The server sent data in an unexpected format.");
  }

  return data.map(normalizeModel).filter((model) => model.id);
}