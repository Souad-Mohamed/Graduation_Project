import { NextFunction, Request, Response } from "express";
import postModel, { IPost, PostAvaliabiltyEnum } from "../../DB/models/post.model";
import { userRepository } from "../../DB/repositories/user.repository";
import userModel, { roleType } from "../../DB/models/user.model";
import { PostRepository } from "../../DB/repositories/post.repository";
import AppError from "../../utils/classError";
import { deleteFiles, uploadFiles } from "../../utils/s3.config";
import { v4 as uuidv4 } from "uuid";
import { actionType, deletePostSchemaType, freezePostSchemaType, likePostSchemaType, likePostSchemaTypequery } from "./post.validation";
import { UpdateQuery } from "mongoose";
import { CommentRepository } from "../../DB/repositories/comment.repository";
import commentModel from "../../DB/models/comment.model";
import { GraphQLError } from "graphql";
import { AuthenticationGQL } from "../../middleware/authentication";
import { connectionSockets, getIo } from "../getway/geteway";

export const PostAvaliabilty = (req: Request) => {
  return [
    { avaliability: PostAvaliabiltyEnum.public },
    { avaliability: PostAvaliabiltyEnum.private, createdBy: req.user?._id },
    { avaliability: PostAvaliabiltyEnum.friends, createdBy: { $in: [...req.user?.friends || [], req.user?._id] } }
  ]
}

class PostService {


  private _userModel = new userRepository(userModel)
  private _postModel = new PostRepository(postModel)
  private _commentModel = new CommentRepository(commentModel)

  constructor() { }
  //____________________createPost_________________
  createPost = async (req: Request, res: Response, next: NextFunction) => {
    if (req?.body?.tags?.length && (await this._userModel.find({ filter: { _id: { $in: req.body.tags } } }))?.length !== req.body.tags.length) {
      return next(new AppError(" invalid user id", 404))
    }
    const assetFolderId = uuidv4()
    let attachments: string[] = []
    if (req?.files?.length) {
      attachments = await uploadFiles({
        files: req.files as Express.Multer.File[],
        path: `users/${req?.user?._id}/posts/${assetFolderId}`,

      })
    }
    const post = await this._postModel.create({
      ...req.body,
      attachments,
      assetFolderId,
      createdBy: req.user?._id,
    })

    if (!post) {
      await deleteFiles({ urls: attachments || [] })
      return next(new AppError("failed to create post", 500))
    }
    return res.status(201).json({ message: " created successfully", post })
  }

  //____________________likePost_________________
  likePost = async (req: Request, res: Response, next: NextFunction) => {
    const { postId }: likePostSchemaType = req.params as unknown as likePostSchemaType
    const { action }: likePostSchemaTypequery = req.query as unknown as likePostSchemaTypequery
    let updateQuery: UpdateQuery<IPost> = { $addToSet: { likes: req.user?._id } }
    if (action === actionType.unlike) {
      updateQuery = { $pull: { likes: req.user?._id } }
    }

    const post = await this._postModel.findOneAndUpdate({
      _id: postId,
      $or: [
        { avaliability: PostAvaliabiltyEnum.public },
        { avaliability: PostAvaliabiltyEnum.private, createdBy: req.user?._id },
        { avaliability: PostAvaliabiltyEnum.friends, createdBy: { $in: [...req.user?.friends || [], req.user?._id] } }
      ]

    }, updateQuery

      , { new: true })

    if (!post) {
      return next(new AppError("post not found", 404))
    }
    return res.status(201).json({ message: "liked successfully", post })
  }
  //_____________________updatePost_________________
  updatePost = async (req: Request, res: Response, next: NextFunction) => {
    const { postId }: likePostSchemaType = req.params as unknown as likePostSchemaType

    const post = await this._postModel.findOne({
      _id: postId,
      createdBy: req.user?._id, paranoid: false
    })
    if (!post) {
      return next(new AppError("post not found or not created by you", 404))
    }

    if (req?.body?.content) {
      post.content = req.body.content
    }

    if (req?.body?.avaliability) {
      post.avaliability = req.body.avaliability
    }
    if (req?.body?.allowComment) {
      post.allowComment = req.body.allowComment
    }
    if (req?.files?.length) {
      await deleteFiles({ urls: post.attachments || [] })
      post.attachments = await uploadFiles({
        files: req.files as Express.Multer.File[],
        path: `users/${req?.user?._id}/posts/${post.assetFolderId}`,

      })
    }
    if (req?.body?.tags?.length) {
      if (req?.body?.tags?.length && (await this._userModel.find({ filter: { _id: { $in: req.body.tags } } }))?.length !== req.body.tags.length) {
        return next(new AppError(" invalid user id", 404))
      }
      post.tags = req.body.tags
    }
    await post.save()
    return res.status(201).json({ message: "updated successfully", post })
  }

//_____________________getPost_________________
  getPost = async (req: Request, res: Response, next: NextFunction) => {

    let { page, limit = 5 } = req.query as unknown as { page: number, limit: number }
    const posts = await this._postModel.find({
      filter: {}, options: {
        populate: [
          {
            path: "comments",
            
          }
        ],
      }
    });
    // let result = [];
    // for (const post of posts) {
    //   const comments = await this._commentModel.find({ filter: { postId: post._id } });
    //   result.push({ ...post, comments });
    // }
    //const {currentpage,docs,countDocuments,numOfPages}=await this._postModel.paginate({filter:{},query:{page,limit}})
    return res.status(200).json({ message: "success", posts })

  }


