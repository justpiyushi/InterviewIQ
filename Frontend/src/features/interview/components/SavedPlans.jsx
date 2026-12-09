import { useRef, useState } from "react";
import { Link } from "react-router";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";
import Score from "./Score.jsx";
import PlanActions from "./PlanActions.jsx";
import PlanActionDialog from "./PlanActionDialog.jsx";
import { getInterviewPlanPdf } from "../services/interview.api.js";
import { downloadPdf } from "../services/resumeFiles.js";

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" });

export default function SavedPlans({ reports, loading, error, retry, renameReport, deleteReport, setReportPin }) {
  const [selection, setSelection] = useState(null);
  const [notice, setNotice] = useState("");
  const [downloading, setDownloading] = useState([]);
  const [downloadError, setDownloadError] = useState("");
  const [pinning, setPinning] = useState([]);
  const [pinError, setPinError] = useState("");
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

  async function downloadPlan(id, title) {
    setDownloading((plans) => [...plans, id]);
    setDownloadError("");
    try {
      const pdf = await getInterviewPlanPdf(id);
      downloadPdf(pdf, `interview-plan_${id}.pdf`);
      setNotice(`PDF download started for ${title}.`);
    } catch (error) {
      setDownloadError(error?.status === 404
        ? "This plan is no longer available to download."
        : "The interview plan PDF could not be downloaded. Try again.");
    } finally {
      setDownloading((plans) => plans.filter((plan) => plan !== id));
    }
  }

  async function togglePin(report, title, trigger) {
    const id = report._id;
    if (pinning.includes(id)) return;
    const pinned = !report.pinnedAt;
    const hadFocus = document.activeElement === trigger;
    setPinning((plans) => [...plans, id]);
    setPinError("");
    setNotice("");

    try {
      await setReportPin(id, pinned);
      setNotice(pinned ? `${title} pinned.` : `${title} unpinned.`);
      if (hadFocus) {
        window.requestAnimationFrame(() => {
          if (trigger.isConnected && document.activeElement === document.body) trigger.focus();
        });
      }
    } catch {
      setPinError(pinned ? "The plan could not be pinned. Try again." : "The plan could not be unpinned. Try again.");
    } finally {
      setPinning((plans) => plans.filter((plan) => plan !== id));
    }
  }

  return (
    <section id="saved-plans" className="saved-plans" aria-labelledby="library-title" tabIndex={-1} ref={sectionRef}>
      {!loading && !error && <span className="badge library-count">{reports.length} {reports.length === 1 ? "plan" : "plans"}</span>}
      <span className="sr-only" role="status">{notice}</span>
      {downloadError && <Status error>{downloadError}</Status>}
      {pinError && <Status error>{pinError}</Status>}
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
                const pinned = Boolean(report.pinnedAt);
                const changingPin = pinning.includes(report._id);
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
                      <div className="plans-table__action-buttons">
                        <button type="button" className="icon-button plans-table__pin"
                          aria-label={`Pin ${title}`} title={pinned ? "Unpin plan" : "Pin to top"}
                          aria-pressed={pinned} aria-disabled={changingPin}
                          onClick={(event) => togglePin(report, title, event.currentTarget)}>
                          {changingPin ? <span className="spinner" aria-hidden="true" /> : <Icon name="pin" size={19} />}
                        </button>
                        <PlanActions title={title} downloading={downloading.includes(report._id)} onAction={(action, trigger) => {
                          setNotice("");
                          if (action === "download") {
                            downloadPlan(report._id, title);
                            return;
                          }
                          setSelection({ id: report._id, action, title, trigger });
                        }} />
                      </div>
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
