"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const userVerificationSchema = new mongoose_1.default.Schema({
    userID: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "User", required: true },
    nationalID: { type: String, required: true },
    nationalIDImage: { type: String, required: true },
}, { timestamps: true });
const userVerificationModel = mongoose_1.default.models.UserVerification || mongoose_1.default.model("UserVerification", userVerificationSchema);
exports.default = userVerificationModel;
