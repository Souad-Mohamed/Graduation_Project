"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generalRules = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const zod_1 = __importDefault(require("zod"));
exports.generalRules = {
    id: zod_1.default.string().refine((data) => {
        return mongoose_1.default.Types.ObjectId.isValid(data);
    }, { message: "invalid id" }),
    email: zod_1.default.string().email({ message: "invalid email" }),
    password: zod_1.default.string().min(8, { message: "password must be at least 8 characters long" }),
    file: zod_1.default.object({
        filename: zod_1.default.string().optional(),
        originalname: zod_1.default.string().optional(),
        encoding: zod_1.default.string().optional(),
        mimetype: zod_1.default.string().optional(),
        buffer: zod_1.default.any().optional(),
        path: zod_1.default.string().optional(),
        size: zod_1.default.number().optional(),
    })
};
