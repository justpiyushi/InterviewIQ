import { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router";
import Brand from "../components/Brand.jsx";
import Icon from "../components/Icon.jsx";
import "./not-found.scss";

export default function NotFound() {
  const heading = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Page not found | InterviewIQ";
    return () => { document.title = previousTitle; };
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="not-found">
      <header className="not-found__header"><Brand /></header>
      <main className="surface not-found__card" aria-labelledby="not-found-title">
        <div className="not-found__copy">
          <h1 id="not-found-title" ref={heading} tabIndex={-1}>Page not found</h1>
          <p className="muted">This page may have moved, or the address may be incorrect.</p>
          <Link className="button button--primary" to="/">
            <Icon name="back" size={18} /> Back to overview
          </Link>
        </div>
        <div className="not-found__code" aria-hidden="true">404</div>
      </main>
    </div>
  );
}
