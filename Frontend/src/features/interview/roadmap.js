const genericTerms = new Set(["and", "for", "the", "with", "using", "experience", "knowledge", "skills"]);

function words(text) {
  return String(text ?? "").toLowerCase().match(/[\p{L}\p{N}+#]+/gu) ?? [];
}

export function findRelatedQuestion(gap, questions) {
  const related = gap.relatedQuestion;
  if ((related?.category === "technical" || related?.category === "behavioral")
    && Number.isInteger(related.questionIndex) && questions[related.category][related.questionIndex]) return related;

  const skillWords = new Set(words(gap.skill).filter((word) => word.length >= 2 && !genericTerms.has(word)));
  let bestMatch = null;
  let bestScore = 0;

  function overlap(text) {
    return [...new Set(words(text))].filter((word) => skillWords.has(word)).length;
  }

  for (const category of ["technical", "behavioral"]) {
    questions[category].forEach((item, questionIndex) => {
      const score = 3 * overlap(item.question) + 2 * overlap(item.intention) + overlap(item.answer);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = { category, questionIndex };
      }
    });
  }

  return bestMatch;
}

export function buildRoadmap(days) {
  return days.map((day, dayIndex) => ({
    ...day,
    tasks: (day.tasks ?? []).map((text, taskIndex) => ({
      text, day: day.day, dayIndex, taskIndex, key: `${dayIndex}:${taskIndex}`,
      inputId: `roadmap-task-${dayIndex}-${taskIndex}`,
    })),
  }));
}
