"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.userStatus = exports.userProviders = exports.roleType = exports.genderType = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var genderType;
(function (genderType) {
    genderType["male"] = "male";
    genderType["female"] = "female";
})(genderType || (exports.genderType = genderType = {}));
var roleType;
(function (roleType) {
    roleType["user"] = "user";
    roleType["admin"] = "admin";
    roleType["superAdmin"] = "superAdmin";
})(roleType || (exports.roleType = roleType = {}));
var userProviders;
(function (userProviders) {
    userProviders["system"] = "system";
    userProviders["google"] = "google";
})(userProviders || (exports.userProviders = userProviders = {}));
var userStatus;
(function (userStatus) {
    userStatus["online"] = "online";
    userStatus["offline"] = "offline";
})(userStatus || (exports.userStatus = userStatus = {}));
const userSchema = new mongoose_1.default.Schema({
    fName: { type: String, minLength: 1, maxLength: 10, trim: true },
    lName: { type: String, minLength: 1, maxLength: 10, trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: function () {
            return this.provider === userProviders.google ? false : true;
        },
        trim: true },
    age: { type: Number, required: function () {
            return this.provider === userProviders.google ? false : true;
        }, min: 18, max: 60 },
    gender: { type: String, enum: genderType, required: function () {
            return this.provider === userProviders.google ? false : true;
        } },
    role: { type: String, enum: roleType, default: roleType.user },
    phone: { type: String },
    address: { type: String },
    otp: { type: String },
    confirmed: { type: Boolean },
    changeCredentials: { type: Date },
    image: { type: String },
    provider: { type: String, enum: userProviders, default: userProviders.system },
    profileImage: { type: String },
    tempProfileImage: { type: String },
    deletedAt: { type: Date },
    deletedBy: { type: String },
    restoredAt: { type: Date },
    restoredBy: { type: String },
    friends: { type: [mongoose_1.Types.ObjectId], ref: "User" },
    blockedBy: { type: [mongoose_1.Types.ObjectId], ref: "User" },
    blockedUsers: { type: [mongoose_1.Types.ObjectId], ref: "User" },
    status: { type: String, enum: userStatus, default: userStatus.offline },
    lastActive: { type: Date },
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});
userSchema.virtual("fullName").set(function (value) {
    const [fName, lName] = value.split(" ");
    this.set({ fName, lName });
}).get(function () {
    return this.fName + " " + this.lName;
});
userSchema.pre("save", function next() {
    console.log(this);
});
const userModel = mongoose_1.default.models.User || mongoose_1.default.model("User", userSchema);
exports.default = userModel;
