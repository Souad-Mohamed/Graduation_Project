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
const express_1 = require("express");
const post_service_1 = __importDefault(require("./post.service"));
const PV = __importStar(require("./post.validation"));
const validation_1 = require("../../middleware/validation");
const authentication_1 = require("../../middleware/authentication");
const multer_cloud_1 = require("../../middleware/multer.cloud");
const multer_cloud_2 = require("../../middleware/multer.cloud");
const comment_controller_1 = __importDefault(require("../comment/comment.controller"));
const postRouter = (0, express_1.Router)();
postRouter.use("/:postId/comments{/:commentId/reply}", comment_controller_1.default);
postRouter.post("/", (0, authentication_1.Authentication)(), (0, multer_cloud_1.multerCloud)({ fileTypes: multer_cloud_2.allowExtentions.image }).array("attachments", 2), (0, validation_1.validation)(PV.createPostSchema), post_service_1.default.createPost);
postRouter.patch("/:postId", (0, authentication_1.Authentication)(), (0, validation_1.validation)(PV.likePostSchema), post_service_1.default.likePost);
postRouter.patch("/update/:postId", (0, authentication_1.Authentication)(), (0, multer_cloud_1.multerCloud)({ fileTypes: multer_cloud_2.allowExtentions.image }).array("attachments", 2), (0, validation_1.validation)(PV.updatePostSchema), post_service_1.default.updatePost);
postRouter.get("/", post_service_1.default.getPost);
postRouter.patch("/freeze/:postId{/:userId}", (0, authentication_1.Authentication)(), (0, validation_1.validation)(PV.freezePostSchema), post_service_1.default.freezePost);
postRouter.delete("/hardDelete/:postId{/:userId}", (0, authentication_1.Authentication)(), (0, validation_1.validation)(PV.deletePostSchema), post_service_1.default.hardDeletePost);
postRouter.get("/getPostById/:postId", (0, authentication_1.Authentication)(), post_service_1.default.getPostById);
exports.default = postRouter;
