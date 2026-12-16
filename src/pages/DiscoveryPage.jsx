import { useEffect, useState } from "react";
import { useUser } from "../context/UserContext";
import { useLists } from "../context/ListContext";
import { useToast } from "../context/ToastContext";
import { getSupabase } from "../supabaseClient";
import LogMovieModal from "../components/LogMovieModal";
import SeoHead from "../components/seo/SeoHead";
import "./DiscoveryPage.css";
import { TOP_STREAMING_PROVIDERS_US } from "../constants/streamingProviders";
import ResultCard from "../components/Oracle/ResultCard";
import GenreSelect from "../components/Oracle/GenreSelect";
import { OracleProvider, useOracle } from "../context/OracleContext";

const MOOD_PRESETS = [
  {
    id: "cozy",
    label: "Cozy",
    icon: "🕯️",
    prompt: "A comforting, warm film for a quiet night in",
  },
  {
    id: "adrenaline",
    label: "Adrenaline",
    icon: "🔥",
    prompt: "High-octane action that keeps me on the edge of my seat",
  },
  {
    id: "mind-bending",
    label: "Mind-Bending",
    icon: "🧠",
    prompt: "Something that twists reality and makes me think",
  },
  {
    id: "deep-cuts",
    label: "Deep Cuts",
    icon: "💎",
    prompt: "Obscure gems that most people have never seen",
  },
  {
    id: "noir",
    label: "Noir",
    icon: "🌑",
    prompt: "Dark, atmospheric crime with moral ambiguity",
  },
  {
    id: "euphoric",
    label: "Euphoric",
    icon: "✨",
    prompt: "Uplifting cinema that leaves me feeling alive",
  },
];

