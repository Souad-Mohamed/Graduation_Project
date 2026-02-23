"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const jobsSchema = new mongoose_1.default.Schema({
    jobName: { type: String, required: true, trim: true, lowercase: true },
});
const jobsModel = mongoose_1.default.models.Jobs || mongoose_1.default.model("Jobs", jobsSchema);
exports.default = jobsModel;
