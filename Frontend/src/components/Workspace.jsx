import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../features/auth/hooks/useAuth.js";
import Brand from "./Brand.jsx";
import Icon from "./Icon.jsx";
import Status from "./Status.jsx";
import ThemeSelect from "./ThemeSelect.jsx";

export default function Workspace({ children }) {
  const { user, handleLogout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const name = user?.username || user?.email || "Your account";

  async function signOut() {
    setSigningOut(true);
    setSignOutError(false);
    try {
      await handleLogout();
      navigate("/login", { replace: true });
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="workspace">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <aside className="workspace-sidebar">
        <div className="workspace-brand"><Brand /></div>
        <nav className="workspace-nav" aria-label="Workspace">
          <p>Workspace</p>
          <Link to="/" aria-current={pathname === "/" ? "page" : undefined}>
            <Icon name="grid" size={18} /> Overview
          </Link>
          <Link to="/saved-plans" aria-current={pathname === "/saved-plans" ? "page" : undefined}>
            <Icon name="folder" size={18} /> Saved plans
          </Link>
          <Link to="/downloads" aria-current={pathname === "/downloads" ? "page" : pathname.startsWith("/downloads/") ? "location" : undefined}>
            <Icon name="download" size={18} /> Downloads
          </Link>
        </nav>
        <div className="workspace-controls">
          <ThemeSelect showWorkspaceLabel />
          <div className="workspace-account">
            <span className="avatar" aria-hidden="true">{Array.from(name)[0]?.toUpperCase()}</span>
            <span className="workspace-account__name" title={name}>{name}</span>
            <button className="icon-button" type="button" aria-label={signingOut ? "Signing out" : "Sign out"}
              title="Sign out" onClick={signOut} disabled={signingOut}>
              {signingOut ? <span className="spinner" aria-hidden="true" /> : <Icon name="logout" size={18} />}
            </button>
          </div>
        </div>
        {signOutError && <div className="workspace-account__error"><Status error>Sign out failed. Try again.</Status></div>}
      </aside>
      <div className="workspace-body">
        {children}
      </div>
    </div>
  );
}
