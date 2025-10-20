import { NextFunction, Request, Response } from "express";

import { Types } from "mongoose";
import { confirmEmailSchemaType, flagType, forgetPasswordSchemaType, freezeSchemaType, getOneUserSchema, loginWithGmailSchemaType, logoutSchemaType, resetPasswordSchemaType, signInSchemaType, signUpSchemaType } from "./user.validation";
import { DbRepository } from "../../DB/repositories/db.repository";
import AppError from "../../utils/classError";
import { userRepository } from "../../DB/repositories/user.repository";
import { Compare, Hash } from "../../utils/hash";
import { eventEmitter } from "../../utils/event";
import { generateOTP } from "../../service/sendEmail";
import { generateToken } from "../../utils/token";
import { v4 as uuidv4 } from 'uuid';
import userModel, { roleType, userProviders, userStatus } from "../../DB/models/user.model";
import { RevokeTokenRepository } from "../../DB/repositories/revoke.repository";
import revokeTokenModel from "../../DB/models/revoke-token.model";
import { OAuth2Client, TokenPayload } from "google-auth-library";
import { createUploadFilrPresignedUrl, uploadFile, uploadFiles } from "../../utils/s3.config";
import { PostRepository } from "../../DB/repositories/post.repository";
import postModel from "../../DB/models/post.model";
import { FriendRequestRepository } from "../../DB/repositories/friendRequest.repository";
import friendRequestModel from "../../DB/models/friendRequest.model";
import { ChatRepository } from "../../DB/repositories/chat.repository";
import ChatModel from "../../DB/models/chat.model";
import { GraphQLError } from "graphql";
import { AuthenticationGQL } from "../../middleware/authentication";
import { AuthorizationGQL } from "../../middleware/Authorization";
import { validationGQL } from "../../middleware/validation";



//;

class UserService {
  // private _userModel:Model<IUser>=userModel

  private _userModel = new userRepository(userModel)
  private _revokeToken = new RevokeTokenRepository(revokeTokenModel)
  private _postModel = new PostRepository(postModel)
  private _friendRequestModel = new FriendRequestRepository(friendRequestModel)
  private _chatModel = new ChatRepository(ChatModel)

  constructor() { }
  //______________________signUp____________
  signUp = async (req: Request, res: Response, next: NextFunction) => {

    let { fullName, email, password, cPassword, age, phone, gender }: signUpSchemaType = req.body

    if (await this._userModel.findOne({ email })) {
      throw new AppError("email already exist", 400)
    }
    const hash = await Hash(password)
    const otp = await generateOTP()
    const hashedOTP = await Hash(String(otp))
    eventEmitter.emit("confirmEmail", { email, otp })
    const user = await this._userModel.createOneUser({ fullName, email, otp: hashedOTP, password: hash, age, phone, gender })

    return res.status(201).json({ message: "success", user })
  }

  //________________________confirmEmail_________________
  confirmEmail = async (req: Request, res: Response, next: NextFunction) => {

    let { email, otp }: confirmEmailSchemaType = req.body
    const user = await this._userModel.findOne({ email, confirmed: { $exists: false } })
    if (!user) {
      throw new AppError("email not exist  or not confirmed", 400)
    }
    if (!await Compare(otp, user?.otp!)) {
      throw new AppError("invalid otp", 400)

    }
    await this._userModel.updateOne({ email: user?.email }, { confirmed: true, $unset: { otp: "" } })
    return res.status(201).json({ message: "confirmed" })
  }


  //________________________signIn_________________
  signIn = async (req: Request, res: Response, next: NextFunction) => {

    let { email, password }: signInSchemaType = req.body
    const user = await this._userModel.findOne({ email, confirmed: true, provider: userProviders.system })
    if (!user) {
      throw new AppError("In-valid email or password", 404)
    }
    if (!await Compare(password, user?.password!)) {
      throw new AppError("invalid password", 400)

    }
    const jwtid = uuidv4()
    const access_token = await generateToken({
      payload: { id: user._id, email },
      signature: user.role == roleType.user ? process.env.ACCESS_TOKEN_USER! : process.env.ACCESS_TOKEN_ADMIN!,
      options: { expiresIn: 60 * 60, jwtid }
    }
    )
    const refresh_token = await generateToken({
      payload: { id: user._id, email },
      signature: user.role == roleType.user ? process.env.REFRESH_TOKEN_USER! : process.env.REFRESH_TOKEN_ADMIN!,
      options: { expiresIn: "1y", jwtid }
    })

    return res.status(201).json({ message: "Done", access_token, refresh_token })
  }

  
//________________________getProfile_________________
  getProfile = async (req: Request, res: Response, next: NextFunction) => {

    const user = await this._userModel.findOneAndUpdate({
      _id: req.user?._id
    }, { $set: { status: userStatus.online } }, {
      populate: {
        path: "friends"
      }
    })
    const groups = await this._chatModel.find({
      filter: {
        participants: {
          $in: [req.user?._id],
        }, group: {
          $exists: true
        }
      }
    })
    return res.status(201).json({ message: "success", user, groups })
  }



