import mongoose, { Types } from "mongoose";
import { boolean } from "zod";


export enum genderType {
    male = "male",
    female = "female"
}

export enum roleType {
    user = "user",
    admin = "admin",
    superAdmin="superAdmin"
}
export enum userProviders {
    system = "system",
    google = "google"
}

export enum userStatus{
    online="online",
    offline="offline",
}

export interface IUser {
    _id: Types.ObjectId,
    fName: string,
    lName: string,
    fullName?: string,
    email: string,
    password: string,
    age: number,
    gender: genderType,
    role: roleType,
    phone?: string,
    address?: string,
    createdAt: Date,
    updatedAt: Date,
    otp?: string,
    confirmed?: boolean,
    changeCredentials?: Date,
    image?: string,
    provider: userProviders,
    profileImage?:string,
    tempProfileImage?:string,
    deletedAt?:Date,
    deletedBy?:string,
    restoredAt?:Date,
    restoredBy?:string,
    friends?:Types.ObjectId[],
    blockedBy?:Types.ObjectId[],
    blockedUsers?:Types.ObjectId[],
    status:userStatus,
    lastActive?:Date
}

const userSchema = new mongoose.Schema<IUser>({
    fName: { type: String, minLength: 1, maxLength: 10, trim: true },
    lName: { type: String, minLength: 1, maxLength: 10, trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: function():boolean{
        return this.provider ===userProviders.google? false:true
    }
        , trim: true },
    age: { type: Number, required: function():boolean{
        return this.provider ===userProviders.google? false:true
    }, min: 18, max: 60 },
    gender: { type: String, enum: genderType, required: function():boolean{
        return this.provider ===userProviders.google? false:true
    } },
    role: { type: String, enum: roleType, default: roleType.user },
    phone: { type: String },
    address: { type: String },
    otp: { type: String },
    confirmed: { type: Boolean },
    changeCredentials: { type: Date },
    image: { type: String },
    provider: { type: String, enum: userProviders, default: userProviders.system },
    profileImage:{type:String},
    tempProfileImage:{type:String},
    deletedAt:{type:Date},
    deletedBy:{type:String},
    restoredAt:{type:Date},
    restoredBy:{type:String},
    friends:{type:[Types.ObjectId],ref:"User"},
    blockedBy:{type:[Types.ObjectId],ref:"User"},
    blockedUsers:{type:[Types.ObjectId],ref:"User"},
    status:{type:String,enum:userStatus,default:userStatus.offline},
    lastActive:{type:Date},
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
})


userSchema.virtual("fullName").set(function (value) {
    const [fName, lName] = value.split(" ")
    this.set({ fName, lName })
}).get(function () {
    return this.fName + " " + this.lName
})

userSchema.pre("save",function next(){
    console.log(this)
})

const userModel = mongoose.models.User || mongoose.model<IUser>("User", userSchema)

export default userModel