"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.chatbotModel = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const chatbotSchema = new mongoose_1.default.Schema({
    phone: String,
    answers: { type: Object, default: {} },
    step: { type: Number, default: 0 },
}, { timestamps: true });
exports.chatbotModel = mongoose_1.default.models.chatbotModel || mongoose_1.default.model("Chatbot", chatbotSchema);
