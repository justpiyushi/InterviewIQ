import mongoose, { MongooseError } from "mongoose";

const technicalQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },
    intention: {
      type: String,
      required: true,
    },
    answer: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  },
);

const behavioralQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },
    intention: {
      type: String,
      required: true,
    },
    answer: {
      type: String,
      required: true,
    },
  },
  {
    _id: false,
  },
);

const skillGapsSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      required: true,
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true,
    },
    relatedQuestion: {
      category: { type: String, enum: ["technical", "behavioral"] },
      questionIndex: Number,
    },
  },
  {
    _id: false,
  },
);

const preparationPlanSchema = new mongoose.Schema(
  {
    day: {
      type: Number,
      required: true,
    },
    focus: {
      type: String,
      required: true,
    },
    tasks: [
      {
        type: String,
        required: true,
      },
    ],
  },
  {
    _id: false,
  },
);
const practiceAttemptSchema = new mongoose.Schema(
  {
    requestId: { type: String, required: true },
    category: { type: String, enum: ["technical", "behavioral"], required: true },
    questionIndex: { type: Number, required: true },
    answer: { type: String, required: true },
    feedback: {
      relevance: { type: Number, min: 1, max: 5, required: true },
      specifics: { type: Number, min: 1, max: 5, required: true },
      clarity: { type: Number, min: 1, max: 5, required: true },
      whatWorked: { type: String, required: true },
      whatWasMissing: { type: String, required: true },
      nextStep: { type: String, required: true },
    },
    submittedAt: { type: Date, required: true },
  },
  { _id: false },
);

const resumeMatchSchema = new mongoose.Schema({
  requirement: { type: String, required: true },
  status: { type: String, enum: ["supported", "unclear", "missing"], required: true },
  evidence: String,
  explanation: { type: String, required: true },
  example: String,
});

const interviewReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    jobDescription: {
      type: String,
      required: true,
    },
    resume: {
      type: String,
    },
    selfDescription: {
      type: String,
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    technicalQuestions: [technicalQuestionSchema],
    behavioralQuestions: [behavioralQuestionSchema],
    skillGaps: [skillGapsSchema],
    preparationPlan: [preparationPlanSchema],
    completedPreparationTasks: [String],
    practiceAttempts: { type: [practiceAttemptSchema], select: false },
    resumeMatch: { type: [resumeMatchSchema], default: undefined, select: false },
    pinnedAt: Date,
    title: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

interviewReportSchema.index({ user: 1, pinnedAt: -1, createdAt: -1, _id: -1 });

const InterviewReport = mongoose.model(
  "InterviewReport",
  interviewReportSchema,
);

export default InterviewReport;
