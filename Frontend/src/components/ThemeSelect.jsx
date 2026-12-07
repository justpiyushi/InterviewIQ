import { useEffect, useId, useRef, useState } from "react";
import Icon from "./Icon.jsx";

const themes = [
  { value: "system", label: "System", icon: "monitor" },
  { value: "light", label: "Light", icon: "sun" },
  { value: "dark", label: "Dark", icon: "moon" },
];

export default function ThemeSelect({ showWorkspaceLabel = false }) {
  const root = document.documentElement;
  const [theme, setTheme] = useState(() => root.dataset.theme ?? "system");
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const menuId = useId();
  const current = themes.find(({ value }) => value === theme);

  useEffect(() => {
    if (!open) return;

    menuRef.current?.querySelector('[aria-checked="true"]')?.focus();

    function dismissOutside(event) {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    }

    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open]);

  function closeMenu() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function changeTheme(selected) {
    setTheme(selected);

    if (selected === "system") delete root.dataset.theme;
    else root.dataset.theme = selected;

    for (const scheme of ["light", "dark"]) {
      document.getElementById(`theme-${scheme}`).media = selected === "system"
        ? `(prefers-color-scheme: ${scheme})`
        : selected === scheme ? "all" : "not all";
    }

    try {
      if (selected === "system") localStorage.removeItem("interviewiq-theme");
      else localStorage.setItem("interviewiq-theme", selected);
    } catch {
      // The applied theme remains active for this page session.
    }

    closeMenu();
  }

  function handleKeys(event) {
    if (event.key === "Escape" || event.key === "Tab") {
      if (open) {
        if (event.key === "Escape") event.preventDefault();
        closeMenu();
      }
      return;
    }

    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();

    if (!open) {
      setOpen(true);
      return;
    }

    const options = Array.from(menuRef.current.querySelectorAll('[role="menuitemradio"]'));
    const position = options.indexOf(document.activeElement);
    if (event.key === "Home") options[0].focus();
    else if (event.key === "End") options.at(-1).focus();
    else {
      const next = event.key === "ArrowDown" ? position + 1 : (position < 0 ? 0 : position) - 1;
      options[(next + options.length) % options.length].focus();
    }
  }

  return (
    <div className="theme-select" ref={containerRef}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <button type="button" className="icon-button theme-select__trigger" ref={triggerRef}
        aria-label={`Appearance: ${current.label}`} aria-haspopup="menu" aria-expanded={open}
        aria-controls={open ? menuId : undefined} onClick={() => setOpen((visible) => !visible)}
        onKeyDown={handleKeys}>
        <Icon name={current.icon} size={18} />
        {showWorkspaceLabel && (
          <>
            <span className="theme-select__label">Appearance</span>
            <Icon name="chevron" size={15} className="theme-select__chevron" />
          </>
        )}
      </button>
      {open && (
        <div id={menuId} className="action-menu" role="menu" aria-label="Appearance"
          ref={menuRef} onKeyDown={handleKeys}>
          {themes.map(({ value, label, icon }) => (
            <button key={value} type="button" className="action-menu__option"
              role="menuitemradio" aria-checked={theme === value} tabIndex={-1}
              onClick={() => changeTheme(value)}>
              <Icon name={icon} size={18} />
              <span>{label}</span>
              {theme === value && <Icon name="check" size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
