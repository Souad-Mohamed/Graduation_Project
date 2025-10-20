import { Request, Response, NextFunction } from "express"
import { Server, Socket } from "socket.io"
import { userRepository } from "../../DB/repositories/user.repository"
import userModel, { userStatus } from "../../DB/models/user.model"
import { ChatRepository } from "../../DB/repositories/chat.repository"
import chatModel from "../../DB/models/chat.model"
import AppError from "../../utils/classError"
import { connectionSockets } from "../getway/geteway"
import { Types } from "mongoose"
import { deleteFile, deleteFiles, uploadFile, uploadFiles } from "../../utils/s3.config"
import { v4 as uuidv4 } from "uuid"


export class ChatService {
  private _userModel = new userRepository(userModel)
  private _chatModel = new ChatRepository(chatModel)
  constructor() {
  }

  //__________rest api_____________


  //=====================get chat=====================
  getChat = async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params as { userId: string }
    let { page, limit = 5 } = req.query as unknown as { page: number, limit: number }
    if (page < 0 || !page) page = 1
    page = page * 1 || 1
    limit = limit * 1 || 5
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
    })
    if (!chat) {
      throw new AppError("chat not found", 404)
    }
    return res.status(200).json({ message: "success", chat })
  }



  //=====================create group chat=====================
  createGroupChat = async (req: Request, res: Response, next: NextFunction) => {
    let { groupImage, group, participants } = req.body
    const createdBy = req.user?._id as Types.ObjectId
    const dbParticipants = participants.map((participant: string) => Types.ObjectId.createFromHexString(participant))
    const users = await this._userModel.find({
      filter: {
        _id: {
          $in: participants
        }, friends: {
          $in: [createdBy]
        }
      }
    })
    if (users.length !== participants.length) {
      throw new AppError("some participants not found", 404)
    }
    const roomId = group.replaceAll(/\s+/g, "-") + "_" + uuidv4()
    if (req?.file) {
      groupImage = await uploadFile({
        path: `chat/${roomId}`,
        file: req.file as Express.Multer.File
      })
    }
    dbParticipants.push(createdBy)
    const chat = await this._chatModel.create({
      participants: dbParticipants,
      createdBy,
      group,
      groupImage,
      roomId,
      messages: [],
    })
    if (!chat) {
      if (groupImage) {
        await deleteFiles({ urls: [groupImage] })
      }
      throw new AppError("chat not created", 400)
    }
    return res.status(201).json({ message: "success", chat })

  }

  //=====================get group chat=====================
  getGroupChat = async (req: Request, res: Response, next: NextFunction) => {
    const { groupId } = req.params as { groupId: string }
    let { page, limit = 5 } = req.query as unknown as { page: number, limit: number }
    if (page < 0 || !page) page = 1
    page = page * 1 || 1
    limit = limit * 1 || 5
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
    })
    if (!chat) {
      throw new AppError("chat not found", 404)
    }
    return res.status(200).json({ message: "success", chat })
  }






  //______________socket io_____________
  sayHi = (data: any, socket: Socket, io: Server) => {
    console.log(data)
  }

  sendMessage = async (data: any, socket: Socket, io: Server) => {

    const { content, sendTo } = data
    const createdBy = socket.data.user._id
    console.log(createdBy)
    const user = await this._userModel.findOne({
      _id: sendTo,
      friends: {
        $in: [createdBy]
      }
    })
    if (!user) {
      throw new AppError("user not found", 404)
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
    })
    if (!chat) {
      const newChat = await this._chatModel.create({
        participants: [createdBy, sendTo],
        createdBy,
        messages: [{
          content,
          createdBy,

        }]
      })

    }
    io.to(connectionSockets.get(createdBy.toString())!).emit("successMessage", { content })
    io.to(connectionSockets.get(sendTo.toString())!).emit("newMessage", { content, from: socket.data.user })
  }


  typing = async (data: any, socket: Socket, io: Server) => {
    const { sendTo } = data
    if (!sendTo) return console.log("⚠️ No sendTo in data");
    console.log(" Target sockets for typing:")


    io.to(connectionSockets.get(sendTo.toString())!).emit("typing", { from: socket.data.user });
  }


  online_user = async (data: any, socket: Socket, io: Server) => {
    const userId = socket.data.user._id

    const user = await this._userModel.findOneAndUpdate(
      { _id: userId },
      { $set: { status: userStatus.online }, $unset: { lastActive: 1 } },
      { new: true }
    );
    socket.broadcast.emit("online_user", socket.data.user._id.toString());
    console.log("user online", socket.data.user._id.toString())

  }
  join_room = async (data: any, socket: Socket, io: Server) => {
    console.log(data)

    const { roomId } = data
    const chat = await this._chatModel.findOne({
      roomId,
      participants: {
        $in: [socket.data.user._id]
      },
      group: {
        $exists: true
      }
    })
    if (!chat) {
      throw new AppError("chat not found", 404)
    }
    socket.join(roomId)

  }

  sendGroupMessage = async (data: any, socket: Socket, io: Server) => {

    const { content, groupId } = data
    const createdBy = socket.data.user._id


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
    })
    if (!chat) {
      throw new AppError("chat not found", 404)
    }
    io.to(connectionSockets.get(createdBy.toString())!).emit("successMessage", { content })
    io.to(chat?.roomId!).emit("newMessage", { content, from: socket.data.user, groupId })

  }
}

