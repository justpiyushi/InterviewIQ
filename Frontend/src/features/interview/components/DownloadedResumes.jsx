import { useEffect, useState } from "react";
import { Link } from "react-router";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";
import { getDownloadedResumes } from "../services/interview.api.js";
import { downloadPdf } from "../services/resumeFiles.js";
import { loadResumePdf, readResumeHistory, resumeHistoryPrefix } from "../services/resumeHistory.js";

const timestampFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "long" });

function loadHistory(accountId) {
  try {
    return { entries: readResumeHistory(accountId), unavailable: false };
  } catch {
    return { entries: [], unavailable: true };
  }
}

export default function DownloadedResumes({ accountId }) {
  const [{ entries: localEntries, unavailable }, setHistory] = useState(() => loadHistory(accountId));
  const [accountHistory, setAccountHistory] = useState(null);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [activeDownload, setActiveDownload] = useState(null);
  const [downloadError, setDownloadError] = useState("");

  useEffect(() => {
    const prefix = resumeHistoryPrefix(accountId);
    function updateHistory(event) {
      if (event.key === null || event.key.startsWith(prefix)) setHistory(loadHistory(accountId));
    }

    window.addEventListener("storage", updateHistory);
    return () => window.removeEventListener("storage", updateHistory);
  }, [accountId]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getDownloadedResumes(signal)
      .then((resumes) => {
        if (signal.aborted) return;
        const entries = resumes.map((resume) => ({
          ...resume,
          id: resume._id,
          savedPdf: true,
          accountSaved: true,
        }));
        setAccountHistory({ entries });
      })
      .catch(() => {
        if (!signal.aborted) setAccountHistory({ entries: [], error: true });
      });

    return () => controller.abort();
  }, [requestAttempt]);

  const entries = [...localEntries, ...(accountHistory?.entries ?? [])]
    .sort((first, second) => second.downloadedAt.localeCompare(first.downloadedAt));

  async function downloadStoredFile({ id, filename, accountSaved }) {
    setActiveDownload(id);
    setDownloadError("");

    try {
      const pdf = await loadResumePdf(accountId, { id, accountSaved });
      if (!pdf) {
        setDownloadError("This PDF is no longer stored in this browser. You can generate another from its interview plan.");
        return;
      }
      downloadPdf(pdf, filename);
    } catch {
      setDownloadError("The saved PDF could not be opened. Try again.");
    } finally {
      setActiveDownload(null);
    }
  }

  return (
    <section id="downloaded-resumes" className="downloaded-resumes" aria-labelledby="library-title">
      <div className="section-heading">
        <p className="muted downloaded-resumes__note">New resumes are saved to your account. Older browser copies appear on this device.</p>
        {accountHistory && <span className="badge">{entries.length} {entries.length === 1 ? "download" : "downloads"}</span>}
      </div>
      {downloadError && <Status error>{downloadError}</Status>}
      {unavailable && <Status error>Browser-only download history is unavailable.</Status>}
      {!accountHistory && <Status>Loading account downloads…</Status>}
      {accountHistory?.error && (
        <div className="surface state-panel">
          <Status error>Account downloads could not be loaded.</Status>
          <button type="button" className="button button--secondary" onClick={() => {
            setAccountHistory(null);
            setRequestAttempt((previous) => previous + 1);
          }}>Try again</button>
        </div>
      )}
      {(entries.length > 0 || (accountHistory && !accountHistory.error)) && (
        <div className="surface">
          {entries.length ? (
            <ul className="download-list">
              {entries.map(({ id, interviewId, title, filename, downloadedAt, savedPdf, accountSaved }) => {
                const previewPath = `/downloads/${accountSaved ? "account/" : ""}${encodeURIComponent(id)}`;
                return (
                  <li key={id} className="download-list__item">
                    <span className="icon-tile"><Icon name="file" size={18} /></span>
                    <div className="download-list__details">
                      <Link to={savedPdf ? previewPath : `/interview/${interviewId}`}>{title}</Link>
                      <span>{filename}{!accountSaved && " (this browser)"}</span>
                    </div>
                    <div className="download-list__meta">
                      <time className="download-list__timestamp" dateTime={downloadedAt}>
                        {timestampFormat.format(new Date(downloadedAt))}
                      </time>
                      {savedPdf && (
                        <button className="button button--secondary" type="button" disabled={activeDownload !== null}
                          aria-label={`Download saved PDF for ${title}`} onClick={() => downloadStoredFile({ id, filename, accountSaved })}>
                          <Icon name="download" size={16} />
                          {activeDownload === id ? "Opening PDF…" : "Download PDF"}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="empty-state">
              <span className="icon-tile"><Icon name="download" /></span>
              <div><h2>No resumes downloaded yet</h2><p>Download a resume from an interview plan to see it here.</p></div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
