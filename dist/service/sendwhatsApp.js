"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendWhatsAppOTP = void 0;
const twilio_1 = __importDefault(require("twilio"));
const sendWhatsAppOTP = async (phone, otp) => {
    const accountSid = "AC47ae345381429e62ef3e61278161451e";
    const authToken = "10e630019495af99c29274e289da60fc";
    const client = (0, twilio_1.default)(accountSid, authToken);
    const message = await client.messages.create({
        from: "whatsapp:+14155238886",
        to: `whatsapp:+201206095335`,
        body: `Test OTP: ${otp}`,
    });
};
exports.sendWhatsAppOTP = sendWhatsAppOTP;
