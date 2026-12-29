import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { BASE_LAYERS, type BaseLayerId } from "../map/baseLayers";
import "./BaseLayerSwitcher.css";

type BaseLayerSwitcherProps = {
  value: BaseLayerId; // the layer shown now (state in MapView)
  onChange: (id: BaseLayerId) => void;
};

const PANEL_ID = "base-layer-panel";

// The map-background button above the zoom buttons (same size and look),
// and the list of map backgrounds that opens above it.
// Controlled: it only shows `value` and reports a pick; MapView keeps the state.
function BaseLayerSwitcher({ value, onChange }: BaseLayerSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const current = BASE_LAYERS.find((layer) => layer.id === value);

  function close() {
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && isOpen) close();
  }

  // A click outside closes the panel (same as Filters and Help)
  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  return (
    <div ref={wrapperRef} className="layer-switcher" onKeyDown={handleKeyDown}>
      {/* Icon only, like + and −: the name of the map shown now is in the
          tooltip and in the label screen readers read */}
      <button
        ref={buttonRef}
        type="button"
        className={`map-control-button${isOpen ? " is-open" : ""}`}
        aria-label={`Map background: ${current?.label ?? "Map"}`}
        title={`Map background: ${current?.label ?? "Map"}`}
        aria-expanded={isOpen}
        aria-controls={PANEL_ID}
        onClick={() => setIsOpen((open) => !open)}
      >
        {/* Two stacked sheets: the usual "map layers" icon */}
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            d="m12 4 8 4.5-8 4.5-8-4.5L12 4Zm-8 8 8 4.5 8-4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {isOpen && (
        // A radio group: one background at a time, arrow keys move the choice
        <fieldset id={PANEL_ID} className="layer-switcher__panel">
          <legend>Map background</legend>
          {BASE_LAYERS.map((layer) => (
            <label
              key={layer.id}
              className={`layer-switcher__option${layer.missingKey ? " is-disabled" : ""}`}
            >
              <input
                type="radio"
                name="base-layer"
                value={layer.id}
                checked={layer.id === value}
                disabled={layer.missingKey !== null}
                onChange={() => onChange(layer.id)}
              />
              <span className="layer-switcher__text">
                <span className="layer-switcher__label">{layer.label}</span>
                <span className="layer-switcher__description">
                  {layer.missingKey
                    ? `Needs ${layer.missingKey} in .env.local`
                    : layer.description}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      )}
    </div>
  );
}

export default BaseLayerSwitcher;
