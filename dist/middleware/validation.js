"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validationGQL = exports.validation = void 0;
const classError_1 = __importDefault(require("../utils/classError"));
const graphql_1 = require("graphql");
const validation = (schema) => {
    return (req, res, next) => {
        const validationErrors = [];
        for (const key of Object.keys(schema)) {
            if (!schema[key])
                continue;
            if (req.file) {
                req.body.attachments = req.file;
            }
            if (req.files) {
                req.body.attachments = req.files;
            }
            const result = schema[key].safeParse(req[key]);
            if (!result.success) {
                validationErrors.push(result.error);
            }
        }
        if (validationErrors.length) {
            throw new classError_1.default(JSON.parse(validationErrors), 400);
        }
        next();
    };
};
exports.validation = validation;
const validationGQL = async (schema, args) => {
    const validationErrors = [];
    const result = schema.safeParse(args);
    if (!result.success) {
        validationErrors.push(result.error);
    }
    if (validationErrors.length) {
        throw new graphql_1.GraphQLError("validation error", { extensions: {
                code: 400,
                message: "validation error"
            } });
    }
};
exports.validationGQL = validationGQL;
