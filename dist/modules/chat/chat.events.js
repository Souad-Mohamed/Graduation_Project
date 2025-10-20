"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatEvents = void 0;
const chat_service_1 = require("./chat.service");
const chat_validation_1 = require("./chat.validation");
class ChatEvents {
    chatService = new chat_service_1.ChatService();
    constructor() { }
    sayHi = (socket, io) => {
        socket.on("sayHi", (data) => {
            this.chatService.sayHi(data, socket, io);
        });
    };
    sendMessage = (socket, io) => {
        socket.on("sendMessage", (data) => {
            const parsed = chat_validation_1.sendMessageSchema.safeParse(data);
            if (!parsed.success) {
                console.log("🔪🔪ERRRRoRRRRR🔪🔪", parsed.error);
                return;
            }
            this.chatService.sendMessage(data, socket, io);
        });
    };
    typing = (socket, io) => {
        socket.on("typing", (data) => {
            console.log("📩 Received typing event:", data);
            this.chatService.typing(data, socket, io);
        });
    };
    online_user = (socket, io) => {
        socket.on("online_user", () => {
            console.log("****", socket.data.user._id);
            this.chatService.online_user(socket.data.user._id, socket, io);
        });
    };
    join_room = (socket, io) => {
        socket.on("join_room", (data) => {
            this.chatService.join_room(data, socket, io);
        });
    };
    sendGroupMessage = (socket, io) => {
        socket.on("sendGroupMessage", (data) => {
            this.chatService.sendGroupMessage(data, socket, io);
        });
    };
}
exports.ChatEvents = ChatEvents;
