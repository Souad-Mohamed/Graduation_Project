import mongoose, { Types } from "mongoose";

export interface IMessage {
  chatID: Types.ObjectId;
  senderID: Types.ObjectId;
  message: string;
}

const messageSchema = new mongoose.Schema<IMessage>(
  {
    chatID: { type: mongoose.Schema.Types.ObjectId, ref: "Chat", required: true },
    senderID: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const messageModel = mongoose.models.Message || mongoose.model<IMessage>("Message", messageSchema);

export default messageModel;