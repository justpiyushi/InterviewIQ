import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";
import { useAuth } from "../../auth/hooks/useAuth.js";
import LibraryPage from "../components/LibraryPage.jsx";
import { getDownloadedResume } from "../services/interview.api.js";
import { loadResumePdf, readResumeDownload } from "../services/resumeHistory.js";

function ResumePreview({ accountId, downloadId, accountSaved }) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let objectUrl;

    async function loadPreview() {
      try {
        const entry = accountSaved
          ? await getDownloadedResume(downloadId, signal)
          : readResumeDownload(accountId, downloadId);
        if (!entry || (!accountSaved && !entry.savedPdf)) {
          setResult({ entry, error: "A PDF copy is unavailable for this download." });
          return;
        }

        const pdf = await loadResumePdf(accountId, { id: downloadId, accountSaved }, signal);
        if (signal.aborted) return;

        if (!(pdf instanceof Blob) || !pdf.size) {
          setResult({ entry, error: "The PDF copy could not be loaded." });
          return;
        }

        objectUrl = URL.createObjectURL(new Blob([pdf], { type: "application/pdf" }));
        setResult({ entry, objectUrl });
      } catch (error) {
        if (!signal.aborted) setResult({ error: error?.status === 404
          ? "This saved PDF is unavailable for your account."
          : "The saved PDF could not be opened." });
      }
    }

    loadPreview();
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [accountId, downloadId, accountSaved]);

  const { entry, objectUrl, error } = result ?? {};
  const title = entry?.title || "Resume preview";

  return (
    <LibraryPage title={title} action={
      <div className="resume-preview__actions">
        <Link to="/downloads" className="button button--secondary">
          <Icon name="back" size={18} /> Back to downloads
        </Link>
        {objectUrl && (
          <a href={objectUrl} download={entry.filename} className="button button--primary">
            <Icon name="download" size={18} /> Download PDF
          </a>
        )}
      </div>
    }>
      {!result ? (
        <div className="surface state-panel"><Status>Loading saved PDF…</Status></div>
      ) : error ? (
        <div className="surface state-panel">
          <Status error>{error}</Status>
          {entry?.interviewId && <Link to={`/interview/${entry.interviewId}`}>View interview plan</Link>}
        </div>
      ) : (
        <section className="resume-preview" aria-label="Saved resume PDF">
          <div className="resume-preview__details">
            <span className="muted">{entry.filename}</span>
            <a href={objectUrl} target="_blank" rel="noopener noreferrer">Open PDF in new tab</a>
            <Link to={`/interview/${entry.interviewId}`}>View interview plan</Link>
          </div>
          {navigator.pdfViewerEnabled === false ? (
            <div className="surface state-panel">
              <p>Your browser doesn’t display PDFs inside the page. Use Download PDF to open the file.</p>
            </div>
          ) : (
            <iframe className="surface resume-preview__frame" src={objectUrl} title={`PDF preview for ${title}`} />
          )}
        </section>
      )}
    </LibraryPage>
  );
}

export default function ResumePreviewPage({ accountSaved = false }) {
  const { user } = useAuth();
  const { downloadId } = useParams();

  return <ResumePreview key={`${user._id}:${accountSaved}:${downloadId}`}
    accountId={user._id} downloadId={downloadId} accountSaved={accountSaved} />;
}
