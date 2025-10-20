"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)({ path: (0, path_1.resolve)("./config/.env") });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = require("express-rate-limit");
const classError_1 = __importDefault(require("./utils/classError"));
const user_controller_1 = __importDefault(require("./modules/users/user.controller"));
const connectionDB_1 = __importDefault(require("./DB/connectionDB"));
const s3_config_1 = require("./utils/s3.config");
const util_1 = require("util");
const stream_1 = require("stream");
const post_controller_1 = __importDefault(require("./modules/posts/post.controller"));
const geteway_1 = require("./modules/getway/geteway");
const chat_controller_1 = __importDefault(require("./modules/chat/chat.controller"));
const express_2 = require("graphql-http/lib/use/express");
const schema_gql_1 = require("./modules/graghql/schema.gql");
const app = (0, express_1.default)();
const port = process.env.PORT;
const limiter = (0, express_rate_limit_1.rateLimit)({
    windowMs: 5 * 60 * 1000,
    limit: 10,
    message: {
        error: "Game Over 😝 "
    },
    statusCode: 429,
    legacyHeaders: false,
    skipSuccessfulRequests: true
});
const writePipeLine = (0, util_1.promisify)(stream_1.pipeline);
const bootstrap = () => {
    app.use(express_1.default.json());
    const allowedOrigins = ["http://localhost:4200",
        "http://localhost:3000",
        "http://localhost:5500",
        "http://127.0.0.1:5500",
        "http://localhost:5173",
        null];
    app.use((0, cors_1.default)({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true);
            }
            else {
                callback(new Error("Not allowed by CORS"));
            }
        }
    }));
    app.use((0, helmet_1.default)());
    app.use(limiter);
    app.all("/graphql", (0, express_2.createHandler)({ schema: schema_gql_1.schemaGQL, context: (req) => ({ req }) }));
    app.use("/users", user_controller_1.default);
    app.use("/posts", post_controller_1.default);
    app.use("/chat", chat_controller_1.default);
    (0, connectionDB_1.default)();
    app.get("/", (req, res, next) => {
        res.status(200).json({
            message: "Welcome on my social media app..... 🙄👻"
        });
    });
    app.get("/upload/*path", async (req, res, next) => {
        const { path } = req.params;
        const key = path.join("/");
        const result = await (0, s3_config_1.getFile)({
            Key: key
        });
        const stream = result.Body;
        res.set("cross-origin-resource-policy", "cross-origin");
        res.set("Content-Type", result?.ContentType || "application/octet-stream");
        stream.pipe(res);
    });
    app.use('{/*demo}', (req, res, next) => {
        throw new classError_1.default(`Url Not Found ${req.originalUrl} 😝`, 404);
    });
    app.use((err, req, res, next) => {
        return res.status(err.statusCode || 500).json({ message: err.message, stack: err.stack, });
    });
    const server = app.listen(port, () => {
        console.log(`server is running on port ${port} 👻🔪`);
    });
    (0, geteway_1.initializeGetway)(server);
};
exports.default = bootstrap;
