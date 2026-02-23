"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const mongoose_2 = require("mongoose");
const userProfilesSchema = new mongoose_1.default.Schema({
    userId: {
        type: mongoose_2.Schema.Types.ObjectId,
        ref: "User",
    },
});
const userProfilesModel = mongoose_1.default.models.UserProfiles ||
    mongoose_1.default.model("UserProfiles", userProfilesSchema);
exports.default = userProfilesModel;
