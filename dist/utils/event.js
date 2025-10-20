"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventEmitter = void 0;
const events_1 = require("events");
const sendEmail_1 = require("../service/sendEmail");
const email_template_1 = require("../service/email.template");
const s3_config_1 = require("./s3.config");
const user_repository_1 = require("../DB/repositories/user.repository");
const user_model_1 = __importDefault(require("../DB/models/user.model"));
const _userModel = new user_repository_1.userRepository(user_model_1.default);
exports.eventEmitter = new events_1.EventEmitter();
exports.eventEmitter.on("confirmEmail", async (data) => {
    const { email, otp } = data;
    await (0, sendEmail_1.sendEmail)({ to: email, subject: "Confirm Email", html: (0, email_template_1.emailTemplate)(otp, "Email Confirmation") });
});
exports.eventEmitter.on("ForgetPassword", async (data) => {
    const { email, otp } = data;
    await (0, sendEmail_1.sendEmail)({ to: email, subject: "forget password", html: `<h1>${otp}</h1>` });
});
exports.eventEmitter.on("uploadProfileImage", async (data) => {
    const { userId, oldKey, key, expiresIn } = data;
    const _userModel = new user_repository_1.userRepository(user_model_1.default);
    setTimeout(async () => {
        try {
            await (0, s3_config_1.getFile)({
                Key: key
            });
            await _userModel.findOneAndUpdate({ _id: userId }, { $unset: { temporaryProfileImage: "" } });
            if (oldKey) {
                await (0, s3_config_1.deleteFile)({ Key: oldKey });
            }
        }
        catch (error) {
            console.log({ error });
            if (error?.code == "NoSuchKey") {
                if (!oldKey) {
                    await _userModel.findOneAndUpdate({ _id: userId }, { $unset: { profileImage: "" } });
                }
                await _userModel.findOneAndUpdate({ _id: userId }, { $set: { profileImage: oldKey }, $unset: { temporaryProfileImage: "" } });
            }
        }
    }, expiresIn * 1000);
});
exports.eventEmitter.on("notify tag", async (data) => {
    const { postId, taggedUsers } = data;
    for (const user of taggedUsers) {
        await (0, sendEmail_1.sendEmail)({ to: user.email, subject: ` tagged by ${user.fName}`, html: `<h1>tagged you at post ${postId}</h1>` });
    }
});
