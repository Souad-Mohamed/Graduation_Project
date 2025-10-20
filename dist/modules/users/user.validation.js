"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOneUserSchema = exports.blockUserSchema = exports.freezeSchema = exports.resetPasswordSchema = exports.forgetPasswordSchema = exports.loginWithGmailSchema = exports.logoutSchema = exports.confirmEmailSchema = exports.signUpScheme = exports.signInSchema = exports.flagType = void 0;
const zod_1 = __importDefault(require("zod"));
const user_model_1 = require("../../DB/models/user.model");
const mongoose_1 = require("mongoose");
const generalRules_1 = require("../../utils/generalRules");
var flagType;
(function (flagType) {
    flagType["all"] = "all";
    flagType["current"] = "current";
})(flagType || (exports.flagType = flagType = {}));
exports.signInSchema = {
    body: zod_1.default.object({
        email: zod_1.default.string(),
        password: zod_1.default.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),
    }).required()
};
exports.signUpScheme = {
    body: exports.signInSchema.body.extend({
        fullName: zod_1.default.string().max(20).min(3),
        cPassword: zod_1.default.string(),
        age: zod_1.default.number().min(18).max(60),
        gender: zod_1.default.enum([user_model_1.genderType.male, user_model_1.genderType.female]),
        phone: zod_1.default.string(),
    }).required().refine((data) => { return data.password === data.cPassword; }, {
        error: "Passwords don't match",
        path: ['cPassword']
    })
};
exports.confirmEmailSchema = {
    body: zod_1.default.object({
        email: zod_1.default.string(),
        otp: zod_1.default.string().regex(/^\d{6}$/).trim(),
    }).required()
};
exports.logoutSchema = {
    body: zod_1.default.object({
        flag: zod_1.default.enum(flagType),
    }).required()
};
exports.loginWithGmailSchema = {
    body: zod_1.default.object({
        idToken: zod_1.default.string(),
    }).required()
};
exports.forgetPasswordSchema = {
    body: zod_1.default.object({
        email: zod_1.default.email(),
    }).required()
};
exports.resetPasswordSchema = {
    body: zod_1.default.object({
        email: zod_1.default.email(),
        otp: zod_1.default.string(),
        cnewPassword: zod_1.default.string(),
        newPassword: zod_1.default.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),
    }).required().refine((data) => {
        return data.newPassword === data.cnewPassword;
    }, {
        error: "Passwords don't match",
        path: ['cPassword']
    })
};
exports.freezeSchema = {
    params: zod_1.default.object({
        userId: zod_1.default.string().optional(),
    }).required().refine((value) => {
        return value?.userId ? mongoose_1.Types.ObjectId.isValid(value.userId) : true;
    }, {
        message: "user id is required",
        path: ["userId"]
    })
};
exports.blockUserSchema = {
    params: zod_1.default.object({
        userId: zod_1.default.string().optional(),
    }).required()
};
exports.getOneUserSchema = zod_1.default.object({
    id: generalRules_1.generalRules.id,
}).required();
