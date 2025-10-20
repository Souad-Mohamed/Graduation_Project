"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGetway = void 0;
const chat_events_1 = require("./chat.events");
class ChatGetway {
    chatEvents = new chat_events_1.ChatEvents();
    constructor() {
    }
    register = (socket, io) => {
        this.chatEvents.sayHi(socket, io);
        this.chatEvents.sendMessage(socket, io);
        this.chatEvents.typing(socket, io);
        this.chatEvents.online_user(socket, io);
        this.chatEvents.join_room(socket, io);
        this.chatEvents.sendGroupMessage(socket, io);
    };
}
exports.ChatGetway = ChatGetway;
