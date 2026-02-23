import { Request, Response, NextFunction } from "express";
import { chatbotRepository } from "../../DB/repositories/chatbot.repository";
import { chatbotModel } from "../../DB/models/chatbot.model";
import userModel, { genderType, IUser } from "../../DB/models/user.model";
import { userRepository } from "../../DB/repositories/user.repository";

const questions = [
  "ما اسمك الأول؟",
  "ما اسم العائلة؟",
  "ما عمرك؟",
  "ما مدينتك؟",
  "ما موقعك؟",
  
];

class ChatbotService {

  private _chatbotModel = new chatbotRepository(chatbotModel);
  private _userModel = new userRepository(userModel);

  // ================= Ask Next Question =================
  askNextQuestion = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { sessionId, answer } = req.body;
      const userPhone = req.decoded?.phone;

      // ================= Get or Create Session =================
      let session = sessionId
        ? await this._chatbotModel.findById(sessionId)
        : null;

      if (!session) {
        session = await this._chatbotModel.create({
          answers: {},
          step: 0
        });
      }

      // ================= Save Answer Safely =================
      if (answer !== undefined) {
        const currentStep = Object.keys(session.answers).length;

        if (currentStep < questions.length) {
          // خزني الإجابة بالترتيب
          session.answers[`q${currentStep}`] = answer;

          // ================= Update User Model =================
          if (userPhone) {
            const updateData: Partial<IUser> = {};
            switch (currentStep) {
              case 0: updateData.firstName = answer; break;
              case 1: updateData.lastName = answer; break;
              case 2: updateData.age = Number(answer); break;
              case 3: updateData.city = answer; break;
              case 4: updateData.location = answer; break;
              case 5: updateData.gender = answer as genderType; break;
            }

            await this._userModel.findOneAndUpdate(
              { phone: userPhone },
              { $set: updateData },
              { new: true, upsert: true }
            );
          }

          // ================= Update Chatbot Session via Repository =================
          await this._chatbotModel.findByIdAndUpdate(
            session._id,
            {
              answers: session.answers,
              step: currentStep + 1
            },
            { new: true }
          );
        }
      }

      // ================= Final Step Calculation =================
      const answeredCount = Object.keys(session.answers).length;
      const isDone = answeredCount >= questions.length;

      return res.status(200).json({
        success: true,
        done: isDone,
        question: !isDone ? questions[answeredCount] : null,
        answers: session.answers,
        sessionId: session._id
      });

    } catch (error) {
      next(error);
    }
  };
}

export default new ChatbotService();