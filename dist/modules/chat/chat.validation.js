"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createGroupChatSchema = exports.sendMessageSchema = void 0;
const zod_1 = __importDefault(require("zod"));
exports.sendMessageSchema = zod_1.default.strictObject({
    content: zod_1.default.string().min(1, "Content is required and must be at least 1 character long").max(1000),
    sendTo: zod_1.default.string().min(1, "sendTo (user id) is required"),
});
exports.createGroupChatSchema = {
    body: zod_1.default.strictObject({
        group: zod_1.default.string().min(1, "group name is required"),
        participants: zod_1.default.array(zod_1.default.string().min(1, "participant id is required"))
    }).required().refine((data) => {
        return data.participants.every((item) => {
            return new Set(data.participants).size === data.participants.length;
        });
    }, { message: "duplicate participant id" }).optional(),
};
