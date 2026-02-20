import mongoose, { HydratedDocument, Types } from "mongoose";
import { Schema } from "mongoose";

export interface ISeekerExperiences {
  userId: Types.ObjectId;
  jobId: Types.ObjectId;
  place: string;
  duration: string;
}

const seekerExperiencesSchema = new mongoose.Schema<ISeekerExperiences>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  jobId: {
    type: Schema.Types.ObjectId,
    ref: "Jobs",
  },
  place: { type: String ,required:true},
  duration: { type: String ,required:true},
});

const seekerExperiencesModel =
  mongoose.models.SeekerExperiences ||
  mongoose.model<ISeekerExperiences>(
    "SeekerExperiences",
    seekerExperiencesSchema
  );

export default seekerExperiencesModel