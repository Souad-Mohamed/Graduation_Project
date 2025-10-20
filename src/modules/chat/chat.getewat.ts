import { Socket } from "socket.io"
import { ChatEvents } from "./chat.events"
import { Server } from "socket.io"



export class ChatGetway{
private chatEvents:ChatEvents=new ChatEvents()
constructor(){
    
}
register=(socket:Socket,io:Server)=>{
   this.chatEvents.sayHi(socket,io)
   this.chatEvents.sendMessage(socket,io)
   this.chatEvents.typing(socket,io)
   this.chatEvents.online_user(socket,io)
   this.chatEvents.join_room(socket,io)
   this.chatEvents.sendGroupMessage(socket,io)

   

}
}