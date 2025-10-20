"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCommentSchema = exports.hardDeleteCommentSchema = exports.freezeCommentSchema = exports.createCommentSchema = void 0;
const zod_1 = require("zod");
const generalRules_1 = require("../../utils/generalRules");
const comment_model_1 = require("../../DB/models/comment.model");
exports.createCommentSchema = {
    params: zod_1.z.strictObject({
        postId: generalRules_1.generalRules.id,
        commentId: generalRules_1.generalRules.id.optional()
    }),
    body: zod_1.z.strictObject({
        content: zod_1.z.string().min(1).max(1000).optional(),
        attachments: zod_1.z.array(generalRules_1.generalRules.file).optional(),
        assetFolderId: zod_1.z.string().optional(),
        onModel: zod_1.z.enum(comment_model_1.onModelEnum).optional(),
        tags: zod_1.z.array(generalRules_1.generalRules.id).refine((data) => {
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
exports.freezeCommentSchema = {
    params: zod_1.z.strictObject({
        commentId: generalRules_1.generalRules.id,
        postId: generalRules_1.generalRules.id.optional()
    })
};
exports.hardDeleteCommentSchema = {
    params: zod_1.z.strictObject({
        commentId: generalRules_1.generalRules.id,
        postId: generalRules_1.generalRules.id.optional()
    })
};
exports.updateCommentSchema = {
    params: zod_1.z.strictObject({
        commentId: generalRules_1.generalRules.id,
        postId: generalRules_1.generalRules.id.optional()
    }),
    body: zod_1.z.strictObject({
        content: zod_1.z.string().min(1).max(1000).optional(),
        attachments: zod_1.z.array(generalRules_1.generalRules.file).optional(),
        assetFolderId: zod_1.z.string().optional(),
        onModel: zod_1.z.enum(comment_model_1.onModelEnum).optional(),
        tags: zod_1.z.array(generalRules_1.generalRules.id).refine((data) => {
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
