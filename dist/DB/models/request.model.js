"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestStatus = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
var RequestStatus;
(function (RequestStatus) {
    RequestStatus["pending"] = "pending";
    RequestStatus["underReview"] = "underReview";
    RequestStatus["inProgress"] = "inProgress";
    RequestStatus["completed"] = "completed";
    RequestStatus["canceled"] = "canceled";
})(RequestStatus || (exports.RequestStatus = RequestStatus = {}));
const requestSchema = new mongoose_1.default.Schema({
    clientID: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "User", required: true },
    jobID: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    location: { type: String, required: true },
    requestStatus: { type: String, enum: RequestStatus }
}, { timestamps: true });
const requestModel = mongoose_1.default.models.Request || mongoose_1.default.model("Request", requestSchema);
exports.default = requestModel;
