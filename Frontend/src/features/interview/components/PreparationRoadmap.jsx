export default function PreparationRoadmap({ days, completed, pending, onToggle }) {
  return (
    <ol className="roadmap">
      {days.map((day, dayIndex) => (
        <li key={dayIndex}>
          <span className="badge">Day {day.day}</span>
          <div>
            <h3>{day.focus}</h3>
            {day.tasks.length ? (
              <ul className="roadmap-tasks">
                {day.tasks.map((task) => {
                  const checked = completed.has(task.key);
                  const saving = pending.has(task.key);
                  return (
                    <li key={task.key}>
                      <label className="roadmap-task" data-completed={checked ? "" : undefined}>
                        <input type="checkbox" id={task.inputId} checked={checked} aria-disabled={saving}
                          onChange={(event) => onToggle(task, event.currentTarget.checked)} />
                        <span>
                          {task.text}
                          {saving && <small role="status">Saving…</small>}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="muted">No tasks for this day.</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
