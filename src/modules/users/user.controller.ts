import { Router } from "express"
import US from "./user.service"
import * as UV from "./user.validation"
import { Validation } from "../../middleware/validation"

const userRouter = Router()

userRouter.post("/sendOtp", US.sendOtp)
userRouter.post("/verifyOtp",Validation(UV.verifyOtpSchema), US.verifyOtp)

export default  userRouter