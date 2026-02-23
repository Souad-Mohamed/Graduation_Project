import { Router } from "express"
import US from "./user.service"
import * as UV from "./user.validation"
import { Validation } from "../../middleware/Validation"
import { Authentication } from "../../middleware/Authentication"


const userRouter = Router()

userRouter.post("/sendOtp", US.sendOtp)
userRouter.post("/verifyOtp",Validation(UV.verifyOtpSchema), US.verifyOtp)
userRouter.post("/selectType", Authentication(),US.selectType)

export default  userRouter