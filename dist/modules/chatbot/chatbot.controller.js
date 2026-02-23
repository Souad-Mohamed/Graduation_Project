"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const chatbot_service_1 = __importDefault(require("./chatbot.service"));
const Authentication_1 = require("../../middleware/Authentication");
const chatbotRouter = (0, express_1.Router)();
chatbotRouter.post("/login", (0, Authentication_1.Authentication)(), chatbot_service_1.default.askNextQuestion);
exports.default = chatbotRouter;
