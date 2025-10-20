import z from "zod";
import { PostAllowCommentEnum, PostAvaliabiltyEnum } from "../../DB/models/post.model";
import mongoose from "mongoose";
import { generalRules } from "../../utils/generalRules";

export enum actionType {
    like = "like",
    unlike = "unlike"
}


export const createPostSchema = {
    body: z.strictObject({
        content: z.string().min(1).max(1000).optional(),
        attachments: z.array(generalRules.file).optional(),
        assetFolderId: z.string().optional(),
        allowComment: z.enum(PostAllowCommentEnum).default(PostAllowCommentEnum.allow).optional(),
        avaliability: z.enum(PostAvaliabiltyEnum).default(PostAvaliabiltyEnum.public).optional(),
        tags: z.array(generalRules.id).refine((data) => {
            return data.every((item) => {
                return new Set(data).size === data.length
            })
        }, { message: "duplicate tag id" }).optional(),
    }).superRefine((data, ctx) => {
        if (!data.content && !data.attachments?.length) {
            ctx.addIssue({
                code: "custom",
                path: ["content"],
                message: "content or attachments is required"
            })
        }
    })
}

export const likePostSchema = {
    params: z.strictObject({
        postId: generalRules.id
    }),
    query: z.strictObject({
        action: z.enum(actionType).default(actionType.like)
    })
}

export const updatePostSchema = {
    body: z.strictObject({
        content: z.string().min(1).max(1000).optional(),
        attachments: z.array(generalRules.file).optional(),
        assetFolderId: z.string().optional(),
        allowComment: z.enum(PostAllowCommentEnum).default(PostAllowCommentEnum.allow).optional(),
        avaliability: z.enum(PostAvaliabiltyEnum).default(PostAvaliabiltyEnum.public).optional(),
        tags: z.array(generalRules.id).refine((data) => {
            return data.every((item) => {
                return new Set(data).size === data.length
            })
        }, { message: "duplicate tag id" }).optional(),
    }).superRefine((data, ctx) => {
        if (!Object.values(data).length) {
            ctx.addIssue({
                code: "custom",
                message: "content or attachments is required"
            })
        }
    }),
    params: z.strictObject({
        postId: generalRules.id
    })
}

export const freezePostSchema = {
    params: z.strictObject({
        postId: generalRules.id,
        userId: generalRules.id.optional()
    }),

}

export const deletePostSchema = {
    params: freezePostSchema.params.extend({})
}
export type likePostSchemaType = z.infer<typeof likePostSchema.params>
export type likePostSchemaTypequery = z.infer<typeof likePostSchema.query>
export type updatePostSchemaType = z.infer<typeof updatePostSchema.params>
export type freezePostSchemaType = z.infer<typeof freezePostSchema.params>
export type deletePostSchemaType = z.infer<typeof deletePostSchema.params>