  //________________________logout_________________
  logout = async (req: Request, res: Response, next: NextFunction) => {
    const { flag }: logoutSchemaType = req.body
    if (flag === flagType.all) {
      await this._userModel.updateOne({ _id: req.user?._id }, { changeCredentials: new Date() })
      return res.status(201).json({ message: "success , logout from devices" })

    }
    await this._revokeToken.create({
      tokenId: req.decoded?.jti!,
      userId: req.user?._id!,
      expireAt: new Date(req.decoded?.exp! * 1000)
    })
    return res.status(201).json({ message: "success , logout from this device" })

  }

  //________________________refreshToken_________________
  refreshToken = async (req: Request, res: Response, next: NextFunction) => {
    const jwtid = uuidv4()
    const access_token = await generateToken({
      payload: { id: req?.user?._id, email: req?.user?.email },
      signature: req?.user?.role == roleType.user ? process.env.ACCESS_TOKEN_USER! : process.env.ACCESS_TOKEN_ADMIN!,
      options: { expiresIn: 60 * 60, jwtid }
    }
    )
    const refresh_token = await generateToken({
      payload: { id: req?.user?._id, email: req?.user?.email },
      signature: req?.user?.role == roleType.user ? process.env.REFRESH_TOKEN_USER! : process.env.REFRESH_TOKEN_ADMIN!,
      options: { expiresIn: "1y", jwtid }
    })
    await this._revokeToken.create({
      tokenId: req.decoded?.jti!,
      userId: req.user?._id!,
      expireAt: new Date(req.decoded?.exp! * 1000)
    })
    return res.status(201).json({ message: "confirmed", access_token, refresh_token })
  }


  //________________________loginWithGmail_________________
  loginWithGmail = async (req: Request, res: Response, next: NextFunction) => {
    const { idToken }: loginWithGmailSchemaType = req.body

    const client = new OAuth2Client()

    async function verify() {
      const ticket = await client.verifyIdToken({
        idToken,
        audience: process.env.WEB_CLIENT_ID!,
      })
      const payload = ticket.getPayload()
      return payload
    }

    const { email, email_verified, picture, name } = await verify() as TokenPayload
    let user = await this._userModel.findOne({ email })

    if (!user) {
      user = await this._userModel.create({
        fullName: name!,
        email: email!,
        confirmed: email_verified!,
        image: picture!,
        provider: userProviders.google,
      })
    }


    if (user.provider !== userProviders.google) {
      throw new Error("please login on system")
    }
    const jwtid = uuidv4()
    const access_token = await generateToken({
      payload: { id: user._id, email },
      signature: user.role == roleType.user ? process.env.ACCESS_TOKEN_USER! : process.env.ACCESS_TOKEN_ADMIN!,
      options: { expiresIn: 60 * 60, jwtid }
    }
    )
    const refresh_token = await generateToken({
      payload: { id: user._id, email },
      signature: user.role == roleType.user ? process.env.REFRESH_TOKEN_USER! : process.env.REFRESH_TOKEN_ADMIN!,
      options: { expiresIn: "1y", jwtid }
    })

    return res.status(200).json({
      message: "success",
      access_token, refresh_token,
    })
  }

