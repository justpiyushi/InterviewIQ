import { useEffect, useRef } from "react";
import Workspace from "../../../components/Workspace.jsx";
import "../style/library.style.scss";

export default function LibraryPage({ title, action, children }) {
  const contentRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    contentRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <Workspace>
      <main id="main-content" className="page-content library-page" tabIndex={-1} ref={contentRef}>
        <header className="library-header">
          <h1 id="library-title">{title}</h1>
          {action}
        </header>
        {children}
      </main>
    </Workspace>
  );
}
