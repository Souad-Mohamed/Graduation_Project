import { Server, Socket } from "socket.io"
import AppError from "../../utils/classError"
import { decodedTokenAndFetchUser, GetSignature, TokenType } from "../../utils/token"
import { Server as httpServer } from "http"
import { ChatGetway } from "../chat/chat.getewat"
import { userRepository } from "../../DB/repositories/user.repository"
import userModel, { userStatus } from "../../DB/models/user.model"

export const connectionSockets = new Map<string, string[]>()

let io: Server | undefined = undefined
const _userModel = new userRepository(userModel)
export const initializeGetway = (server: httpServer) => {

  //initialize io
  io = new Server(server, {
    cors: {
      origin: "*"
    }
  })


  //initialize middleware
io.use(async (socket: Socket, next) => {
    try {
      const { authorization } = socket.handshake.auth

      const [prefix, token] = authorization?.split(" ") || []

      if (!prefix || !token) {
        return next(new AppError("token not exist", 400))
      }

      const signature = await GetSignature(TokenType.access, prefix)
      if (!signature) {
        return next(new AppError("Invalid signature", 400))

      }
      const { user, decoded } = await decodedTokenAndFetchUser(token, signature)
      const socketIds = connectionSockets.get(user._id.toString()) || []
      socketIds.push(socket.id)

      connectionSockets.set(user._id.toString(), socketIds)
      console.log(connectionSockets)
      socket.data.user = user
      next()


    } catch (error: any) {
      next(error)
    }
  })



  const chatGetway = new ChatGetway()
let onlineUsers={}
  io.on("connection", async (socket: Socket) => {

    console.log(socket.data.user._id)


    chatGetway.register(socket, getIo())

    function removeSocket() {
      let remainningTabs = connectionSockets.get(socket?.data?.user?._id.toString()!)?.filter((tab) => {
        return tab !== socket.id
      })

      if (remainningTabs?.length) {
        connectionSockets.set(socket.data.user._id.toString(), remainningTabs)
      } else {
        connectionSockets.delete(socket.data.user._id.toString())
      }



    }
    socket.on("disconnect", async () => {
      removeSocket()
      await _userModel.findOneAndUpdate(
        { _id: socket.data.user._id },
        { status: userStatus.offline, lastActive: new Date() },
        { new: true }
      )
      getIo().emit("offline_user", socket.data.user._id.toString());

      console.log("user disconnected")

    })
  })


}


export const getIo = () => {
  if (!io) {
    throw new AppError("io not initialized", 400)
  }
  return io
}