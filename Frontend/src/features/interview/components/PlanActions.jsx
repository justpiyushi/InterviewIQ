import { useEffect, useId, useRef, useState } from "react";
import Icon from "../../../components/Icon.jsx";

export default function PlanActions({ title, onAction }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector("button")?.focus();

    function dismissOutside(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open]);

  function handleMenuKeys(event) {
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const options = Array.from(menuRef.current.querySelectorAll("button"));
    const current = options.indexOf(document.activeElement);
    if (event.key === "Home") options[0].focus();
    else if (event.key === "End") options.at(-1).focus();
    else options.find((_, index) => index !== current)?.focus();
  }

  function choose(action) {
    setOpen(false);
    onAction(action, triggerRef.current);
  }

  return (
    <div className="plan-actions" ref={containerRef} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button ref={triggerRef} type="button" className="icon-button" aria-label={`Actions for ${title}`}
        aria-haspopup="menu" aria-expanded={open} aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((visible) => !visible)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}>
        <Icon name="more" size={20} />
      </button>
      {open && (
        <div id={menuId} role="menu" aria-label={`Actions for ${title}`} className="action-menu plan-actions__menu"
          ref={menuRef} onKeyDown={handleMenuKeys}>
          <button type="button" role="menuitem" tabIndex={-1} className="action-menu__option" onClick={() => choose("rename")}>
            <Icon name="edit" size={17} /> Rename
          </button>
          <button type="button" role="menuitem" tabIndex={-1} className="action-menu__option plan-actions__delete" onClick={() => choose("delete")}>
            <Icon name="trash" size={17} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
