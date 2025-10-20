import mongoose, { Types } from "mongoose";


export interface IRevokeToken{
    userId:Types.ObjectId,
    tokenId:string,
    expireAt:Date
}
const RevokeTokenSchema = new mongoose.Schema({
    tokenId: {
        type: String,
        required: true 
    }, 
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true ,
        ref:"User"
    },
    expireAt: {
         type: Date,
        required: true 
    }
},{
    timestamps: true,
  
})

const revokeTokenModel = mongoose.models.RevokeToken || mongoose.model<IRevokeToken>( 'RevokeToken', RevokeTokenSchema)

export default revokeTokenModel