import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";
import Workspace from "../../../components/Workspace.jsx";
import LegacyLibraryRedirect from "../../../routes/LegacyLibraryRedirect.jsx";
import { generateInterviewReport } from "../services/interview.api.js";
import "../style/home.style.scss";

const maxResumeSize = 3 * 1024 * 1024;

export default function Home() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const submitLock = useRef(false);
  const [description, setDescription] = useState("");
  const [background, setBackground] = useState("");
  const [resume, setResume] = useState(null);
  const [fileError, setFileError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  function selectResume(file) {
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) || file.size > maxResumeSize) {
      setFileError("Choose a PDF resume that is 3 MB or smaller.");
      return;
    }
    setResume(file);
    setFileError("");
    setSubmitError("");
  }

  async function createPlan(event) {
    event.preventDefault();
    if (submitLock.current) return;
    if (!resume) {
      setFileError("Upload a PDF resume to create your plan.");
      inputRef.current?.focus();
      return;
    }
    if (!description.trim()) {
      setSubmitError("Enter the job description to create your plan.");
      event.currentTarget.elements.jobDescription.focus();
      return;
    }

    submitLock.current = true;
    setGenerating(true);
    setSubmitError("");
    try {
      const { interviewReport } = await generateInterviewReport({
        jobDescription: description,
        selfDescription: background,
        resume,
      });
      if (!interviewReport?._id) throw new Error("Missing interview plan");
      navigate(`/interview/${interviewReport._id}`);
    } catch (error) {
      setSubmitError(error?.status === 503
        ? "The AI service is temporarily unavailable. Please try again shortly."
        : "Your plan could not be generated. Check that your PDF opens, then try again.");
    } finally {
      submitLock.current = false;
      setGenerating(false);
    }
  }

  if (hash === "#saved-plans" || hash === "#downloaded-resumes") {
    return <LegacyLibraryRedirect />;
  }

  return (
    <Workspace>
      <main id="main-content" className="page-content" tabIndex={-1}>
        <header className="workspace-hero">
          <div className="workspace-hero__copy">
            <span className="hero-label"><Icon name="briefcase" size={16} /> Interview workspace</span>
            <h1>Prepare for your next interview.</h1>
            <p>Turn a job description and your resume into a focused plan for the role.</p>
          </div>
          <div className="hero-preview">
            <div className="hero-preview__title"><Icon name="spark" size={17} /> Inside your plan</div>
            <ul className="preview-list">
              <li><Icon name="chat" size={17} /> Role-specific questions</li>
              <li><Icon name="target" size={17} /> Match score and skill gaps</li>
              <li><Icon name="route" size={17} /> Daily preparation roadmap</li>
            </ul>
          </div>
        </header>

        <section className="plan-builder" aria-labelledby="builder-title">
          <div className="section-heading"><h2 id="builder-title">Create an interview plan</h2></div>
          <form className="surface plan-form" onSubmit={createPlan} aria-busy={generating}>
            <div className="plan-form__fields">
              <div className="plan-form__column">
                <div className="panel-heading">
                  <span className="icon-tile"><Icon name="briefcase" /></span>
                  <div><h3>The role</h3><p>Tell us what the employer is looking for.</p></div>
                </div>
                <div className="field field--stretch">
                  <label htmlFor="job-description">Job description <span className="field-requirement">Required</span></label>
                  <textarea id="job-description" name="jobDescription" required maxLength={5000}
                    value={description} onChange={(event) => setDescription(event.target.value)}
                    placeholder="Paste the responsibilities, qualifications, and skills from the job listing."
                    aria-describedby="description-count" />
                  <span className="character-count" id="description-count">{description.length.toLocaleString()} / 5,000 characters</span>
                </div>
              </div>

              <div className="plan-form__column">
                <div className="panel-heading">
                  <span className="icon-tile"><Icon name="user" /></span>
                  <div><h3>Your profile</h3><p>Add the experience you want the plan to reflect.</p></div>
                </div>
                <div className="field">
                  <label htmlFor="resume-upload">Resume <span className="field-requirement">Required</span></label>
                  <div className={`resume-upload${dragging ? " resume-upload--dragging" : ""}`}
                    onDragOver={(event) => { event.preventDefault(); if (!generating) setDragging(true); }}
                    onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false); }}
                    onDrop={(event) => {
                      event.preventDefault();
                      setDragging(false);
                      if (!generating) selectResume(event.dataTransfer.files[0]);
                    }}>
                    <input id="resume-upload" className="sr-only" type="file" accept=".pdf,application/pdf"
                      ref={inputRef} disabled={generating} aria-invalid={Boolean(fileError)}
                      aria-describedby={fileError ? "resume-format resume-error" : "resume-format"}
                      onChange={(event) => { selectResume(event.target.files[0]); event.target.value = ""; }} />
                    <label className="resume-upload__target" htmlFor="resume-upload">
                      <span className="icon-tile"><Icon name={resume ? "file" : "upload"} size={19} /></span>
                      <span className="resume-upload__text">
                        <strong>{resume ? resume.name : "Choose a PDF or drag it here"}</strong>
                        <small id="resume-format">{resume ? "Select to replace the file" : "PDF, up to 3 MB"}</small>
                      </span>
                    </label>
                    {resume && (
                      <button className="icon-button" type="button" aria-label="Remove resume" disabled={generating}
                        onClick={() => { setResume(null); setFileError(""); inputRef.current?.focus(); }}>
                        <Icon name="close" size={18} />
                      </button>
                    )}
                  </div>
                  {fileError && <p id="resume-error" className="field-error" role="alert">{fileError}</p>}
                </div>
                <div className="field">
                  <label htmlFor="background">Additional context <span className="field-requirement">Optional</span></label>
                  <textarea id="background" rows={2} value={background} onChange={(event) => setBackground(event.target.value)}
                    placeholder="Add relevant projects, skills, or interview topics you want to focus on." />
                </div>
              </div>
            </div>
            <div className="plan-form__footer">
              {submitError ? <Status error>{submitError}</Status> : (
                <p role="status" className="muted">{generating ? "Analyzing the role and your experience…" : "Your plan will be saved to this workspace."}</p>
              )}
              <button className="button button--primary" type="submit" disabled={generating}>
                {generating ? <span className="spinner" aria-hidden="true" /> : <Icon name="spark" size={17} />}
                {generating ? "Generating plan…" : "Generate interview plan"}
              </button>
            </div>
          </form>
        </section>
      </main>
    </Workspace>
  );
}
