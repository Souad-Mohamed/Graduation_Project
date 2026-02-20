import mongoose, { Types } from "mongoose";

export enum TransactionType {
    charge = "charge",
    deduction = "deduction",
}

export interface IWalletTransaction {
    walletID: Types.ObjectId;
    transactionType: TransactionType;
    amount: number;
}

const walletTransactionSchema = new mongoose.Schema<IWalletTransaction>(
    {
        walletID: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Wallet",
            required: true,
        },
        transactionType: { type: String, enum: TransactionType, required: true },
        amount: { type: Number, required: true },
    },
    { timestamps: true },
);

const walletTransactionModel =
    mongoose.models.WalletTransaction ||
    mongoose.model<IWalletTransaction>("WalletTransaction", walletTransactionSchema);

export default walletTransactionModel;