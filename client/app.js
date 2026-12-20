const state = {
  games: [],
  status: "All",
  search: "",
  limit: "",
  activeDetailGame: null,
};

const elements = {
  html: document.documentElement,
  themeToggleBtn: document.getElementById("themeToggleBtn"),
  themeIcon: document.getElementById("themeIcon"),
  devToggleBtn: document.getElementById("devToggleBtn"),
  devDrawer: document.getElementById("devDrawer"),
  searchInput: document.getElementById("searchInput"),
  statusTabs: document.getElementById("statusTabs"),
  limitSelect: document.getElementById("limitSelect"),
  liveRequestPath: document.getElementById("liveRequestPath"),
  liveRequestStatus: document.getElementById("liveRequestStatus"),
  test404Btn: document.getElementById("test404Btn"),
  test400Btn: document.getElementById("test400Btn"),
  globalAlert: document.getElementById("globalAlert"),
  globalAlertText: document.getElementById("globalAlertText"),
  dismissGlobalAlert: document.getElementById("dismissGlobalAlert"),
  statTotal: document.getElementById("statTotal"),
  statCompleted: document.getElementById("statCompleted"),
  statPlaying: document.getElementById("statPlaying"),
  statAvgScore: document.getElementById("statAvgScore"),
  catalogSummary: document.getElementById("catalogSummary"),
  posterGrid: document.getElementById("posterGrid"),
  openCreateBtn: document.getElementById("openCreateBtn"),
  detailModal: document.getElementById("detailModal"),
  closeDetailBtn: document.getElementById("closeDetailBtn"),
  detailCloseFooterBtn: document.getElementById("detailCloseFooterBtn"),
  detailPosterSlot: document.getElementById("detailPosterSlot"),
  detailStatusBadge: document.getElementById("detailStatusBadge"),
  detailTitle: document.getElementById("detailTitle"),
  detailPlatform: document.getElementById("detailPlatform"),
  detailYear: document.getElementById("detailYear"),
  detailIdTag: document.getElementById("detailIdTag"),
  detailRating: document.getElementById("detailRating"),
  detailReview: document.getElementById("detailReview"),
  detailEditBtn: document.getElementById("detailEditBtn"),
  detailDeleteBtn: document.getElementById("detailDeleteBtn"),
  gameModal: document.getElementById("gameModal"),
  modalTitle: document.getElementById("modalTitle"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cancelModalBtn: document.getElementById("cancelModalBtn"),
  modalAlert: document.getElementById("modalAlert"),
  gameForm: document.getElementById("gameForm"),
  gameIdField: document.getElementById("gameIdField"),
  titleField: document.getElementById("titleField"),
  platformField: document.getElementById("platformField"),
  yearField: document.getElementById("yearField"),
  statusField: document.getElementById("statusField"),
  ratingField: document.getElementById("ratingField"),
  coverUrlField: document.getElementById("coverUrlField"),
  reviewField: document.getElementById("reviewField"),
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

function updateTelemetry(method, url, status) {
  elements.liveRequestPath.textContent = method + " " + url;
  elements.liveRequestStatus.textContent = String(status);
}

function showGlobalError(status, message) {
  elements.globalAlertText.textContent = "HTTP " + status + ": " + message;
  elements.globalAlert.classList.add("visible");
}

function hideGlobalError() {
  elements.globalAlert.classList.remove("visible");
  elements.globalAlertText.textContent = "";
}

function showModalError(status, message) {
  elements.modalAlert.textContent = "HTTP " + status + ": " + message;
  elements.modalAlert.classList.add("visible");
}

function hideModalError() {
  elements.modalAlert.classList.remove("visible");
  elements.modalAlert.textContent = "";
}

function buildGamesQueryUrl() {
  const params = new URLSearchParams();
  if (state.status && state.status !== "All") {
    params.set("status", state.status);
  }
  if (state.search.trim() !== "") {
    params.set("search", state.search.trim());
  }
  if (state.limit !== "") {
    params.set("limit", state.limit);
  }
  const queryString = params.toString();
  return queryString ? "/api/games?" + queryString : "/api/games";
}

async function fetchGames() {
  const url = buildGamesQueryUrl();

  try {
    const response = await fetch(url);
    updateTelemetry("GET", url, response.status);

    const data = await response.json();
    if (!response.ok) {
      showGlobalError(response.status, data.error || "Failed to load games");
      return;
    }

    state.games = data;
    updateStats();
    renderGames();
  } catch (err) {
    showGlobalError(0, "Network error reaching /api/games");
  }
}

function updateStats() {
  const total = state.games.length;
  const completed = state.games.filter((g) => g.status === "Completed").length;
  const playing = state.games.filter((g) => g.status === "Playing").length;
  const rated = state.games.filter((g) => Number(g.rating) > 0);
  const avg =
    rated.length > 0
      ? (
          rated.reduce((sum, g) => sum + Number(g.rating), 0) / rated.length
        ).toFixed(1)
      : "0.0";

  elements.statTotal.textContent = String(total);
  elements.statCompleted.textContent = String(completed);
  elements.statPlaying.textContent = String(playing);
  elements.statAvgScore.textContent = avg;
}

function createFallbackPoster(game) {
  const fallback = document.createElement("div");
  fallback.className = "poster-fallback";

  const top = document.createElement("div");
  top.className = "poster-fallback-top";
  top.innerHTML =
    "<span>#" +
    String(game.id).padStart(2, "0") +
    "</span><span>" +
    game.year +
    "</span>";

  const title = document.createElement("div");
  title.className = "poster-fallback-title";
  title.textContent = game.title;

  const footer = document.createElement("div");
  footer.className = "poster-fallback-footer";
  footer.textContent = game.platform;

  fallback.append(top, title, footer);
  return fallback;
}

function buildPosterVisual(game) {
  if (game.coverUrl && game.coverUrl.trim() !== "") {
    const img = document.createElement("img");
    img.className = "poster-img";
    img.src = game.coverUrl;
    img.alt = game.title + " cover art";
    img.loading = "lazy";
    img.onerror = () => {
      img.replaceWith(createFallbackPoster(game));
    };
    return img;
  }
  return createFallbackPoster(game);
}

function renderGames() {
  elements.posterGrid.innerHTML = "";
  const count = state.games.length;
  elements.catalogSummary.textContent =
    count + (count === 1 ? " entry" : " entries");

  if (count === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent =
      "No games match your current filter. Click + Log Game to add one.";
    elements.posterGrid.appendChild(empty);
    return;
  }

  state.games.forEach((game) => {
    const card = document.createElement("article");
    card.className = "game-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", "Open details for " + game.title);

    card.addEventListener("click", () => openDetailModal(game));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDetailModal(game);
      }
    });

    const posterFrame = document.createElement("div");
    posterFrame.className = "poster-frame";

    const badge = document.createElement("span");
    badge.className = "status-badge status-" + game.status + " poster-top-badge";
    badge.textContent = game.status;

    posterFrame.append(badge, buildPosterVisual(game));

    const overlay = document.createElement("div");
    overlay.className = "card-overlay";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "overlay-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      openEditModal(game);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "overlay-btn overlay-btn-danger";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      handleDeleteGame(game.id);
    });

    overlay.append(editBtn, deleteBtn);
    posterFrame.appendChild(overlay);

    const body = document.createElement("div");
    body.className = "card-body";

    const titleEl = document.createElement("h3");
    titleEl.className = "card-title";
    titleEl.textContent = game.title;

    const metaRow = document.createElement("div");
    metaRow.className = "card-meta-row";

    const platformYear = document.createElement("span");
    platformYear.textContent = game.platform + " · " + game.year;

    const ratingChip = document.createElement("span");
    ratingChip.className = "rating-chip";
    ratingChip.textContent =
      Number(game.rating) > 0
        ? Number(game.rating).toFixed(1) + " / 10"
        : "Unrated";

    metaRow.append(platformYear, ratingChip);

    const track = document.createElement("div");
    track.className = "rating-track";
    const fill = document.createElement("div");
    fill.className = "rating-fill";
    fill.style.width = (Number(game.rating) / 10) * 100 + "%";
    track.appendChild(fill);

    body.append(titleEl, metaRow, track);

    if (game.review && game.review.trim() !== "") {
      const reviewEl = document.createElement("p");
      reviewEl.className = "card-review";
      reviewEl.textContent = game.review;
      body.appendChild(reviewEl);
    }

    card.append(posterFrame, body);
    elements.posterGrid.appendChild(card);
  });
}

