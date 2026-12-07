import { useRef, useState } from "react";
import { Link } from "react-router";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";
import Score from "./Score.jsx";
import PlanActions from "./PlanActions.jsx";
import PlanActionDialog from "./PlanActionDialog.jsx";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export default function SavedPlans({ reports, loading, error, retry, renameReport, deleteReport }) {
  const [selection, setSelection] = useState(null);
  const [notice, setNotice] = useState("");
  const sectionRef = useRef(null);

  function closeDialog() {
    const trigger = selection.trigger;
    setSelection(null);
    window.requestAnimationFrame(() => {
      (trigger.isConnected ? trigger : sectionRef.current)?.focus();
    });
  }

  async function confirmAction(title) {
    if (selection.action === "rename") {
      await renameReport(selection.id, title);
      setNotice("Plan renamed.");
    } else {
      await deleteReport(selection.id);
      setNotice("Plan deleted.");
    }
  }

  return (
    <section id="saved-plans" className="saved-plans" aria-labelledby="library-title" tabIndex={-1} ref={sectionRef}>
      {!loading && !error && <span className="badge library-count">{reports.length} {reports.length === 1 ? "plan" : "plans"}</span>}
      <span className="sr-only" role="status">{notice}</span>
      <div className="surface saved-plans__surface">
        {loading ? <Status>Loading saved plans…</Status> : error ? (
          <div className="state-panel">
            <Status error>Saved plans could not be loaded.</Status>
            <button className="button button--secondary" type="button" onClick={retry}>Try again</button>
          </div>
        ) : reports.length ? (
          <table className="plans-table" aria-labelledby="library-title">
            <thead>
              <tr>
                <th scope="col">Interview plan</th>
                <th scope="col">Created</th>
                <th scope="col">Match score</th>
                <th scope="col" className="plans-table__actions"><span className="sr-only">Plan actions</span></th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => {
                const date = new Date(report.createdAt);
                const created = Number.isNaN(date.valueOf()) ? "Unavailable" : dateFormat.format(date);
                const title = report.title || "Untitled position";
                return (
                  <tr key={report._id}>
                    <th scope="row">
                      <Link to={`/interview/${report._id}`}>
                        <span className="icon-tile"><Icon name="file" size={18} /></span>
                        <span>{title}</span>
                        <Icon name="arrow" size={16} className="plans-table__arrow" />
                      </Link>
                      <span className="plans-table__mobile-date">{created}</span>
                    </th>
                    <td>{created}</td>
                    <td><Score value={report.matchScore} /></td>
                    <td className="plans-table__actions">
                      <PlanActions title={title} onAction={(action, trigger) => {
                        setNotice("");
                        setSelection({ id: report._id, action, title, trigger });
                      }} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <span className="icon-tile"><Icon name="folder" /></span>
            <div><h2>No plans yet</h2><p>Your interview plans will appear here after you create them.</p></div>
          </div>
        )}
      </div>
      {selection && <PlanActionDialog action={selection.action} title={selection.title}
        onConfirm={confirmAction} onClose={closeDialog} />}
    </section>
  );
}
