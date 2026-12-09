import { useId } from "react";
import Icon from "../../../components/Icon.jsx";
import Status from "../../../components/Status.jsx";

const statusLabels = { supported: "Supported", unclear: "Unclear", missing: "Missing evidence" };

export default function ResumeMatchRequirement({ requirement, example, saving, error, locked, onChange, onSave }) {
  const inputId = useId();
  const titleId = useId();
  const dirty = example.trim() !== (requirement.example ?? "");
  const hasExample = Boolean(requirement.example);

  return (
    <article className="surface match-requirement" aria-labelledby={titleId}>
      <div className="section-heading">
        <h3 id={titleId}>{requirement.requirement}</h3>
        <span className={`badge match-status match-status--${requirement.status}`}>{statusLabels[requirement.status]}</span>
      </div>
      <p className="muted">{requirement.explanation}</p>
      {requirement.evidence && (
        <div className="match-evidence">
          <h4>From your original resume</h4>
          <blockquote>{requirement.evidence}</blockquote>
        </div>
      )}
      <details className="match-example">
        <summary>
          <Icon name={hasExample ? "check" : "edit"} size={17} />
          {hasExample ? "Edit saved example" : "Add experience example"}
          <Icon name="chevron" size={16} className="match-example__chevron" />
        </summary>
        <form onSubmit={(event) => {
          event.preventDefault();
          if (dirty && !locked) onSave();
        }}>
          <div className="field">
            <label htmlFor={inputId}>Your experience</label>
            <textarea id={inputId} rows={3} value={example} maxLength={2000} readOnly={locked}
              aria-describedby={`${inputId}-hint`} onChange={(event) => onChange(event.target.value)} />
            <p className="muted" id={`${inputId}-hint`}>Describe what you did and the result. Include a metric if you have one.</p>
          </div>
          {error && <Status error>{error}</Status>}
          <div className="match-example__actions">
            <button type="submit" className="button button--secondary" disabled={!dirty || locked}>
              {saving && <span className="spinner" aria-hidden="true" />}
              {saving ? "Saving…" : !example.trim() && hasExample ? "Remove example" : "Save example"}
            </button>
            {dirty && (
              <button type="button" className="button button--secondary" disabled={locked}
                onClick={() => onChange(requirement.example ?? "")}>Discard changes</button>
            )}
          </div>
        </form>
      </details>
    </article>
  );
}