function DiscoveryContent() {
  const { user } = useUser();
  const { lists, addMovieToList, isMovieInList, canEditList } = useLists();
  const toast = useToast();
  const {
    selectedMood,
    setSelectedMood,
    tempPrompt,
    setTempPrompt,
    selectedGenreIds,
    toggleGenre,
    clearGenres,
    canDiscover,
    isDiscovering,
    recommendations,
    tmdbResults,
    error,
    rejectedTitles,
    selectedProviderIds,
    toggleProvider,
    handleDiscover,
    handleRerollAll,
    handleRerollByTmdbId,
  } = useOracle();

  // Library integration states
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [selectedMovieForModal, setSelectedMovieForModal] = useState(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleMoodSelect = (event) => {
    const mood = MOOD_PRESETS.find((preset) => preset.id === event.target.value) || null;
    setSelectedMood(mood);
    setTempPrompt(mood ? mood.prompt : "");
  };

  const handleChange = (e) => {
    setTempPrompt(e.target.value);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (canDiscover) {
      handleDiscover();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const getMovieDataForModal = (movie) => {
    if (!movie) return null;
    return {
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      release_date: movie.release_date,
      overview: movie.overview,
    };
  };

  return (
    <div className="discovery-page">
      <SeoHead
        title="Oracle Discovery"
        description="Use Filmgraph Oracle to get vibe-based movie recommendations with provider-aware filtering and rationale."
        pathname="/discover"
      />
      <div className="discovery-container">
        {!isOnline && (
          <div className="error" style={{ marginBottom: "12px" }}>
            Offline mode: Oracle requests may be limited until your connection
            returns.
          </div>
        )}
        <div className="oracle-hero">
          <div className="discovery-header">
            <div className="oracle-icon">🔮</div>
            <h1>Oracle</h1>
            <p className="oracle-tagline">
              AI-powered film discovery for the discerning viewer
            </p>
          </div>
        </div>

        <div className="oracle-filters">
          <div className="oracle-filter">
            <label className="prompt-label" htmlFor="oracle-mood">
              Mood
            </label>
            <select
              id="oracle-mood"
              className="oracle-mood-select"
              value={selectedMood?.id || ""}
              onChange={handleMoodSelect}
              disabled={isDiscovering}
            >
              <option value="">Pick a mood (optional)</option>
              {MOOD_PRESETS.map((mood) => (
                <option key={mood.id} value={mood.id}>
                  {mood.icon} {mood.label}
                </option>
              ))}
            </select>
          </div>
          <div className="oracle-filter">
            <span className="prompt-label">Genres</span>
            <GenreSelect
              selectedIds={selectedGenreIds}
              onToggle={toggleGenre}
              onClear={clearGenres}
              disabled={isDiscovering}
            />
          </div>
        </div>

        <div className="prompt-section">
          <label className="prompt-label">My Streaming Services:</label>
          <div className="provider-chip-group">
            {TOP_STREAMING_PROVIDERS_US.map((provider) => {
              const active = selectedProviderIds.includes(provider.id);
              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => toggleProvider(provider.id)}
                  className={`provider-chip ${active ? "active" : ""}`}
                >
                  <span className="provider-chip-label">
                    {provider.name}
                  </span>
                </button>
              );
            })}
          </div>
          {selectedProviderIds.length > 0 && (
            <p className="provider-filtering-note">
              Filtering toward:{" "}
              {TOP_STREAMING_PROVIDERS_US.filter((p) =>
                selectedProviderIds.includes(p.id),
              )
                .map((p) => p.name)
                .join(" · ")}
            </p>
          )}
          <label className="prompt-label">Or describe your vibe:</label>
          <form onSubmit={handleSubmit} className="prompt-input-wrapper">
            <textarea
              value={tempPrompt}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder="e.g., 'A sci-fi film that explores loneliness with stunning visuals'"
              className="prompt-input"
              rows={3}
              disabled={isDiscovering}
            />
            <button
              type="submit"
              className="discover-btn"
              disabled={isDiscovering || !canDiscover}
            >
              {isDiscovering ? (
                <>
                  <span className="loading-spinner"></span>
                  Consulting...
                </>
              ) : (
                <>
                  <span>✨</span>
                  Discover
                </>
              )}
            </button>
          </form>
        </div>

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {recommendations.length > 0 && (
          <div className="recommendations-list">
            {recommendations.map((rec, index) => {
              const movieTmdb = tmdbResults[index] || null;
              return (
                <ResultCard
                  key={`${rec.title}-${rec.year}-${movieTmdb?.id || "na"}`}
                  rec={rec}
                  movieTmdb={movieTmdb}
                  index={index}
                  isDiscovering={isDiscovering}
                  lists={lists}
                  canEditList={canEditList}
                  isMovieInList={isMovieInList}
                  addMovieToList={addMovieToList}
                  toast={toast}
                  onOpenWatchedModal={(movie) => {
                    setSelectedMovieForModal(movie);
                    setIsLogModalOpen(true);
                  }}
                  onAddToWatchlist={async (movie) => {
                    if (!movie || !user?.id) return;
                    try {
                      const supabase = getSupabase();
                      const { data: existingRows, error: lookupError } = await supabase
                        .from("movie_logs")
                        .select("id, watch_status")
                        .eq("user_id", user.id)
                        .eq("tmdb_id", movie.id)
                        .limit(1);
                      if (lookupError) throw lookupError;
                      const existing = existingRows?.[0];
                      if (existing?.watch_status === "to-watch") {
                        toast.info("Already in Watchlist");
                        return;
                      }
                      if (existing?.watch_status === "watched") {
                        toast.info("Already in your watched log");
                        return;
                      }
                      if (existing) {
                        // Legacy rows with no status: adopt them instead of
                        // adding a second row for the same movie.
                        const { error: updateError } = await supabase
                          .from("movie_logs")
                          .update({ watch_status: "to-watch" })
                          .eq("id", existing.id);
                        if (updateError) throw updateError;
                        toast.success("Added to Watchlist");
                        return;
                      }
                      const { error: insertError } = await supabase.from("movie_logs").insert({
                        user_id: user.id,
                        tmdb_id: movie.id,
                        title: movie.title,
                        poster_path: movie.poster_path,
                        watch_status: "to-watch",
                      });
                      if (insertError) throw insertError;
                      toast.success("Added to Watchlist");
                    } catch (watchErr) {
                      console.error("Watchlist error:", watchErr);
                      toast.error("Failed to add to watchlist");
                    }
                  }}
                  onRerollOne={handleRerollByTmdbId}
                  onRerollAll={handleRerollAll}
                />
              );
            })}
          </div>
        )}

        {!recommendations.length && !isDiscovering && !error && (
          <div className="empty-state">
            <div className="empty-icon">🎬</div>
            <p>Pick a mood or genres, or describe your vibe, to begin</p>
          </div>
        )}
      </div>

      {/* Log Movie Modal */}
      {isLogModalOpen && selectedMovieForModal && (
        <LogMovieModal
          movie={getMovieDataForModal(selectedMovieForModal)}
          onClose={() => {
            setIsLogModalOpen(false);
            setSelectedMovieForModal(null);
          }}
          onSaved={() => {
            setIsLogModalOpen(false);
            setSelectedMovieForModal(null);
            toast.success(
              `"${selectedMovieForModal.title}" logged successfully!`,
            );
          }}
        />
      )}
    </div>
  );
}

function DiscoveryPage() {
  return (
    <OracleProvider>
      <DiscoveryContent />
    </OracleProvider>
  );
}

export default DiscoveryPage;
