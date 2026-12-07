function scoreTone(score) {
  if (score >= 80) return "strong";
  if (score >= 60) return "moderate";
  return "limited";
}

export default function Score({ value, chart = false }) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return <span className="muted">Unavailable</span>;
  }

  const tone = scoreTone(value);
  if (!chart) return <span className={`score-badge score--${tone}`}>{value}%</span>;

  return (
    <div className={`score-chart score--${tone}`}>
      <div className="score-chart__ring" style={{ "--score-progress": `${Math.min(100, Math.max(0, value))}%` }}>
        <span>{value}<small>%</small></span>
      </div>
      <p>{tone === "strong" ? "Strong match" : tone === "moderate" ? "Moderate match" : "Limited match"}</p>
    </div>
  );
}
