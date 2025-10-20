import { Router } from "express"
import  PS from "./post.service"
import * as PV from "./post.validation"
import { validation } from "../../middleware/validation"
import { Authentication } from "../../middleware/authentication"
import { multerCloud } from "../../middleware/multer.cloud"
import { allowExtentions } from "../../middleware/multer.cloud"
import commentRouter from "../comment/comment.controller"
const postRouter = Router()

postRouter.use("/:postId/comments{/:commentId/reply}",commentRouter)
postRouter.post("/",Authentication(),multerCloud({fileTypes:allowExtentions.image}).array("attachments",2),validation(PV.createPostSchema),PS.createPost)
postRouter.patch("/:postId",Authentication(),validation(PV.likePostSchema),PS.likePost)
postRouter.patch("/update/:postId",Authentication(),multerCloud({fileTypes:allowExtentions.image}).array("attachments",2),validation(PV.updatePostSchema),PS.updatePost)
postRouter.get("/",PS.getPost)
postRouter.patch("/freeze/:postId{/:userId}",Authentication(),validation(PV.freezePostSchema),PS.freezePost)
postRouter.delete("/hardDelete/:postId{/:userId}",Authentication(),validation(PV.deletePostSchema),PS.hardDeletePost)
postRouter.get("/getPostById/:postId",Authentication(),PS.getPostById)
export default postRouter