function openDetailModal(game) {
  state.activeDetailGame = game;
  elements.detailPosterSlot.innerHTML = "";
  elements.detailPosterSlot.appendChild(buildPosterVisual(game));

  elements.detailStatusBadge.className = "status-badge status-" + game.status;
  elements.detailStatusBadge.textContent = game.status;
  elements.detailTitle.textContent = game.title;
  elements.detailPlatform.textContent = game.platform;
  elements.detailYear.textContent = String(game.year);
  elements.detailIdTag.textContent = "ID #" + game.id;
  elements.detailRating.textContent =
    Number(game.rating) > 0
      ? Number(game.rating).toFixed(1) + " / 10"
      : "Not rated yet";
  elements.detailReview.textContent =
    game.review && game.review.trim() !== ""
      ? game.review
      : "No diary note written for this game yet.";

  elements.detailModal.classList.add("open");
}

function closeDetailModal() {
  elements.detailModal.classList.remove("open");
  state.activeDetailGame = null;
}

function openCreateModal() {
  hideModalError();
  elements.modalTitle.textContent = "Log New Game";
  elements.gameIdField.value = "";
  elements.titleField.value = "";
  elements.platformField.value = "";
  elements.yearField.value = String(new Date().getFullYear());
  elements.statusField.value = "Backlog";
  elements.ratingField.value = "0";
  elements.coverUrlField.value = "";
  elements.reviewField.value = "";
  elements.gameModal.classList.add("open");
  elements.titleField.focus();
}

