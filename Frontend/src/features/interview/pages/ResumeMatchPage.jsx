import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";
import LibraryPage from "../components/LibraryPage.jsx";
import ResumeMatchRequirement from "../components/ResumeMatchRequirement.jsx";
import { downloadResume } from "../hooks/useInterview.js";
import { createResumeMatch, getResumeMatch, saveResumeMatchExample } from "../services/interview.api.js";
import "../style/resume-match.style.scss";

const statuses = [
  ["supported", "Supported"],
  ["unclear", "Unclear"],
  ["missing", "Missing evidence"],
];

function Requirements({ initial, interviewId }) {
  const [requirements, setRequirements] = useState(initial);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState("");
  const [saveError, setSaveError] = useState(null);
  const [downloadError, setDownloadError] = useState("");
  const busy = useRef(false);
  const unsaved = requirements.some(({ _id, example }) => (drafts[_id] ?? example ?? "").trim() !== (example ?? ""));
  const examples = requirements.filter(({ example }) => example).length;

  function updateDraft(id, value) {
    setDrafts((current) => ({ ...current, [id]: value }));
    setSaveError((current) => current?.id === id ? null : current);
  }

  async function saveExample(id, draft) {
    if (busy.current) return;
    busy.current = true;
    setSavingId(id);
    setSaveError(null);
    setNotice("");
    try {
      const { example } = await saveResumeMatchExample(interviewId, id, draft.trim());
      setRequirements((current) =>
        current.map((requirement) => requirement._id === id ? { ...requirement, example } : requirement),
      );
      updateDraft(id, example);
      setNotice(example ? "Experience example saved." : "Experience example removed.");
    } catch {
      setSaveError({ id, message: "The example could not be saved. Your text is still here. Try again." });
    } finally {
      busy.current = false;
      setSavingId(null);
    }
  }

  async function generateRevision() {
    if (busy.current || unsaved) return;
    busy.current = true;
    setGenerating(true);
    setDownloadError("");
    setNotice("");
    try {
      await downloadResume(interviewId);
      setNotice("Download started. A copy is available in Downloads.");
    } catch {
      setDownloadError("The revised resume could not be generated. Try again.");
    } finally {
      busy.current = false;
      setGenerating(false);
    }
  }

  return (
    <>
      <div className="match-overview">
        <div>
          <h2>Key job requirements</h2>
          <p className="muted">This breakdown uses your original resume. Saved examples are included when you generate a revised resume.</p>
        </div>
        <ul className="match-overview__counts" aria-label="Requirement counts">
          {statuses.map(([status, label]) => (
            <li key={status} className={`badge match-status match-status--${status}`}>
              {requirements.filter((requirement) => requirement.status === status).length} {label.toLowerCase()}
            </li>
          ))}
        </ul>
      </div>
      <div className="match-list">
        {requirements.map((requirement) => (
          <ResumeMatchRequirement key={requirement._id} requirement={requirement}
            example={drafts[requirement._id] ?? requirement.example ?? ""}
            saving={savingId === requirement._id} locked={savingId !== null || generating}
            error={saveError?.id === requirement._id ? saveError.message : undefined}
            onChange={(value) => updateDraft(requirement._id, value)}
            onSave={() => saveExample(requirement._id, drafts[requirement._id] ?? "")} />
        ))}
      </div>
      <section className="surface match-revision" aria-labelledby="match-revision-title">
        <div>
          <h2 id="match-revision-title">Revise your resume</h2>
          <p className="muted">{unsaved ? "Save or discard your changes before generating." :
            `${examples} saved ${examples === 1 ? "example" : "examples"} will be included as source material.`}</p>
        </div>
        <button className="button button--primary" type="button" disabled={generating || savingId !== null || unsaved} onClick={generateRevision}>
          {generating ? <span className="spinner" aria-hidden="true" /> : <Icon name="download" size={18} />}
          {generating ? "Generating PDF…" : "Generate revised resume"}
        </button>
        {downloadError && <Status error>{downloadError}</Status>}
      </section>
      <p className={notice ? "muted" : "sr-only"} role="status">{notice}</p>
    </>
  );
}

function LoadedResumeMatch({ interviewId }) {
  const [result, setResult] = useState(null);
  const [requestAttempt, setRequestAttempt] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const analysisLock = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getResumeMatch(interviewId, signal)
      .then((data) => { if (!signal.aborted) setResult({ data }); })
      .catch((error) => { if (!signal.aborted) setResult({ error }); });
    return () => controller.abort();
  }, [interviewId, requestAttempt]);

  async function analyze() {
    if (analysisLock.current) return;
    analysisLock.current = true;
    setAnalyzing(true);
    setAnalysisError("");
    try {
      const data = await createResumeMatch(interviewId);
      setResult({ data });
    } catch (error) {
      setAnalysisError(error?.status === 422 ? "No requirements could be verified in this job description." :
        "The resume match could not be analyzed. Try again.");
    } finally {
      analysisLock.current = false;
      setAnalyzing(false);
    }
  }

  const data = result?.data;
  return (
    <LibraryPage title="Resume match breakdown" action={
      <Link to={`/interview/${interviewId}`} className="button button--secondary">
        <Icon name="back" size={18} /> Back to plan
      </Link>
    }>
      {data?.title && <p className="match-plan-title">{data.title}</p>}
      {!result ? (
        <div className="surface state-panel"><Status>Loading resume match…</Status></div>
      ) : result.error ? (
        <div className="surface state-panel">
          <Status error>{result.error.status === 404 ? "This interview plan could not be found." : "The resume match could not be loaded."}</Status>
          <button type="button" className="button button--secondary" onClick={() => {
            setResult(null);
            setRequestAttempt((previous) => previous + 1);
          }}>Try again</button>
        </div>
      ) : data.requirements ? (
        <Requirements initial={data.requirements} interviewId={interviewId} />
      ) : (
        <div className="surface state-panel">
          <h2>See how your resume matches the role</h2>
          <p className="muted">Find the evidence for each key requirement and see where more detail would help.</p>
          {analysisError && <Status error>{analysisError}</Status>}
          <button type="button" className="button button--primary" onClick={analyze} disabled={analyzing}>
            {analyzing && <span className="spinner" aria-hidden="true" />}
            {analyzing ? "Analyzing resume…" : "Analyze resume match"}
          </button>
        </div>
      )}
    </LibraryPage>
  );
}

export default function ResumeMatchPage() {
  const { interviewId } = useParams();
  return <LoadedResumeMatch key={interviewId} interviewId={interviewId} />;
}
