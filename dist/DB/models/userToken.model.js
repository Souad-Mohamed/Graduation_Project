"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const mongoose_2 = require("mongoose");
const userTokensSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_2.Schema.Types.ObjectId,
        ref: "Users",
    },
    tokenHash: { type: String },
    expiresAt: { type: Date },
    deviceInfo: { type: String },
});
const userTokenModel = mongoose_1.default.models.UserTokens ||
    mongoose_1.default.model("UserTokens", userTokensSchema);
exports.default = userTokenModel;
