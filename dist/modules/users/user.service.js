"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const user_repository_1 = require("../../DB/repositories/user.repository");
const user_model_1 = __importStar(require("../../DB/models/user.model"));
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
        const existingUser = await this._userModel.findOne({ phone });
        const jwtid = (0, uuid_1.v4)();
        if (existingUser) {
            const access_token = await (0, token_1.generateToken)({
                payload: {
                    userId: existingUser._id,
                    phone: existingUser.phone,
                    userType: existingUser.userType,
                    accountStatus: existingUser.accountStatus,
                },
                signature: process.env.ACCESS_TOKEN_USER,
                options: { expiresIn: "1y", jwtid },
            });
            const refresh_token = await (0, token_1.generateToken)({
                payload: { userId: existingUser._id },
                signature: process.env.REFRESH_TOKEN_USER,
                options: { expiresIn: "1y", jwtid },
            });
            return res.status(200).json({
                message: "Login successfully",
                userType: existingUser.userType,
                access_token,
                refresh_token,
            });
        }
        else {
            const access_token = await (0, token_1.generateToken)({
                payload: {
                    phone,
                    profilePending: true,
                },
                signature: process.env.ACCESS_TOKEN_USER,
                options: { expiresIn: "1y", jwtid },
            });
            return res.status(200).json({
                message: "OTP verified successfully",
                access_token,
            });
        }
    };
    selectType = async (req, res, next) => {
        const { userType } = req.body;
        const phone = req.decoded?.phone;
        const newUser = await this._userModel.create({
            phone: phone,
            userType: userType,
            accountStatus: user_model_1.AccountStatus.pending_profile,
        });
        return res.status(201).json({
            message: "User type selected successfully",
            userId: newUser._id,
        });
    };
}
exports.default = new UserService();
