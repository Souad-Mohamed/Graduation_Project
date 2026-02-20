"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccountStatus = exports.UserTypeEum = exports.Role = exports.genderType = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
var genderType;
(function (genderType) {
    genderType["male"] = "male";
    genderType["female"] = "female";
})(genderType || (exports.genderType = genderType = {}));
var Role;
(function (Role) {
    Role["admin"] = "admin";
    Role["user"] = "user";
})(Role || (exports.Role = Role = {}));
var UserTypeEum;
(function (UserTypeEum) {
    UserTypeEum["jobseeker"] = "jobseeker";
    UserTypeEum["employer"] = "employer";
    UserTypeEum["client"] = "client";
})(UserTypeEum || (exports.UserTypeEum = UserTypeEum = {}));
var AccountStatus;
(function (AccountStatus) {
    AccountStatus["active"] = "active";
    AccountStatus["suspend"] = "suspend";
    AccountStatus["deleted"] = "deleted";
})(AccountStatus || (exports.AccountStatus = AccountStatus = {}));
const usersSchema = new mongoose_1.default.Schema({
    phone: { type: String, unique: true, required: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    DOB: { type: Date },
    gender: { type: String, enum: genderType, required: true, },
    city: { type: String, trim: true, required: true },
    location: { type: String, trim: true, required: true },
    userType: { type: String, enum: UserTypeEum, required: true },
    accountStatus: { type: String, enum: AccountStatus, default: AccountStatus.active },
    confirmed: { type: Boolean },
    otp: { type: String },
    role: { type: String, enum: Role, default: Role.user }
}, { timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});
usersSchema.virtual("fullName").set(function (value) {
    const [firstName, lastName] = value.split(" ");
    this.set({ firstName, lastName });
}).get(function () {
    return this.firstName + " " + this.lastName;
});
const userModel = mongoose_1.default.models.User || mongoose_1.default.model("User", usersSchema);
exports.default = userModel;
