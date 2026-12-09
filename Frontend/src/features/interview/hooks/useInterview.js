import { useEffect, useState } from "react";
import { useParams } from "react-router";
import * as interviewAPI from "../services/interview.api.js";
import { downloadPdf } from "../services/resumeFiles.js";

function dateRank(value) {
  return Date.parse(value) || 0;
}

export function useInterview() {
  const { interviewId } = useParams();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);
  const current = result?.id === interviewId && result?.attempt === attempt ? result : null;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    const request = interviewId
      ? interviewAPI.getInterviewReportById(interviewId, signal)
      : interviewAPI.getAllInterviewReports(signal);

    request
      .then((data) => {
        if (!signal.aborted) setResult({ id: interviewId, attempt, data });
      })
      .catch((error) => {
        if (!signal.aborted) setResult({ id: interviewId, attempt, error });
      });

    return () => controller.abort();
  }, [interviewId, attempt]);

  function updateReports(update) {
    setResult((previous) => {
      if (!previous?.data?.interviewReports) return previous;
      return { ...previous, data: { ...previous.data, interviewReports: update(previous.data.interviewReports) } };
    });
  }

  async function renameReport(reportId, title) {
    const { interviewReport } = await interviewAPI.renameInterviewReport(reportId, title);
    updateReports((reports) => reports.map((report) =>
      report._id === reportId ? { ...report, title: interviewReport.title } : report,
    ));
  }

  async function deleteReport(reportId) {
    await interviewAPI.deleteInterviewReport(reportId);
    updateReports((reports) => reports.filter((report) => report._id !== reportId));
  }

  async function setReportPin(reportId, pinned) {
    const { pinnedAt } = await interviewAPI.setInterviewReportPin(reportId, pinned);
    updateReports((reports) => reports
      .map((report) => report._id === reportId ? { ...report, pinnedAt } : report)
      .sort((first, second) =>
        dateRank(second.pinnedAt) - dateRank(first.pinnedAt)
        || dateRank(second.createdAt) - dateRank(first.createdAt)
        || second._id.localeCompare(first._id),
      ));
  }

  return {
    loading: !current,
    error: current?.error,
    report: current?.data?.interviewReport,
    reports: current?.data?.interviewReports ?? [],
    renameReport,
    deleteReport,
    setReportPin,
    retry: () => setAttempt((previous) => previous + 1),
  };
}

export async function downloadResume(interviewReportId) {
  const pdf = await interviewAPI.generateResumePdf({ interviewReportId });
  const filename = `resume_${interviewReportId}.pdf`;
  downloadPdf(pdf, filename);
}
