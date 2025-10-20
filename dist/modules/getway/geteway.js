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
exports.getIo = exports.initializeGetway = exports.connectionSockets = void 0;
const socket_io_1 = require("socket.io");
const classError_1 = __importDefault(require("../../utils/classError"));
const token_1 = require("../../utils/token");
const chat_getewat_1 = require("../chat/chat.getewat");
const user_repository_1 = require("../../DB/repositories/user.repository");
const user_model_1 = __importStar(require("../../DB/models/user.model"));
exports.connectionSockets = new Map();
let io = undefined;
const _userModel = new user_repository_1.userRepository(user_model_1.default);
const initializeGetway = (server) => {
    io = new socket_io_1.Server(server, {
        cors: {
            origin: "*"
        }
    });
    io.use(async (socket, next) => {
        try {
            const { authorization } = socket.handshake.auth;
            const [prefix, token] = authorization?.split(" ") || [];
            if (!prefix || !token) {
                return next(new classError_1.default("token not exist", 400));
            }
            const signature = await (0, token_1.GetSignature)(token_1.TokenType.access, prefix);
            if (!signature) {
                return next(new classError_1.default("Invalid signature", 400));
            }
            const { user, decoded } = await (0, token_1.decodedTokenAndFetchUser)(token, signature);
            const socketIds = exports.connectionSockets.get(user._id.toString()) || [];
            socketIds.push(socket.id);
            exports.connectionSockets.set(user._id.toString(), socketIds);
            console.log(exports.connectionSockets);
            socket.data.user = user;
            next();
        }
        catch (error) {
            next(error);
        }
    });
    const chatGetway = new chat_getewat_1.ChatGetway();
    let onlineUsers = {};
    io.on("connection", async (socket) => {
        console.log(socket.data.user._id);
        chatGetway.register(socket, (0, exports.getIo)());
        function removeSocket() {
            let remainningTabs = exports.connectionSockets.get(socket?.data?.user?._id.toString())?.filter((tab) => {
                return tab !== socket.id;
            });
            if (remainningTabs?.length) {
                exports.connectionSockets.set(socket.data.user._id.toString(), remainningTabs);
            }
            else {
                exports.connectionSockets.delete(socket.data.user._id.toString());
            }
        }
        socket.on("disconnect", async () => {
            removeSocket();
            await _userModel.findOneAndUpdate({ _id: socket.data.user._id }, { status: user_model_1.userStatus.offline, lastActive: new Date() }, { new: true });
            (0, exports.getIo)().emit("offline_user", socket.data.user._id.toString());
            console.log("user disconnected");
        });
    });
};
exports.initializeGetway = initializeGetway;
const getIo = () => {
    if (!io) {
        throw new classError_1.default("io not initialized", 400);
    }
    return io;
};
exports.getIo = getIo;
