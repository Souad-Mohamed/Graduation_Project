import mongoose, { Types } from "mongoose";



export enum genderType {
    male = "male",
    female = "female"
}

export enum Role {
    admin = "admin",
    user = "user"
}

export enum UserTypeEum {
  jobseeker = "jobseeker",
  employer = "employer",
  client = "client",
}

export enum AccountStatus {
  active = "active",
  suspend = "suspend",
  deleted = "deleted",
}

export interface IUser {
  phone: string;
  firstName: string;
  lastName: string;
  DOB: Date;
  city: string;
  location: string;
  userType: UserTypeEum;
  accountStatus: AccountStatus;
  gender: genderType,
  confirmed?: boolean,
  otp?: string,
  role: Role,

}

const usersSchema = new mongoose.Schema<IUser>(
  {
    phone: { type: String, unique: true,required:true },
    firstName: { type: String, required: true ,trim:true},
    lastName: { type: String, required: true ,trim:true},
    DOB: { type: Date },
    gender: { type: String, enum: genderType, required: true, },
    city: { type: String,trim:true,required:true },
    location: { type: String,trim:true,required:true },
    userType: { type: String, enum: UserTypeEum,required:true },
    accountStatus: { type: String, enum: AccountStatus,default:AccountStatus.active },
    confirmed: { type: Boolean },
    otp: { type: String },
    role:{ type : String, enum : Role, default:Role.user}

  },
  { timestamps: true ,
     toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

usersSchema.virtual("fullName").set(function (value) {
    const [firstName, lastName] = value.split(" ")
    this.set({ firstName, lastName })
}).get(function () {
    return this.firstName + " " + this.lastName
})


const userModel = mongoose.models.User || mongoose.model<IUser>("User", usersSchema)

export default userModel