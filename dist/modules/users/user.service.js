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
const user_validation_1 = require("./user.validation");
const classError_1 = __importDefault(require("../../utils/classError"));
const user_repository_1 = require("../../DB/repositories/user.repository");
const hash_1 = require("../../utils/hash");
const event_1 = require("../../utils/event");
const sendEmail_1 = require("../../service/sendEmail");
const token_1 = require("../../utils/token");
const uuid_1 = require("uuid");
const user_model_1 = __importStar(require("../../DB/models/user.model"));
const revoke_repository_1 = require("../../DB/repositories/revoke.repository");
const revoke_token_model_1 = __importDefault(require("../../DB/models/revoke-token.model"));
const google_auth_library_1 = require("google-auth-library");
const s3_config_1 = require("../../utils/s3.config");
const post_repository_1 = require("../../DB/repositories/post.repository");
const post_model_1 = __importDefault(require("../../DB/models/post.model"));
const friendRequest_repository_1 = require("../../DB/repositories/friendRequest.repository");
const friendRequest_model_1 = __importDefault(require("../../DB/models/friendRequest.model"));
const chat_repository_1 = require("../../DB/repositories/chat.repository");
const chat_model_1 = __importDefault(require("../../DB/models/chat.model"));
const graphql_1 = require("graphql");
const validation_1 = require("../../middleware/validation");
class UserService {
    _userModel = new user_repository_1.userRepository(user_model_1.default);
    _revokeToken = new revoke_repository_1.RevokeTokenRepository(revoke_token_model_1.default);
    _postModel = new post_repository_1.PostRepository(post_model_1.default);
    _friendRequestModel = new friendRequest_repository_1.FriendRequestRepository(friendRequest_model_1.default);
    _chatModel = new chat_repository_1.ChatRepository(chat_model_1.default);
    constructor() { }
    signUp = async (req, res, next) => {
        let { fullName, email, password, cPassword, age, phone, gender } = req.body;
        if (await this._userModel.findOne({ email })) {
            throw new classError_1.default("email already exist", 400);
        }
        const hash = await (0, hash_1.Hash)(password);
        const otp = await (0, sendEmail_1.generateOTP)();
        const hashedOTP = await (0, hash_1.Hash)(String(otp));
        event_1.eventEmitter.emit("confirmEmail", { email, otp });
        const user = await this._userModel.createOneUser({ fullName, email, otp: hashedOTP, password: hash, age, phone, gender });
        return res.status(201).json({ message: "success", user });
    };
    confirmEmail = async (req, res, next) => {
        let { email, otp } = req.body;
        const user = await this._userModel.findOne({ email, confirmed: { $exists: false } });
        if (!user) {
            throw new classError_1.default("email not exist  or not confirmed", 400);
        }
        if (!await (0, hash_1.Compare)(otp, user?.otp)) {
            throw new classError_1.default("invalid otp", 400);
        }
        await this._userModel.updateOne({ email: user?.email }, { confirmed: true, $unset: { otp: "" } });
        return res.status(201).json({ message: "confirmed" });
    };
    signIn = async (req, res, next) => {
        let { email, password } = req.body;
        const user = await this._userModel.findOne({ email, confirmed: true, provider: user_model_1.userProviders.system });
        if (!user) {
            throw new classError_1.default("In-valid email or password", 404);
        }
        if (!await (0, hash_1.Compare)(password, user?.password)) {
            throw new classError_1.default("invalid password", 400);
        }
        const jwtid = (0, uuid_1.v4)();
        const access_token = await (0, token_1.generateToken)({
            payload: { id: user._id, email },
            signature: user.role == user_model_1.roleType.user ? process.env.ACCESS_TOKEN_USER : process.env.ACCESS_TOKEN_ADMIN,
            options: { expiresIn: 60 * 60, jwtid }
        });
        const refresh_token = await (0, token_1.generateToken)({
            payload: { id: user._id, email },
            signature: user.role == user_model_1.roleType.user ? process.env.REFRESH_TOKEN_USER : process.env.REFRESH_TOKEN_ADMIN,
            options: { expiresIn: "1y", jwtid }
        });
        return res.status(201).json({ message: "Done", access_token, refresh_token });
    };
    getProfile = async (req, res, next) => {
        const user = await this._userModel.findOneAndUpdate({
            _id: req.user?._id
        }, { $set: { status: user_model_1.userStatus.online } }, {
            populate: {
                path: "friends"
            }
        });
        const groups = await this._chatModel.find({
            filter: {
                participants: {
                    $in: [req.user?._id],
                }, group: {
                    $exists: true
                }
            }
        });
        return res.status(201).json({ message: "success", user, groups });
    };
    logout = async (req, res, next) => {
        const { flag } = req.body;
        if (flag === user_validation_1.flagType.all) {
            await this._userModel.updateOne({ _id: req.user?._id }, { changeCredentials: new Date() });
            return res.status(201).json({ message: "success , logout from devices" });
        }
        await this._revokeToken.create({
            tokenId: req.decoded?.jti,
            userId: req.user?._id,
            expireAt: new Date(req.decoded?.exp * 1000)
        });
        return res.status(201).json({ message: "success , logout from this device" });
    };
    refreshToken = async (req, res, next) => {
        const jwtid = (0, uuid_1.v4)();
        const access_token = await (0, token_1.generateToken)({
            payload: { id: req?.user?._id, email: req?.user?.email },
            signature: req?.user?.role == user_model_1.roleType.user ? process.env.ACCESS_TOKEN_USER : process.env.ACCESS_TOKEN_ADMIN,
            options: { expiresIn: 60 * 60, jwtid }
        });
        const refresh_token = await (0, token_1.generateToken)({
            payload: { id: req?.user?._id, email: req?.user?.email },
            signature: req?.user?.role == user_model_1.roleType.user ? process.env.REFRESH_TOKEN_USER : process.env.REFRESH_TOKEN_ADMIN,
            options: { expiresIn: "1y", jwtid }
        });
        await this._revokeToken.create({
            tokenId: req.decoded?.jti,
            userId: req.user?._id,
            expireAt: new Date(req.decoded?.exp * 1000)
        });
        return res.status(201).json({ message: "confirmed", access_token, refresh_token });
    };
    loginWithGmail = async (req, res, next) => {
        const { idToken } = req.body;
        const client = new google_auth_library_1.OAuth2Client();
        async function verify() {
            const ticket = await client.verifyIdToken({
                idToken,
                audience: process.env.WEB_CLIENT_ID,
            });
            const payload = ticket.getPayload();
            return payload;
        }
        const { email, email_verified, picture, name } = await verify();
        let user = await this._userModel.findOne({ email });
        if (!user) {
            user = await this._userModel.create({
                fullName: name,
                email: email,
                confirmed: email_verified,
                image: picture,
                provider: user_model_1.userProviders.google,
            });
        }
        if (user.provider !== user_model_1.userProviders.google) {
            throw new Error("please login on system");
        }
        const jwtid = (0, uuid_1.v4)();
        const access_token = await (0, token_1.generateToken)({
            payload: { id: user._id, email },
            signature: user.role == user_model_1.roleType.user ? process.env.ACCESS_TOKEN_USER : process.env.ACCESS_TOKEN_ADMIN,
            options: { expiresIn: 60 * 60, jwtid }
        });
        const refresh_token = await (0, token_1.generateToken)({
            payload: { id: user._id, email },
            signature: user.role == user_model_1.roleType.user ? process.env.REFRESH_TOKEN_USER : process.env.REFRESH_TOKEN_ADMIN,
            options: { expiresIn: "1y", jwtid }
        });
        return res.status(200).json({
            message: "success",
            access_token, refresh_token,
        });
    };
    forgetPassword = async (req, res, next) => {
        const { email } = req.body;
        const user = await this._userModel.findOne({ email, confirmed: true });
        if (!user) {
            throw new classError_1.default("user not found or not confirmed yet ", 404);
        }
        const otp = await (0, sendEmail_1.generateOTP)();
        const hashedOTP = await (0, hash_1.Hash)(String(otp));
        event_1.eventEmitter.emit("ForgetPassword", { email, otp });
        await this._userModel.updateOne({ email: user?.email }, { otp: hashedOTP });
        return res.status(200).json({
            message: "success send otp",
        });
    };
    resetPassword = async (req, res, next) => {
        const { email, otp, newPassword, cnewPassword } = req.body;
        const user = await this._userModel.findOne({ email, otp: { $exists: true } });
        if (!user) {
            throw new classError_1.default("user not found or not confirmed yet ", 404);
        }
        if (!await (0, hash_1.Compare)(otp, user?.otp)) {
            throw new classError_1.default("otp not match", 400);
        }
        const hash = await (0, hash_1.Hash)(newPassword);
        await this._userModel.updateOne({ email: user?.email }, { password: hash, $unset: { otp: "" } });
        return res.status(200).json({
            message: "success ",
        });
    };
    upload = async (req, res, next) => {
        const { originalname, ContentType } = req.body;
        const { key, url } = await (0, s3_config_1.createUploadFilrPresignedUrl)({
            originalname,
            ContentType,
            path: `user/${req.user?._id}/coverImages`,
        });
        const user = await this._userModel.findOneAndUpdate({
            _id: req.user?._id,
        }, {
            profileImage: key,
            tempProfileImage: req.user?.profileImage,
        });
        event_1.eventEmitter.emit("uploadProfileImage", { userId: req.user?._id, oldKey: req.user?.profileImage, key, expiresIn: 60 });
        return res.status(200).json({ message: "success", user, url });
    };
    freezeAccount = async (req, res, next) => {
        const { userId } = req.params;
        if (userId && req.user?.role !== user_model_1.roleType.admin) {
            throw new classError_1.default("unauthorized", 401);
        }
        const user = await this._userModel.findOneAndUpdate({
            _id: userId || req.user?._id
        }, {
            deletedAt: new Date(),
            deletedBy: req.user?._id,
            changeCredentials: new Date()
        });
        if (!user) {
            throw new classError_1.default("user not found", 404);
        }
        return res.status(200).json({
            message: "freezed ",
        });
    };
    unfreezeAccount = async (req, res, next) => {
        const { userId } = req.params;
        if (req.user?.role !== user_model_1.roleType.admin) {
            throw new classError_1.default("unauthorized", 401);
        }
        const user = await this._userModel.findOneAndUpdate({
            _id: userId || req.user?._id, deletedAt: { $exists: true },
        }, {
            $unset: { deletedAt: "", deletedBy: "" }, restoredAt: new Date(),
            restoredBy: req.user?._id
        });
        if (!user) {
            throw new classError_1.default("user not found", 404);
        }
        return res.status(200).json({
            message: "unfreezed ",
        });
    };
    dashboard = async (req, res, next) => {
        const result = await Promise.allSettled([
            this._userModel.find({ filter: {} }),
            this._postModel.find({ filter: {} })
        ]);
        return res.status(200).json({
            message: "success",
            result
        });
    };
    updateRole = async (req, res, next) => {
        const { userId } = req.params;
        const { role: newRole } = req.body;
        const denyRoles = [newRole, user_model_1.roleType.superAdmin];
        if (req?.user?.role == user_model_1.roleType.admin) {
            denyRoles.push(user_model_1.roleType.admin);
            if (newRole == user_model_1.roleType.superAdmin) {
                denyRoles.push(user_model_1.roleType.user);
            }
        }
        console.log({ denyRoles });
        const user = await this._userModel.findOneAndUpdate({
            _id: userId,
            role: { $nin: denyRoles }
        }, { role: newRole }, { new: true });
        if (!user) {
            throw new classError_1.default("user not found", 404);
        }
        return res.status(200).json({
            message: "success",
            user
        });
    };
    sendRequest = async (req, res, next) => {
        const { userId } = req.params;
        const user = await this._userModel.findOne({ _id: userId });
        if (!user) {
            throw new classError_1.default("user not found", 404);
        }
        const checkRequest = await this._friendRequestModel.findOne({
            createdBy: { $in: [req.user?._id, userId] },
            sendTo: { $in: [req.user?._id, userId] },
        });
        if (req?.user?._id?.toString() === userId) {
            throw new classError_1.default("you can't send request to yourself", 400);
        }
        if (checkRequest) {
            throw new classError_1.default("request already sent", 400);
        }
        const friendRequest = await this._friendRequestModel.create({
            createdBy: req.user?._id,
            sendTo: userId,
        });
        return res.status(200).json({
            message: "success",
            friendRequest
        });
    };
    acceptRequest = async (req, res, next) => {
        const { requestId } = req.params;
        const request = await this._friendRequestModel.findOneAndUpdate({ _id: requestId, sendTo: req.user?._id, acceptedAt: { $exists: false } }, { acceptedAt: new Date() }, { new: true });
        if (!request) {
            throw new classError_1.default("request not found", 404);
        }
        await Promise.all([
            this._userModel.updateOne({ _id: request.createdBy }, { $push: { friends: request.sendTo } }),
            this._userModel.updateOne({ _id: request.sendTo }, { $push: { friends: request.createdBy } })
        ]);
        return res.status(200).json({
            message: "accepted", request
        });
    };
    blockUser = async (req, res, next) => {
        const { userId } = req.params;
        if (userId == req.user?._id?.toString()) {
            throw new classError_1.default("you can't block yourself", 400);
        }
        const user = await this._userModel.findOneAndUpdate({ _id: userId }, {
            $addToSet: { blockedBy: req.user?._id },
            $pull: { friends: req.user?._id }
        }, { new: true });
        if (!user) {
            throw new classError_1.default("user not found", 404);
        }
        await this._userModel.findOneAndUpdate({ _id: req.user?._id }, { $pull: { friends: userId }, $addToSet: { blockedUsers: userId } }, { new: true });
        return res.status(200).json({ message: "success", user });
    };
    deleteFriendRequest = async (req, res, next) => {
        const { requestId } = req.params;
        const request = await this._friendRequestModel.findOneAndDelete({ _id: requestId, sendTo: req.user?._id, acceptedAt: { $exists: false } });
        if (!request) {
            throw new classError_1.default("request not found", 404);
        }
        return res.status(200).json({ message: "Deleted successfully" });
    };
    unFriend = async (req, res, next) => {
        const { userId } = req.params;
        const user = await this._userModel.findOne({ _id: userId, friends: req.user?._id });
        if (!user) {
            throw new classError_1.default("user not found", 404);
        }
        await Promise.all([
            this._userModel.updateOne({ _id: userId }, { $pull: { friends: req.user?._id } }),
            this._userModel.updateOne({ _id: req.user?._id }, { $pull: { friends: userId } })
        ]);
        return res.status(200).json({ message: "success" });
    };
    getOneUser = async (parent, args, context) => {
        await (0, validation_1.validationGQL)(user_validation_1.getOneUserSchema, args);
        const userExist = await this._userModel.findOne({ _id: args.id });
        if (!userExist) {
            throw new graphql_1.GraphQLError("user not found", {
                extensions: {
                    statusCode: 404,
                    message: "user not found"
                }
            });
        }
        return userExist;
    };
    getAllUsers = async (parent, args) => {
        return await this._userModel.find({ filter: {} });
    };
    creatOneUser = async (parent, args) => {
        const { fName, lName, email, password, age, gender, phone } = args;
        const user = await this._userModel.findOne({ email });
        if (user) {
            throw new graphql_1.GraphQLError("user already exists", {
                extensions: {
                    statusCode: 400,
                    message: "user already exists"
                }
            });
        }
        const hasPassword = await (0, hash_1.Hash)(password);
        const newUser = await this._userModel.create({
            fName,
            lName,
            email,
            password: hasPassword,
            age,
            gender,
            phone
        });
        return newUser;
    };
}
exports.default = new UserService();
