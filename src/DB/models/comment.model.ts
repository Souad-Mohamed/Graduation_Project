import mongoose, { HydratedDocument, Types } from "mongoose";
import { Schema } from "mongoose";
import { IPost } from "./post.model";


export enum onModelEnum{
    Post="Post",
    Comment="Comment"
}

export interface IComment {
    content?: string,
    attachments?: string[],
    assetFolderId?: string,  // folder name اللى هخزن فى attachments 

    tags?: Schema.Types.ObjectId[],
    likes?: Schema.Types.ObjectId[],

    createdBy: Schema.Types.ObjectId,
    refId: Types.ObjectId
    // commentId: Types.ObjectId,
    onModel:{type:String,enum:onModelEnum},
    deletedAt: Date,
    deletedBy: Schema.Types.ObjectId,

    restoredAt: Date,
    restoredBy: Schema.Types.ObjectId


}

const commentSchema = new mongoose.Schema<IComment>({

    content: {
        type: String, minLength: 5, maxLength: 1000, required: function () {
            return this?.attachments?.length === 0
        }
    },
    attachments: {
        type: [String],
    },
    assetFolderId: {
        type: String,
    },
    refId: { type: Schema.Types.ObjectId, refPath: "onModelEnum" },
    onModel:{type:String,enum:onModelEnum},

    tags: { type: [Schema.Types.ObjectId], ref: "User" },
    likes: { type: [Schema.Types.ObjectId], ref: "User" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    deletedAt: { type: Date },
    deletedBy: { type: Schema.Types.ObjectId, ref: "User" },
    restoredAt: { type: Date },
    restoredBy: { type: Schema.Types.ObjectId, ref: "User" },
    // commentId: { type: Schema.Types.ObjectId, ref: "Comment" },
}, {
    timestamps: true,
    strictQuery: true,

    toJSON:{
        virtuals:true
    },
    toObject:{
        virtuals:true
    }
})

commentSchema.pre(["find", "findOne","findOneAndDelete","findOneAndUpdate"], function (next) {
    const query = this.getQuery()
    const { paranoid, ...rest } = query
    if (paranoid === false) {
        this.setQuery({ ...rest })
    } else {
        this.setQuery({ ...rest, deletedAt: { $exists: false } })
    }
    next()
})

commentSchema.virtual("replies",{
    ref:"Comment",
    localField:"_id",
    foreignField:"commentId"
})
const commentModel = mongoose.models.Comment || mongoose.model<IComment>("Comment", commentSchema)

export default commentModel