"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const post_model_1 = __importStar(require("../../DB/models/post.model"));
const user_repository_1 = require("../../DB/repositories/user.repository");
const user_model_1 = __importStar(require("../../DB/models/user.model"));
const post_repository_1 = require("../../DB/repositories/post.repository");
const classError_1 = __importDefault(require("../../utils/classError"));
const s3_config_1 = require("../../utils/s3.config");
const uuid_1 = require("uuid");
const comment_repository_1 = require("../../DB/repositories/comment.repository");
const comment_model_1 = __importStar(require("../../DB/models/comment.model"));
const post_service_1 = require("../posts/post.service");
const event_1 = require("../../utils/event");
class CommentService {
    _userModel = new user_repository_1.userRepository(user_model_1.default);
    _postModel = new post_repository_1.PostRepository(post_model_1.default);
    _commentModel = new comment_repository_1.CommentRepository(comment_model_1.default);
    constructor() { }
    createComment = async (req, res, next) => {
        const { postId, commentId } = req.params;
        let { content, attachments, tags, onModel } = req.body;
        let doc = null;
        if (commentId || onModel == comment_model_1.onModelEnum.Comment) {
            const comment = await this._commentModel.findOne({
                _id: commentId,
                refId: postId
            }, undefined, {
                populate: {
                    path: "refId",
                    match: {
                        allowComment: post_model_1.PostAllowCommentEnum.allow,
                        $or: (0, post_service_1.PostAvaliabilty)(req)
                    }
                }
            });
            if (!comment?.refId) {
                return next(new classError_1.default("comment not found or onModel is not valid", 404));
            }
            doc = comment;
        }
        else if (onModel == comment_model_1.onModelEnum.Post) {
            if (commentId) {
                return next(new classError_1.default("commentId not allowed", 404));
            }
            doc = await this._postModel.findOne({
                _id: postId, allowComment: post_model_1.PostAllowCommentEnum.allow,
                $or: (0, post_service_1.PostAvaliabilty)(req)
            });
            if (!doc) {
                return next(new classError_1.default("post not found or onModel is not valid", 404));
            }
        }
        let taggedUsers = [];
        if (tags?.length) {
            taggedUsers = await this._userModel.find({ filter: { _id: { $in: tags } }, select: { email: 1, fName: 1 } });
            if (taggedUsers.length !== tags.length) {
                return next(new classError_1.default("invalid user id in tags", 404));
            }
        }
        event_1.eventEmitter.emit("notify tag", { postId, taggedUsers });
        const assetFolderId = (0, uuid_1.v4)();
        if (req?.files?.length) {
            attachments = await (0, s3_config_1.uploadFiles)({
                files: req.files,
                path: `users/${doc?.createdBy}/posts/${doc?.assetFolderId}/comments/${assetFolderId}`,
            });
        }
        const comment = await this._commentModel.create({
            ...req.body,
            attachments,
            assetFolderId,
            createdBy: req.user?._id,
            refId: doc?._id,
            onModel,
        });
        if (!comment) {
            await (0, s3_config_1.deleteFiles)({ urls: attachments });
            return next(new classError_1.default("failed to create comment", 500));
        }
        return res.status(201).json({ message: " created successfully", comment });
    };
    freezeComment = async (req, res, next) => {
        const { postId, commentId } = req.params;
        if (req?.user?.role !== user_model_1.roleType.admin &&
            req?.user?.role !== user_model_1.roleType.superAdmin &&
            !await this._commentModel.findOne({ _id: commentId, createdBy: req.user?._id })) {
            return next(new classError_1.default("user not authorized", 401));
        }
        const post = await this._postModel.findOne({
            _id: postId,
        });
        if (!post) {
            return next(new classError_1.default("post not found", 404));
        }
        const comment = await this._commentModel.findOneAndUpdate({
            _id: commentId,
        }, {
            deletedAt: new Date(),
            deletedBy: req.user?._id
        });
        if (!comment) {
            return next(new classError_1.default("comment not found or not created by you", 404));
        }
        const reply = await this._commentModel.updateMany({ refId: commentId }, { deletedAt: new Date(), deletedBy: req.user?._id });
        return res.status(200).json({ message: "freezed successfully", comment });
    };
    hardDeleteComment = async (req, res, next) => {
        const { commentId, postId } = req.params;
        const post = await this._postModel.findOne({
            _id: postId,
        });
        if (!post) {
            return next(new classError_1.default("post not found", 404));
        }
        let comment = null;
        if (req.user?.role === user_model_1.roleType.admin || req.user?.role === user_model_1.roleType.superAdmin) {
            comment = await this._commentModel.findOne({ _id: commentId });
        }
        else {
            comment = await this._commentModel.findOne({
                _id: commentId,
                createdBy: req.user?._id,
            });
        }
        if (!comment) {
            return next(new classError_1.default("comment not found or not created by you", 404));
        }
        await this._commentModel.deleteOne({ _id: commentId });
        await this._commentModel.deleteMany({ refId: commentId });
        return res.status(200).json({ message: "Deleted successfully" });
    };
    updateComment = async (req, res, next) => {
        const { postId, commentId } = req.params;
        const post = await this._postModel.findOne({ _id: postId, deletedAt: { $exists: false } });
        if (!post) {
            return next(new classError_1.default("Post Not Found Or Frozen", 404));
        }
        const comment = await this._commentModel.findOne({
            _id: commentId,
            createdBy: req.user?._id,
            deletedAt: { $exists: false }
        });
        if (!comment) {
            return next(new classError_1.default("Comment Not Found Or Frozen", 404));
        }
        if (req?.body?.content) {
            comment.content = req?.body?.content;
        }
        let taggedUsers = [];
        if (req?.body?.tags?.length) {
            taggedUsers = await this._userModel.find({ filter: { _id: { $in: req.body.tags } }, select: { email: 1, fName: 1 } });
            if (taggedUsers.length !== req.body.tags.length) {
                return next(new classError_1.default("invalid user id in tags", 404));
            }
        }
        event_1.eventEmitter.emit("notify tag", { postId, taggedUsers });
        const assetFolderId = (0, uuid_1.v4)();
        if (req?.files?.length) {
            comment.attachments = await (0, s3_config_1.uploadFiles)({
                files: req.files,
                path: `users/${req?.user?._id}/posts/${postId}/comments/${assetFolderId}`,
            });
        }
        await comment.save();
        return res.status(200).json({ message: "Comment Updated", comment });
    };
    getCommentById = async (req, res, next) => {
        const { commentId, postId } = req.params;
        if (!await this._postModel.findOne({ _id: postId, $or: (0, post_service_1.PostAvaliabilty)(req),
            createdBy: { $nin: [req.user?.blockedUsers, req.user?.blockedBy] }
        })) {
            return next(new classError_1.default("post not found or not created by you", 404));
        }
        const comment = await this._commentModel.findOne({ _id: commentId, refId: postId });
        if (!comment) {
            return next(new classError_1.default("comment not found or not created by you", 404));
        }
        return res.status(200).json({ message: "success", comment });
    };
    getCommentWithReply = async (req, res, next) => {
        const { commentId, postId } = req.params;
        if (!await this._postModel.findOne({ _id: postId, $or: (0, post_service_1.PostAvaliabilty)(req),
            createdBy: { $nin: [req.user?.blockedUsers, req.user?.blockedBy] }
        })) {
            return next(new classError_1.default("post not found or not created by you", 404));
        }
        const comment = await this._commentModel.findOne({ _id: commentId, refId: postId });
        if (!comment) {
            return next(new classError_1.default("comment not found or not created by you", 404));
        }
        const reply = await this._commentModel.find({ filter: { refId: commentId } });
        return res.status(200).json({ message: "success", CommentWithReply: { comment, reply } });
    };
}
exports.default = new CommentService();