  //________________________forgetPassword_________________
  forgetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email }: forgetPasswordSchemaType = req.body
    const user = await this._userModel.findOne({ email, confirmed: true })
    if (!user) {
      throw new AppError("user not found or not confirmed yet ", 404)
    }
    const otp = await generateOTP()
    const hashedOTP = await Hash(String(otp))
    eventEmitter.emit("ForgetPassword", { email, otp })
    await this._userModel.updateOne({ email: user?.email }, { otp: hashedOTP })
    return res.status(200).json({
      message: "success send otp",

    })
  }

  //________________________resetPassword_________________
  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp, newPassword, cnewPassword }: resetPasswordSchemaType = req.body
    const user = await this._userModel.findOne({ email, otp: { $exists: true } })
    if (!user) {
      throw new AppError("user not found or not confirmed yet ", 404)
    }
    if (!await Compare(otp, user?.otp!)) {
      throw new AppError("otp not match", 400)
    }
    const hash = await Hash(newPassword)
    await this._userModel.updateOne({ email: user?.email }, { password: hash, $unset: { otp: "" } })
    return res.status(200).json({
      message: "success ",
    })
  }


  //________________________upload_________________
  upload = async (req: Request, res: Response, next: NextFunction) => {

    const { originalname, ContentType } = req.body
    const { key, url } = await createUploadFilrPresignedUrl({
      originalname,
      ContentType,
      path: `user/${req.user?._id}/coverImages`,
    })
    const user = await this._userModel.findOneAndUpdate({
      _id: req.user?._id,

    }, {
      profileImage: key,
      tempProfileImage: req.user?.profileImage,
    })
    eventEmitter.emit("uploadProfileImage", { userId: req.user?._id!, oldKey: req.user?.profileImage!, key, expiresIn: 60 })
    return res.status(200).json({ message: "success", user, url })
  }

  //________________________freezeAccount_________________
  freezeAccount = async (req: Request, res: Response, next: NextFunction) => {
    const { userId }: freezeSchemaType = req.params as unknown as { userId: string }
    if (userId && req.user?.role !== roleType.admin) {
      throw new AppError("unauthorized", 401)
    }
    const user = await this._userModel.findOneAndUpdate({
      _id: userId || req.user?._id
    }, {
      deletedAt: new Date(),
      deletedBy: req.user?._id,
      changeCredentials: new Date()
    })
    if (!user) {
      throw new AppError("user not found", 404)
    }
    return res.status(200).json({
      message: "freezed ",
    })
  }

  //________________________unfreezeAccount_________________
  unfreezeAccount = async (req: Request, res: Response, next: NextFunction) => {
    const { userId }: freezeSchemaType = req.params as unknown as { userId: string }
    if (req.user?.role !== roleType.admin) {
      throw new AppError("unauthorized", 401)
    }
    const user = await this._userModel.findOneAndUpdate({
      _id: userId || req.user?._id, deletedAt: { $exists: true },
      // deletedBy:{ $ne: req.user?._id }
    }, {
      $unset: { deletedAt: "", deletedBy: "" }, restoredAt: new Date(),
      restoredBy: req.user?._id
    })
    if (!user) {
      throw new AppError("user not found", 404)
    }
    return res.status(200).json({
      message: "unfreezed ",
    })
  }
  //________________________dashboard_________________
  dashboard = async (req: Request, res: Response, next: NextFunction) => {
    const result = await Promise.allSettled([
      this._userModel.find({ filter: {} }),
      this._postModel.find({ filter: {} })
    ])
    return res.status(200).json({
      message: "success",
      result
    })
  }

  //________________________updateRole_________________
  updateRole = async (req: Request, res: Response, next: NextFunction) => {

    const { userId } = req.params as unknown as { userId: string }
    const { role: newRole } = req.body as unknown as { role: roleType }
    const denyRoles: roleType[] = [newRole, roleType.superAdmin]
    if (req?.user?.role == roleType.admin) {
      denyRoles.push(roleType.admin)
      if (newRole == roleType.superAdmin) {
        denyRoles.push(roleType.user)
      }
    }
    console.log({ denyRoles })
    const user = await this._userModel.findOneAndUpdate(
      {
        _id: userId,
        role: { $nin: denyRoles }
      },
      { role: newRole },
      { new: true })
    if (!user) {
      throw new AppError("user not found", 404)
    }
    return res.status(200).json({
      message: "success",
      user
    })
  }

  //________________________sendRequest_________________
  sendRequest = async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params as unknown as { userId: string }
    const user = await this._userModel.findOne({ _id: userId })
    if (!user) {
      throw new AppError("user not found", 404)
    }

    const checkRequest = await this._friendRequestModel.findOne({
      createdBy: { $in: [req.user?._id, userId] },
      sendTo: { $in: [req.user?._id, userId] },
    })
    if (req?.user?._id?.toString() === userId) {
      throw new AppError("you can't send request to yourself", 400)
    }
    if (checkRequest) {
      throw new AppError("request already sent", 400)
    }
    const friendRequest = await this._friendRequestModel.create({
      createdBy: req.user?._id as unknown as Types.ObjectId,
      sendTo: userId as unknown as Types.ObjectId,
    })
    return res.status(200).json({
      message: "success",
      friendRequest
    })
  }

  //________________________acceptRequest_________________
  acceptRequest = async (req: Request, res: Response, next: NextFunction) => {
    const { requestId } = req.params as unknown as { requestId: string }
    const request = await this._friendRequestModel.findOneAndUpdate(
      { _id: requestId, sendTo: req.user?._id, acceptedAt: { $exists: false } }, { acceptedAt: new Date() }, { new: true })
    if (!request) {
      throw new AppError("request not found", 404)
    }
    await Promise.all([
      this._userModel.updateOne({ _id: request.createdBy }, { $push: { friends: request.sendTo } }),
      this._userModel.updateOne({ _id: request.sendTo }, { $push: { friends: request.createdBy } })
    ])
    return res.status(200).json({
      message: "accepted", request
    })

  }

  //________________________blockUser_________________
  blockUser = async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params as unknown as { userId: string }
    if (userId == req.user?._id?.toString()) {
      throw new AppError("you can't block yourself", 400)
    }
    const user = await this._userModel.findOneAndUpdate({ _id: userId }
      , {
        $addToSet: { blockedBy: req.user?._id },
        $pull: { friends: req.user?._id }
      }, { new: true })
    if (!user) {
      throw new AppError("user not found", 404)
    }
    await this._userModel.findOneAndUpdate(
      { _id: req.user?._id },
      { $pull: { friends: userId }, $addToSet: { blockedUsers: userId } },
      { new: true }
    )
    return res.status(200).json({ message: "success", user })
  }


  //________________________deleteFriendRequest_________________
  deleteFriendRequest = async (req: Request, res: Response, next: NextFunction) => {
    const { requestId } = req.params
    const request = await this._friendRequestModel.findOneAndDelete({ _id: requestId, sendTo: req.user?._id, acceptedAt: { $exists: false } })
    if (!request) {
      throw new AppError("request not found", 404)
    }
    return res.status(200).json({ message: "Deleted successfully" })

  }


  //________________________unFriend_________________
  unFriend = async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params as unknown as { userId: string }
    const user = await this._userModel.findOne({ _id: userId, friends: req.user?._id })
    if (!user) {
      throw new AppError("user not found", 404)
    }

    await Promise.all([
      this._userModel.updateOne({ _id: userId }, { $pull: { friends: req.user?._id } }),
      this._userModel.updateOne({ _id: req.user?._id }, { $pull: { friends: userId } })
    ])
    return res.status(200).json({ message: "success" })
  }




  //=================GrapghQL==================
  getOneUser = async (parent: any, args: { id: string }, context: any) => {
    //  const {user}= await AuthenticationGQL(context.req.headers.authorization)
    //  const auth=await AuthorizationGQL({accessRoles:[roleType.user ],role:user.role})
    await validationGQL<typeof args>(getOneUserSchema, args)
    const userExist = await this._userModel.findOne({ _id: args.id })
    if (!userExist) {
      throw new GraphQLError("user not found", {
        extensions: {
          statusCode: 404,
          message: "user not found"
        }
      })
    }
    return userExist

  }


//________________________getAllUsers_________________
  getAllUsers = async (parent: any, args: any) => {
    return await this._userModel.find({ filter: {} })
  }


//________________________creatOneUser_________________
  creatOneUser = async (parent: any, args: any) => {

    const { fName, lName, email, password, age, gender, phone } = args
    const user = await this._userModel.findOne({ email })
    if (user) {
      throw new GraphQLError("user already exists", {
        extensions: {
          statusCode: 400,
          message: "user already exists"
        }
      })
    }
    const hasPassword = await Hash(password)
    const newUser = await this._userModel.create({
      fName,
      lName,
      email,
      password: hasPassword,
      age,
      gender,
      phone
    })
    return newUser

  }





}

export default new UserService()
