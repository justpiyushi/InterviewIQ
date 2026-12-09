import { isObjectIdOrHexString } from "mongoose";
import InterviewReport from "../models/interviewReport.model.js";
import { analyzeResumeEvidence } from "../services/ai.service.js";
import { groundResumeEvidence } from "../services/resumeEvidence.service.js";

const responseFields = new Set(["requirements", "requirement", "status", "evidence", "explanation"]);

function errorLabel(value) {
  return typeof value === "string" && /^[\w$]{1,64}$/.test(value) ? value : undefined;
}

function logResumeMatchFailure(error, stage, interviewId) {
  const issues = Array.isArray(error?.issues) ? error.issues.slice(0, 5).map((issue) => ({
    code: errorLabel(issue.code),
    path: issue.path?.filter((segment) => Number.isInteger(segment) || responseFields.has(segment)),
  })) : [];
  console.error("[resume-match] Analysis failed", {
    interviewId,
    stage,
    errorType: errorLabel(error?.name) ?? "Error",
    ...(issues.length > 0 && { schemaIssues: issues }),
    ...(Number.isInteger(error?.code) && { errorCode: error.code }),
    ...(errorLabel(error?.cause?.code) && { causeCode: error.cause.code }),
    ...(errorLabel(error?.cause?.finishReason) && { finishReason: error.cause.finishReason }),
    ...(Number.isInteger(error?.status) && { upstreamHttpStatus: error.status }),
  });
}

function sendMatch(res, plan) {
  return res.set("Cache-Control", "private, no-store").json({
    title: plan.title,
    requirements: plan.resumeMatch ?? null,
  });
}

export async function getResumeMatch(req, res) {
  const { interviewId } = req.params;
  const plan = isObjectIdOrHexString(interviewId)
    ? await InterviewReport.findOne({ _id: interviewId, user: req.user._id }).select("title resumeMatch").lean()
    : null;
  if (!plan) return res.status(404).json({ message: "Interview plan not found." });
  return sendMatch(res, plan);
}

export async function createResumeMatch(req, res) {
  const { interviewId } = req.params;
  if (!isObjectIdOrHexString(interviewId)) return res.status(404).json({ message: "Interview plan not found." });
  const owner = { _id: interviewId, user: req.user._id };
  let stage = "load_plan";
  try {
    const plan = await InterviewReport.findOne(owner).select("title resumeMatch resume jobDescription").lean();
    if (!plan) return res.status(404).json({ message: "Interview plan not found." });
    if (plan.resumeMatch) return sendMatch(res, plan);

    stage = "gateway_analysis";
    const matches = await analyzeResumeEvidence({ jobDescription: plan.jobDescription, resume: plan.resume ?? "" });
    stage = "verify_evidence";
    const requirements = groundResumeEvidence(matches, plan.jobDescription, plan.resume);
    if (!requirements.length) {
      console.warn("[resume-match] No verified requirements", { interviewId, suggestedCount: matches.length });
      return res.status(422).json({ message: "No requirements could be verified in this job description." });
    }

    stage = "save_analysis";
    const saved = await InterviewReport.findOneAndUpdate(
      { ...owner, resumeMatch: null },
      { $set: { resumeMatch: requirements } },
      { returnDocument: "after", runValidators: true },
    ).select("title resumeMatch").lean();
    if (saved) return sendMatch(res, saved);

    const existing = await InterviewReport.findOne(owner).select("title resumeMatch").lean();
    if (!existing) return res.status(404).json({ message: "Interview plan not found." });
    return sendMatch(res, existing);
  } catch (error) {
    logResumeMatchFailure(error, stage, interviewId);
    if (stage === "gateway_analysis" || stage === "verify_evidence") {
      return res.status(503).json({ message: "Resume analysis is temporarily unavailable. Try again." });
    }
    return res.status(500).json({ message: "The resume analysis could not be loaded or saved." });
  }
}

export async function saveResumeMatchExample(req, res) {
  const { interviewId, requirementId } = req.params;
  if (!isObjectIdOrHexString(interviewId) || !isObjectIdOrHexString(requirementId)) {
    return res.status(404).json({ message: "Resume match requirement not found." });
  }
  if (typeof req.body?.example !== "string" || req.body.example.trim().length > 2000) {
    return res.status(400).json({ message: "Enter an example up to 2,000 characters." });
  }

  const example = req.body.example.trim();
  const result = await InterviewReport.updateOne(
    { _id: interviewId, user: req.user._id, "resumeMatch._id": requirementId },
    { $set: { "resumeMatch.$.example": example } },
  );
  if (!result.matchedCount) return res.status(404).json({ message: "Resume match requirement not found." });
  return res.json({ example });
}
