import { useRef, useState } from "react";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";

const maxAnswerLength = 6000;
const criteria = [
  ["relevance", "Relevance"],
  ["specifics", "Specific detail"],
  ["clarity", "Clarity"],
];
const feedbackSections = [
  ["whatWorked", "What worked"],
  ["whatWasMissing", "What was missing"],
  ["nextStep", "Try this next"],
];
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function Feedback({ attempt, previous }) {
  return (
    <>
      <table className="practice-scores" aria-label="Feedback scores out of five">
        <thead>
          <tr><th scope="col">Criterion</th><th scope="col">{previous ? "Latest" : "Score"}</th>
            {previous && <th scope="col">Previous</th>}</tr>
        </thead>
        <tbody>
          {criteria.map(([key, label]) => (
            <tr key={key}>
              <th scope="row">{label}</th>
              <td>{attempt.feedback[key]} / 5</td>
              {previous && <td>{previous.feedback[key]} / 5</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="practice-feedback__notes">
        {feedbackSections.map(([key, label]) => (
          <div key={key}><dt>{label}</dt><dd>{attempt.feedback[key]}</dd></div>
        ))}
      </dl>
    </>
  );
}

export default function PracticeQuestion({ item, attempts, onSubmit, onBusyChange }) {
  const latest = attempts.at(-1);
  const [editing, setEditing] = useState(!latest);
  const [answer, setAnswer] = useState(latest?.answer ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const requestId = useRef(null);
  const submitLock = useRef(false);
  const answerInput = useRef(null);
  const feedbackHeading = useRef(null);

  async function submit(event) {
    event.preventDefault();
    if (submitLock.current || !answer.trim()) return;
    submitLock.current = true;
    setSubmitting(true);
    onBusyChange(true);
    setError("");

    try {
      requestId.current ??= crypto.randomUUID();
      await onSubmit({
        requestId: requestId.current,
        category: item.category,
        questionIndex: item.questionIndex,
        answer: answer.trim(),
      });
      requestId.current = null;
      setEditing(false);
      requestAnimationFrame(() => feedbackHeading.current?.focus());
    } catch (error) {
      setError(error?.status === 503
        ? "Feedback is temporarily unavailable. Your answer is still here. Try again."
        : error?.status === 404 ? "This practice question is no longer available."
          : "Feedback could not be saved. Your answer is still here. Try again.");
    } finally {
      submitLock.current = false;
      setSubmitting(false);
      onBusyChange(false);
    }
  }

  return (
    <section className="surface practice-question" aria-labelledby="practice-question">
      <div className="practice-question__prompt">
        <span className="badge">{item.category === "technical" ? "Technical" : "Behavioral"}</span>
        <h2 id="practice-question" tabIndex={-1}>{item.question}</h2>
      </div>
      {editing && (
        <form className="practice-answer" onSubmit={submit} aria-busy={submitting}>
          <div className="field">
            <label htmlFor="practice-answer">Your answer</label>
            <textarea id="practice-answer" ref={answerInput} rows={7} maxLength={maxAnswerLength}
              required value={answer} readOnly={submitting} aria-describedby="practice-count"
              placeholder="Write the answer you would give in the interview."
              onChange={(event) => {
                requestId.current = null;
                setAnswer(event.target.value);
                setError("");
              }} />
            <span id="practice-count" className="character-count">{answer.length.toLocaleString()} / 6,000 characters</span>
          </div>
          {error && <Status error>{error}</Status>}
          {submitting && <p className="sr-only" role="status">Reviewing your answer.</p>}
          <button className="button button--primary" type="submit" disabled={submitting || !answer.trim()}>
            {submitting ? <span className="spinner" aria-hidden="true" /> : <Icon name="spark" size={17} />}
            {submitting ? "Reviewing answer…" : "Get feedback"}
          </button>
        </form>
      )}
      {latest && (
        <div className="practice-feedback">
          <div className="section-heading">
            <h3 ref={feedbackHeading} tabIndex={-1}>{editing ? "Last attempt feedback" : "Your feedback"}</h3>
            {!editing && (
              <button className="button button--secondary" type="button" onClick={() => {
                setAnswer(latest.answer);
                setEditing(true);
                requestAnimationFrame(() => answerInput.current?.focus());
              }}>Try again</button>
            )}
          </div>
          <Feedback attempt={latest} previous={attempts.at(-2)} />
          {!editing && item.modelAnswer && (
            <details className="practice-disclosure" key={latest.requestId}>
              <summary>Show model answer</summary>
              <p>{item.modelAnswer}</p>
            </details>
          )}
          <details className="practice-disclosure">
            <summary>Your submitted answer</summary>
            <p>{latest.answer}</p>
          </details>
          {attempts.length > 1 && (
            <div className="practice-history">
              <h3>Earlier attempts</h3>
              {attempts.slice(0, -1).reverse().map((attempt, index) => (
                <details className="practice-disclosure" key={attempt.requestId}>
                  <summary>
                    <span>Attempt {attempts.length - index - 1}</span>
                    <time dateTime={attempt.submittedAt}>{dateFormat.format(new Date(attempt.submittedAt))}</time>
                  </summary>
                  <p>{attempt.answer}</p>
                  <Feedback attempt={attempt} />
                </details>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
