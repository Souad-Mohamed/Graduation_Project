import mongoose, { Types } from "mongoose";

export interface IWallet {
  seekerID: Types.ObjectId;
  balance: number;
}

const walletSchema = new mongoose.Schema<IWallet>(
  {
    seekerID: { type: mongoose.Schema.Types.ObjectId, ref: "Seeker", required: true, unique: true }, // كل seeker ليه wallet واحدة بس
    balance: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const walletModel = mongoose.models.Wallet || mongoose.model<IWallet>("Wallet", walletSchema);

export default walletModel;