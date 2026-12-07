import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";
import Workspace from "../../../components/Workspace.jsx";
import QuestionCard from "../components/QuestionCard.jsx";
import Score from "../components/Score.jsx";
import { downloadResume, useInterview } from "../hooks/useInterview.js";
import "../style/interview.style.scss";

const sections = [
  { id: "technical", label: "Technical questions", icon: "code" },
  { id: "behavioral", label: "Behavioral questions", icon: "chat" },
  { id: "roadmap", label: "Preparation roadmap", icon: "route" },
];

function Roadmap({ days }) {
  return (
    <ol className="roadmap">
      {days.map((day) => (
        <li key={day.day}>
          <span className="badge">Day {day.day}</span>
          <div>
            <h3>{day.focus}</h3>
            <ul>{(day.tasks ?? []).map((task, index) => <li key={index}>{task}</li>)}</ul>
          </div>
        </li>
      ))}
    </ol>
  );
}

function InterviewPlan({ report, interviewId }) {
  const [activeSection, setActiveSection] = useState(sections[0]);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const title = report.title || "Untitled position";
  const content = {
    technical: report.technicalQuestions ?? [],
    behavioral: report.behavioralQuestions ?? [],
    roadmap: report.preparationPlan ?? [],
  };
  const entries = content[activeSection.id];
  const isRoadmap = activeSection.id === "roadmap";
  const gaps = report.skillGaps ?? [];

  async function handleDownload() {
    setDownloading(true);
    setDownloadError("");
    try {
      await downloadResume(interviewId);
    } catch {
      setDownloadError("The resume could not be downloaded. Try again.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <header className="report-header">
        <div>
          <p className="hero-label"><Icon name="file" size={16} /> Interview plan</p>
          <h1>{title}</h1>
        </div>
        <button type="button" className="button button--secondary" onClick={handleDownload} disabled={downloading}>
          {downloading ? <span className="spinner" aria-hidden="true" /> : <Icon name="download" size={18} />}
          {downloading ? "Preparing PDF…" : "Download resume"}
        </button>
      </header>
      {downloadError && <Status error>{downloadError}</Status>}

      <div className="report-grid">
        <section className="surface practice-panel" aria-labelledby="practice-title">
          <div className="practice-nav" role="group" aria-label="Practice section">
            {sections.map((section) => (
              <button key={section.id} type="button" aria-pressed={activeSection.id === section.id}
                onClick={() => setActiveSection(section)}>
                <Icon name={section.icon} size={18} /> {section.label}
              </button>
            ))}
          </div>
          <div className="practice-content">
            <div className="section-heading">
              <h2 id="practice-title">{activeSection.label}</h2>
              <span className="badge">{entries.length} {isRoadmap
                ? (entries.length === 1 ? "day" : "days")
                : (entries.length === 1 ? "question" : "questions")}</span>
            </div>
            {entries.length === 0 ? <p className="muted">This section has no entries.</p> : isRoadmap ? (
              <Roadmap days={entries} />
            ) : (
              <div className="question-list" key={activeSection.id}>
                {entries.map((item, index) => <QuestionCard key={index} item={item} index={index} />)}
              </div>
            )}
          </div>
        </section>

        <aside className="report-insights" aria-label="Role analysis">
          <section className="surface insight-card" aria-labelledby="match-title">
            <div className="panel-heading">
              <span className="icon-tile"><Icon name="target" /></span>
              <h2 id="match-title">Match score</h2>
            </div>
            <Score chart value={report.matchScore} />
            <p className="muted insight-caption">How closely your profile aligns with the role.</p>
          </section>
          <section className="surface insight-card" aria-labelledby="gaps-title">
            <div className="panel-heading">
              <span className="icon-tile"><Icon name="route" /></span>
              <h2 id="gaps-title">Skill gaps</h2>
            </div>
            {gaps.length ? (
              <ul className="skills-list">
                {gaps.map((gap, index) => (
                  <li key={index}>
                    <span>{gap.skill}</span>
                    {gap.severity && <span className={`badge severity severity--${gap.severity}`}>{gap.severity}</span>}
                  </li>
                ))}
              </ul>
            ) : <p className="muted">No skill gaps were listed.</p>}
          </section>
        </aside>
      </div>
    </>
  );
}

export default function Interview() {
  const { interviewId } = useParams();
  const { report, loading, error, retry } = useInterview();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, [interviewId]);

  return (
    <Workspace>
      <main id="main-content" className="page-content report-page" tabIndex={-1}>
        <Link to="/saved-plans" className="back-link"><Icon name="back" size={18} /> Saved plans</Link>
        {loading ? <div className="surface state-panel"><Status>Loading your interview plan…</Status></div>
          : !report ? (
            <div className="surface state-panel">
              <h1>Interview plan unavailable</h1>
              <Status error>{error?.status === 404 ? "This plan could not be found." : "The plan could not be loaded."}</Status>
              <button className="button button--secondary" type="button" onClick={retry}>Try again</button>
            </div>
          ) : <InterviewPlan key={interviewId} report={report} interviewId={interviewId} />}
      </main>
    </Workspace>
  );
}
