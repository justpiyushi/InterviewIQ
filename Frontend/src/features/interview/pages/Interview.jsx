import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";
import Workspace from "../../../components/Workspace.jsx";
import QuestionCard from "../components/QuestionCard.jsx";
import PreparationRoadmap from "../components/PreparationRoadmap.jsx";
import Score from "../components/Score.jsx";
import { downloadResume, useInterview } from "../hooks/useInterview.js";
import { buildRoadmap, findRelatedQuestion } from "../roadmap.js";
import { setPreparationTaskCompletion } from "../services/interview.api.js";
import "../style/interview.style.scss";

const sections = [
  { id: "technical", label: "Technical questions", icon: "code" },
  { id: "behavioral", label: "Behavioral questions", icon: "chat" },
  { id: "roadmap", label: "Preparation roadmap", icon: "route" },
];

function RoadmapSummary({ next, completed, total, onContinue }) {
  return (
    <section className="surface roadmap-summary" aria-labelledby="roadmap-summary-title">
      <span className="icon-tile"><Icon name={next ? "route" : "check"} /></span>
      <div className="roadmap-summary__next">
        <h2 id="roadmap-summary-title">{next ? "Up next" : "Roadmap complete"}</h2>
        {next && <p><strong>Day {next.day}</strong> <span>{next.text}</span></p>}
      </div>
      <div className="roadmap-summary__progress">
        <span role="status">{completed} of {total} tasks complete</span>
        <progress aria-label="Preparation roadmap progress" value={completed} max={total} />
      </div>
      <button className="button button--secondary" type="button" onClick={onContinue}>
        {next ? "Continue roadmap" : "Review roadmap"}
      </button>
    </section>
  );
}

function InterviewPlan({ report, interviewId }) {
  const [activeSection, setActiveSection] = useState(sections[0]);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [completed, setCompleted] = useState(() => new Set(report.completedPreparationTasks ?? []));
  const [pending, setPending] = useState(() => new Set());
  const [taskError, setTaskError] = useState("");
  const taskLocks = useRef(new Set());
  const title = report.title || "Untitled position";
  const content = {
    technical: report.technicalQuestions ?? [],
    behavioral: report.behavioralQuestions ?? [],
    roadmap: buildRoadmap(report.preparationPlan ?? []),
  };
  const entries = content[activeSection.id];
  const isRoadmap = activeSection.id === "roadmap";
  const gaps = report.skillGaps ?? [];
  const tasks = content.roadmap.flatMap((day) => day.tasks);
  const completedCount = tasks.filter(({ key }) => completed.has(key)).length;
  const nextTask = tasks.find(({ key }) => !completed.has(key));
  const practicePath = `/interview/${interviewId}/practice`;

  async function toggleTask(task, checked) {
    if (taskLocks.current.has(task.key)) return;
    taskLocks.current.add(task.key);
    setPending((current) => new Set([...current, task.key]));
    setTaskError("");
    try {
      const result = await setPreparationTaskCompletion(interviewId, {
        dayIndex: task.dayIndex, taskIndex: task.taskIndex, completed: checked,
      });
      setCompleted((current) => {
        const updated = new Set(current);
        if (result.completed) updated.add(result.key);
        else updated.delete(result.key);
        return updated;
      });
    } catch {
      setTaskError("The roadmap task could not be updated. Try again.");
    } finally {
      taskLocks.current.delete(task.key);
      setPending((current) => new Set([...current].filter((key) => key !== task.key)));
    }
  }

  function continueRoadmap() {
    setActiveSection(sections[2]);
    requestAnimationFrame(() => {
      document.getElementById(nextTask?.inputId ?? "practice-title")?.focus();
    });
  }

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
        <div className="report-header__actions">
          <Link to={practicePath} className="button button--primary">
            <Icon name="chat" size={18} /> Start practice
          </Link>
          <button type="button" className="button button--secondary" onClick={handleDownload} disabled={downloading}>
            {downloading ? <span className="spinner" aria-hidden="true" /> : <Icon name="download" size={18} />}
            {downloading ? "Preparing PDF…" : "Download resume"}
          </button>
        </div>
      </header>
      {downloadError && <Status error>{downloadError}</Status>}
      {tasks.length > 0 && <RoadmapSummary next={nextTask} completed={completedCount} total={tasks.length} onContinue={continueRoadmap} />}
      {taskError && <Status error>{taskError}</Status>}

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
              <h2 id="practice-title" tabIndex={-1}>{activeSection.label}</h2>
              <span className="badge">{entries.length} {isRoadmap
                ? (entries.length === 1 ? "day" : "days")
                : (entries.length === 1 ? "question" : "questions")}</span>
            </div>
            {entries.length === 0 ? <p className="muted">This section has no entries.</p> : isRoadmap ? (
              <PreparationRoadmap days={entries} completed={completed} pending={pending} onToggle={toggleTask} />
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
            <Link to={`/interview/${interviewId}/resume-match`} className="button button--secondary match-breakdown-link">
              See match breakdown <Icon name="arrow" size={16} />
            </Link>
          </section>
          <section className="surface insight-card" aria-labelledby="gaps-title">
            <div className="panel-heading">
              <span className="icon-tile"><Icon name="route" /></span>
              <h2 id="gaps-title">Skill gaps</h2>
            </div>
            {gaps.length ? (
              <ul className="skills-list">
                {gaps.map((gap, index) => {
                  const question = findRelatedQuestion(gap, content);
                  return (
                    <li key={index}>
                      <div className="skill-gap__details">
                        <span>{gap.skill}</span>
                        {gap.severity && <span className={`badge severity severity--${gap.severity}`}>{gap.severity}</span>}
                      </div>
                      {question ? (
                        <Link to={`${practicePath}?question=${question.category}:${question.questionIndex}`}
                          aria-label={`Practice a question for ${gap.skill}`}>Practice question</Link>
                      ) : (content.technical.length > 0 || content.behavioral.length > 0) && (
                        <Link to={practicePath}>Browse practice questions</Link>
                      )}
                    </li>
                  );
                })}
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