function openEditModal(game) {
  hideModalError();
  elements.modalTitle.textContent = "Edit Entry #" + game.id;
  elements.gameIdField.value = String(game.id);
  elements.titleField.value = game.title;
  elements.platformField.value = game.platform;
  elements.yearField.value = String(game.year);
  elements.statusField.value = game.status;
  elements.ratingField.value = String(game.rating);
  elements.coverUrlField.value = game.coverUrl || "";
  elements.reviewField.value = game.review || "";
  elements.gameModal.classList.add("open");
  elements.titleField.focus();
}

function closeModal() {
  elements.gameModal.classList.remove("open");
  hideModalError();
}

function buildFormPayload() {
  const payload = {
    title: elements.titleField.value,
    platform: elements.platformField.value,
    status: elements.statusField.value,
    coverUrl: elements.coverUrlField.value,
    review: elements.reviewField.value,
  };

  const rawYear = elements.yearField.value.trim();
  if (rawYear !== "") {
    payload.year = Number(rawYear);
  }

  const rawRating = elements.ratingField.value.trim();
  if (rawRating !== "") {
    payload.rating = Number(rawRating);
  }

  return payload;
}

async function handleFormSubmit(event) {
  event.preventDefault();
  hideModalError();

  const id = elements.gameIdField.value;
  const isEdit = id !== "";
  const method = isEdit ? "PATCH" : "POST";
  const url = isEdit ? "/api/games/" + id : "/api/games";
  const payload = buildFormPayload();

  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    updateTelemetry(method, url, response.status);
    const data = await response.json();

    if (!response.ok) {
      const message = data.error || "Validation failed";
      showModalError(response.status, message);
      showGlobalError(response.status, message);
      return;
    }

    hideGlobalError();
    closeModal();
    await fetchGames();
  } catch (err) {
    showModalError(0, "Network error submitting game");
  }
}

