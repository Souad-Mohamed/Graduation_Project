import { Router } from "express"
import US from "./user.service"
import { validation } from "../../middleware/validation"
import * as UV from "./user.validation"
import { Authentication } from "../../middleware/authentication"
import { TokenType } from "../../utils/token"
import { allowExtentions, multerCloud } from "../../middleware/multer.cloud"
import { Authorization } from "../../middleware/Authorization"
import { roleType } from "../../DB/models/user.model"
import chatRouter from "../chat/chat.controller"

const userRouter = Router()

userRouter.use("/:userId/chat",chatRouter)
userRouter.post("/signUp", validation(UV.signUpScheme), US.signUp)
userRouter.patch("/confirmEmail", validation(UV.confirmEmailSchema), US.confirmEmail)
userRouter.post("/signin", validation(UV.signInSchema), US.signIn)
userRouter.post("/loginWithGmail", validation(UV.loginWithGmailSchema), US.loginWithGmail)

userRouter.get("/profile", Authentication(), US.getProfile)
userRouter.post("/logout", Authentication(), validation(UV.logoutSchema), US.logout)
userRouter.get("/refreshToken", Authentication(TokenType.refresh), US.refreshToken)
userRouter.patch("/forgetPassword", validation(UV.forgetPasswordSchema), US.forgetPassword)
userRouter.patch("/resetPassword", validation(UV.resetPasswordSchema), US.resetPassword)

userRouter.delete("/freeze{/:userId}", Authentication(), validation(UV.freezeSchema), US.freezeAccount)
userRouter.delete("/unfreeze/:userId", Authentication(), validation(UV.freezeSchema), US.unfreezeAccount)


userRouter.post("/upload", Authentication(),
    // multerCloud({ fileTypes: allowExtentions.image }).array("files")
    US.upload)


userRouter.get("/dashboard", Authentication(), Authorization({ accessRoles: [roleType.admin, roleType.superAdmin] }), US.dashboard)
userRouter.patch("/updateRole/:userId", Authentication(), Authorization({ accessRoles: [roleType.admin, roleType.superAdmin] }), US.updateRole)
userRouter.post("/sendFriendRequest/:userId", Authentication(), US.sendRequest)
userRouter.patch("/acceptRequest/:requestId", Authentication(), US.acceptRequest)
userRouter.patch("/blockUser/:userId", Authentication(), validation(UV.blockUserSchema), US.blockUser)
userRouter.delete("/deleteFriendRequest/:requestId", Authentication(), US.deleteFriendRequest)
userRouter.patch("/unFriend/:userId", Authentication(), US.unFriend)
export default userRouter