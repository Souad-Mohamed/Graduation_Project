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
  pending_profile="pending_profile"
}

export interface IUser {
  phone: string;
  firstName: string;
  lastName: string;
  age: number;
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
    firstName: { type: String,trim:true},
    lastName: { type: String,trim:true},
    age: { type: Number,max :60,min:15 },
    gender: { type: String, enum: genderType },
    city: { type: String,trim:true },
    location: { type: String,trim:true },
    userType: { type: String, enum: UserTypeEum },
    accountStatus: { type: String, enum: AccountStatus},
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