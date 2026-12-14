// Centralized browser localStorage service for AI-Verse (frontend-only, demo auth + user-isolated data).

const USERS_KEY = "aiverse_demo_users";
const CURRENT_USER_ID_KEY = "aiverse_current_user_id";

const LEGACY_KEYS = [
  "aiverse_users",
  "aiverse_current_user",
  "aiverse_activity",
  "aiverse_saved",
  "aiverse_pending_visit",
];

function userDataKey(userId) {
  return `aiverse_user_data_${userId}`;
}

function pendingVisitKey(userId) {
  return `aiverse_pending_visit_${userId}`;
}

export function safeReadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function safeWriteJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveItem(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export function scrubLegacyStorage() {
  LEGACY_KEYS.forEach((key) => safeRemoveItem(key));
}

function generateId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

function createSalt() {
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
}

// Pure-JS SHA-256 fallback when crypto.subtle is unavailable on non-HTTPS LAN URLs
function sha256Fallback(ascii) {
  const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
  const maxWord = 2 ** 32;
  let result = "";
  const words = [];
  const asciiBitLength = ascii.length * 8;

  const hash = [];
  const k = [];
  let primeCounter = 0;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  let str = ascii + "\x80";
  while ((str.length % 64) - 56) str += "\x00";
  for (let i = 0; i < str.length; i++) {
    const j = str.charCodeAt(i);
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15];
      const w2 = w[i - 2];
      const a = hash[0];
      const e = hash[4];
      const temp1 =
        hash[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & hash[5]) ^ (~e & hash[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash[7] = hash[6];
      hash[6] = hash[5];
      hash[5] = hash[4];
      hash[4] = (hash[3] + temp1) | 0;
      hash[3] = hash[2];
      hash[2] = hash[1];
      hash[1] = hash[0];
      hash[0] = (temp1 + temp2) | 0;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }

  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
  }
  return result;
}

async function hashPassword(password, salt) {
  const input = `${salt}:${password}`;
  if (typeof crypto !== "undefined" && crypto.subtle && typeof TextEncoder !== "undefined") {
    try {
      const bytes = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    } catch {
      // Fallback below
    }
  }
  const utf8 = unescape(encodeURIComponent(input));
  return sha256Fallback(utf8);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function toPublicUser(userRecord) {
  if (!userRecord || !userRecord.id) return null;
  return {
    id: userRecord.id,
    username: userRecord.username,
    email: userRecord.email,
    createdAt: userRecord.createdAt || null,
  };
}

function readUsersList() {
  const list = safeReadJson(USERS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function emptyUserStore() {
  return {
    searchHistory: [],
    toolUsage: [],
    savedTools: [],
    comparisons: [],
    recommendationHistory: [],
    hiddenLogBefore: 0,
  };
}

export function readUserStore(userId) {
  if (!userId) return emptyUserStore();
  const parsed = safeReadJson(userDataKey(userId), null);
  if (!parsed || typeof parsed !== "object") {
    return emptyUserStore();
  }
  return {
    searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory : [],
    toolUsage: Array.isArray(parsed.toolUsage) ? parsed.toolUsage : [],
    savedTools: Array.isArray(parsed.savedTools) ? parsed.savedTools : [],
    comparisons: Array.isArray(parsed.comparisons) ? parsed.comparisons : [],
    recommendationHistory: Array.isArray(parsed.recommendationHistory)
      ? parsed.recommendationHistory
      : [],
    hiddenLogBefore: Number(parsed.hiddenLogBefore) || 0,
  };
}

export function writeUserStore(userId, store) {
  if (!userId) return false;
  return safeWriteJson(userDataKey(userId), store);
}

export async function registerUser({ username, email, password }) {
  const cleanUsername = String(username || "").trim();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const rawPassword = String(password || "");

  if (cleanUsername.length < 2) {
    return { success: false, message: "Username must contain at least 2 characters." };
  }
  if (!isValidEmail(cleanEmail)) {
    return { success: false, message: "Please enter a valid email address." };
  }
  if (rawPassword.length < 6) {
    return { success: false, message: "Password must contain at least 6 characters." };
  }

  const users = readUsersList();
  const duplicate = users.find((u) => String(u.email || "").toLowerCase() === cleanEmail);
  if (duplicate) {
    return { success: false, message: "An account with this email is already registered." };
  }

  const passwordSalt = createSalt();
  const passwordHash = await hashPassword(rawPassword, passwordSalt);
  const newUser = {
    id: generateId(),
    username: cleanUsername,
    email: cleanEmail,
    passwordHash,
    passwordSalt,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  if (!safeWriteJson(USERS_KEY, users)) {
    return { success: false, message: "Could not save account to browser storage." };
  }

  // Initialize isolated storage bucket for this user and persist active session ID
  writeUserStore(newUser.id, emptyUserStore());
  safeWriteJson(CURRENT_USER_ID_KEY, newUser.id);

  return { success: true, user: toPublicUser(newUser), message: "Demo account created!" };
}

export async function loginUser({ email, password }) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const rawPassword = String(password || "");

  if (!isValidEmail(cleanEmail) || !rawPassword) {
    return { success: false, message: "Please enter a valid email and password." };
  }

  const users = readUsersList();
  const found = users.find((u) => String(u.email || "").toLowerCase() === cleanEmail);
  if (!found || !found.passwordHash || !found.passwordSalt) {
    return { success: false, message: "Invalid email or password." };
  }

  const candidateHash = await hashPassword(rawPassword, found.passwordSalt);
  if (candidateHash !== found.passwordHash) {
    return { success: false, message: "Invalid email or password." };
  }

  safeWriteJson(CURRENT_USER_ID_KEY, found.id);

  // Ensure user's data bucket exists without overwriting previous data
  if (!localStorage.getItem(userDataKey(found.id))) {
    writeUserStore(found.id, emptyUserStore());
  }

  return { success: true, user: toPublicUser(found), message: "Logged in successfully." };
}

export function logoutUser() {
  safeRemoveItem(CURRENT_USER_ID_KEY);
}

export function getCurrentUser() {
  const activeId = safeReadJson(CURRENT_USER_ID_KEY, null);
  if (!activeId || typeof activeId !== "string") {
    return null;
  }

  const users = readUsersList();
  const found = users.find((u) => u.id === activeId);
  if (!found) {
    safeRemoveItem(CURRENT_USER_ID_KEY);
    return null;
  }

  return toPublicUser(found);
}

export function saveUserActivity(userId, activityItem) {
  if (!userId || !activityItem) return { error: new Error("Authentication required.") };
  const store = readUserStore(userId);
  const now = new Date().toISOString();

  if (activityItem.kind === "search") {
    const query = String(activityItem.query || "").trim();
    if (!query) return { error: null };

    // Prevent accidental double-recording of the exact same search within 1.5s
    const latest = store.searchHistory[0];
    if (
      latest &&
      latest.query.toLowerCase() === query.toLowerCase() &&
      Date.now() - new Date(latest.createdAt).getTime() < 1500
    ) {
      return { error: null, deduplicated: true };
    }

    store.searchHistory.unshift({
      id: generateId(),
      query,
      matchedToolNames: Array.isArray(activityItem.matchedToolNames)
        ? activityItem.matchedToolNames
        : [],
      matchedCategories: Array.isArray(activityItem.matchedCategories)
        ? activityItem.matchedCategories
        : [],
      createdAt: now,
    });
    store.searchHistory = store.searchHistory.slice(0, 200);
  } else if (activityItem.kind === "usage") {
    store.toolUsage.unshift({
      id: generateId(),
      toolId: activityItem.toolId != null ? String(activityItem.toolId) : null,
      toolName: activityItem.toolName,
      category: activityItem.category || "",
      actionType: activityItem.actionType || "view",
      durationSeconds: Math.max(0, Number(activityItem.durationSeconds) || 0),
      createdAt: now,
    });
    store.toolUsage = store.toolUsage.slice(0, 300);
  }

  writeUserStore(userId, store);
  return { error: null };
}

export function getUserSearchHistory(userId) {
  if (!userId) return [];
  return readUserStore(userId).searchHistory;
}

export function saveRecommendationActivity(
  userId,
  {
    eventType = "snapshot",
    topCategory = null,
    confidence = 0,
    recommendedTools = [],
    rangeDays = 7,
  } = {}
) {
  if (!userId) return { error: new Error("Authentication required.") };
  const store = readUserStore(userId);
  store.recommendationHistory.unshift({
    id: generateId(),
    eventType,
    topCategory,
    confidence: Math.max(0, Math.min(100, Math.round(Number(confidence) || 0))),
    recommendedTools: Array.isArray(recommendedTools) ? recommendedTools : [],
    rangeDays: Number(rangeDays) || 7,
    createdAt: new Date().toISOString(),
  });
  store.recommendationHistory = store.recommendationHistory.slice(0, 50);
  writeUserStore(userId, store);
  return { error: null };
}

export function getUserRecommendations(userId) {
  if (!userId) return [];
  return readUserStore(userId).recommendationHistory;
}

export function readPendingVisit(userId) {
  if (!userId) return null;
  return safeReadJson(pendingVisitKey(userId), null);
}

export function writePendingVisit(userId, pending) {
  if (!userId || !pending) return;
  safeWriteJson(pendingVisitKey(userId), pending);
}

export function clearPendingVisit(userId) {
  if (!userId) return;
  safeRemoveItem(pendingVisitKey(userId));
}

export function createEntryId() {
  return generateId();
}
