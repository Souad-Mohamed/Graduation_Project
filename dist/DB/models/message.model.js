"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const messageSchema = new mongoose_1.default.Schema({
    chatID: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "Chat", required: true },
    senderID: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true, trim: true },
}, { timestamps: true });
const messageModel = mongoose_1.default.models.Message || mongoose_1.default.model("Message", messageSchema);
exports.default = messageModel;
