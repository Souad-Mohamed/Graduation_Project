import mongoose, { Types } from "mongoose";
import { Schema } from "mongoose";

export interface IUserProfiles {
  userId: Types.ObjectId;
}

const userProfilesSchema = new mongoose.Schema<IUserProfiles>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
});

const userProfilesModel=
  mongoose.models.UserProfiles ||
  mongoose.model<IUserProfiles>("UserProfiles", userProfilesSchema);

  export default userProfilesModel