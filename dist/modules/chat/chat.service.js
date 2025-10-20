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
exports.ChatService = void 0;
const user_repository_1 = require("../../DB/repositories/user.repository");
const user_model_1 = __importStar(require("../../DB/models/user.model"));
const chat_repository_1 = require("../../DB/repositories/chat.repository");
const chat_model_1 = __importDefault(require("../../DB/models/chat.model"));
const classError_1 = __importDefault(require("../../utils/classError"));
const geteway_1 = require("../getway/geteway");
const mongoose_1 = require("mongoose");
const s3_config_1 = require("../../utils/s3.config");
const uuid_1 = require("uuid");
class ChatService {
    _userModel = new user_repository_1.userRepository(user_model_1.default);
    _chatModel = new chat_repository_1.ChatRepository(chat_model_1.default);
    constructor() {
    }
    getChat = async (req, res, next) => {
        const { userId } = req.params;
        let { page, limit = 5 } = req.query;
        if (page < 0 || !page)
            page = 1;
        page = page * 1 || 1;
        limit = limit * 1 || 5;
        const chat = await this._chatModel.findOne({
            participants: { $all: [userId, req.user?._id] },
            group: {
                $exists: false
            }
        }, {
            messages: {
                $slice: [-(page * limit), limit]
            }
        }, {
            populate: {
                path: "participants"
            }
        });
        if (!chat) {
            throw new classError_1.default("chat not found", 404);
        }
        return res.status(200).json({ message: "success", chat });
    };
    createGroupChat = async (req, res, next) => {
        let { groupImage, group, participants } = req.body;
        const createdBy = req.user?._id;
        const dbParticipants = participants.map((participant) => mongoose_1.Types.ObjectId.createFromHexString(participant));
        const users = await this._userModel.find({
            filter: {
                _id: {
                    $in: participants
                }, friends: {
                    $in: [createdBy]
                }
            }
        });
        if (users.length !== participants.length) {
            throw new classError_1.default("some participants not found", 404);
        }
        const roomId = group.replaceAll(/\s+/g, "-") + "_" + (0, uuid_1.v4)();
        if (req?.file) {
            groupImage = await (0, s3_config_1.uploadFile)({
                path: `chat/${roomId}`,
                file: req.file
            });
        }
        dbParticipants.push(createdBy);
        const chat = await this._chatModel.create({
            participants: dbParticipants,
            createdBy,
            group,
            groupImage,
            roomId,
            messages: [],
        });
        if (!chat) {
            if (groupImage) {
                await (0, s3_config_1.deleteFiles)({ urls: [groupImage] });
            }
            throw new classError_1.default("chat not created", 400);
        }
        return res.status(201).json({ message: "success", chat });
    };
    getGroupChat = async (req, res, next) => {
        const { groupId } = req.params;
        let { page, limit = 5 } = req.query;
        if (page < 0 || !page)
            page = 1;
        page = page * 1 || 1;
        limit = limit * 1 || 5;
        const chat = await this._chatModel.findOne({
            _id: groupId,
            participants: {
                $in: [req.user?._id]
            },
            group: {
                $exists: true
            }
        }, undefined, {
            populate: {
                path: "messages.createdBy"
            }
        });
        if (!chat) {
            throw new classError_1.default("chat not found", 404);
        }
        return res.status(200).json({ message: "success", chat });
    };
    sayHi = (data, socket, io) => {
        console.log(data);
    };
    sendMessage = async (data, socket, io) => {
        const { content, sendTo } = data;
        const createdBy = socket.data.user._id;
        console.log(createdBy);
        const user = await this._userModel.findOne({
            _id: sendTo,
            friends: {
                $in: [createdBy]
            }
        });
        if (!user) {
            throw new classError_1.default("user not found", 404);
        }
        const chat = await this._chatModel.findOneAndUpdate({
            participants: { $all: [createdBy, sendTo] },
            group: {
                $exists: false
            }
        }, {
            $push: {
                messages: {
                    content,
                    createdBy,
                }
            }
        });
        if (!chat) {
            const newChat = await this._chatModel.create({
                participants: [createdBy, sendTo],
                createdBy,
                messages: [{
                        content,
                        createdBy,
                    }]
            });
        }
        io.to(geteway_1.connectionSockets.get(createdBy.toString())).emit("successMessage", { content });
        io.to(geteway_1.connectionSockets.get(sendTo.toString())).emit("newMessage", { content, from: socket.data.user });
    };
    typing = async (data, socket, io) => {
        const { sendTo } = data;
        if (!sendTo)
            return console.log("⚠️ No sendTo in data");
        console.log(" Target sockets for typing:");
        io.to(geteway_1.connectionSockets.get(sendTo.toString())).emit("typing", { from: socket.data.user });
    };
    online_user = async (data, socket, io) => {
        const userId = socket.data.user._id;
        const user = await this._userModel.findOneAndUpdate({ _id: userId }, { $set: { status: user_model_1.userStatus.online }, $unset: { lastActive: 1 } }, { new: true });
        socket.broadcast.emit("online_user", socket.data.user._id.toString());
        console.log("user online", socket.data.user._id.toString());
    };
    join_room = async (data, socket, io) => {
        console.log(data);
        const { roomId } = data;
        const chat = await this._chatModel.findOne({
            roomId,
            participants: {
                $in: [socket.data.user._id]
            },
            group: {
                $exists: true
            }
        });
        if (!chat) {
            throw new classError_1.default("chat not found", 404);
        }
        socket.join(roomId);
    };
    sendGroupMessage = async (data, socket, io) => {
        const { content, groupId } = data;
        const createdBy = socket.data.user._id;
        const chat = await this._chatModel.findOneAndUpdate({
            _id: groupId,
            participants: {
                $in: [createdBy]
            },
            group: {
                $exists: true
            }
        }, {
            $push: {
                messages: {
                    content,
                    createdBy,
                }
            }
        });
        if (!chat) {
            throw new classError_1.default("chat not found", 404);
        }
        io.to(geteway_1.connectionSockets.get(createdBy.toString())).emit("successMessage", { content });
        io.to(chat?.roomId).emit("newMessage", { content, from: socket.data.user, groupId });
    };
}
exports.ChatService = ChatService;