async function handleDeleteGame(id) {
  const url = "/api/games/" + id;

  try {
    const response = await fetch(url, { method: "DELETE" });
    updateTelemetry("DELETE", url, response.status);

    if (!response.ok) {
      const data = await response.json();
      showGlobalError(response.status, data.error || "Delete failed");
      return;
    }

    hideGlobalError();
    if (state.activeDetailGame && state.activeDetailGame.id === id) {
      closeDetailModal();
    }
    await fetchGames();
  } catch (err) {
    showGlobalError(0, "Network error deleting game");
  }
}

async function triggerTest404() {
  const url = "/api/games/999999";

  try {
    const response = await fetch(url);
    updateTelemetry("GET", url, response.status);
    const data = await response.json();
    showGlobalError(response.status, data.error || "Not found");
  } catch (err) {
    showGlobalError(0, "Network error testing 404");
  }
}

async function triggerTest400() {
  const url = "/api/games";
  const invalidPayload = {
    title: "",
    platform: "PC",
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(invalidPayload),
    });

    updateTelemetry("POST", url, response.status);
    const data = await response.json();
    showGlobalError(response.status, data.error || "Bad request");
  } catch (err) {
    showGlobalError(0, "Network error testing 400");
  }
}

elements.themeToggleBtn.addEventListener("click", () => {
  const current = elements.html.getAttribute("data-theme");
  applyTheme(current === "dark" ? "light" : "dark");
});

elements.devToggleBtn.addEventListener("click", () => {
  const isOpen = elements.devDrawer.classList.toggle("open");
  elements.devToggleBtn.classList.toggle("active", isOpen);
});

let searchDebounceTimer;
elements.searchInput.addEventListener("input", (event) => {
  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = setTimeout(() => {
    state.search = event.target.value;
    fetchGames();
  }, 180);
});

elements.statusTabs.addEventListener("click", (event) => {
  const button = event.target.closest(".tab-btn");
  if (!button) return;

  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));
  button.classList.add("active");

  state.status = button.dataset.status;
  fetchGames();
});

elements.limitSelect.addEventListener("change", (event) => {
  state.limit = event.target.value;
  fetchGames();
});

elements.openCreateBtn.addEventListener("click", openCreateModal);
elements.closeModalBtn.addEventListener("click", closeModal);
elements.cancelModalBtn.addEventListener("click", closeModal);
elements.gameForm.addEventListener("submit", handleFormSubmit);

elements.closeDetailBtn.addEventListener("click", closeDetailModal);
elements.detailCloseFooterBtn.addEventListener("click", closeDetailModal);
elements.detailEditBtn.addEventListener("click", () => {
  if (!state.activeDetailGame) return;
  const gameToEdit = state.activeDetailGame;
  closeDetailModal();
  openEditModal(gameToEdit);
});
elements.detailDeleteBtn.addEventListener("click", () => {
  if (!state.activeDetailGame) return;
  handleDeleteGame(state.activeDetailGame.id);
});

elements.test404Btn.addEventListener("click", triggerTest404);
elements.test400Btn.addEventListener("click", triggerTest400);
elements.dismissGlobalAlert.addEventListener("click", hideGlobalError);

elements.gameModal.addEventListener("click", (event) => {
  if (event.target === elements.gameModal) closeModal();
});

elements.detailModal.addEventListener("click", (event) => {
  if (event.target === elements.detailModal) closeDetailModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (elements.gameModal.classList.contains("open")) closeModal();
    if (elements.detailModal.classList.contains("open")) closeDetailModal();
  }
  if (
    event.code === "Backquote" &&
    !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)
  ) {
    const isOpen = elements.devDrawer.classList.toggle("open");
    elements.devToggleBtn.classList.toggle("active", isOpen);
  }
});

initTheme();
fetchGames();