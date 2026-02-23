import mongoose, { Types } from "mongoose";

export enum ChatType {
  dm = "dm",
  service = "service",
}

export interface IChat {
  chatType: ChatType;
  participants: Types.ObjectId[];
}

const chatSchema = new mongoose.Schema<IChat>(
  {
    chatType: { type: String, enum: ChatType, required: true },
    participants: [
      { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ],
  },
  { timestamps: true }
);

const chatModel =mongoose.models.Chat || mongoose.model<IChat>("Chat", chatSchema);

export default chatModel;