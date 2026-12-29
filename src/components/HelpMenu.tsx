import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import HelpDialog from "./HelpDialog";
import MapKey from "./MapKey";
import HowToUse from "./HowToUse";
import DataSources from "./DataSources";
import AboutKiwiTrail from "./AboutKiwiTrail";
import "./HelpMenu.css";

// One entry per help topic. A new tip later = one more line here.
const HELP_TOPICS = {
  "how-to-use": { label: "How to use KiwiTrail", content: <HowToUse /> },
  "map-key": { label: "Map markers", content: <MapKey /> },
  "data-sources": { label: "Where our data comes from", content: <DataSources /> },
  about: { label: "About KiwiTrail", content: <AboutKiwiTrail /> },
} satisfies Record<string, { label: string; content: ReactNode }>;

type HelpTopic = keyof typeof HELP_TOPICS;

const HELP_MENU_ID = "help-menu";

// The Help button at the top left of the map, a small list of topics under it, and
// the dialog for the topic picked.
function HelpMenu() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Which topic's dialog is open; null = none. One state, not one boolean per
  // dialog, so two dialogs can never be open at once.
  const [openTopic, setOpenTopic] = useState<HelpTopic | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  function closeMenu() {
    setIsMenuOpen(false);
    buttonRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && isMenuOpen) closeMenu();
  }

  function openDialog(topic: HelpTopic) {
    setIsMenuOpen(false);
    setOpenTopic(topic);
  }

  // The menu item that opened the dialog is gone by now, so give focus back
  // to the Help button (keyboard users are not lost).
  function closeDialog() {
    setOpenTopic(null);
    buttonRef.current?.focus();
  }

  // A click outside closes the menu (same as the filter panel)
  useEffect(() => {
    if (!isMenuOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isMenuOpen]);

  return (
    <div ref={wrapperRef} className="help-menu" onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        className={`chip help-menu__button${isMenuOpen ? " chip--checked" : ""}`}
        aria-expanded={isMenuOpen}
        aria-controls={HELP_MENU_ID}
        onClick={() => setIsMenuOpen((open) => !open)}
      >
        <span className="help-menu__icon" aria-hidden="true">
          ?
        </span>
        Help
      </button>

      {isMenuOpen && (
        <ul id={HELP_MENU_ID} className="help-menu__list">
          {(Object.keys(HELP_TOPICS) as HelpTopic[]).map((topic) => (
            <li key={topic}>
              <button type="button" onClick={() => openDialog(topic)}>
                {HELP_TOPICS[topic].label}
              </button>
            </li>
          ))}
        </ul>
      )}

      {openTopic && (
        <HelpDialog title={HELP_TOPICS[openTopic].label} onClose={closeDialog}>
          {HELP_TOPICS[openTopic].content}
        </HelpDialog>
      )}
    </div>
  );
}

export default HelpMenu;
