import { generatePdfFromHtml } from "./pdf.service.js";

const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" });

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => entities[character]);
}

function renderQuestions(heading, questions) {
  return `<section>
    <h2>${heading}</h2>
    ${questions?.length ? questions.map(({ question, intention, answer }, index) => `
      <article>
        <h3>${index + 1}. ${escapeHtml(question)}</h3>
        <h4>What the interviewer is assessing</h4>
        <p>${escapeHtml(intention)}</p>
        <h4>Model answer</h4>
        <p>${escapeHtml(answer)}</p>
      </article>
    `).join("") : "<p>No questions were recorded for this section.</p>"}
  </section>`;
}

export function generateInterviewPlanPdf(report) {
  const title = escapeHtml(report.title || "Untitled position");
  const created = report.createdAt && !Number.isNaN(new Date(report.createdAt).valueOf())
    ? dateFormat.format(new Date(report.createdAt))
    : "";
  const score = Number.isFinite(report.matchScore) ? `${report.matchScore}%` : "Unavailable";
  const gaps = report.skillGaps ?? [];
  const roadmap = report.preparationPlan ?? [];
  const html = `<!doctype html>
  <html lang="en">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
    <title>${title} | InterviewIQ</title>
    <style>
      body { color: #15223d; font: 10.5pt/1.55 system-ui, sans-serif; margin: 0; overflow-wrap: anywhere; }
      header { background: #111e42; border-radius: 10px; color: #fff; padding: 18pt 22pt; }
      header p, h1 { margin: 0; }
      h1 { font-size: 25pt; line-height: 1.14; margin: 5pt 0; }
      h2 { color: #294bd6; border-bottom: 1px solid #dce4f1; font-size: 15pt; padding-bottom: 3pt; }
      h3 { font-size: 11.5pt; margin: 10pt 0 4pt; }
      h4 { font-size: 10pt; margin: 5pt 0 2pt; }
      h2, h3, h4 { break-after: avoid; }
      p { margin: 0 0 5pt; white-space: pre-wrap; }
      p, li { orphans: 2; widows: 2; }
      ul { margin: 4pt 0 7pt; padding-left: 17pt; }
      section { margin-top: 15pt; }
    </style>
  </head>
  <body>
    <header>
      <p>InterviewIQ interview plan</p>
      <h1>${title}</h1>
      <p>Match score: ${score}</p>
      ${created ? `<p>Created ${created}</p>` : ""}
    </header>
    ${renderQuestions("Technical questions", report.technicalQuestions)}
    ${renderQuestions("Behavioral questions", report.behavioralQuestions)}
    <section>
      <h2>Skill gaps</h2>
      ${gaps.length ? `<ul>${gaps.map(({ skill, severity }) => `
        <li>${escapeHtml(skill)}${severity ? ` (${escapeHtml(severity)})` : ""}</li>
      `).join("")}</ul>` : "<p>No skill gaps were recorded.</p>"}
    </section>
    <section>
      <h2>Preparation roadmap</h2>
      ${roadmap.length ? roadmap.map(({ day, focus, tasks }) => `
        <article>
          <h3>Day ${escapeHtml(day)}: ${escapeHtml(focus)}</h3>
          ${tasks?.length ? `<ul>${tasks.map((task) => `<li>${escapeHtml(task)}</li>`).join("")}</ul>` : ""}
        </article>
      `).join("") : "<p>No preparation roadmap was recorded.</p>"}
    </section>
  </body>
  </html>`;

  return generatePdfFromHtml(html, { printBackground: true });
}
