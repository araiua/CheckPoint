const state = {
  games: [],
  status: "All",
  search: "",
  limit: "",
};

const elements = {
  html: document.documentElement,
  themeToggleBtn: document.getElementById("themeToggleBtn"),
  themeIcon: document.getElementById("themeIcon"),
  searchInput: document.getElementById("searchInput"),
  statusTabs: document.getElementById("statusTabs"),
  limitSelect: document.getElementById("limitSelect"),
  statTotal: document.getElementById("statTotal"),
  statCompleted: document.getElementById("statCompleted"),
  statPlaying: document.getElementById("statPlaying"),
  statAvgScore: document.getElementById("statAvgScore"),
  catalogSummary: document.getElementById("catalogSummary"),
  posterGrid: document.getElementById("posterGrid"),
};

const SUN_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
const MOON_SVG =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

function applyTheme(theme) {
  elements.html.setAttribute("data-theme", theme);
  localStorage.setItem("checkpoint-theme", theme);
  elements.themeIcon.innerHTML = theme === "dark" ? SUN_SVG : MOON_SVG;
}

function initTheme() {
  const saved = localStorage.getItem("checkpoint-theme");
  applyTheme(saved === "light" || saved === "dark" ? saved : "dark");
}

function buildGamesQueryUrl() {
  const params = new URLSearchParams();
  if (state.status && state.status !== "All") params.set("status", state.status);
  if (state.search.trim() !== "") params.set("search", state.search.trim());
  if (state.limit !== "") params.set("limit", state.limit);
  const queryString = params.toString();
  return queryString ? "/api/games?" + queryString : "/api/games";
}

async function fetchGames() {
  const response = await fetch(buildGamesQueryUrl());
  if (!response.ok) return;
  state.games = await response.json();
  updateStats();
  renderGames();
}

function updateStats() {
  const total = state.games.length;
  const completed = state.games.filter((g) => g.status === "Completed").length;
  const playing = state.games.filter((g) => g.status === "Playing").length;
  const rated = state.games.filter((g) => Number(g.rating) > 0);
  const avg =
    rated.length > 0
      ? (rated.reduce((sum, g) => sum + Number(g.rating), 0) / rated.length).toFixed(1)
      : "0.0";

  elements.statTotal.textContent = String(total);
  elements.statCompleted.textContent = String(completed);
  elements.statPlaying.textContent = String(playing);
  elements.statAvgScore.textContent = avg;
}

function createFallbackPoster(game) {
  const fallback = document.createElement("div");
  fallback.className = "poster-fallback";
  fallback.innerHTML =
    '<div class="poster-fallback-top"><span>#' +
    String(game.id).padStart(2, "0") +
    "</span><span>" +
    game.year +
    '</span></div><div class="poster-fallback-title">' +
    game.title +
    '</div><div class="poster-fallback-footer">' +
    game.platform +
    "</div>";
  return fallback;
}

function renderGames() {
  elements.posterGrid.innerHTML = "";
  const count = state.games.length;
  elements.catalogSummary.textContent = count + (count === 1 ? " entry" : " entries");

  state.games.forEach((game) => {
    const card = document.createElement("article");
    card.className = "game-card";

    const posterFrame = document.createElement("div");
    posterFrame.className = "poster-frame";

    const badge = document.createElement("span");
    badge.className = "status-badge status-" + game.status + " poster-top-badge";
    badge.textContent = game.status;
    posterFrame.appendChild(badge);

    if (game.coverUrl && game.coverUrl.trim() !== "") {
      const img = document.createElement("img");
      img.className = "poster-img";
      img.src = game.coverUrl;
      img.alt = game.title;
      img.onerror = () => img.replaceWith(createFallbackPoster(game));
      posterFrame.appendChild(img);
    } else {
      posterFrame.appendChild(createFallbackPoster(game));
    }

    const body = document.createElement("div");
    body.className = "card-body";
    body.innerHTML =
      '<h3 class="card-title">' +
      game.title +
      '</h3><div class="card-meta-row"><span>' +
      game.platform +
      " · " +
      game.year +
      '</span><span class="rating-chip">' +
      (Number(game.rating) > 0 ? Number(game.rating).toFixed(1) + " / 10" : "Unrated") +
      "</span></div>";

    card.append(posterFrame, body);
    elements.posterGrid.appendChild(card);
  });
}

elements.themeToggleBtn.addEventListener("click", () => {
  applyTheme(elements.html.getAttribute("data-theme") === "dark" ? "light" : "dark");
});

elements.searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  fetchGames();
});

elements.statusTabs.addEventListener("click", (e) => {
  const button = e.target.closest(".tab-btn");
  if (!button) return;
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
  button.classList.add("active");
  state.status = button.dataset.status;
  fetchGames();
});

elements.limitSelect.addEventListener("change", (e) => {
  state.limit = e.target.value;
  fetchGames();
});

initTheme();
fetchGames();
