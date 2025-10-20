import mongoose, { HydratedDocument, Types } from "mongoose";
import { Schema } from "mongoose";
import { IPost } from "./post.model";




export interface IFriendRequest {
   
    
    createdBy: Types.ObjectId,
   sendTo:Types.ObjectId,
   acceptedAt:Date,
   
    

}

const friendRequestSchema = new mongoose.Schema<IFriendRequest>({
  createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  sendTo: { type: Schema.Types.ObjectId, ref: "User" },
  acceptedAt: { type: Date },

}, {
    timestamps: true,
    strictQuery: true,

})

friendRequestSchema.pre(["find", "findOne","findOneAndDelete","findOneAndUpdate"], function (next) {
    const query = this.getQuery()
    const { paranoid, ...rest } = query
    if (paranoid === false) {
        this.setQuery({ ...rest })
    } else {
        this.setQuery({ ...rest, deletedAt: { $exists: false } })
    }
    next()
})


const friendRequestModel = mongoose.models.friendRequest || mongoose.model<IFriendRequest>("friendRequest", friendRequestSchema)

export default friendRequestModel