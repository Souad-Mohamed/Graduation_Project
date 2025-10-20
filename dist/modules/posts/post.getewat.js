"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostGetway = void 0;
const post_events_1 = require("./post.events");
class PostGetway {
    postEvents = new post_events_1.PostEvents();
    constructor() {
    }
    register = (socket, io) => {
        this.postEvents.likePostGQL(socket, io);
    };
}
exports.PostGetway = PostGetway;
