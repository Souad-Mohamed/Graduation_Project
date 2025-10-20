"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePostSchema = exports.freezePostSchema = exports.updatePostSchema = exports.likePostSchema = exports.createPostSchema = exports.actionType = void 0;
const zod_1 = __importDefault(require("zod"));
const post_model_1 = require("../../DB/models/post.model");
const generalRules_1 = require("../../utils/generalRules");
var actionType;
(function (actionType) {
    actionType["like"] = "like";
    actionType["unlike"] = "unlike";
})(actionType || (exports.actionType = actionType = {}));
exports.createPostSchema = {
    body: zod_1.default.strictObject({
        content: zod_1.default.string().min(1).max(1000).optional(),
        attachments: zod_1.default.array(generalRules_1.generalRules.file).optional(),
        assetFolderId: zod_1.default.string().optional(),
        allowComment: zod_1.default.enum(post_model_1.PostAllowCommentEnum).default(post_model_1.PostAllowCommentEnum.allow).optional(),
        avaliability: zod_1.default.enum(post_model_1.PostAvaliabiltyEnum).default(post_model_1.PostAvaliabiltyEnum.public).optional(),
        tags: zod_1.default.array(generalRules_1.generalRules.id).refine((data) => {
            return data.every((item) => {
                return new Set(data).size === data.length;
            });
        }, { message: "duplicate tag id" }).optional(),
    }).superRefine((data, ctx) => {
        if (!data.content && !data.attachments?.length) {
            ctx.addIssue({
                code: "custom",
                path: ["content"],
                message: "content or attachments is required"
            });
        }
    })
};
exports.likePostSchema = {
    params: zod_1.default.strictObject({
        postId: generalRules_1.generalRules.id
    }),
    query: zod_1.default.strictObject({
        action: zod_1.default.enum(actionType).default(actionType.like)
    })
};
exports.updatePostSchema = {
    body: zod_1.default.strictObject({
        content: zod_1.default.string().min(1).max(1000).optional(),
        attachments: zod_1.default.array(generalRules_1.generalRules.file).optional(),
        assetFolderId: zod_1.default.string().optional(),
        allowComment: zod_1.default.enum(post_model_1.PostAllowCommentEnum).default(post_model_1.PostAllowCommentEnum.allow).optional(),
        avaliability: zod_1.default.enum(post_model_1.PostAvaliabiltyEnum).default(post_model_1.PostAvaliabiltyEnum.public).optional(),
        tags: zod_1.default.array(generalRules_1.generalRules.id).refine((data) => {
            return data.every((item) => {
                return new Set(data).size === data.length;
            });
        }, { message: "duplicate tag id" }).optional(),
    }).superRefine((data, ctx) => {
        if (!Object.values(data).length) {
            ctx.addIssue({
                code: "custom",
                message: "content or attachments is required"
            });
        }
    }),
    params: zod_1.default.strictObject({
        postId: generalRules_1.generalRules.id
    })
};
exports.freezePostSchema = {
    params: zod_1.default.strictObject({
        postId: generalRules_1.generalRules.id,
        userId: generalRules_1.generalRules.id.optional()
    }),
};
exports.deletePostSchema = {
    params: exports.freezePostSchema.params.extend({})
};
