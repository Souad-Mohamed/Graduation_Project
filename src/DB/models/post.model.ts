import mongoose from "mongoose";
import { Schema } from "mongoose";


export enum PostAvaliabiltyEnum {
    public = "public",
    private = "private",
    friends = "friends"
}

export enum PostAllowCommentEnum {
    allow = "allow",
    deny = "deny",

}

export interface IPost {
    content?: string,
    attachments?: string[],
    assetFolderId?: string,  // folder name اللى هخزن فى attachments 

    avaliability?: PostAvaliabiltyEnum,
    allowComment?: PostAllowCommentEnum,

    tags?: Schema.Types.ObjectId[],
    likes?: Schema.Types.ObjectId[],

    createdBy: Schema.Types.ObjectId,

    deletedAt: Date,
    deletedBy: Schema.Types.ObjectId,

    restoredAt: Date,
    restoredBy: Schema.Types.ObjectId


}

const PostSchema = new mongoose.Schema<IPost>({
    
    content:{
        type:String ,minLength :5,maxLength:1000, required:function (){
            return this?.attachments?.length === 0
        }
    },
    attachments:{
        type:[String],
    },
    assetFolderId:{
        type:String,
    },
    avaliability:{type:String, enum:PostAvaliabiltyEnum, default:PostAvaliabiltyEnum.public},
    allowComment:{type:String, enum:PostAllowCommentEnum, default:PostAllowCommentEnum.allow},
    tags:{type:[Schema.Types.ObjectId], ref:"User"},
    likes:{type:[Schema.Types.ObjectId], ref:"User"},
    createdBy:{type:Schema.Types.ObjectId, ref:"User"},
    deletedAt:{type:Date},
    deletedBy:{type:Schema.Types.ObjectId, ref:"User"},
    restoredAt:{type:Date},
    restoredBy:{type:Schema.Types.ObjectId, ref:"User"}

}, {
    timestamps: true,
    toJSON:{
        virtuals:true
    },
    toObject:{
        virtuals:true
    }
,strictQuery:true
})

PostSchema.pre(["find","findOne"],function(next){
  const query = this.getQuery()
 const {paranoid,...rest}=query
 if(paranoid===false){
    this.setQuery({...rest})
 }else{
    this.setQuery({...rest,deletedAt:{$exists:false}})
 }
 next()
})

PostSchema.virtual("comments",{
    ref:"Comment",
    localField:"_id",
    foreignField:"postId"
})

const userModel = mongoose.models.Post || mongoose.model<IPost>("Post", PostSchema)

export default userModel