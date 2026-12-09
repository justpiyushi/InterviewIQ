import { request } from "../../../services/api.js";

const interviewPath = "/api/v1/interview";

export async function generateInterviewReport({ jobDescription, resume, selfDescription }) {
  const body = new FormData();
  body.append("jobDescription", jobDescription);
  body.append("selfDescription", selfDescription);
  if (resume) body.append("resume", resume);

  const response = await request(`${interviewPath}/`, { method: "POST", body });
  return response.json();
}

export async function getAllInterviewReports(signal) {
  const response = await request(`${interviewPath}/reports`, { signal });
  return response.json();
}

export async function getInterviewReportById(interviewId, signal) {
  const response = await request(`${interviewPath}/reports/${interviewId}`, { signal });
  return response.json();
}

export async function renameInterviewReport(interviewId, title) {
  const response = await request(`${interviewPath}/reports/${encodeURIComponent(interviewId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  return response.json();
}

export async function deleteInterviewReport(interviewId) {
  await request(`${interviewPath}/reports/${encodeURIComponent(interviewId)}`, { method: "DELETE" });
}

export async function setInterviewReportPin(interviewId, pinned) {
  const response = await request(`${interviewPath}/reports/${encodeURIComponent(interviewId)}/pin`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pinned }),
  });
  return response.json();
}

export async function setPreparationTaskCompletion(interviewId, task) {
  const response = await request(`${interviewPath}/reports/${encodeURIComponent(interviewId)}/roadmap`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(task),
  });
  return response.json();
}

export async function getInterviewPlanPdf(interviewId) {
  const response = await request(`${interviewPath}/reports/${encodeURIComponent(interviewId)}/pdf`);
  return response.blob();
}

export async function getPracticeSession(interviewId, signal) {
  const response = await request(`${interviewPath}/reports/${encodeURIComponent(interviewId)}/practice`, { signal });
  return response.json();
}

export async function savePracticeAttempt(interviewId, attempt) {
  const response = await request(`${interviewPath}/reports/${encodeURIComponent(interviewId)}/practice`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(attempt),
  });
  return response.json();
}

function resumeMatchPath(interviewId) {
  return `${interviewPath}/reports/${encodeURIComponent(interviewId)}/resume-match`;
}

export async function getResumeMatch(interviewId, signal) {
  const response = await request(resumeMatchPath(interviewId), { signal });
  return response.json();
}

export async function createResumeMatch(interviewId) {
  const response = await request(resumeMatchPath(interviewId), { method: "POST" });
  return response.json();
}

export async function saveResumeMatchExample(interviewId, requirementId, example) {
  const response = await request(`${resumeMatchPath(interviewId)}/${encodeURIComponent(requirementId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ example }),
  });
  return response.json();
}

export async function generateResumePdf({ interviewReportId }) {
  const response = await request(`${interviewPath}/resume/pdf/${interviewReportId}`, { method: "POST" });
  return response.blob();
}

const downloadsPath = `${interviewPath}/resume/downloads`;

export async function getDownloadedResumes(signal) {
  const response = await request(downloadsPath, { signal });
  const { resumes } = await response.json();
  return resumes;
}

export async function getDownloadedResume(id, signal) {
  const response = await request(`${downloadsPath}/${encodeURIComponent(id)}`, { signal });
  const { resume } = await response.json();
  return resume;
}

export async function getDownloadedResumePdf(id, signal) {
  const response = await request(`${downloadsPath}/${encodeURIComponent(id)}?format=pdf`, { signal });
  return response.blob();
}
