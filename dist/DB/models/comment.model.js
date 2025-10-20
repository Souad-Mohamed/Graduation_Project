"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.onModelEnum = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const mongoose_2 = require("mongoose");
var onModelEnum;
(function (onModelEnum) {
    onModelEnum["Post"] = "Post";
    onModelEnum["Comment"] = "Comment";
})(onModelEnum || (exports.onModelEnum = onModelEnum = {}));
const commentSchema = new mongoose_1.default.Schema({
    content: {
        type: String, minLength: 5, maxLength: 1000, required: function () {
            return this?.attachments?.length === 0;
        }
    },
    attachments: {
        type: [String],
    },
    assetFolderId: {
        type: String,
    },
    refId: { type: mongoose_2.Schema.Types.ObjectId, refPath: "onModelEnum" },
    onModel: { type: String, enum: onModelEnum },
    tags: { type: [mongoose_2.Schema.Types.ObjectId], ref: "User" },
    likes: { type: [mongoose_2.Schema.Types.ObjectId], ref: "User" },
    createdBy: { type: mongoose_2.Schema.Types.ObjectId, ref: "User" },
    deletedAt: { type: Date },
    deletedBy: { type: mongoose_2.Schema.Types.ObjectId, ref: "User" },
    restoredAt: { type: Date },
    restoredBy: { type: mongoose_2.Schema.Types.ObjectId, ref: "User" },
}, {
    timestamps: true,
    strictQuery: true,
    toJSON: {
        virtuals: true
    },
    toObject: {
        virtuals: true
    }
});
commentSchema.pre(["find", "findOne", "findOneAndDelete", "findOneAndUpdate"], function (next) {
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
commentSchema.virtual("replies", {
    ref: "Comment",
    localField: "_id",
    foreignField: "commentId"
});
const commentModel = mongoose_1.default.models.Comment || mongoose_1.default.model("Comment", commentSchema);
exports.default = commentModel;
