import mongoose, { Types } from "mongoose";

export interface IRating {
  requestID: Types.ObjectId;
  reviewerID: Types.ObjectId;
  reviewedID: Types.ObjectId;
  rating: number;
  comment?: string;
}

const ratingSchema = new mongoose.Schema<IRating>(
  {
    requestID: { type: mongoose.Schema.Types.ObjectId, ref: "Request", required: true },
    reviewerID: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reviewedID: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true },
  },
  { timestamps: true }
);

const ratingModel = mongoose.models.Rating || mongoose.model<IRating>("Rating", ratingSchema);

export default ratingModel;