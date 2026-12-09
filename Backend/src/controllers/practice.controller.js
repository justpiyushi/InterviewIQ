import { isObjectIdOrHexString } from "mongoose";
import * as z from "zod";
import InterviewReport from "../models/interviewReport.model.js";
import { givePracticeFeedback } from "../services/ai.service.js";

const questionFields = { technical: "technicalQuestions", behavioral: "behavioralQuestions" };
const submissionSchema = z.object({
  requestId: z.uuid(),
  category: z.enum(["technical", "behavioral"]),
  questionIndex: z.number().int().min(0),
  answer: z.string().trim().min(1).max(6000),
});

function loadPracticePlan(filter) {
  return InterviewReport.findOne(filter)
    .select("title technicalQuestions behavioralQuestions practiceAttempts")
    .lean();
}

export async function getPracticeSession(req, res) {
  const { interviewId } = req.params;
  if (!isObjectIdOrHexString(interviewId)) return res.status(404).json({ message: "Interview plan not found." });
  const report = await loadPracticePlan({ _id: interviewId, user: req.user._id });
  if (!report) return res.status(404).json({ message: "Interview plan not found." });

  const attempts = report.practiceAttempts ?? [];
  const practiced = new Set(attempts.map(({ category, questionIndex }) => `${category}:${questionIndex}`));
  const questions = Object.entries(questionFields).flatMap(([category, field]) =>
    (report[field] ?? []).map(({ question, answer }, questionIndex) => ({
      category,
      questionIndex,
      question,
      ...(practiced.has(`${category}:${questionIndex}`) && { modelAnswer: answer }),
    })),
  );
  return res.set("Cache-Control", "private, no-store").json({ title: report.title, questions, attempts });
}

export async function submitPracticeAttempt(req, res) {
  const { interviewId } = req.params;
  if (!isObjectIdOrHexString(interviewId)) return res.status(404).json({ message: "Interview plan not found." });
  const input = submissionSchema.safeParse(req.body);
  if (!input.success) return res.status(400).json({ message: "Enter an answer up to 6,000 characters for a valid practice question." });

  const { requestId, category, questionIndex, answer } = input.data;
  const owner = { _id: interviewId, user: req.user._id };
  const report = await loadPracticePlan(owner);
  if (!report) return res.status(404).json({ message: "Interview plan not found." });
  const item = report[questionFields[category]]?.[questionIndex];
  if (!item) return res.status(404).json({ message: "Practice question not found." });

  function sendAttempt(attempt, status = 200) {
    if (attempt.category !== category || attempt.questionIndex !== questionIndex || attempt.answer !== answer) {
      return res.status(409).json({ message: "This submission ID is already in use." });
    }
    return res.status(status).set("Cache-Control", "private, no-store").json({ attempt, modelAnswer: item.answer });
  }

  const previousAttempt = report.practiceAttempts?.find((entry) => entry.requestId === requestId);
  if (previousAttempt) return sendAttempt(previousAttempt);

  let feedback;
  try {
    feedback = await givePracticeFeedback({
      category, question: item.question, intention: item.intention, modelAnswer: item.answer, answer,
    });
  } catch {
    return res.status(503).json({ message: "Practice feedback is temporarily unavailable. Try again." });
  }

  const attempt = { requestId, category, questionIndex, answer, feedback, submittedAt: new Date() };
  const result = await InterviewReport.updateOne(
    { ...owner, "practiceAttempts.requestId": { $ne: requestId } },
    { $push: { practiceAttempts: attempt } },
    { runValidators: true },
  );
  if (result.modifiedCount) return sendAttempt(attempt, 201);

  const updated = await loadPracticePlan(owner);
  const savedAttempt = updated?.practiceAttempts?.find((entry) => entry.requestId === requestId);
  if (savedAttempt) return sendAttempt(savedAttempt);
  return res.status(404).json({ message: "Interview plan not found." });
}
