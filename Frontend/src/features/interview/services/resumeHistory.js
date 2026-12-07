import { getDownloadedResumePdf } from "./interview.api.js";
import { readResumePdf } from "./resumeFiles.js";

export function resumeHistoryPrefix(accountId) {
  return `interviewiq:resume-history:${encodeURIComponent(accountId)}:`;
}

export function readResumeDownload(accountId, downloadId) {
  if (!accountId || !downloadId) return null;
  return JSON.parse(localStorage.getItem(`${resumeHistoryPrefix(accountId)}${downloadId}`));
}

export function readResumeHistory(accountId) {
  if (!accountId) return [];

  const prefix = resumeHistoryPrefix(accountId);
  const entries = Object.keys(localStorage)
    .filter((key) => key.startsWith(prefix))
    .map((key) => JSON.parse(localStorage.getItem(key)))
    .filter(Boolean);

  return entries.sort((first, second) => second.downloadedAt.localeCompare(first.downloadedAt));
}

export function loadResumePdf(accountId, { id, accountSaved }, signal) {
  return accountSaved
    ? getDownloadedResumePdf(id, signal)
    : readResumePdf(`${resumeHistoryPrefix(accountId)}${id}`);
}

