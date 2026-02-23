import mongoose, { Types } from "mongoose";
import { Schema } from "mongoose";
export enum SeekerType {
  normal = "normal",
  technical = "technical",
}

export interface ISeeker {

  userId: Types.ObjectId;
  isWorker: boolean;
  experience: number;
  bio: string;
  type: SeekerType;
  is_available: boolean;
  is_verified: boolean;
}

const seekerSchema = new mongoose.Schema<ISeeker>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "Users",
    },
    isWorker: { type: Boolean,required:true },
    experience: { type: Number },
    bio: { type: String },
    type: { type: String, enum: SeekerType ,required:true},
    is_available: { type: Boolean },
    is_verified: { type: Boolean },
  },
  { timestamps: true }
);

const seekerModel =
  mongoose.models.Seeker || mongoose.model<ISeeker>("Seeker", seekerSchema);


  export default seekerModel