  // _____________freezePost_________________ 
  freezePost = async (req: Request, res: Response, next: NextFunction) => {
    const { postId, userId }: freezePostSchemaType = req.params as unknown as freezePostSchemaType
    if (userId && req?.user?.role !== roleType.admin) {
      return next(new AppError("user not authorized", 401))
    }
    const post = await this._postModel.findOneAndUpdate(
      { _id: postId, createdBy: userId || req.user?._id },
      {
        deletedAt: new Date(),
        deletedBy: req.user?._id,
      })
    if (!post) {
      return next(new AppError("post not found or not created by you", 404))
    }
    // const comments = await this._commentModel.find({ filter: { refId: postId } })
    // const commentIds = comments.map(c => c._id)

    // await this._commentModel.updateMany({ refId: postId }, { deletedAt: new Date(), deletedBy: req.user?._id })
    // await this._commentModel.updateMany({ refId: { $in: commentIds } }, { deletedAt: new Date(), deletedBy: req.user?._id })


    return res.status(200).json({ message: "freezed successfully", post })
  }

  // _____________hardDeletePost_________________ 
  hardDeletePost = async (req: Request, res: Response, next: NextFunction) => {
    const { postId, userId }: deletePostSchemaType = req.params as unknown as deletePostSchemaType
    if (userId && req?.user?.role !== roleType.admin) {
      return next(new AppError("user not authorized", 401))
    }
    const post = await this._postModel.findOneAndDelete(
      { _id: postId, createdBy: userId || req.user?._id },
    )
    if (!post) {
      return next(new AppError("post not found or not created by you", 404))
    }
    const comment = await this._commentModel.find({ filter: { refId: postId } })
    const reply = comment?.map((v) => v._id)
    await this._commentModel.deleteMany({ refId: postId })
    await this._commentModel.deleteMany({ refId: { $in: reply } })
    return res.status(200).json({ message: "Deleted successfully" })
  }

//________getPostById_________________________
getPostById = async (req: Request, res: Response, next: NextFunction) => {
 
    const { postId } = req.params as { postId: string }

    const user = await this._userModel.findOne({_id:req.user?._id},{blockedBy:1,blockedUsers:1})

    const post = await this._postModel.findOne({
      _id: postId,
      $or: PostAvaliabilty(req),
      createdBy: { $nin:[ user?.blockedUsers,user?.blockedBy] } 
    })

    if (!post) {
      throw new AppError("post not found or blocked", 404)
    }

    return res.status(200).json({ message: "success", post })
 
}

//======================GQL======================
getPostsGQL = async (parent: any, args: any) => {
  const post =await this._postModel.find({filter:{}})

}

likePostGQL = async (parent: any, args: any,context: any) => {
   const {user}= await AuthenticationGQL(context.req.headers.authorization)

  const {postId,action} = args
  let updateQuery:UpdateQuery<IPost> = { $addToSet: { likes: user?._id} }
  const post = await this._postModel.findOne({_id:postId})
 if (action === actionType.unlike) {
      updateQuery = { $pull: { likes: user?._id } }
    }

    const posts = await this._postModel.findOneAndUpdate({
      _id: postId,
      $or: [
        { avaliability: PostAvaliabiltyEnum.public },
        { avaliability: PostAvaliabiltyEnum.private, createdBy: context.user?._id },
        { avaliability: PostAvaliabiltyEnum.friends, createdBy: { $in: [...context.user?.friends || [], context.user?._id] } }
      ]

    }, updateQuery

      , { new: true })
      getIo().to(connectionSockets.get(user?._id.toString()!)!).emit("likePost",{postId,action})
    if (!posts) {
      throw new GraphQLError("post not found")
    }
    return posts }
}


export default new PostService()









/* freeze post & hard delete post  ✔
+ freeze comment & hard delete comment  ✔
+ updateComment ✔ 
+ updatePost ✔
+sendEmail (tags) ✔
+ block user  ✔
+ getPostById  & getCommentById ✔
+ getCommentWithReply ✔
+deleteFriendRequest ✔
+unFriend  ✔
+ اتاكدوا لو اتمسح الpost هنمسح كل comment و هكذا مع reply ,user
  */