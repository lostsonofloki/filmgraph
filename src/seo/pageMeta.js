export const SITE_URL = "https://filmgraph.app";
export const SITE_NAME = "Filmgraph";
export const DEFAULT_DESCRIPTION =
  "Filmgraph is a personal movie logging and visualization platform. Browse trending films, search titles, and keep a private watch history.";
export const DEFAULT_IMAGE = `${SITE_URL}/pwa-512.svg`;

export const PUBLIC_NAV = [
  { href: "/", label: "Trending movies" },
  { href: "/search", label: "Search movies" },
  { href: "/discover", label: "Oracle discovery" },
  { href: "/about", label: "About Filmgraph" },
  { href: "/changelog", label: "Changelog" },
];

export const PRERENDER_PAGES = [
  {
    path: "/",
    file: "index.html",
    title: "Trending Movies | Filmgraph",
    heading: "Trending Movies",
    description:
      "Browse trending films, filter by genre and year, and jump into detailed movie insights on Filmgraph.",
    summary:
      "Filmgraph shows trending movies so you can browse what people are watching, open a title, and log it to a private library.",
  },
  {
    path: "/search",
    file: "search/index.html",
    title: "Search Movies | Filmgraph",
    heading: "Search Movies",
    description:
      "Search Filmgraph for movies, people, genres, and discover curated titles with advanced filters.",
    summary:
      "Search Filmgraph by title, then filter by genre, year, and sort order to find a movie and open its details.",
  },
  {
    path: "/discover",
    file: "discover/index.html",
    title: "Oracle Discovery | Filmgraph",
    heading: "Oracle Discovery",
    description:
      "Use Filmgraph Oracle to get vibe-based movie recommendations with provider-aware filtering and rationale.",
    summary:
      "Oracle Discovery recommends movies from a mood, genre, or vibe, and can narrow picks to the streaming services you use. Sign in to run a recommendation.",
  },
  {
    path: "/library",
    file: "library/index.html",
    title: "My Library | Filmgraph",
    heading: "My Library",
    description:
      "Track watched films, watchlist picks, physical collection scans, and curated lists in your Filmgraph library.",
    summary:
      "Your Filmgraph library holds watched movies, a watchlist, physical-media scans, and custom lists. Sign in to open your library.",
    robots: "noindex,follow",
  },
  {
    path: "/history",
    file: "history/index.html",
    title: "Watch History | Filmgraph",
    heading: "Watch History",
    description:
      "Review the movies you logged on Filmgraph in a calendar of watch history.",
    summary:
      "Watch History is a private calendar of movies you have logged. Sign in to review your Filmgraph history.",
    robots: "noindex,follow",
  },
  {
    path: "/about",
    file: "about/index.html",
    title: "About Filmgraph | Filmgraph",
    heading: "About Filmgraph",
    description:
      "Filmgraph is a personal movie vault for logging, rating, and visualizing the films you watch.",
    summary:
      "Filmgraph is a private movie vault for logging films, rating them, tracking moods, and reviewing watch habits. It is a personal log, not a public review site.",
  },
  {
    path: "/changelog",
    file: "changelog/index.html",
    title: "Changelog | Filmgraph",
    heading: "Filmgraph Changelog",
    description:
      "Read notable Filmgraph product changes, fixes, and release notes.",
    summary:
      "The Filmgraph changelog lists product updates, bug fixes, and release notes for the movie logging app.",
  },
];

export const SPA_FALLBACK_PAGE = {
  path: "/",
  title: "Filmgraph",
  heading: "Filmgraph",
  description: DEFAULT_DESCRIPTION,
  summary: DEFAULT_DESCRIPTION,
  omitCanonical: true,
};
