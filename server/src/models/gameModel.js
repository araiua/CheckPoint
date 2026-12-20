export const VALID_STATUSES = ["Playing", "Completed", "Backlog", "Dropped"];

let nextId = 9;

const games = [
  {
    id: 1,
    title: "Elden Ring",
    platform: "PC",
    year: 2022,
    status: "Completed",
    rating: 9.5,
    coverUrl:
      "https://images.igdb.com/igdb/image/upload/t_cover_big/co4jni.webp",
    review: "Unmatched sense of discovery across the Lands Between.",
  },
  {
    id: 2,
    title: "Disco Elysium",
    platform: "PC",
    year: 2019,
    status: "Completed",
    rating: 10,
    coverUrl:
      "https://images.igdb.com/igdb/image/upload/t_cover_big/co1sfj.webp",
    review: "Sharpest writing in interactive fiction; unforgettable atmosphere.",
  },
  {
    id: 3,
    title: "The Legend of Zelda: Tears of the Kingdom",
    platform: "Switch",
    year: 2023,
    status: "Playing",
    rating: 9.5,
    coverUrl:
      "https://images.igdb.com/igdb/image/upload/t_cover_big/co5vmg.webp",
    review: "Ultrahand physics turn every shrine into an engineering sandbox.",
  },
  {
    id: 4,
    title: "Baldur's Gate 3",
    platform: "PS5",
    year: 2023,
    status: "Playing",
    rating: 9.5,
    coverUrl:
      "https://images.igdb.com/igdb/image/upload/t_cover_big/co670h.webp",
    review: "Act 2 shadow-cursed lands have incredible reactivity.",
  },
  {
    id: 5,
    title: "Outer Wilds",
    platform: "PC",
    year: 2019,
    status: "Completed",
    rating: 10,
    coverUrl:
      "https://images.igdb.com/igdb/image/upload/t_cover_big/co1qv5.webp",
    review: "Curiosity-driven clockwork solar system you can only play once.",
  },
  {
    id: 6,
    title: "Signalis",
    platform: "Switch",
    year: 2022,
    status: "Backlog",
    rating: 0,
    coverUrl:
      "https://images.igdb.com/igdb/image/upload/t_cover_big/co594r.webp",
    review: "Queued up for late-night survival horror sessions.",
  },
  {
    id: 7,
    title: "Cyberpunk 2077",
    platform: "Xbox",
    year: 2020,
    status: "Dropped",
    rating: 7.5,
    coverUrl:
      "https://images.igdb.com/igdb/image/upload/t_cover_big/co4hk8.webp",
    review: "Strong worldbuilding, paused halfway to clear shorter titles.",
  },
  {
    id: 8,
    title: "Hades II",
    platform: "PC",
    year: 2024,
    status: "Backlog",
    rating: 8.5,
    coverUrl: "",
    review: "Waiting to dive deeper into the surface route.",
  },
];

export function getAllGames({ search, status, limit } = {}) {
  let results = [...games];

  if (status && status !== "All") {
    const normalizedStatus = status.trim().toLowerCase();
    results = results.filter(
      (game) => game.status.toLowerCase() === normalizedStatus
    );
  }

  if (search && search.trim() !== "") {
    const query = search.trim().toLowerCase();
    results = results.filter(
      (game) =>
        game.title.toLowerCase().includes(query) ||
        game.platform.toLowerCase().includes(query) ||
        (game.review && game.review.toLowerCase().includes(query))
    );
  }

  if (limit !== undefined) {
    results = results.slice(0, limit);
  }

  return results.map((game) => ({ ...game }));
}

export function getGameById(id) {
  const found = games.find((game) => game.id === id);
  return found ? { ...found } : null;
}

export function createGame(data) {
  const currentYear = new Date().getFullYear();

  const newGame = {
    id: nextId++,
    title: data.title.trim(),
    platform: data.platform.trim(),
    year: data.year !== undefined ? data.year : currentYear,
    status: data.status !== undefined ? data.status : "Backlog",
    rating: data.rating !== undefined ? data.rating : 0,
    coverUrl: data.coverUrl !== undefined ? data.coverUrl.trim() : "",
    review: data.review !== undefined ? data.review.trim() : "",
  };

  games.unshift(newGame);
  return { ...newGame };
}

export function updateGame(id, data) {
  const index = games.findIndex((game) => game.id === id);
  if (index === -1) {
    return null;
  }

  const existing = games[index];
  const updated = {
    ...existing,
    ...(data.title !== undefined && { title: data.title.trim() }),
    ...(data.platform !== undefined && { platform: data.platform.trim() }),
    ...(data.year !== undefined && { year: data.year }),
    ...(data.status !== undefined && { status: data.status }),
    ...(data.rating !== undefined && { rating: data.rating }),
    ...(data.coverUrl !== undefined && { coverUrl: data.coverUrl.trim() }),
    ...(data.review !== undefined && { review: data.review.trim() }),
  };

  games[index] = updated;
  return { ...updated };
}

export function deleteGame(id) {
  const index = games.findIndex((game) => game.id === id);
  if (index === -1) {
    return false;
  }

  games.splice(index, 1);
  return true;
}