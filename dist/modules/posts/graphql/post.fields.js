"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_1 = require("graphql");
const post_type_1 = require("./post.type");
const post_service_1 = __importDefault(require("../post.service"));
const post_args_1 = require("./post.args");
class PostFields {
    constructor() {
    }
    query = () => {
        return {
            getPostsGQL: {
                type: new graphql_1.GraphQLList(post_type_1.PostType),
                resolve: post_service_1.default.getPostsGQL
            }
        };
    };
    mutation = () => {
        return {
            likePostGQL: {
                type: post_type_1.PostType,
                args: post_args_1.PostArgs,
                resolve: post_service_1.default.likePostGQL
            }
        };
    };
}
exports.default = new PostFields();
