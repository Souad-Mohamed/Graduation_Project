"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const mongoose_2 = require("mongoose");
const seekerExperiencesSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_2.Schema.Types.ObjectId,
        ref: "User",
    },
    jobId: {
        type: mongoose_2.Schema.Types.ObjectId,
        ref: "Jobs",
    },
    place: { type: String, required: true },
    duration: { type: String, required: true },
});
const seekerExperiencesModel = mongoose_1.default.models.SeekerExperiences ||
    mongoose_1.default.model("SeekerExperiences", seekerExperiencesSchema);
exports.default = seekerExperiencesModel;
