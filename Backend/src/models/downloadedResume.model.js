import mongoose from "mongoose";

const downloadedResumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    interviewId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewReport", required: true },
    title: { type: String, required: true },
    filename: { type: String, required: true },
    pdf: { type: Buffer, required: true, select: false },
  },
  { timestamps: { createdAt: "downloadedAt", updatedAt: false } },
);

downloadedResumeSchema.index({ user: 1, downloadedAt: -1 });

export default mongoose.model("DownloadedResume", downloadedResumeSchema);
