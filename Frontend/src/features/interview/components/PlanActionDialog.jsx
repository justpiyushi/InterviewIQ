import { useEffect, useId, useRef, useState } from "react";
import Status from "../../../components/Status.jsx";

export default function PlanActionDialog({ action, title, onConfirm, onClose }) {
  const dialogRef = useRef(null);
  const initialFocus = useRef(null);
  const headingId = useId();
  const detailsId = useId();
  const inputId = useId();
  const [name, setName] = useState(title);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const isRename = action === "rename";

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    initialFocus.current?.focus();
    return () => dialog.close();
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (pending || (isRename && !name.trim())) return;
    setPending(true);
    setError("");
    try {
      await onConfirm(name.trim());
      onClose();
    } catch (error) {
      setError(error?.status === 404
        ? "This plan is no longer available. Close this dialog and refresh Saved plans."
        : isRename ? "The plan could not be renamed. Try again." : "The plan could not be deleted. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <dialog ref={dialogRef} className="plan-dialog surface" aria-labelledby={headingId}
      aria-describedby={isRename ? undefined : detailsId} onCancel={(event) => {
        event.preventDefault();
        if (!pending) onClose();
      }}>
      <form onSubmit={submit}>
        <h2 id={headingId}>{isRename ? "Rename plan" : "Delete plan?"}</h2>
        {isRename ? (
          <div className="field">
            <label htmlFor={inputId}>Plan name</label>
            <input id={inputId} ref={initialFocus} value={name} onChange={(event) => setName(event.target.value)}
              disabled={pending} required />
          </div>
        ) : (
          <p id={detailsId}>Delete <strong>{title}</strong> permanently? Downloaded resume PDFs will stay in Downloads.</p>
        )}
        {error && <Status error>{error}</Status>}
        <div className="plan-dialog__actions">
          <button type="button" className="button button--secondary" ref={isRename ? undefined : initialFocus}
            disabled={pending} onClick={onClose}>Cancel</button>
          <button type="submit" className={`button ${isRename ? "button--primary" : "plan-dialog__delete"}`}
            disabled={pending || (isRename && !name.trim())}>
            {pending && <span className="spinner" aria-hidden="true" />}
            {isRename ? "Save name" : "Delete plan"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
