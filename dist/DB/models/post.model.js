"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostAllowCommentEnum = exports.PostAvaliabiltyEnum = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const mongoose_2 = require("mongoose");
var PostAvaliabiltyEnum;
(function (PostAvaliabiltyEnum) {
    PostAvaliabiltyEnum["public"] = "public";
    PostAvaliabiltyEnum["private"] = "private";
    PostAvaliabiltyEnum["friends"] = "friends";
})(PostAvaliabiltyEnum || (exports.PostAvaliabiltyEnum = PostAvaliabiltyEnum = {}));
var PostAllowCommentEnum;
(function (PostAllowCommentEnum) {
    PostAllowCommentEnum["allow"] = "allow";
    PostAllowCommentEnum["deny"] = "deny";
})(PostAllowCommentEnum || (exports.PostAllowCommentEnum = PostAllowCommentEnum = {}));
const PostSchema = new mongoose_1.default.Schema({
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
    avaliability: { type: String, enum: PostAvaliabiltyEnum, default: PostAvaliabiltyEnum.public },
    allowComment: { type: String, enum: PostAllowCommentEnum, default: PostAllowCommentEnum.allow },
    tags: { type: [mongoose_2.Schema.Types.ObjectId], ref: "User" },
    likes: { type: [mongoose_2.Schema.Types.ObjectId], ref: "User" },
    createdBy: { type: mongoose_2.Schema.Types.ObjectId, ref: "User" },
    deletedAt: { type: Date },
    deletedBy: { type: mongoose_2.Schema.Types.ObjectId, ref: "User" },
    restoredAt: { type: Date },
    restoredBy: { type: mongoose_2.Schema.Types.ObjectId, ref: "User" }
}, {
    timestamps: true,
    toJSON: {
        virtuals: true
    },
    toObject: {
        virtuals: true
    },
    strictQuery: true
});
PostSchema.pre(["find", "findOne"], function (next) {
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
PostSchema.virtual("comments", {
    ref: "Comment",
    localField: "_id",
    foreignField: "postId"
});
const userModel = mongoose_1.default.models.Post || mongoose_1.default.model("Post", PostSchema);
exports.default = userModel;
