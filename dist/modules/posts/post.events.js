"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostEvents = void 0;
const post_service_1 = __importDefault(require("./post.service"));
class PostEvents {
    postService = post_service_1.default;
    constructor() { }
    likePostGQL = (socket, io) => {
        socket.on("likePost", (data) => {
            this.postService.likePostGQL(data, socket, io);
        });
    };
}
exports.PostEvents = PostEvents;
