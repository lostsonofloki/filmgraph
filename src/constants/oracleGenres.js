import { TMDB_GENRES } from "../utils/groq";

export const ORACLE_GENRES = Object.entries(TMDB_GENRES)
  .filter(([, name]) => name !== "TV Movie")
  .map(([id, name]) => ({ id: Number(id), name }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const genreNameById = (id) => TMDB_GENRES[id] || "";

export const buildGenrePrompt = (genreIds = []) => {
  const names = genreIds.map(genreNameById).filter(Boolean);
  if (names.length === 0) return "";
  return `Standout films that blend these genres: ${names.join(", ")}`;
};
