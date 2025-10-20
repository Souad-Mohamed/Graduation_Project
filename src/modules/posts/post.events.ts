import { Server, Socket } from "socket.io"
import PostService from "./post.service"



export class PostEvents{
    private postService=  PostService
    constructor(){}

    likePostGQL=(socket:Socket,io:Server)=>{
        socket.on("likePost",(data)=>{
            this.postService.likePostGQL(data,socket,io)
        })
    }
}