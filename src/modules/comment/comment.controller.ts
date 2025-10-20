import { Router } from "express"
import CS from "./comment.service"
import * as CV from "./comment.validation"
import { validation } from "../../middleware/validation"
import { Authentication } from "../../middleware/authentication"
import { multerCloud } from "../../middleware/multer.cloud"
import { allowExtentions } from "../../middleware/multer.cloud"
import { Authorization } from "../../middleware/Authorization"
import { roleType } from "../../DB/models/user.model"
const commentRouter = Router({mergeParams:true})

commentRouter.post("/", Authentication(),multerCloud({ fileTypes: allowExtentions.image }).array("attachments", 2), validation(CV.createCommentSchema), CS.createComment)
commentRouter.patch("/freeze/:commentId", Authentication(),Authorization({accessRoles: [roleType.admin, roleType.superAdmin, roleType.user]}),validation(CV.freezeCommentSchema), CS.freezeComment)
commentRouter.delete("/hardDelete/:commentId", Authentication(), Authorization({accessRoles: [roleType.admin, roleType.superAdmin, roleType.user]}), validation(CV.hardDeleteCommentSchema), CS.hardDeleteComment)
commentRouter.patch("/updateComment/:commentId", Authentication(),multerCloud({ fileTypes: allowExtentions.image }).array("attachments", 2),Authorization({accessRoles: [roleType.admin, roleType.superAdmin, roleType.user]}), CS.updateComment)
commentRouter.get("/getComment/:commentId", Authentication(), CS.getCommentById)
commentRouter.get("/getCommentWithReply/:commentId", Authentication(), CS.getCommentWithReply)
export default commentRouter