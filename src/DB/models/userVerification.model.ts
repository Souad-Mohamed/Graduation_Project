import mongoose, { Types } from "mongoose";

export interface IUserVerification {
  userID: Types.ObjectId;
  nationalID: string;
  nationalIDImage: string;
}

const userVerificationSchema = new mongoose.Schema<IUserVerification>(
  {
    userID: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    nationalID: { type: String, required: true },
    nationalIDImage: { type: String, required: true },
  },
  { timestamps: true }
);

const userVerificationModel = mongoose.models.UserVerification ||mongoose.model<IUserVerification>("UserVerification", userVerificationSchema);

export default userVerificationModel;