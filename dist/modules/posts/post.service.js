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
exports.PostAvaliabilty = void 0;
const post_model_1 = __importStar(require("../../DB/models/post.model"));
const user_repository_1 = require("../../DB/repositories/user.repository");
const user_model_1 = __importStar(require("../../DB/models/user.model"));
const post_repository_1 = require("../../DB/repositories/post.repository");
const classError_1 = __importDefault(require("../../utils/classError"));
const s3_config_1 = require("../../utils/s3.config");
const uuid_1 = require("uuid");
const post_validation_1 = require("./post.validation");
const comment_repository_1 = require("../../DB/repositories/comment.repository");
const comment_model_1 = __importDefault(require("../../DB/models/comment.model"));
const graphql_1 = require("graphql");
const authentication_1 = require("../../middleware/authentication");
const geteway_1 = require("../getway/geteway");
const PostAvaliabilty = (req) => {
    return [
        { avaliability: post_model_1.PostAvaliabiltyEnum.public },
        { avaliability: post_model_1.PostAvaliabiltyEnum.private, createdBy: req.user?._id },
        { avaliability: post_model_1.PostAvaliabiltyEnum.friends, createdBy: { $in: [...req.user?.friends || [], req.user?._id] } }
    ];
};
exports.PostAvaliabilty = PostAvaliabilty;
class PostService {
    _userModel = new user_repository_1.userRepository(user_model_1.default);
    _postModel = new post_repository_1.PostRepository(post_model_1.default);
    _commentModel = new comment_repository_1.CommentRepository(comment_model_1.default);
    constructor() { }
    createPost = async (req, res, next) => {
        if (req?.body?.tags?.length && (await this._userModel.find({ filter: { _id: { $in: req.body.tags } } }))?.length !== req.body.tags.length) {
            return next(new classError_1.default(" invalid user id", 404));
        }
        const assetFolderId = (0, uuid_1.v4)();
        let attachments = [];
        if (req?.files?.length) {
            attachments = await (0, s3_config_1.uploadFiles)({
                files: req.files,
                path: `users/${req?.user?._id}/posts/${assetFolderId}`,
            });
        }
        const post = await this._postModel.create({
            ...req.body,
            attachments,
            assetFolderId,
            createdBy: req.user?._id,
        });
        if (!post) {
            await (0, s3_config_1.deleteFiles)({ urls: attachments || [] });
            return next(new classError_1.default("failed to create post", 500));
        }
        return res.status(201).json({ message: " created successfully", post });
    };
    likePost = async (req, res, next) => {
        const { postId } = req.params;
        const { action } = req.query;
        let updateQuery = { $addToSet: { likes: req.user?._id } };
        if (action === post_validation_1.actionType.unlike) {
            updateQuery = { $pull: { likes: req.user?._id } };
        }
        const post = await this._postModel.findOneAndUpdate({
            _id: postId,
            $or: [
                { avaliability: post_model_1.PostAvaliabiltyEnum.public },
                { avaliability: post_model_1.PostAvaliabiltyEnum.private, createdBy: req.user?._id },
                { avaliability: post_model_1.PostAvaliabiltyEnum.friends, createdBy: { $in: [...req.user?.friends || [], req.user?._id] } }
            ]
        }, updateQuery, { new: true });
        if (!post) {
            return next(new classError_1.default("post not found", 404));
        }
        return res.status(201).json({ message: "liked successfully", post });
    };
    updatePost = async (req, res, next) => {
        const { postId } = req.params;
        const post = await this._postModel.findOne({
            _id: postId,
            createdBy: req.user?._id, paranoid: false
        });
        if (!post) {
            return next(new classError_1.default("post not found or not created by you", 404));
        }
        if (req?.body?.content) {
            post.content = req.body.content;
        }
        if (req?.body?.avaliability) {
            post.avaliability = req.body.avaliability;
        }
        if (req?.body?.allowComment) {
            post.allowComment = req.body.allowComment;
        }
        if (req?.files?.length) {
            await (0, s3_config_1.deleteFiles)({ urls: post.attachments || [] });
            post.attachments = await (0, s3_config_1.uploadFiles)({
                files: req.files,
                path: `users/${req?.user?._id}/posts/${post.assetFolderId}`,
            });
        }
        if (req?.body?.tags?.length) {
            if (req?.body?.tags?.length && (await this._userModel.find({ filter: { _id: { $in: req.body.tags } } }))?.length !== req.body.tags.length) {
                return next(new classError_1.default(" invalid user id", 404));
            }
            post.tags = req.body.tags;
        }
        await post.save();
        return res.status(201).json({ message: "updated successfully", post });
    };
    getPost = async (req, res, next) => {
        let { page, limit = 5 } = req.query;
        const posts = await this._postModel.find({
            filter: {}, options: {
                populate: [
                    {
                        path: "comments",
                    }
                ],
            }
        });
        return res.status(200).json({ message: "success", posts });
    };
    freezePost = async (req, res, next) => {
        const { postId, userId } = req.params;
        if (userId && req?.user?.role !== user_model_1.roleType.admin) {
            return next(new classError_1.default("user not authorized", 401));
        }
        const post = await this._postModel.findOneAndUpdate({ _id: postId, createdBy: userId || req.user?._id }, {
            deletedAt: new Date(),
            deletedBy: req.user?._id,
        });
        if (!post) {
            return next(new classError_1.default("post not found or not created by you", 404));
        }
        return res.status(200).json({ message: "freezed successfully", post });
    };
    hardDeletePost = async (req, res, next) => {
        const { postId, userId } = req.params;
        if (userId && req?.user?.role !== user_model_1.roleType.admin) {
            return next(new classError_1.default("user not authorized", 401));
        }
        const post = await this._postModel.findOneAndDelete({ _id: postId, createdBy: userId || req.user?._id });
        if (!post) {
            return next(new classError_1.default("post not found or not created by you", 404));
        }
        const comment = await this._commentModel.find({ filter: { refId: postId } });
        const reply = comment?.map((v) => v._id);
        await this._commentModel.deleteMany({ refId: postId });
        await this._commentModel.deleteMany({ refId: { $in: reply } });
        return res.status(200).json({ message: "Deleted successfully" });
    };
    getPostById = async (req, res, next) => {
        const { postId } = req.params;
        const user = await this._userModel.findOne({ _id: req.user?._id }, { blockedBy: 1, blockedUsers: 1 });
        const post = await this._postModel.findOne({
            _id: postId,
            $or: (0, exports.PostAvaliabilty)(req),
            createdBy: { $nin: [user?.blockedUsers, user?.blockedBy] }
        });
        if (!post) {
            throw new classError_1.default("post not found or blocked", 404);
        }
        return res.status(200).json({ message: "success", post });
    };
    getPostsGQL = async (parent, args) => {
        const post = await this._postModel.find({ filter: {} });
    };
    likePostGQL = async (parent, args, context) => {
        const { user } = await (0, authentication_1.AuthenticationGQL)(context.req.headers.authorization);
        const { postId, action } = args;
        let updateQuery = { $addToSet: { likes: user?._id } };
        const post = await this._postModel.findOne({ _id: postId });
        if (action === post_validation_1.actionType.unlike) {
            updateQuery = { $pull: { likes: user?._id } };
        }
        const posts = await this._postModel.findOneAndUpdate({
            _id: postId,
            $or: [
                { avaliability: post_model_1.PostAvaliabiltyEnum.public },
                { avaliability: post_model_1.PostAvaliabiltyEnum.private, createdBy: context.user?._id },
                { avaliability: post_model_1.PostAvaliabiltyEnum.friends, createdBy: { $in: [...context.user?.friends || [], context.user?._id] } }
            ]
        }, updateQuery, { new: true });
        (0, geteway_1.getIo)().to(geteway_1.connectionSockets.get(user?._id.toString())).emit("likePost", { postId, action });
        if (!posts) {
            throw new graphql_1.GraphQLError("post not found");
        }
        return posts;
    };
}
exports.default = new PostService();
