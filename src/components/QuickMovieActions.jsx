import { useState } from "react";
import { useUser } from "../context/UserContext";
import { useToast } from "../context/ToastContext";
import { addMovieToWatchlist } from "../utils/watchlist";
import AddToListButton from "./AddToListButton";
import LogMovieModal from "./LogMovieModal";
import "./QuickMovieActions.css";

function normalizePosterPath(movie) {
  if (movie?.poster_path) return movie.poster_path;
  if (typeof movie?.Poster === "string") {
    return movie.Poster.replace("https://image.tmdb.org/t/p/w500", "");
  }
  return null;
}

function QuickMovieActions({ movie, className = "" }) {
  const { user, isAuthenticated } = useUser();
  const toast = useToast();
  const [showModal, setShowModal] = useState(false);
  const [isWatchlisting, setIsWatchlisting] = useState(false);

  if (!isAuthenticated) return null;

  const normalizedMovie = {
    tmdb_id: movie?.tmdb_id || movie?.id,
    title: movie?.title || movie?.Title,
    poster_path: normalizePosterPath(movie),
    year: movie?.year || movie?.Year,
  };

  if (!normalizedMovie.tmdb_id || !normalizedMovie.title) return null;

  const handleWatchlist = async (event) => {
    event.stopPropagation();
    if (isWatchlisting) return;
    setIsWatchlisting(true);
    try {
      const result = await addMovieToWatchlist({
        userId: user?.id,
        movie: normalizedMovie,
      });
      if (result === "already-watchlist") {
        toast.info("Already in Watchlist");
      } else if (result === "already-watched") {
        toast.info("Already in your watched log");
      } else {
        toast.success("Added to Watchlist");
      }
    } catch (err) {
      console.error("Watchlist error:", err);
      toast.error("Failed to add to watchlist");
    } finally {
      setIsWatchlisting(false);
    }
  };

  return (
    <>
      <div className={`quick-movie-actions ${className}`}>
        <button
          type="button"
          className="quick-watchlist-btn"
          onClick={handleWatchlist}
          disabled={isWatchlisting}
          title="Add to Watchlist"
          aria-label={`Add ${normalizedMovie.title} to Watchlist`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
        </button>
        <AddToListButton movie={normalizedMovie} variant="icon" />
        <button
          type="button"
          className="quick-log-btn"
          onClick={(event) => {
            event.stopPropagation();
            setShowModal(true);
          }}
          title="Log Movie"
          aria-label={`Log ${normalizedMovie.title}`}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
      </div>

      {showModal && (
        <LogMovieModal
          movie={normalizedMovie}
          onClose={() => setShowModal(false)}
          onSaved={() => setShowModal(false)}
        />
      )}
    </>
  );
}

export default QuickMovieActions;
