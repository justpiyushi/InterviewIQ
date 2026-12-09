function normalize(text) {
  return (text ?? "").normalize("NFKC").replace(/\s+/gu, " ").trim();
}

function excerpt(source, quote) {
  const snippet = normalize(quote);
  if (!snippet) return "";

  // A short requirement such as Java must not match a different word such as JavaScript.
  const word = /[\p{L}\p{N}]/u;
  for (let index = source.indexOf(snippet); index !== -1; index = source.indexOf(snippet, index + 1)) {
    const end = index + snippet.length;
    if (word.test(snippet[0]) && word.test(source[index - 1] ?? "")) continue;
    if (word.test(snippet.at(-1)) && word.test(source[end] ?? "")) continue;
    return source.slice(index, end);
  }
  return "";
}

export function groundResumeEvidence(matches, jobDescription, resume) {
  const jobText = normalize(jobDescription);
  const resumeText = normalize(resume);
  const rows = [];
  const seen = new Set();

  for (const match of matches) {
    const requirement = excerpt(jobText, match.requirement);
    if (!requirement || seen.has(requirement.toLowerCase())) continue;
    seen.add(requirement.toLowerCase());

    const evidence = match.status === "missing" ? "" : excerpt(resumeText, match.evidence);
    if (match.status === "supported" && !evidence) {
      rows.push({ requirement, status: "unclear", explanation: "A supporting excerpt could not be verified in the resume." });
    } else {
      const explanation = match.status === "missing" ? "No supporting evidence was found in the original resume."
        : evidence ? match.explanation.trim() || "Review the excerpt against this requirement."
          : "There is not enough evidence in the resume to confirm this requirement.";
      rows.push({ requirement, status: match.status, evidence, explanation });
    }
  }

  return rows;
}
