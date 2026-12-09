import { isObjectIdOrHexString } from "mongoose";
import InterviewReport from "../models/interviewReport.model.js";
import DownloadedResume from "../models/downloadedResume.model.js";
// IMPORT THE PURE VERSION TO AVOID THE ENOENT PATH BUG
import pdfParse from "pdf-parse/lib/pdf-parse.js";
import {
  generateInterviewReport,
  generateResumePDF,
} from "../services/ai.service.js";
import { generateInterviewPlanPdf } from "../services/interviewPlanPdf.service.js";

const resumeFields = "_id interviewId title filename downloadedAt";

export const getInterviewReport = async (req, res) => {
  try {
    const resumeFile = req.file;

    if (!resumeFile) {
      return res.status(400).json({ message: "No resume file uploaded." });
    }

    const resumeContent = await pdfParse(resumeFile.buffer);
    const { selfDescription, jobDescription } = req.body;

    const interviewReportByAI = await generateInterviewReport({
      resume: resumeContent.text,
      selfDescription,
      jobDescription,
    });

    const interviewReport = await InterviewReport.create({
      user: req.user._id,
      resume: resumeContent.text,
      selfDescription,
      jobDescription,
      ...interviewReportByAI,
    });

    return res.status(201).json({
      message: "Interview report generated successfully!!",
      interviewReport,
    });
  } catch (error) {
    console.error(error);

    if (error?.status === 503) {
      return res.status(503).json({
        success: false,
        message: "The AI service is temporarily unavailable. Please try again shortly.",
      });
    }

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getInterviewReportById = async (req, res) => {
  try {
    const { interviewId } = req.params;

    const interviewReport = isObjectIdOrHexString(interviewId)
      ? await InterviewReport.findOne({ _id: interviewId, user: req.user._id })
      : null;

    if (!interviewReport) {
      return res.status(404).json({
        success: false,
        message: "Interview report not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Interview Report fetched successfully",
      interviewReport,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const getAllInterviewReportsByUser = async (req, res) => {
  try {
    const userId = req.user._id;
    const interviewReports = await InterviewReport.find({ user: userId })
      .sort({ pinnedAt: -1, createdAt: -1, _id: -1 })
      .select(
        "-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan -completedPreparationTasks",
      );

    return res.status(200).json({
      success: true,
      message: "Interview reports fetched successfully",
      interviewReports,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};

export const renameInterviewReport = async (req, res) => {
  const { interviewId } = req.params;
  if (!isObjectIdOrHexString(interviewId)) return res.status(404).json({ message: "Interview report not found." });

  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (!title) return res.status(400).json({ message: "Enter a plan name." });

  const interviewReport = await InterviewReport.findOneAndUpdate(
    { _id: interviewId, user: req.user._id },
    { $set: { title } },
    { returnDocument: "after", runValidators: true },
  ).select("title");

  if (!interviewReport) return res.status(404).json({ message: "Interview report not found." });
  return res.json({ interviewReport });
};

export const deleteInterviewReport = async (req, res) => {
  const { interviewId } = req.params;
  if (!isObjectIdOrHexString(interviewId)) return res.status(404).json({ message: "Interview report not found." });

  const { deletedCount } = await InterviewReport.deleteOne({ _id: interviewId, user: req.user._id });
  if (!deletedCount) return res.status(404).json({ message: "Interview report not found." });
  return res.sendStatus(204);
};

export const setInterviewReportPin = async (req, res) => {
  const { interviewId } = req.params;
  if (!isObjectIdOrHexString(interviewId)) return res.status(404).json({ message: "Interview report not found." });

  const pinned = req.body?.pinned;
  if (typeof pinned !== "boolean") return res.status(400).json({ message: "Choose whether to pin the plan." });

  const interviewReport = await InterviewReport.findOneAndUpdate(
    { _id: interviewId, user: req.user._id },
    [{ $set: { pinnedAt: pinned ? { $ifNull: ["$pinnedAt", "$$NOW"] } : "$$REMOVE" } }],
    { updatePipeline: true, returnDocument: "after" },
  ).select("pinnedAt");

  if (!interviewReport) return res.status(404).json({ message: "Interview report not found." });
  return res.json({ pinnedAt: interviewReport.pinnedAt ?? null });
};

export const setPreparationTaskCompletion = async (req, res) => {
  const { interviewId } = req.params;
  if (!isObjectIdOrHexString(interviewId)) return res.status(404).json({ message: "Roadmap task not found." });

  const { dayIndex, taskIndex, completed } = req.body ?? {};
  if (!Number.isSafeInteger(dayIndex) || dayIndex < 0
    || !Number.isSafeInteger(taskIndex) || taskIndex < 0 || typeof completed !== "boolean") {
    return res.status(400).json({ message: "Choose a valid roadmap task and completion state." });
  }

  const key = `${dayIndex}:${taskIndex}`;
  const result = await InterviewReport.updateOne(
    { _id: interviewId, user: req.user._id, [`preparationPlan.${dayIndex}.tasks.${taskIndex}`]: { $exists: true } },
    completed ? { $addToSet: { completedPreparationTasks: key } } : { $pull: { completedPreparationTasks: key } },
  );
  if (!result.matchedCount) return res.status(404).json({ message: "Roadmap task not found." });
  return res.json({ key, completed });
};

export const downloadInterviewPlanPdf = async (req, res) => {
  const { interviewId } = req.params;
  if (!isObjectIdOrHexString(interviewId)) return res.status(404).json({ message: "Interview report not found." });

  try {
    const report = await InterviewReport.findOne({ _id: interviewId, user: req.user._id })
      .select("title matchScore createdAt technicalQuestions behavioralQuestions skillGaps preparationPlan")
      .lean();
    if (!report) return res.status(404).json({ message: "Interview report not found." });

    const pdf = await generateInterviewPlanPdf(report);
    return sendPdf(res, `interview-plan_${interviewId}.pdf`, Buffer.from(pdf), "attachment");
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "The interview plan PDF could not be generated." });
  }
};

/**
 * @description Controller to generate resume PDF based on user self description, resume and job description
 */

export const generateResumePdf = async (req, res) => {
  const { interviewReportId } = req.params;

  try {
    const interviewReport = isObjectIdOrHexString(interviewReportId)
      ? await InterviewReport.findOne({ _id: interviewReportId, user: req.user._id }).select("resume selfDescription jobDescription title resumeMatch")
      : null;

    if (!interviewReport)
      return res.status(404).json({
        message: "Interview report not found",
      });

    const { _id, resume, jobDescription, selfDescription, title } = interviewReport;
    const experienceExamples = (interviewReport.resumeMatch ?? [])
      .filter(({ example }) => example)
      .map(({ requirement, example }) => ({ requirement, example }));
    const pdfBuffer = await generateResumePDF({
      resume,
      selfDescription,
      jobDescription,
      experienceExamples,
    });

    if (!pdfBuffer?.length) {
      return res.status(502).json({ message: "The resume PDF could not be generated." });
    }

    const pdf = Buffer.from(pdfBuffer);
    const filename = `resume_${_id}.pdf`;
    await DownloadedResume.create({ user: req.user._id, interviewId: _id, title, filename, pdf });
    return sendPdf(res, filename, pdf, "attachment");
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "The resume PDF could not be saved." });
  }
};

function sendPdf(res, filename, pdf, disposition) {
  return res
    .set("Cache-Control", "private, no-store")
    .set("Content-Disposition", `${disposition}; filename="${filename}"`)
    .type("application/pdf")
    .send(pdf);
}

export const getDownloadedResumes = async (req, res) => {
  const resumes = await DownloadedResume.find({ user: req.user._id })
    .select(resumeFields)
    .sort({ downloadedAt: -1 })
    .lean();

  return res.set("Cache-Control", "private, no-store").json({ resumes });
};

export const getDownloadedResume = async (req, res) => {
  const { resumeId } = req.params;
  const includePdf = req.query.format === "pdf";
  const resume = isObjectIdOrHexString(resumeId)
    ? await DownloadedResume.findOne({ _id: resumeId, user: req.user._id })
      .select(includePdf ? "filename pdf" : resumeFields)
    : null;

  if (!resume) return res.status(404).json({ message: "Saved resume not found." });
  if (includePdf) return sendPdf(res, resume.filename, resume.pdf, "inline");

  return res.set("Cache-Control", "private, no-store").json({ resume });
};
