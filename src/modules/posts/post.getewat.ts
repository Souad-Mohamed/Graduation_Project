import { Socket } from "socket.io"
import { Server } from "socket.io"
import { PostEvents } from "./post.events"



export class PostGetway{
private postEvents:PostEvents=new PostEvents()
constructor(){
    
}
register=(socket:Socket,io:Server)=>{
   this.postEvents.likePostGQL(socket,io)
  

}
}