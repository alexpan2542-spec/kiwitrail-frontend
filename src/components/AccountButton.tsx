import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useAuth } from "../auth/AuthContext";
import { useMarks } from "../marks/MarksContext";
import type { ListMark } from "./MarkedList";
import "./AccountButton.css";

const ACCOUNT_MENU_ID = "account-menu";

// The lists in the menu, in this order
const LISTS: { mark: ListMark; label: string }[] = [
  { mark: "save", label: "Saved" },
  { mark: "completed", label: "Completed" },
];

type AccountButtonProps = {
  // "Saved" / "Completed": that list in the result panel
  onShowList: (mark: ListMark) => void;
};

// Right end of the green header: Google's round "G" button when signed out,
// the user's photo (with a small menu) when signed in.
function AccountButton({ onShowList }: AccountButtonProps) {
  const { user, checking, googleReady, failed, signOut } = useAuth();
  const marks = useMarks();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Signed out: let Google draw its own button in our empty div. Google's
  // rules say to use their button (logo, colours), not a home-made one.
  const showGoogleButton = !checking && !user && googleReady;
  useEffect(() => {
    const parent = googleButtonRef.current;
    if (!showGoogleButton || !parent) return;
    window.google?.accounts.id.renderButton(parent, {
      type: "icon",
      shape: "circle",
      theme: "outline",
      size: "medium", // 32 px, the same as the photo
    });
  }, [showGoogleButton]);

  // A click outside closes the menu (same as Help)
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

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && isMenuOpen) {
      setIsMenuOpen(false);
      buttonRef.current?.focus();
    }
  }

  async function handleSignOut() {
    setIsMenuOpen(false);
    await signOut();
  }

  // Still asking the backend: keep the space, so the header doesn't jump
  if (checking) {
    return <div className="account account--placeholder" aria-hidden="true" />;
  }

  if (!user) {
    return (
      <div
        className="account"
        title={failed ? "Sign-in didn't work. Please try again." : "Sign in with Google"}
      >
        <div ref={googleButtonRef} />
        {failed && (
          <span className="account__failed" role="alert">
            Sign-in failed
          </span>
        )}
      </div>
    );
  }

  const displayName = user.name ?? user.email;
  return (
    <div ref={wrapperRef} className="account" onKeyDown={handleKeyDown}>
      <button
        ref={buttonRef}
        type="button"
        className="account__button"
        aria-label={`Account: ${displayName}`}
        aria-expanded={isMenuOpen}
        aria-controls={ACCOUNT_MENU_ID}
        onClick={() => setIsMenuOpen((open) => !open)}
      >
        {user.picture_url ? (
          // no-referrer: Google's photo server sometimes refuses requests
          // that say which site they come from
          <img
            className="account__photo"
            src={user.picture_url}
            alt=""
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="account__initial" aria-hidden="true">
            {displayName.charAt(0).toUpperCase()}
          </span>
        )}
      </button>

      {isMenuOpen && (
        <div id={ACCOUNT_MENU_ID} className="account__menu">
          <p className="account__name">{displayName}</p>
          {user.name && <p className="account__email">{user.email}</p>}
          {LISTS.map(({ mark, label }) => (
            <button
              key={mark}
              type="button"
              className="account__item"
              onClick={() => {
                setIsMenuOpen(false);
                onShowList(mark);
              }}
            >
              {label}
              {marks.ready && ` (${marks.count(mark)})`}
            </button>
          ))}
          <button
            type="button"
            className="account__item account__item--sign-out"
            onClick={handleSignOut}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default AccountButton;
