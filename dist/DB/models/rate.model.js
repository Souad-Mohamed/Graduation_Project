"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const ratingSchema = new mongoose_1.default.Schema({
    requestID: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "Request", required: true },
    reviewerID: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "User", required: true },
    reviewedID: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true },
}, { timestamps: true });
const ratingModel = mongoose_1.default.models.Rating || mongoose_1.default.model("Rating", ratingSchema);
exports.default = ratingModel;
