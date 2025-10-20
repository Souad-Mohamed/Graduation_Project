"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const mongoose_2 = require("mongoose");
const friendRequestSchema = new mongoose_1.default.Schema({
    createdBy: { type: mongoose_2.Schema.Types.ObjectId, ref: "User" },
    sendTo: { type: mongoose_2.Schema.Types.ObjectId, ref: "User" },
    acceptedAt: { type: Date },
}, {
    timestamps: true,
    strictQuery: true,
});
friendRequestSchema.pre(["find", "findOne", "findOneAndDelete", "findOneAndUpdate"], function (next) {
    const query = this.getQuery();
    const { paranoid, ...rest } = query;
    if (paranoid === false) {
        this.setQuery({ ...rest });
    }
    else {
        this.setQuery({ ...rest, deletedAt: { $exists: false } });
    }
    next();
});
const friendRequestModel = mongoose_1.default.models.friendRequest || mongoose_1.default.model("friendRequest", friendRequestSchema);
exports.default = friendRequestModel;
