export const VALID_STATUSES = ["Playing", "Completed", "Backlog", "Dropped"];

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
];

export function getAllGames() {
  return games;
}

export function getGameById(id) {
  return games.find((game) => game.id === id) || null;
}
