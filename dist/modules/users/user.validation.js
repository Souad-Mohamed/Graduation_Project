"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.verifyOtpSchema = exports.sendOtpSchema = void 0;
const zod_1 = __importDefault(require("zod"));
exports.sendOtpSchema = {
    body: zod_1.default.object({
        phone: zod_1.default.string().regex(/^(?:\+20|0)?1[0125][0-9]{8}$/).trim(),
    }).required()
};
exports.verifyOtpSchema = {
    body: zod_1.default.object({
        phone: zod_1.default.string().regex(/^(?:\+20|0)?1[0125][0-9]{8}$/).trim(),
        otp: zod_1.default.string().regex(/^\d{6}$/).trim(),
    }).required()
};
