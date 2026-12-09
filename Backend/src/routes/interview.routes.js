import { Router } from "express";
import authUser from "../middleware/auth.middleware.js";
import upload from "../middleware/file.middleware.js";
import * as interviewController from "../controllers/interview.controller.js";
import { getPracticeSession, submitPracticeAttempt } from "../controllers/practice.controller.js";
import { createResumeMatch, getResumeMatch, saveResumeMatchExample } from "../controllers/resumeMatch.controller.js";

const interviewRouter = Router();

/**
 *  @route POST /api/v1/interview
 *  @description generate new interview report on the basis of user self description, resume pdf and job description
 *  @access Private
 */
interviewRouter.post(
  "/",
  authUser,
  upload.single("resume"),
  interviewController.getInterviewReport,
);

/**
 * @route GET /api/v1/interview/reports/:interviewId
 * @description get interview report by interviewId
 * @access Private
 */
interviewRouter.get(
  "/reports/:interviewId",
  authUser,
  interviewController.getInterviewReportById,
);
interviewRouter.patch("/reports/:interviewId", authUser, interviewController.renameInterviewReport);
interviewRouter.delete("/reports/:interviewId", authUser, interviewController.deleteInterviewReport);
interviewRouter.patch("/reports/:interviewId/pin", authUser, interviewController.setInterviewReportPin);
interviewRouter.patch("/reports/:interviewId/roadmap", authUser, interviewController.setPreparationTaskCompletion);
interviewRouter.get("/reports/:interviewId/pdf", authUser, interviewController.downloadInterviewPlanPdf);
interviewRouter.get("/reports/:interviewId/practice", authUser, getPracticeSession);
interviewRouter.post("/reports/:interviewId/practice", authUser, submitPracticeAttempt);
interviewRouter.get("/reports/:interviewId/resume-match", authUser, getResumeMatch);
interviewRouter.post("/reports/:interviewId/resume-match", authUser, createResumeMatch);
interviewRouter.patch("/reports/:interviewId/resume-match/:requirementId", authUser, saveResumeMatchExample);

/**
 * @route GET /api/v1/interview/reports
 * @description get all interview reports of the logged in user
 * @access Private
 */
interviewRouter.get(
  "/reports",
  authUser,
  interviewController.getAllInterviewReportsByUser,
);

/**
 * @route GET /api/v1/interview/resume/pdf
 * @description generate resume pdf on the basis of user self description, resume content and job description
 * @access Private
 */
interviewRouter.post(
  "/resume/pdf/:interviewReportId",
  authUser,
  interviewController.generateResumePdf,
);

interviewRouter.get("/resume/downloads", authUser, interviewController.getDownloadedResumes);
interviewRouter.get("/resume/downloads/:resumeId", authUser, interviewController.getDownloadedResume);

export default interviewRouter;
