import { NextFunction, Request, Response } from "express"
import postModel, { IPost, PostAllowCommentEnum, PostAvaliabiltyEnum } from "../../DB/models/post.model"
import { userRepository } from "../../DB/repositories/user.repository"
import userModel, { roleType } from "../../DB/models/user.model"
import { PostRepository } from "../../DB/repositories/post.repository"
import AppError from "../../utils/classError"
import { deleteFiles, uploadFiles } from "../../utils/s3.config"
import { v4 as uuidv4 } from "uuid"
import { CommentRepository } from "../../DB/repositories/comment.repository"
import commentModel, { IComment, onModelEnum,  } from "../../DB/models/comment.model"
import { HydratedDocument } from "mongoose"
import { PostAvaliabilty } from "../posts/post.service"
import { freezeCommentSchemaType, hardDeleteCommentSchemaType } from "./comment.validation"
import { eventEmitter } from "../../utils/event"


class CommentService {


  private _userModel = new userRepository(userModel)
  private _postModel = new PostRepository(postModel)
  private _commentModel = new CommentRepository(commentModel)
  constructor() { }
  //  create comment
  createComment = async (req: Request, res: Response, next: NextFunction) => {
    const { postId, commentId } = req.params as unknown as { postId: string, commentId: string }
    let { content, attachments, tags,onModel } = req.body
    let doc: HydratedDocument<IPost | IComment> | null = null
    if (commentId || onModel == onModelEnum.Comment) {
      const comment = await this._commentModel.findOne(
        {
          _id: commentId,
          refId: postId
        },
        undefined,
        {
          populate: {
            path: "refId",
            match: {
              allowComment: PostAllowCommentEnum.allow,
              $or: PostAvaliabilty(req)
            }
          }
        })
      if (!comment?.refId) {
        return next(new AppError("comment not found or onModel is not valid", 404))
      }
      doc = comment
    } else if (onModel == onModelEnum.Post) {
      if(commentId){
        return next(new AppError("commentId not allowed", 404))
      }
      doc = await this._postModel.findOne(
        {
          _id: postId, allowComment: PostAllowCommentEnum.allow,
          $or: PostAvaliabilty(req)
        })
      if (!doc) {
        return next(new AppError("post not found or onModel is not valid", 404))
      }
    }

    // if (req?.body?.tags?.length && (await this._userModel.find({ filter: { _id: { $in: req.body.tags } } })).length !== req.body.tags.length) {
    //   return next(new AppError(" invalid user id", 404))
    // }

    let taggedUsers:any = []
    if (tags?.length) {
      taggedUsers = await this._userModel.find({filter:{ _id: { $in: tags } },select:{email:1,fName:1}})
      if (taggedUsers.length !== tags.length) {
        return next(new AppError("invalid user id in tags", 404))
      }
    }

    eventEmitter.emit("notify tag",{postId,taggedUsers})
    const assetFolderId = uuidv4()
    if (req?.files?.length) {
      attachments = await uploadFiles({
        files: req.files as Express.Multer.File[],
        path: `users/${doc?.createdBy}/posts/${doc?.assetFolderId}/comments/${assetFolderId}`,

      })
    }
    const comment = await this._commentModel.create({
      ...req.body,
      attachments,
      assetFolderId,
      createdBy: req.user?._id,
      refId: doc?._id,
      onModel,
    })
    if (!comment) {
      await deleteFiles({ urls: attachments })
      return next(new AppError("failed to create comment", 500))
    }
    return res.status(201).json({ message: " created successfully", comment })
  }

// _____________freezeComment_________________
  freezeComment=async (req: Request, res: Response, next: NextFunction) => {
  const {postId,commentId}:freezeCommentSchemaType=req.params as unknown as freezeCommentSchemaType
  if( req?.user?.role !== roleType.admin &&
    req?.user?.role !== roleType.superAdmin &&
    !await this._commentModel.findOne({ _id: commentId, createdBy: req.user?._id })){
    return next(new AppError("user not authorized",401))
  }
const post=await this._postModel.findOne({
    _id:postId,
})
 if(!post){
    return next(new AppError("post not found",404))
 }
 const comment=await this._commentModel.findOneAndUpdate({
    _id:commentId,
   
 },
 {
    deletedAt:new Date(),
    deletedBy:req.user?._id
 })
 if(!comment){
    return next(new AppError("comment not found or not created by you",404))
 }
 const reply=await this._commentModel.updateMany({refId:commentId},{deletedAt:new Date(),deletedBy:req.user?._id})
  return res.status(200).json({message:"freezed successfully",comment})
  }


// _____________hardDeleteComment_________________
  hardDeleteComment = async (req: Request, res: Response, next: NextFunction) => {
      const { commentId,postId }:hardDeleteCommentSchemaType = req.params as unknown as hardDeleteCommentSchemaType 
      const post=await this._postModel.findOne({
        _id:postId,
      })
      if(!post){
        return next(new AppError("post not found",404))
      }
      let comment:HydratedDocument<IComment> | null = null
      if (req.user?.role === roleType.admin || req.user?.role === roleType.superAdmin) {
        comment = await this._commentModel.findOne({_id:commentId})
      } else {
        comment = await this._commentModel.findOne({
          _id: commentId,
          createdBy: req.user?._id,
        })
  
      
    }
    if(!comment){
      return next(new AppError("comment not found or not created by you",404))
    }
    await this._commentModel.deleteOne({ _id: commentId })
      await this._commentModel.deleteMany({ refId: commentId })
      return res.status(200).json({ message: "Deleted successfully" })
}


// _____________updateComment_________________
updateComment = async (req: Request, res: Response, next: NextFunction) => {
  const { postId, commentId } = req.params

  const post = await this._postModel.findOne({ _id: postId, deletedAt: { $exists: false } })
  if (!post) {
      return next(new AppError("Post Not Found Or Frozen",404))
  }

  const comment = await this._commentModel.findOne({
      _id: commentId,
      createdBy: req.user?._id,
      deletedAt: { $exists: false }
  })
  if (!comment) {
      return next(new AppError("Comment Not Found Or Frozen",404))
  }
  if (req?.body?.content) {
      comment.content = req?.body?.content
  }
  // if (req?.body?.tags?.length && (await this._userModel.find({ filter: { _id: { $in: req.body.tags } } })).length !== req.body.tags.length) {
  //     return next(new AppError(" invalid user id", 404))
  //   }
  let taggedUsers:any = []
  if (req?.body?.tags?.length ) {
    taggedUsers = await this._userModel.find({filter:{ _id: { $in: req.body.tags } },select:{email:1,fName:1}})
    if (taggedUsers.length !== req.body.tags.length) {
      return next(new AppError("invalid user id in tags", 404))
    }
  }
  eventEmitter.emit("notify tag",{postId,taggedUsers})
  
    const assetFolderId = uuidv4()
    if (req?.files?.length) {
     comment.attachments = await uploadFiles({
        files: req.files as Express.Multer.File[],
        path: `users/${req?.user?._id}/posts/${postId}/comments/${assetFolderId}`,

      })
    }

  await comment.save()

  return res.status(200).json({ message: "Comment Updated", comment })
}
//________________getCommentById_________________
getCommentById=async(req:Request,res:Response,next:NextFunction)=>{
    const {commentId,postId}=req.params 
    if(!await this._postModel.findOne({_id:postId,$or:PostAvaliabilty(req),
      createdBy: { $nin:[ req.user?.blockedUsers,req.user?.blockedBy] } 
    })){
      return next(new AppError("post not found or not created by you",404))
    }
    const comment= await this._commentModel.findOne({_id:commentId,refId:postId})
    if(!comment){
      return next(new AppError("comment not found or not created by you",404))
    }
    return res.status(200).json({message:"success",comment})
}


//________getCommentWithReply_________________________
getCommentWithReply = async (req: Request, res: Response, next: NextFunction) => {
  const {commentId,postId}=req.params 
  if(!await this._postModel.findOne({_id:postId,$or:PostAvaliabilty(req),
    createdBy: { $nin:[ req.user?.blockedUsers,req.user?.blockedBy] } 
  })){
    return next(new AppError("post not found or not created by you",404))
  }
  
  const comment= await this._commentModel.findOne({_id:commentId,refId:postId})
  if(!comment){
    return next(new AppError("comment not found or not created by you",404))
  }
  const reply=await this._commentModel.find({filter:{refId:commentId}})
  return res.status(200).json({message:"success",CommentWithReply:{comment,reply}})
}



}

export default new CommentService()
