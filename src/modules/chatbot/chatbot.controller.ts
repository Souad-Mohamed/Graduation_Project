

import { Router } from "express"
import  CB  from "./chatbot.service"
import { Authentication } from "../../middleware/Authentication"


const chatbotRouter = Router()

chatbotRouter.post("/login", Authentication(),CB.askNextQuestion)

export default chatbotRouter
