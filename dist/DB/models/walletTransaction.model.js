"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionType = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
var TransactionType;
(function (TransactionType) {
    TransactionType["charge"] = "charge";
    TransactionType["deduction"] = "deduction";
})(TransactionType || (exports.TransactionType = TransactionType = {}));
const walletTransactionSchema = new mongoose_1.default.Schema({
    walletID: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "Wallet",
        required: true,
    },
    transactionType: { type: String, enum: TransactionType, required: true },
    amount: { type: Number, required: true },
}, { timestamps: true });
const walletTransactionModel = mongoose_1.default.models.WalletTransaction ||
    mongoose_1.default.model("WalletTransaction", walletTransactionSchema);
exports.default = walletTransactionModel;
