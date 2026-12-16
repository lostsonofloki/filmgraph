import { useEffect, useId, useRef, useState } from "react";
import { ORACLE_GENRES } from "../../constants/oracleGenres";
import "./GenreSelect.css";

function GenreSelect({ selectedIds, onToggle, onClear, disabled = false }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const selectedNames = ORACLE_GENRES.filter((genre) => selectedIds.includes(genre.id)).map(
    (genre) => genre.name,
  );
  const summary =
    selectedNames.length === 0
      ? "Any genre"
      : selectedNames.length <= 2
        ? selectedNames.join(", ")
        : `${selectedNames.slice(0, 2).join(", ")} +${selectedNames.length - 2}`;

  return (
    <div className="genre-select" ref={rootRef}>
      <button
        type="button"
        className={`genre-select-trigger ${selectedIds.length > 0 ? "has-selection" : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        disabled={disabled}
      >
        <span className="genre-select-summary">{summary}</span>
        {selectedIds.length > 0 && <span className="genre-select-count">{selectedIds.length}</span>}
        <span className="genre-select-caret" aria-hidden="true">
          {open ? "▴" : "▾"}
        </span>
      </button>

      {open && (
        <div className="genre-select-panel" id={panelId} role="group" aria-label="Genres">
          <div className="genre-select-panel-header">
            <span>Pick one or more</span>
            <button
              type="button"
              className="genre-select-clear"
              onClick={onClear}
              disabled={selectedIds.length === 0}
            >
              Clear
            </button>
          </div>
          <ul className="genre-select-list">
            {ORACLE_GENRES.map((genre) => {
              const checked = selectedIds.includes(genre.id);
              return (
                <li key={genre.id}>
                  <label className={`genre-select-option ${checked ? "checked" : ""}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggle(genre.id)}
                    />
                    <span>{genre.name}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <button type="button" className="genre-select-done" onClick={() => setOpen(false)}>
            Done
          </button>
        </div>
      )}
    </div>
  );
}

export default GenreSelect;
