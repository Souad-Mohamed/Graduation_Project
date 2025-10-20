import { Router } from "express";
import { Authentication } from "../../middleware/authentication";
import { ChatService } from "./chat.service";
import { validation } from "../../middleware/validation"
import { allowExtentions, multerCloud, StorageEnum } from "../../middleware/multer.cloud";
import { createGroupChatSchema } from "./chat.validation";
// import { sendMessageSchema } from "./chat.validation"

const chatRouter=Router({mergeParams:true})
const CS=new ChatService

chatRouter.get("/",Authentication(),CS.getChat)
chatRouter.get("/group/:groupId",Authentication(),CS.getGroupChat)

chatRouter.post("/group",Authentication(),validation(createGroupChatSchema),
multerCloud({fileTypes:[...allowExtentions.image,...allowExtentions.video],storageType:StorageEnum.cloud}).single("attachment"),CS.createGroupChat)

export default chatRouter