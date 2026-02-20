"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_repository_1 = require("../../DB/repositories/user.repository");
const user_model_1 = __importDefault(require("../../DB/models/user.model"));
const sendOtp_1 = require("../../service/sendOtp");
const hash_1 = require("../../utils/hash");
const otp_repository_1 = require("../../DB/repositories/otp.repository");
const otp_model_1 = __importDefault(require("../../DB/models/otp.model"));
const sendwhatsApp_1 = require("../../service/sendwhatsApp");
const token_1 = require("../../utils/token");
const uuid_1 = require("uuid");
const classError_1 = __importDefault(require("../../utils/classError"));
class UserService {
    _userModel = new user_repository_1.userRepository(user_model_1.default);
    _otpModel = new otp_repository_1.otpRepository(otp_model_1.default);
    constructor() { }
    sendOtp = async (req, res, next) => {
        const { phone } = req.body;
        const existingOtp = await this._otpModel.findOne({ phone });
        if (existingOtp?.blockedUntil && existingOtp.blockedUntil > new Date()) {
            throw new classError_1.default(`Too many attempts. Try again after ${existingOtp.blockedUntil}`, 403);
        }
        if (existingOtp?.expireAt && existingOtp.expireAt > new Date()) {
            throw new classError_1.default("You can request a new OTP after 2 minutes", 400);
        }
        const otp = await (0, sendOtp_1.GenerateOTP)();
        const hashedOTP = await (0, hash_1.Hash)(String(otp));
        await this._otpModel.findOneAndUpdate({ phone }, {
            otp: hashedOTP,
            expireAt: new Date(Date.now() + 2 * 60 * 1000),
            attempts: 0,
            blockedUntil: null,
        }, { upsert: true, new: true });
        await (0, sendwhatsApp_1.sendWhatsAppOTP)(phone, String(otp));
        return res.status(200).json({ message: "OTP sent successfully" });
    };
    verifyOtp = async (req, res, next) => {
        const { phone, otp } = req.body;
        const otpRecord = await this._otpModel.findOne({ phone });
        if (!otpRecord) {
            throw new classError_1.default("Invalid or expired OTP", 400);
        }
        const isMatch = await (0, hash_1.Compare)(String(otp), otpRecord.otp);
        if (!isMatch) {
            const newAttempts = otpRecord.attempts + 1;
            if (newAttempts >= 5) {
                await this._otpModel.findOneAndUpdate({ phone }, {
                    attempts: newAttempts,
                    blockedUntil: new Date(Date.now() + 24 * 60 * 60 * 1000),
                });
                throw new classError_1.default("Too many wrong attempts. You are blocked for 1 Day.", 403);
            }
            await this._otpModel.findOneAndUpdate({ phone }, { attempts: newAttempts });
            throw new classError_1.default(`Invalid OTP. Attempts left: ${5 - newAttempts}`, 400);
        }
        await this._otpModel.deleteOne({ phone });
        const jwtid = (0, uuid_1.v4)();
        const access_token = await (0, token_1.generateToken)({
            payload: { phone },
            signature: process.env.ACCESS_TOKEN_USER,
            options: { expiresIn: "1y", jwtid }
        });
        const refresh_token = await (0, token_1.generateToken)({
            payload: { phone },
            signature: process.env.REFRESH_TOKEN_USER,
            options: { expiresIn: "1y", jwtid }
        });
        return res.status(200).json({ message: "OTP verified successfully", access_token, refresh_token });
    };
}
exports.default = new UserService();
