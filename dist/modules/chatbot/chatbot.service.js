"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const chatbot_repository_1 = require("../../DB/repositories/chatbot.repository");
const chatbot_model_1 = require("../../DB/models/chatbot.model");
const user_model_1 = __importDefault(require("../../DB/models/user.model"));
const user_repository_1 = require("../../DB/repositories/user.repository");
const questions = [
    "ما اسمك الأول؟",
    "ما اسم العائلة؟",
    "ما عمرك؟",
    "ما مدينتك؟",
    "ما موقعك؟",
];
class ChatbotService {
    _chatbotModel = new chatbot_repository_1.chatbotRepository(chatbot_model_1.chatbotModel);
    _userModel = new user_repository_1.userRepository(user_model_1.default);
    askNextQuestion = async (req, res, next) => {
        try {
            const { sessionId, answer } = req.body;
            const userPhone = req.decoded?.phone;
            let session = sessionId
                ? await this._chatbotModel.findById(sessionId)
                : null;
            if (!session) {
                session = await this._chatbotModel.create({
                    answers: {},
                    step: 0
                });
            }
            if (answer !== undefined) {
                const currentStep = Object.keys(session.answers).length;
                if (currentStep < questions.length) {
                    session.answers[`q${currentStep}`] = answer;
                    if (userPhone) {
                        const updateData = {};
                        switch (currentStep) {
                            case 0:
                                updateData.firstName = answer;
                                break;
                            case 1:
                                updateData.lastName = answer;
                                break;
                            case 2:
                                updateData.age = Number(answer);
                                break;
                            case 3:
                                updateData.city = answer;
                                break;
                            case 4:
                                updateData.location = answer;
                                break;
                            case 5:
                                updateData.gender = answer;
                                break;
                        }
                        await this._userModel.findOneAndUpdate({ phone: userPhone }, { $set: updateData }, { new: true, upsert: true });
                    }
                    await this._chatbotModel.findByIdAndUpdate(session._id, {
                        answers: session.answers,
                        step: currentStep + 1
                    }, { new: true });
                }
            }
            const answeredCount = Object.keys(session.answers).length;
            const isDone = answeredCount >= questions.length;
            return res.status(200).json({
                success: true,
                done: isDone,
                question: !isDone ? questions[answeredCount] : null,
                answers: session.answers,
                sessionId: session._id
            });
        }
        catch (error) {
            next(error);
        }
    };
}
exports.default = new ChatbotService();
