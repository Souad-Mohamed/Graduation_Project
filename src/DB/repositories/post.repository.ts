import { DbRepository } from "./db.repository";
import { IPost } from "../models/post.model";
import { Model } from "mongoose";




export class PostRepository extends DbRepository<IPost >{
    constructor(protected override model:Model<IPost>){
        super(model)
    }
}