import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";
import LibraryPage from "../components/LibraryPage.jsx";
import PracticeQuestion from "../components/PracticeQuestion.jsx";
import { getPracticeSession, savePracticeAttempt } from "../services/interview.api.js";
import "../style/practice.style.scss";

function questionKey({ category, questionIndex }) {
  return `${category}:${questionIndex}`;
}

function PracticeSession({ interviewId, initial, requestedQuestion }) {
  const [session, setSession] = useState(initial);
  const [activeIndex, setActiveIndex] = useState(() => Math.max(
    initial.questions.findIndex((item) => questionKey(item) === requestedQuestion), 0,
  ));
  const [busy, setBusy] = useState(false);
  const { questions, attempts } = session;
  const current = questions[activeIndex];
  const historyByQuestion = new Map();

  for (const attempt of attempts) {
    const key = questionKey(attempt);
    const history = historyByQuestion.get(key);
    if (history) history.push(attempt);
    else historyByQuestion.set(key, [attempt]);
  }

  function selectQuestion(index) {
    if (activeIndex === index) return;
    setActiveIndex(index);
    requestAnimationFrame(() => document.getElementById("practice-question")?.focus());
  }

  async function submitAttempt(submission) {
    const { attempt, modelAnswer } = await savePracticeAttempt(interviewId, submission);
    setSession((previous) => ({
      ...previous,
      questions: previous.questions.map((item) =>
        questionKey(item) === questionKey(attempt) ? { ...item, modelAnswer } : item),
      attempts: previous.attempts.some((entry) => entry.requestId === attempt.requestId)
        ? previous.attempts
        : [...previous.attempts, attempt],
    }));
  }

  if (!current) {
    return <div className="surface state-panel"><p>This plan has no questions to practice.</p></div>;
  }

  return (
    <>
      <div className="practice-intro">
        <p><strong>{session.title || "Interview plan"}</strong></p>
        <p className="muted">Answer first, then use your feedback and the model answer to revise.</p>
      </div>
      <div className="practice-layout">
        <div className="practice-work">
          <div className="practice-stepper" aria-label="Question navigation">
            <button type="button" className="button button--secondary" disabled={busy || activeIndex === 0}
              onClick={() => selectQuestion(activeIndex - 1)}>
              <Icon name="back" size={16} /> Previous
            </button>
            <span className="muted">Question {activeIndex + 1} of {questions.length}</span>
            <button type="button" className="button button--secondary" disabled={busy || activeIndex === questions.length - 1}
              onClick={() => selectQuestion(activeIndex + 1)}>
              Next <Icon name="arrow" size={16} />
            </button>
          </div>
          <PracticeQuestion key={questionKey(current)} item={current}
            attempts={historyByQuestion.get(questionKey(current)) ?? []}
            onSubmit={submitAttempt} onBusyChange={setBusy} />
        </div>
        <aside className="surface practice-index" aria-labelledby="practice-index-title">
          <div className="panel-heading">
            <h2 id="practice-index-title">Questions</h2>
            <span className="badge">{historyByQuestion.size} of {questions.length} practiced</span>
          </div>
          <ol>
            {questions.map((item, index) => {
              const answered = historyByQuestion.has(questionKey(item));
              const number = index + 1;
              return (
                <li key={questionKey(item)}>
                  <button className="practice-index__item" type="button"
                    aria-label={`Question ${number}${answered ? ", answered" : ""}`}
                    aria-current={index === activeIndex ? "step" : undefined}
                    data-answered={answered ? "" : undefined}
                    disabled={busy} onClick={() => selectQuestion(index)}>
                    {number}
                    {answered && <Icon name="check" size={13} />}
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>
      </div>
    </>
  );
}

function LoadPracticePage({ interviewId, requestedQuestion }) {
  const [result, setResult] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getPracticeSession(interviewId, signal)
      .then((session) => { if (!signal.aborted) setResult({ session }); })
      .catch((error) => { if (!signal.aborted) setResult({ error }); });
    return () => controller.abort();
  }, [interviewId, loadAttempt]);

  return (
    <LibraryPage title="Interview practice" action={
      <Link to={`/interview/${interviewId}`} className="button button--secondary">
        <Icon name="back" size={18} /> Back to plan
      </Link>
    }>
      {!result ? (
        <div className="surface state-panel"><Status>Loading practice questions…</Status></div>
      ) : result.error ? (
        <div className="surface state-panel">
          <Status error>{result.error.status === 404 ? "This interview plan could not be found." : "Practice questions could not be loaded."}</Status>
          <button type="button" className="button button--secondary" onClick={() => {
            setResult(null);
            setLoadAttempt((previous) => previous + 1);
          }}>Try again</button>
        </div>
      ) : <PracticeSession key={requestedQuestion} interviewId={interviewId}
        initial={result.session} requestedQuestion={requestedQuestion} />}
    </LibraryPage>
  );
}

export default function PracticePage() {
  const { interviewId } = useParams();
  const [searchParams] = useSearchParams();
  return <LoadPracticePage key={interviewId} interviewId={interviewId} requestedQuestion={searchParams.get("question")} />;
}
