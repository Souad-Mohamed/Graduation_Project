"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const employerSchema = new mongoose_1.default.Schema({
    userID: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "User", required: true },
    bio: { type: String, trim: true },
    is_verified: { type: Boolean, default: false },
}, { timestamps: true });
const employerModel = mongoose_1.default.models.Employer || mongoose_1.default.model("Employer", employerSchema);
exports.default = employerModel;
