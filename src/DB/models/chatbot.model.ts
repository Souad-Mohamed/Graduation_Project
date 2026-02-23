import mongoose from "mongoose";

export interface IChatbotSession {
  phone?: string;
  answers: Record<string, any>;
  step: number;
}

const chatbotSchema = new mongoose.Schema<IChatbotSession>({
  phone: String,
  answers: { type: Object, default: {} },
  step: { type: Number, default: 0 },
}, { timestamps: true });

export const chatbotModel= mongoose.models.chatbotModel || mongoose.model<IChatbotSession>("Chatbot", chatbotSchema);