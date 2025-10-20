import { Server, Socket } from "socket.io"
import { ChatService } from "./chat.service"
import { connectionSockets } from "../getway/geteway"
import { sendMessageSchema } from "./chat.validation"




export class ChatEvents {
  private chatService: ChatService = new ChatService()
  constructor() { }

  sayHi = (socket: Socket, io: Server) => {
    socket.on("sayHi", (data) => {
      this.chatService.sayHi(data, socket, io)
    })
  }

  // sendMessage = (socket: Socket, io: Server) => {
  //   socket.on("sendMessage", (data) => {
  //     this.chatService.sendMessage(data, socket, io)
  //   })
  // }


sendMessage = (socket: Socket, io: Server) => {
    socket.on("sendMessage", (data) => {
      const parsed = sendMessageSchema.safeParse(data);

  if (!parsed.success) {
   console.log("🔪🔪ERRRRoRRRRR🔪🔪",parsed.error)
   return 
  }
      this.chatService.sendMessage(data, socket, io)
    })
  }


  typing = (socket: Socket, io: Server) => {
    socket.on("typing", (data) => {
      console.log("📩 Received typing event:", data);
      this.chatService.typing(data, socket, io)
    });

  }

  

  online_user = (socket: Socket, io: Server) => {
    socket.on("online_user", () => {
console.log("****",socket.data.user._id)
    this.chatService.online_user(socket.data.user._id, socket, io);

    });

  }

join_room = (socket: Socket, io: Server) => {
    socket.on("join_room", (data) => {
      this.chatService.join_room(data, socket, io)
    })
  }


sendGroupMessage = (socket: Socket, io: Server) => {
    socket.on("sendGroupMessage", (data) => {
      this.chatService.sendGroupMessage(data, socket, io)
    })
  }


}