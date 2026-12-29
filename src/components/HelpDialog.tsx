import { useEffect, useRef } from "react";
import type { MouseEvent, ReactNode } from "react";
import "./HelpDialog.css";

type HelpDialogProps = {
  title: string;
  onClose: () => void; // the parent unmounts the dialog
  children: ReactNode;
};

// A modal built on the browser's own <dialog>. showModal() gives us, for free:
// Esc closes it, focus stays inside, the page behind can't be clicked, and a
// ::backdrop to darken the page.
// The parent renders this only while it should be open.
function HelpDialog({ title, onClose, children }: HelpDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // On mount, open it as a modal. This is syncing with the browser (the
  // dialog's own open/closed state), so it belongs in an effect.
  useEffect(() => {
    const dialog = dialogRef.current;
    // Guard: StrictMode runs effects twice in development
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // A click on the dark backdrop lands on the <dialog> element itself (the
  // content is inside .help-dialog__body), so target === dialog means
  // "outside the box".
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) dialogRef.current?.close();
  }

  return (
    // onClose: fired by Esc, by the ✕ button and by a backdrop click
    // (they all call dialog.close()), so there is one way out
    <dialog
      ref={dialogRef}
      className="help-dialog"
      aria-labelledby="help-dialog-title"
      onClose={onClose}
      onClick={handleClick}
    >
      <div className="help-dialog__body">
        <header className="help-dialog__header">
          <h2 id="help-dialog-title">{title}</h2>
          <button
            type="button"
            className="help-dialog__close"
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
          >
            ✕
          </button>
        </header>
        <div className="help-dialog__content">{children}</div>
      </div>
    </dialog>
  );
}

export default HelpDialog;
