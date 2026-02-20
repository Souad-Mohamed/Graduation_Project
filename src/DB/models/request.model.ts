import mongoose, { Types } from "mongoose";

export enum RequestStatus {
  pending = "pending",
  underReview = "underReview",
  inProgress = "inProgress",
  completed = "completed",
  canceled = "canceled",
}

export interface IRequest {
  clientID: Types.ObjectId;
  jobID: string;
  title: string;
  description: string;
  location: string;
  requestStatus: RequestStatus;
}

const requestSchema = new mongoose.Schema<IRequest>(
  {
    clientID: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    jobID: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    requestStatus: {type: String, enum: RequestStatus}
  },
  { timestamps: true }
);

const requestModel = mongoose.models.Request || mongoose.model<IRequest>("Request", requestSchema);

export default requestModel;
