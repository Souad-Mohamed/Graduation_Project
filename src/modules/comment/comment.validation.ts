import { z } from "zod";
import { PostAllowCommentEnum, PostAvaliabiltyEnum } from "../../DB/models/post.model";
import mongoose from "mongoose";
import { generalRules } from "../../utils/generalRules";
import { onModelEnum } from "../../DB/models/comment.model";





export const createCommentSchema={
    params:z.strictObject({
        postId:generalRules.id,
        commentId:generalRules.id.optional()
    }),
    body:z.strictObject({
        content:z.string().min(1).max(1000).optional(),
        attachments:z.array(generalRules.file).optional(),
        assetFolderId:z.string().optional(),
        onModel:z.enum(onModelEnum).optional(),
        tags:z.array(generalRules.id).refine((data)=>{
            return data.every((item)=>{
               return new Set(data).size === data.length
            })
        },{message:"duplicate tag id"}).optional(),
    }).superRefine((data,ctx)=>{
        if(!data.content && !data.attachments?.length){
            ctx.addIssue({
                code:"custom",
                path:["content"],
                message:"content or attachments is required"
            })
        }
    })
}

export const freezeCommentSchema={
    params:z.strictObject({
        commentId:generalRules.id,
        postId:generalRules.id.optional()
    })
}

export const hardDeleteCommentSchema={
    params:z.strictObject({
        commentId:generalRules.id,
        postId:generalRules.id.optional()

    })
}

export const updateCommentSchema={
    params:z.strictObject({
        commentId:generalRules.id,
        postId:generalRules.id.optional()
    }),
    body:z.strictObject({
        content:z.string().min(1).max(1000).optional(),
        attachments:z.array(generalRules.file).optional(),
        assetFolderId:z.string().optional(),
        onModel:z.enum(onModelEnum).optional(),
        tags:z.array(generalRules.id).refine((data)=>{
            return data.every((item)=>{
               return new Set(data).size === data.length
            })
        },{message:"duplicate tag id"}).optional(),
    }).superRefine((data,ctx)=>{
        if(!data.content && !data.attachments?.length){
            ctx.addIssue({
                code:"custom",
                path:["content"],
                message:"content or attachments is required"
            })
        }
    })
}

export type freezeCommentSchemaType= z.infer<typeof freezeCommentSchema.params>
export type hardDeleteCommentSchemaType= z.infer<typeof hardDeleteCommentSchema.params>
