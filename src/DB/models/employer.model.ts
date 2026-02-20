import mongoose, { Types } from "mongoose";

export interface IEmployer {
  userID: Types.ObjectId;
  bio?: string;
  is_verified: boolean;
}

const employerSchema = new mongoose.Schema<IEmployer>(
  {
    userID: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    bio: { type: String, trim: true },
    is_verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const employerModel = mongoose.models.Employer || mongoose.model<IEmployer>("Employer", employerSchema);

export default employerModel;