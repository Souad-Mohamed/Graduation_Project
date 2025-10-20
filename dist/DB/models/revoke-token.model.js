"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const RevokeTokenSchema = new mongoose_1.default.Schema({
    tokenId: {
        type: String,
        required: true
    },
    userId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: true,
        ref: "User"
    },
    expireAt: {
        type: Date,
        required: true
    }
}, {
    timestamps: true,
});
const revokeTokenModel = mongoose_1.default.models.RevokeToken || mongoose_1.default.model('RevokeToken', RevokeTokenSchema);
exports.default = revokeTokenModel;
