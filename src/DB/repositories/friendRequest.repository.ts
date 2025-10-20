import { DbRepository } from "./db.repository";
import { Model } from "mongoose";
import { IFriendRequest } from "../models/friendRequest.model";




export class FriendRequestRepository extends DbRepository<IFriendRequest >{
    constructor(protected override model:Model<IFriendRequest>){
        super(model)
    }
}